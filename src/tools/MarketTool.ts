import { HubTool, ToolRuntimeInfo, ToolSubTab } from "../core/types";
import { Store } from "../core/Store";
import { ActivityLog } from "../core/ActivityLog";
import { CaptchaGuard } from "../core/CaptchaGuard";
import { EventBus } from "../core/EventBus";
import { ResourcesManager } from "../managers";
import { buildGameUrl } from "../core/ToolEngine";
import { ICONS } from "../ui/icons";
import { escapeHtml } from "../ui/escapeHtml";

interface MarketConfig extends Record<string, unknown> {
    alertThresholdPct: number;
    autoAcceptOffers: boolean;
    receiveRes: "auto" | "wood" | "stone" | "iron";
    payRes: "auto" | "wood" | "stone" | "iron";
    maxRatio: number;
    maxHours: number;
    tribeOnly: boolean;
    fillUpToPct: number;
    storageReservePct: number;
    maxTradesPerCycle: number;
    intervalMin: number;
}

const DEFAULTS: MarketConfig = {
    alertThresholdPct: 85,
    autoAcceptOffers: false,
    receiveRes: "auto",
    payRes: "auto",
    maxRatio: 1,
    maxHours: 24,
    tribeOnly: false,
    fillUpToPct: 95,
    storageReservePct: 10,
    maxTradesPerCycle: 5,
    intervalMin: 30
};

function fmtMin(minutes: number | null): string {
    if (minutes === null) return "—";
    const m = Math.floor(minutes);
    const h = Math.floor(m / 60);
    const rem = m % 60;
    return h > 0 ? `${h}h ${rem}m` : `${rem}m`;
}

/**
 * FASE 4 — Mercado, Armazém & Aceitar Ofertas em Massa:
 * - Previsão de enchimento do armazém + alertas de excesso
 * - Aceitação inteligente de ofertas em `screen=market&mode=other_offer` por rácio, duração e tribo
 */
export class MarketTool implements HubTool {
    public readonly id = "market-tools";
    public readonly name = "Mercado & Ofertas em Massa";
    public readonly shortDesc = "Previsão do armazém, alertas de excesso e aceitação automática de ofertas equilibradas.";
    public readonly category = "recursos" as const;
    public readonly screenLabel = "Mercado / Toda tela";
    public readonly targetScreen = { screen: "market", mode: "other_offer" };
    public readonly accent = "#f59e0b";
    public readonly icon = ICONS.scale;

    private running = false;
    private lastAlertAt = 0;
    private lastOfferCheckAt = 0;
    private acceptedCount = 0;
    private lastOfferMsg = "";

    private getConfig(): MarketConfig {
        return Store.getToolConfig(this.id, DEFAULTS);
    }

    public matchesScreen(): boolean {
        return true;
    }

    public getSubTabs(): ToolSubTab[] {
        return [
            { id: "armazem", label: "Armazém & Previsão", icon: ICONS.scale },
            { id: "ofertas", label: "Aceitar Ofertas em Massa", icon: ICONS.refresh, badge: this.acceptedCount || undefined }
        ];
    }

    public onEnable(): void {
        this.running = true;
    }

    public onDisable(): void {
        this.running = false;
    }

    public onTick(now: number): void {
        if (!this.running || CaptchaGuard.check()) return;
        const cfg = this.getConfig();

        if (now - this.lastAlertAt >= 60_000) {
            const forecasts = ResourcesManager.getForecasts();
            const high = Object.entries(forecasts).filter(
                ([, f]) => f.fillPercent !== null && f.fillPercent >= Number(cfg.alertThresholdPct)
            );
            if (high.length > 0) {
                this.lastAlertAt = now;
                const names = high.map(([k]) => ({ wood: "Madeira", stone: "Argila", iron: "Ferro" }[k] ?? k)).join(", ");
                ActivityLog.add(this.id, this.name, `Armazém acima de ${cfg.alertThresholdPct}%: ${names}.`, "warn");
            }
        }

        const params = new URLSearchParams(window.location.search);
        if (
            cfg.autoAcceptOffers &&
            params.get("screen") === "market" &&
            params.get("mode") === "other_offer" &&
            now - this.lastOfferCheckAt >= Math.max(5, cfg.intervalMin) * 60_000
        ) {
            this.lastOfferCheckAt = now;
            this.tryAcceptMatchingOffer(cfg);
        }
    }

