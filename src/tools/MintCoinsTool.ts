import { HubTool, ToolRuntimeInfo, ToolSubTab } from "../core/types";
import { Store } from "../core/Store";
import { ActivityLog } from "../core/ActivityLog";
import { GameSelectors } from "../core/GameSelectors";
import { CaptchaGuard } from "../core/CaptchaGuard";
import { EventBus } from "../core/EventBus";
import { buildGameUrl } from "../core/ToolEngine";
import { ResourcesManager } from "../managers";
import { ICONS } from "../ui/icons";
import { escapeHtml } from "../ui/escapeHtml";

interface MintConfig extends Record<string, unknown> {
    intervalSec: number;
    feederEnabled: boolean;
    feederDestCoords: string;
    feederCalcMode: "coin_pack" | "equal" | "custom";
    feederReservePct: number;
    feederMaxWood: number;
    feederMaxStone: number;
    feederMaxIron: number;
}

const DEFAULTS: MintConfig = {
    intervalSec: 60,
    feederEnabled: false,
    feederDestCoords: "",
    feederCalcMode: "coin_pack",
    feederReservePct: 10,
    feederMaxWood: 0,
    feederMaxStone: 0,
    feederMaxIron: 0
};

/**
 * FASE 4 — Cunhar Moedas + Enviar Recursos (Feeder 28k/30k/25k):
 * - Cunhagem automática na Academia
 * - Feeder inteligente para abastecer aldeias que cunham no rácio exato de 1 pacote (28/30/25)
 */
export class MintCoinsTool implements HubTool {
    public readonly id = "mint-coins";
    public readonly name = "Cunhar Moedas & Feeder";
    public readonly shortDesc = "Cunha moedas automaticamente na Academia e abastece aldeias cunhadoras (pacotes 28k/30k/25k).";
    public readonly category = "recursos" as const;
    public readonly screenLabel = "Academia / Mercado";
    public readonly targetScreen = { screen: "snob" };
    public readonly accent = "#eab308";
    public readonly icon = ICONS.coins;

    private running = false;
    private nextRunAt = 0;
    private lastRunAt: number | null = null;
    private mintedCycles = 0;
    private fedCount = 0;
    private statusText = "Pronto";

    private getConfig(): MintConfig {
        return Store.getToolConfig<MintConfig>(this.id, DEFAULTS);
    }

    public matchesScreen(screen: string, mode: string): boolean {
        return screen === "snob" || (screen === "market" && (mode === "send" || mode === ""));
    }

    public getSubTabs(): ToolSubTab[] {
        return [
            { id: "cunhar", label: "Cunhagem", icon: ICONS.coins, badge: this.mintedCycles || undefined },
            { id: "feeder", label: "Enviar Recursos (Feeder)", icon: ICONS.send, badge: this.fedCount || undefined }
        ];
    }

    public onEnable(): void {
        this.running = true;
        this.nextRunAt = Date.now() + 2000;
        this.statusText = "A aguardar ciclo";
    }

    public onDisable(): void {
        this.running = false;
        this.nextRunAt = 0;
        this.statusText = "Desligado";
    }

    public onTick(now: number): void {
        if (!this.running || now < this.nextRunAt) return;
        const screen = new URLSearchParams(window.location.search).get("screen") ?? "";
        if (screen === "snob") {
            this.tryMint();
        } else if (screen === "market" && this.getConfig().feederEnabled) {
            this.fillFeederInMarket();
        }
        this.nextRunAt = now + Math.max(20, Number(this.getConfig().intervalSec) || 60) * 1000;
    }

    public executeNow(): void {
        const screen = new URLSearchParams(window.location.search).get("screen") ?? "";
        if (screen === "market") this.fillFeederInMarket();
        else this.tryMint();
    }

    private tryMint(): void {
        if (CaptchaGuard.check()) return;
        const maxLink = document.querySelector<HTMLAnchorElement>("#coin_mint_fill_max");
        maxLink?.click();

        const btn = GameSelectors.getMintCoinsBtn();
        if (btn && !btn.disabled) {
            btn.click();
            this.mintedCycles++;
            this.lastRunAt = Date.now();
            this.statusText = `Cunhado (${this.mintedCycles}x)`;
            ActivityLog.add(this.id, this.name, "Ordem de cunhagem enviada.", "success");
        } else {
            this.statusText = "Sem recursos suficientes para cunhar";
        }
    }

