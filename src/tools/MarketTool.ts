import { HubTool, ToolRuntimeInfo } from "../core/types";
import { Store } from "../core/Store";
import { ActivityLog } from "../core/ActivityLog";
import { ResourcesManager } from "../managers";
import { buildGameUrl } from "../core/ToolEngine";
import { ICONS } from "../ui/icons";
import { escapeHtml } from "../ui/escapeHtml";

interface MarketConfig extends Record<string, unknown> {
    alertThresholdPct: number;
    watchExchangeStock: boolean;
    minStockAlert: number;
}

const DEFAULTS: MarketConfig = {
    alertThresholdPct: 85,
    watchExchangeStock: false,
    minStockAlert: 1000
};

function fmtMin(minutes: number | null): string {
    if (minutes === null) return "—";
    const m = Math.floor(minutes);
    const h = Math.floor(m / 60);
    const rem = m % 60;
    return h > 0 ? `${h}h ${rem}m` : `${rem}m`;
}

export class MarketTool implements HubTool {
    public readonly id = "market-tools";
    public readonly name = "Mercado & Armazém";
    public readonly shortDesc = "Previsão de enchimento do armazém, alertas de excesso e monitor da Troca Premium.";
    public readonly category = "recursos" as const;
    public readonly screenLabel = "Mercado / Toda tela";
    public readonly targetScreen = { screen: "market", mode: "exchange" };
    public readonly accent = "#f59e0b";
    public readonly icon = ICONS.scale;

    private running = false;
    private lastAlertAt = 0;

    private getConfig(): MarketConfig {
        return Store.getToolConfig(this.id, DEFAULTS);
    }

    public matchesScreen(): boolean {
        return true;
    }

    public onEnable(): void {
        this.running = true;
    }

    public onDisable(): void {
        this.running = false;
    }

    public onTick(now: number): void {
        if (!this.running || now - this.lastAlertAt < 60000) return;
        const cfg = this.getConfig();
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
            alert: maxPct >= Number(this.getConfig().alertThresholdPct)
        };
    }

    public renderTab(): string {
        const cfg = this.getConfig();
        const forecasts = ResourcesManager.getForecasts();
        const items: Array<["wood" | "stone" | "iron", string, string]> = [
            ["wood", "Madeira", "#22c55e"],
            ["stone", "Argila", "#f59e0b"],
            ["iron", "Ferro", "#94a3b8"]
        ];

        const bars = items.map(([key, label, color]) => {
            const f = forecasts[key];
            const pct = Math.round(f.fillPercent ?? 0);
            return `
                <div class="th-res-item">
                    <div class="th-res-head">
                        <span>${label}</span>
                        <span><strong>${f.amount.toLocaleString()}</strong> / ${f.storageMax ? f.storageMax.toLocaleString() : "—"} (${pct}%)</span>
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
                    <a class="th-btn th-btn-primary" href="${escapeHtml(buildGameUrl("market", "exchange"))}">Abrir Troca Premium</a>
                    <a class="th-btn th-btn-ghost" href="${escapeHtml(buildGameUrl("market", "send"))}">Enviar Recursos</a>
                </div>
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Alertas de Armazém</div>
                <div class="th-form-grid">
                    <label class="th-field">
                        <span>Alertar quando armazém atingir (%)</span>
                        <input class="th-input" type="number" min="50" max="100" data-cfg="alertThresholdPct" value="${cfg.alertThresholdPct}">
                    </label>
                </div>
            </div>
        `;
    }

    public onChange(target: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement): void {
        const key = target.dataset.cfg;
        if (!key) return;
        Store.setToolConfig(this.id, { [key]: Number(target.value) || 85 });
    }
}