    public executeNow(): void {
        this.tryAcceptMatchingOffer(this.getConfig());
    }

    private tryAcceptMatchingOffer(cfg: MarketConfig): void {
        const rows = Array.from(document.querySelectorAll<HTMLTableRowElement>("#market_other_offers tr"));
        if (rows.length === 0) {
            this.lastOfferMsg = "Abre Mercado > Outras ofertas para aceitar ofertas em massa.";
            EventBus.emit("toast:show", { message: this.lastOfferMsg, level: "warn" });
            return;
        }

        const res = ResourcesManager.getAll();
        const lowestKey = res.wood <= res.stone && res.wood <= res.iron ? "wood" : res.stone <= res.iron ? "stone" : "iron";
        const highestKey = res.wood >= res.stone && res.wood >= res.iron ? "wood" : res.stone >= res.iron ? "stone" : "iron";
        const want = cfg.receiveRes === "auto" ? lowestKey : cfg.receiveRes;
        const pay = cfg.payRes === "auto" ? highestKey : cfg.payRes;

        for (const row of rows) {
            const form = row.querySelector<HTMLFormElement>("form[action*='accept_offer']");
            if (!form) continue;
            const cells = Array.from(row.querySelectorAll("td"));
            const ratioText = cells.find(c => /\d+[.,]\d+/.test(c.textContent ?? ""))?.textContent?.trim() ?? "1";
            const ratio = parseFloat(ratioText.replace(",", "."));
            if (Number.isFinite(ratio) && ratio > cfg.maxRatio) continue;

            const durText = cells.find(c => /\d+:\d{2}:\d{2}/.test(c.textContent ?? ""))?.textContent?.trim() ?? "";
            const hours = durText ? Number(durText.split(":")[0]) : 0;
            if (hours > cfg.maxHours) continue;

            const offerHtml = cells[0]?.innerHTML ?? "";
            const forHtml = cells[1]?.innerHTML ?? "";
            if (!offerHtml.includes(want) || !forHtml.includes(pay)) continue;

            const submit = form.querySelector<HTMLInputElement>("input[type='submit']");
            if (submit) {
                submit.click();
                this.acceptedCount++;
                this.lastOfferMsg = `Oferta aceite (${want} por ${pay} · rácio ${ratioText})!`;
                ActivityLog.add(this.id, this.name, this.lastOfferMsg, "success");
                EventBus.emit("toast:show", { message: this.lastOfferMsg, level: "success" });
                return;
            }
        }

        this.lastOfferMsg = `Nenhuma oferta compatível (${want} por ${pay} <= rácio ${cfg.maxRatio}).`;
        EventBus.emit("toast:show", { message: this.lastOfferMsg, level: "info" });
    }

    public getRuntimeInfo(): ToolRuntimeInfo {
        const forecasts = ResourcesManager.getForecasts();
        const maxPct = Math.round(Math.max(
            forecasts.wood.fillPercent ?? 0,
            forecasts.stone.fillPercent ?? 0,
            forecasts.iron.fillPercent ?? 0
        ));
        return {
            running: this.running,
            statusText: maxPct > 0 ? `Armazém máx. ${maxPct}%` : "Pronto",
            badge: this.acceptedCount || undefined,
            alert: maxPct >= Number(this.getConfig().alertThresholdPct),
            canExecuteNow: true
        };
    }