    /** Preenche o envio no Mercado (`screen=market&mode=send`) no rácio exato de pacotes de moedas (28k/30k/25k) */
    private fillFeederInMarket(): void {
        const cfg = this.getConfig();
        const dest = cfg.feederDestCoords.match(/\b\d{3}\|\d{3}\b/)?.[0];
        if (!dest) {
            EventBus.emit("toast:show", { message: "Define uma coordenada destino de cunhagem primeiro.", level: "warn" });
            return;
        }
        const [x, y] = dest.split("|");
        const wInp = document.querySelector<HTMLInputElement>("input[name='wood']");
        const sInp = document.querySelector<HTMLInputElement>("input[name='stone']");
        const iInp = document.querySelector<HTMLInputElement>("input[name='iron']");
        const xInp = document.querySelector<HTMLInputElement>("input[name='x'], #inputx");
        const yInp = document.querySelector<HTMLInputElement>("input[name='y'], #inputy");
        if (!wInp || !sInp || !iInp) {
            EventBus.emit("toast:show", { message: "Abre Mercado > Enviar recursos para preencher o Feeder.", level: "warn" });
            return;
        }

        const res = ResourcesManager.getAll();
        const keepFactor = 1 - Math.max(0, Math.min(90, cfg.feederReservePct)) / 100;
        const availW = Math.floor(res.wood * keepFactor);
        const availS = Math.floor(res.stone * keepFactor);
        const availI = Math.floor(res.iron * keepFactor);

        const merchAvail = Number(document.getElementById("market_merchant_available_count")?.textContent?.replace(/\D/g, "") ?? 0);
        const maxCarry = merchAvail > 0 ? merchAvail * 1000 : availW + availS + availI;

        let sendW = 0;
        let sendS = 0;
        let sendI = 0;

        if (cfg.feederCalcMode === "coin_pack") {
            // 1 pacote = 28k Madeira + 30k Argila + 25k Ferro = 83k total
            const maxByCarry = maxCarry / 83000;
            const maxByRes = Math.min(availW / 28000, availS / 30000, availI / 25000);
            const packs = Math.min(maxByCarry, maxByRes);
            sendW = Math.floor(packs * 28000);
            sendS = Math.floor(packs * 30000);
            sendI = Math.floor(packs * 25000);
        } else {
            const third = Math.floor(maxCarry / 3);
            sendW = Math.min(availW, third);
            sendS = Math.min(availS, third);
            sendI = Math.min(availI, third);
        }

        if (cfg.feederMaxWood > 0) sendW = Math.min(sendW, cfg.feederMaxWood);
        if (cfg.feederMaxStone > 0) sendS = Math.min(sendS, cfg.feederMaxStone);
        if (cfg.feederMaxIron > 0) sendI = Math.min(sendI, cfg.feederMaxIron);

        wInp.value = String(sendW);
        sInp.value = String(sendS);
        iInp.value = String(sendI);
        if (xInp) xInp.value = x;
        if (yInp) yInp.value = y;
        [wInp, sInp, iInp].forEach(el => el.dispatchEvent(new Event("input", { bubbles: true })));

        this.fedCount++;
        this.statusText = `Feeder preenchido -> ${dest} (${sendW}/${sendS}/${sendI})`;
        ActivityLog.add(this.id, this.name, this.statusText, "success");
        EventBus.emit("toast:show", { message: `Feeder preenchido para ${dest}! Revê e envia.`, level: "success" });
    }

    public getRuntimeInfo(): ToolRuntimeInfo {
        const cfg = this.getConfig();
        const sec = this.running && this.nextRunAt > 0 ? Math.max(0, Math.round((this.nextRunAt - Date.now()) / 1000)) : null;
        return {
            running: this.running,
            statusText: this.running ? this.statusText : "Desligado",
            badge: this.mintedCycles > 0 ? this.mintedCycles : undefined,
            countdownSec: sec,
            intervalSec: Math.max(20, cfg.intervalSec),
            nextRunAt: this.running ? this.nextRunAt : null,
            lastRunAt: this.lastRunAt,
            canExecuteNow: true
        };
    }