    public renderTab(activeSubTab = "armazem"): string {
        const cfg = this.getConfig();
        if (activeSubTab === "ofertas") {
            const resOpts = (val: string) => `
                <option value="auto" ${val === "auto" ? "selected" : ""}>Automático (equilibrar)</option>
                <option value="wood" ${val === "wood" ? "selected" : ""}>Madeira</option>
                <option value="stone" ${val === "stone" ? "selected" : ""}>Argila</option>
                <option value="iron" ${val === "iron" ? "selected" : ""}>Ferro</option>
            `;
            return `
                <div class="th-panel">
                    <div class="th-panel-title">Aceitar Ofertas em Massa (Outras Ofertas)</div>
                    <div class="th-form-grid th-grid-3">
                        <label class="th-field"><span>Recebe</span><select class="th-input" data-cfg="receiveRes">${resOpts(cfg.receiveRes)}</select></label>
                        <label class="th-field"><span>Paga com</span><select class="th-input" data-cfg="payRes">${resOpts(cfg.payRes)}</select></label>
                        <label class="th-field"><span>Razão máxima</span><input class="th-input th-mono" type="number" step="0.1" min="0.5" max="2" data-cfg="maxRatio" value="${cfg.maxRatio}"></label>
                        <label class="th-field"><span>Tempo máximo (horas)</span><input class="th-input th-mono" type="number" min="1" max="72" data-cfg="maxHours" value="${cfg.maxHours}"></label>
                        <label class="th-field"><span>Encher armazém até (%)</span><input class="th-input th-mono" type="number" min="50" max="100" data-cfg="fillUpToPct" value="${cfg.fillUpToPct}"></label>
                        <label class="th-field"><span>Reserva do armazém (%)</span><input class="th-input th-mono" type="number" min="0" max="80" data-cfg="storageReservePct" value="${cfg.storageReservePct}"></label>
                    </div>
                    <div class="th-check-row">
                        <label class="th-check"><input type="checkbox" data-cfg="autoAcceptOffers" ${cfg.autoAcceptOffers ? "checked" : ""}><span>Aceitar ofertas compatíveis automaticamente quando em Outras Ofertas</span></label>
                        <label class="th-check"><input type="checkbox" data-cfg="tribeOnly" ${cfg.tribeOnly ? "checked" : ""}><span>Apenas ofertas da minha tribo</span></label>
                    </div>
                    <div class="th-btn-row">
                        <button type="button" class="th-btn th-btn-primary" data-tool-action="accept-now">Aceitar oferta agora</button>
                        <a class="th-btn th-btn-ghost" href="${escapeHtml(buildGameUrl("market", "other_offer"))}">Abrir Outras Ofertas</a>
                    </div>
                    ${this.lastOfferMsg ? `<p class="th-status-msg">${escapeHtml(this.lastOfferMsg)}</p>` : ""}
                </div>
            `;
        }

        const forecasts = ResourcesManager.getForecasts();
        const items: Array<["wood" | "stone" | "iron", string, string]> = [
            ["wood", "Madeira", "var(--th-wood)"],
            ["stone", "Argila", "var(--th-clay)"],
            ["iron", "Ferro", "var(--th-iron)"]
        ];

        const bars = items.map(([key, label, color]) => {
            const f = forecasts[key];
            const pct = Math.round(f.fillPercent ?? 0);
            return `
                <div class="th-res-item">
                    <div class="th-res-head">
                        <span>${label}</span>
                        <span class="th-mono"><strong>${f.amount.toLocaleString()}</strong> / ${f.storageMax ? f.storageMax.toLocaleString() : "—"} (${pct}%)</span>
                    </div>
                    <div class="th-progress-track">
                        <div class="th-progress-fill" style="width:${pct}%;background:${color}"></div>
                    </div>
                    <div class="th-res-meta">
                        <span>Produção: ${f.productionPerHour !== null ? `${f.productionPerHour.toLocaleString()}/h` : "—"}</span>
                        <span>Enche em: ${fmtMin(f.minutesUntilFull)}</span>
                    </div>
                </div>
            `;
        }).join("");

        return `
            <div class="th-panel">
                <div class="th-panel-title">Estado do Armazém</div>
                ${bars}
                <div class="th-btn-row" style="margin-top:14px">
                    <a class="th-btn th-btn-primary" href="${escapeHtml(buildGameUrl("market", "other_offer"))}">Outras Ofertas</a>
                    <a class="th-btn th-btn-ghost" href="${escapeHtml(buildGameUrl("market", "send"))}">Enviar Recursos</a>
                    <a class="th-btn th-btn-ghost" href="${escapeHtml(buildGameUrl("market", "exchange"))}">Troca Premium</a>
                </div>
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Alertas de Armazém</div>
                <div class="th-form-grid">
                    <label class="th-field">
                        <span>Alertar quando armazém atingir (%)</span>
                        <input class="th-input th-mono" type="number" min="50" max="100" data-cfg="alertThresholdPct" value="${cfg.alertThresholdPct}">
                    </label>
                </div>
            </div>
        `;
    }

    public onAction(action: string): void {
        if (action === "accept-now") this.tryAcceptMatchingOffer(this.getConfig());
    }

    public onChange(target: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement): void {
        const key = target.dataset.cfg;
        if (!key) return;
        const val = target instanceof HTMLInputElement && target.type === "checkbox"
            ? target.checked
            : target instanceof HTMLInputElement && target.type === "number"
                ? Number(target.value)
                : target.value;
        Store.setToolConfig(this.id, { [key]: val });
    }
}