    public renderTab(activeSubTab = "cunhar"): string {
        const cfg = this.getConfig();
        if (activeSubTab === "feeder") {
            return `
                <div class="th-panel">
                    <div class="th-panel-title">Enviar Recursos para Cunhagem (Feeder)</div>
                    <p class="th-help">Calcula automaticamente o rácio exato de pacotes de moedas (<strong>28k / 30k / 25k</strong>) limitado pelos comerciantes livres e reserva da aldeia.</p>
                    <div class="th-form-grid th-grid-3">
                        <label class="th-field"><span>Aldeia(s) que cunham (XXX|YYY)</span><input class="th-input th-mono" type="text" data-cfg="feederDestCoords" value="${escapeHtml(cfg.feederDestCoords)}" placeholder="498|485"></label>
                        <label class="th-field">
                            <span>Tipo de cálculo</span>
                            <select class="th-input" data-cfg="feederCalcMode">
                                <option value="coin_pack" ${cfg.feederCalcMode === "coin_pack" ? "selected" : ""}>Pacote 1 moeda (28k/30k/25k)</option>
                                <option value="equal" ${cfg.feederCalcMode === "equal" ? "selected" : ""}>Igualar (1/3 cada)</option>
                            </select>
                        </label>
                        <label class="th-field"><span>Reservar na origem (%)</span><input class="th-input th-mono" type="number" min="0" max="90" data-cfg="feederReservePct" value="${cfg.feederReservePct}"></label>
                        <label class="th-field"><span>Teto Madeira (0 = livre)</span><input class="th-input th-mono" type="number" min="0" data-cfg="feederMaxWood" value="${cfg.feederMaxWood}"></label>
                        <label class="th-field"><span>Teto Argila (0 = livre)</span><input class="th-input th-mono" type="number" min="0" data-cfg="feederMaxStone" value="${cfg.feederMaxStone}"></label>
                        <label class="th-field"><span>Teto Ferro (0 = livre)</span><input class="th-input th-mono" type="number" min="0" data-cfg="feederMaxIron" value="${cfg.feederMaxIron}"></label>
                    </div>
                    <div class="th-check-row">
                        <label class="th-check"><input type="checkbox" data-cfg="feederEnabled" ${cfg.feederEnabled ? "checked" : ""}><span>Preencher Feeder automaticamente quando abrir o Mercado</span></label>
                    </div>
                    <div class="th-btn-row">
                        <button type="button" class="th-btn th-btn-primary" data-tool-action="fill-feeder">${ICONS.send} Preencher Feeder no Mercado</button>
                        <a class="th-btn th-btn-ghost" href="${escapeHtml(buildGameUrl("market", "send"))}">Abrir Mercado &gt; Enviar</a>
                    </div>
                </div>
            `;
        }

        return `
            <div class="th-panel">
                <div class="th-panel-title">Cunhagem Automática na Academia</div>
                <div class="th-form-grid">
                    <label class="th-field">
                        <span>Intervalo de verificação (segundos)</span>
                        <input class="th-input th-mono" type="number" min="20" max="3600" data-cfg="intervalSec" value="${cfg.intervalSec}">
                    </label>
                </div>
                <div class="th-btn-row">
                    <button class="th-btn th-btn-primary" type="button" data-tool-action="mint-now">Cunhar agora</button>
                </div>
            </div>
        `;
    }

    public onAction(action: string): void {
        if (action === "mint-now") this.tryMint();
        else if (action === "fill-feeder") this.fillFeederInMarket();
    }

    public onChange(target: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement): void {
        const key = target.dataset.cfg;
        if (!key) return;
        const val = target instanceof HTMLInputElement && target.type === "checkbox"
            ? target.checked
            : target instanceof HTMLInputElement && target.type === "number"
                ? Math.max(0, Number(target.value) || 0)
                : target.value;
        Store.setToolConfig(this.id, { [key]: val });
    }
}
