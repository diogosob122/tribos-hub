import { HubTool, ToolRuntimeInfo, ToolSubTab } from "../core/types";
import { Store } from "../core/Store";
import { ActivityLog } from "../core/ActivityLog";
import { CaptchaGuard } from "../core/CaptchaGuard";
import { ServerClock } from "../core/ServerClock";
import { GameData } from "../modules/game/GameData";
import { ICONS } from "../ui/icons";
import { escapeHtml } from "../ui/escapeHtml";

type ResKey = "wood" | "stone" | "iron";

interface PremiumExchangeConfig extends Record<string, unknown> {
    mode: "off" | "buy" | "sell";
    aggressivenessSec: number;
    buyWood: boolean;
    buyStone: boolean;
    buyIron: boolean;
    minRateWood: number;
    minRateStone: number;
    minRateIron: number;
    buyChunk: number;
    buyLimitMode: "amount" | "pct";
    buyLimitVal: number;
    minStock: number;
    sellWood: boolean;
    sellStone: boolean;
    sellIron: boolean;
    maxRateWood: number;
    maxRateStone: number;
    maxRateIron: number;
    sellChunk: number;
    sellReserveMode: "amount" | "pct";
    sellReserveWood: number;
    sellReserveStone: number;
    sellReserveIron: number;
    progressiveSell: boolean;
    idlePauseMin: number;
    dailyRestEnabled: boolean;
    restStartHour: number;
    restEndHour: number;
}

const DEFAULTS: PremiumExchangeConfig = {
    mode: "off",
    aggressivenessSec: 10,
    buyWood: true,
    buyStone: true,
    buyIron: true,
    minRateWood: 64,
    minRateStone: 64,
    minRateIron: 64,
    buyChunk: 1000,
    buyLimitMode: "pct",
    buyLimitVal: 85,
    minStock: 1000,
    sellWood: true,
    sellStone: true,
    sellIron: true,
    maxRateWood: 120,
    maxRateStone: 120,
    maxRateIron: 120,
    sellChunk: 5000,
    sellReserveMode: "amount",
    sellReserveWood: 5000,
    sellReserveStone: 5000,
    sellReserveIron: 5000,
    progressiveSell: false,
    idlePauseMin: 5,
    dailyRestEnabled: false,
    restStartHour: 0,
    restEndHour: 6
};

interface ExchangeSnapshot {
    wood: { rate: number; stock: number };
    stone: { rate: number; stock: number };
    iron: { rate: number; stock: number };
}

/**
 * FASE 4 — Troca Premium Automática (`screen=market&mode=exchange`):
 * Compra ou vende recursos na Bolsa Premium com taxas mínimas/máximas por recurso,
 * compra/venda fracionada, venda progressiva, descanso diário e Debug Log.
 */
export class PremiumExchangeTool implements HubTool {
    public readonly id = "premium-exchange";
    public readonly name = "Troca Premium";
    public readonly shortDesc = "Compra e venda automática na Bolsa Premium por taxa alvo, frações e descanso diário.";
    public readonly infoBanner =
        "Lê em tempo real as taxas e stocks da Bolsa Premium. Para mundos com Pontos Premium ativos — respeita limites de armazém, reservas e descanso diário.";
    public readonly category = "recursos" as const;
    public readonly screenLabel = "Mercado > Troca Premium";
    public readonly targetScreen = { screen: "market", mode: "exchange" };
    public readonly accent = "#a78bfa";
    public readonly icon = ICONS.sparkles;

    private running = false;
    private nextCheckAt = 0;
    private tradesCount = 0;
    private debugLog: string[] = [];
    private statusText = "Pronto";

    private getConfig(): PremiumExchangeConfig {
        return Store.getToolConfig<PremiumExchangeConfig>(this.id, DEFAULTS);
    }

    public matchesScreen(screen: string, mode: string): boolean {
        return screen === "market" && mode === "exchange";
    }

    public getSubTabs(): ToolSubTab[] {
        return [
            { id: "config", label: "Compra & Venda", icon: ICONS.sliders },
            { id: "ritmo", label: "Ritmo & Descanso", icon: ICONS.clock },
            { id: "debug", label: "Debug Log", icon: ICONS.list, badge: this.debugLog.length || undefined }
        ];
    }

    public onEnable(): void {
        this.running = true;
        this.nextCheckAt = Date.now() + 2500;
        this.statusText = "A vigiar taxas da Bolsa";
    }

    public onDisable(): void {
        this.running = false;
        this.nextCheckAt = 0;
        this.statusText = "Desligado";
    }

    public onTick(now: number): void {
        if (!this.running || now < this.nextCheckAt) return;
        const cfg = this.getConfig();
        this.evaluateExchange(cfg);
        this.nextCheckAt = now + Math.max(5, cfg.aggressivenessSec) * 1000;
    }

    public executeNow(): void {
        this.evaluateExchange(this.getConfig());
    }

    private readExchangeDom(): ExchangeSnapshot {
        const readNum = (id: string) => Number(document.getElementById(id)?.textContent?.replace(/\D/g, "") ?? 0);
        return {
            wood: { rate: readNum("premium_exchange_rate_wood"), stock: readNum("premium_exchange_stock_wood") },
            stone: { rate: readNum("premium_exchange_rate_stone"), stock: readNum("premium_exchange_stock_stone") },
            iron: { rate: readNum("premium_exchange_rate_iron"), stock: readNum("premium_exchange_stock_iron") }
        };
    }

    private isInRest(cfg: PremiumExchangeConfig): boolean {
        if (!cfg.dailyRestEnabled) return false;
        const h = new Date().getHours();
        if (cfg.restStartHour === cfg.restEndHour) return false;
        if (cfg.restStartHour < cfg.restEndHour) return h >= cfg.restStartHour && h < cfg.restEndHour;
        return h >= cfg.restStartHour || h < cfg.restEndHour;
    }

    private logDebug(msg: string): void {
        this.debugLog.unshift(`[${ServerClock.formatMs().slice(0, 8)}] ${msg}`);
        if (this.debugLog.length > 60) this.debugLog.pop();
    }

    private evaluateExchange(cfg: PremiumExchangeConfig): void {
        if (CaptchaGuard.check()) return;
        if (cfg.mode === "off") {
            this.statusText = "Troca em modo desativado";
            return;
        }
        if (this.isInRest(cfg)) {
            this.statusText = `Em descanso diário (${cfg.restStartHour}h–${cfg.restEndHour}h)`;
            return;
        }

        const snap = this.readExchangeDom();
        const storageMax = GameData.storageMax ?? 400000;
        const currentRes: Record<ResKey, number> = {
            wood: GameData.wood,
            stone: GameData.stone,
            iron: GameData.iron
        };

        if (cfg.mode === "buy") {
            const candidates: Array<{ key: ResKey; enabled: boolean; minRate: number }> = [
                { key: "wood", enabled: cfg.buyWood, minRate: cfg.minRateWood },
                { key: "stone", enabled: cfg.buyStone, minRate: cfg.minRateStone },
                { key: "iron", enabled: cfg.buyIron, minRate: cfg.minRateIron }
            ];
            const limitQty = cfg.buyLimitMode === "pct" ? Math.floor((storageMax * cfg.buyLimitVal) / 100) : cfg.buyLimitVal;

            for (const c of candidates) {
                if (!c.enabled) continue;
                const info = snap[c.key];
                if (info.rate < c.minRate || info.stock < cfg.minStock) continue;
                const room = Math.max(0, limitQty - currentRes[c.key]);
                const qty = Math.min(cfg.buyChunk, info.stock, room);
                if (qty < info.rate) continue;

                const inp = document.querySelector<HTMLInputElement>(`input[name='buy_${c.key}']`);
                const calcBtn = document.querySelector<HTMLInputElement>("input.btn-premium-exchange-buy");
                if (inp && calcBtn) {
                    inp.value = String(qty);
                    inp.dispatchEvent(new Event("input", { bubbles: true }));
                    calcBtn.click();
                    this.tradesCount++;
                    this.statusText = `Compra ${c.key}: ${qty} @ ${info.rate}`;
                    this.logDebug(this.statusText);
                    ActivityLog.add(this.id, this.name, this.statusText, "success");
                    return;
                }
            }
            this.statusText = "A aguardar taxa de compra alvo...";
            return;
        }

        // Modo venda
        const sellCands: Array<{ key: ResKey; enabled: boolean; maxRate: number; resVal: number }> = [
            { key: "wood", enabled: cfg.sellWood, maxRate: cfg.maxRateWood, resVal: cfg.sellReserveWood },
            { key: "stone", enabled: cfg.sellStone, maxRate: cfg.maxRateStone, resVal: cfg.sellReserveStone },
            { key: "iron", enabled: cfg.sellIron, maxRate: cfg.maxRateIron, resVal: cfg.sellReserveIron }
        ];

        for (const c of sellCands) {
            if (!c.enabled) continue;
            const info = snap[c.key];
            if (info.rate <= 0 || (c.maxRate > 0 && info.rate > c.maxRate)) continue;
            const keepQty = cfg.sellReserveMode === "pct" ? Math.floor((storageMax * c.resVal) / 100) : c.resVal;
            const avail = Math.max(0, currentRes[c.key] - keepQty);
            let qty = Math.min(avail, cfg.sellChunk);
            if (cfg.progressiveSell && c.maxRate > 0 && info.rate < c.maxRate * 0.85) {
                qty = Math.min(avail, Math.round(cfg.sellChunk * 1.5));
            }
            if (qty < info.rate) continue;

            const inp = document.querySelector<HTMLInputElement>(`input[name='sell_${c.key}']`);
            const calcBtn = document.querySelector<HTMLInputElement>("input.btn-premium-exchange-buy");
            if (inp && calcBtn) {
                inp.value = String(qty);
                inp.dispatchEvent(new Event("input", { bubbles: true }));
                calcBtn.click();
                this.tradesCount++;
                this.statusText = `Venda ${c.key}: ${qty} @ ${info.rate}`;
                this.logDebug(this.statusText);
                ActivityLog.add(this.id, this.name, this.statusText, "success");
                return;
            }
        }
        this.statusText = "A aguardar taxa de venda alvo...";
    }

    public getRuntimeInfo(): ToolRuntimeInfo {
        const cfg = this.getConfig();
        const sec = this.running && this.nextCheckAt > 0 ? Math.max(0, Math.round((this.nextCheckAt - Date.now()) / 1000)) : null;
        return {
            running: this.running && cfg.mode !== "off",
            statusText: this.running ? this.statusText : "Desligado",
            badge: this.tradesCount || undefined,
            countdownSec: sec,
            intervalSec: Math.max(5, cfg.aggressivenessSec),
            canExecuteNow: true
        };
    }

    public renderTab(activeSubTab = "config"): string {
        const cfg = this.getConfig();
        const snap = this.readExchangeDom();

        if (activeSubTab === "debug") {
            return `
                <div class="th-panel">
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
                        <div class="th-panel-title" style="margin:0">Debug Log (${this.debugLog.length})</div>
                        <button type="button" class="th-btn th-btn-ghost th-btn-xs" data-tool-action="clear-debug">Limpar</button>
                    </div>
                    ${this.debugLog.length === 0
                        ? `<p class="th-muted">Sem eventos registados.</p>`
                        : `<pre class="th-textarea th-mono" style="margin:0;white-space:pre-wrap">${escapeHtml(this.debugLog.join("\n"))}</pre>`}
                </div>
            `;
        }

        if (activeSubTab === "ritmo") {
            return `
                <div class="th-panel">
                    <div class="th-panel-title">Ritmo &amp; Descanso Diário</div>
                    <div class="th-form-grid th-grid-3">
                        <label class="th-field">
                            <span>Agressividade (ler taxas a cada)</span>
                            <select class="th-input" data-cfg="aggressivenessSec">
                                <option value="20" ${cfg.aggressivenessSec === 20 ? "selected" : ""}>Conservadora (20s)</option>
                                <option value="10" ${cfg.aggressivenessSec === 10 ? "selected" : ""}>Normal (10s)</option>
                                <option value="5" ${cfg.aggressivenessSec === 5 ? "selected" : ""}>Rápida (5s)</option>
                            </select>
                        </label>
                        <label class="th-field"><span>Pausar às (hora 0–23)</span><input class="th-input th-mono" type="number" min="0" max="23" data-cfg="restStartHour" value="${cfg.restStartHour}"></label>
                        <label class="th-field"><span>Voltar às (hora 0–23)</span><input class="th-input th-mono" type="number" min="0" max="23" data-cfg="restEndHour" value="${cfg.restEndHour}"></label>
                    </div>
                    <div class="th-check-row">
                        <label class="th-check"><input type="checkbox" data-cfg="dailyRestEnabled" ${cfg.dailyRestEnabled ? "checked" : ""}><span>Ativar descanso diário automático</span></label>
                    </div>
                </div>
            `;
        }

        return `
            <div class="th-kpi-row">
                <div class="th-mini-stat"><span class="th-mini-label">Madeira (Taxa / Stock)</span><strong class="th-mini-val th-mono" style="color:var(--th-wood)">${snap.wood.rate || "—"} / ${snap.wood.stock.toLocaleString()}</strong></div>
                <div class="th-mini-stat"><span class="th-mini-label">Argila (Taxa / Stock)</span><strong class="th-mini-val th-mono" style="color:var(--th-clay)">${snap.stone.rate || "—"} / ${snap.stone.stock.toLocaleString()}</strong></div>
                <div class="th-mini-stat"><span class="th-mini-label">Ferro (Taxa / Stock)</span><strong class="th-mini-val th-mono" style="color:var(--th-iron)">${snap.iron.rate || "—"} / ${snap.iron.stock.toLocaleString()}</strong></div>
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Modo nesta Aldeia</div>
                <div class="th-chips" style="margin-bottom:12px">
                    <button type="button" class="th-chip ${cfg.mode === "off" ? "is-active" : ""}" data-tool-action="set-mode" data-mode="off">Desativada</button>
                    <button type="button" class="th-chip ${cfg.mode === "buy" ? "is-active" : ""}" data-tool-action="set-mode" data-mode="buy">Compra Automática</button>
                    <button type="button" class="th-chip ${cfg.mode === "sell" ? "is-active" : ""}" data-tool-action="set-mode" data-mode="sell">Venda Automática</button>
                </div>

                <div class="th-form-grid">
                    <div>
                        <div class="th-panel-title">Configurações de Compra</div>
                        <div class="th-inline-controls" style="margin-bottom:8px">
                            <label class="th-check"><input type="checkbox" data-cfg="buyWood" ${cfg.buyWood ? "checked" : ""}><span>Madeira</span></label>
                            <label class="th-check"><input type="checkbox" data-cfg="buyStone" ${cfg.buyStone ? "checked" : ""}><span>Argila</span></label>
                            <label class="th-check"><input type="checkbox" data-cfg="buyIron" ${cfg.buyIron ? "checked" : ""}><span>Ferro</span></label>
                        </div>
                        <div class="th-form-grid th-grid-3">
                            <label class="th-field"><span>Taxa Mín. M</span><input class="th-input th-mono" type="number" min="1" data-cfg="minRateWood" value="${cfg.minRateWood}"></label>
                            <label class="th-field"><span>Taxa Mín. A</span><input class="th-input th-mono" type="number" min="1" data-cfg="minRateStone" value="${cfg.minRateStone}"></label>
                            <label class="th-field"><span>Taxa Mín. F</span><input class="th-input th-mono" type="number" min="1" data-cfg="minRateIron" value="${cfg.minRateIron}"></label>
                            <label class="th-field"><span>Fração</span><input class="th-input th-mono" type="number" min="100" step="100" data-cfg="buyChunk" value="${cfg.buyChunk}"></label>
                            <label class="th-field"><span>Limite (% arm.)</span><input class="th-input th-mono" type="number" min="10" max="100" data-cfg="buyLimitVal" value="${cfg.buyLimitVal}"></label>
                            <label class="th-field"><span>Stock mín.</span><input class="th-input th-mono" type="number" min="0" data-cfg="minStock" value="${cfg.minStock}"></label>
                        </div>
                    </div>

                    <div>
                        <div class="th-panel-title">Configurações de Venda</div>
                        <div class="th-inline-controls" style="margin-bottom:8px">
                            <label class="th-check"><input type="checkbox" data-cfg="sellWood" ${cfg.sellWood ? "checked" : ""}><span>Madeira</span></label>
                            <label class="th-check"><input type="checkbox" data-cfg="sellStone" ${cfg.sellStone ? "checked" : ""}><span>Argila</span></label>
                            <label class="th-check"><input type="checkbox" data-cfg="sellIron" ${cfg.sellIron ? "checked" : ""}><span>Ferro</span></label>
                        </div>
                        <div class="th-form-grid th-grid-3">
                            <label class="th-field"><span>Taxa Máx. M</span><input class="th-input th-mono" type="number" min="0" data-cfg="maxRateWood" value="${cfg.maxRateWood}"></label>
                            <label class="th-field"><span>Taxa Máx. A</span><input class="th-input th-mono" type="number" min="0" data-cfg="maxRateStone" value="${cfg.maxRateStone}"></label>
                            <label class="th-field"><span>Taxa Máx. F</span><input class="th-input th-mono" type="number" min="0" data-cfg="maxRateIron" value="${cfg.maxRateIron}"></label>
                            <label class="th-field"><span>Fração</span><input class="th-input th-mono" type="number" min="100" step="100" data-cfg="sellChunk" value="${cfg.sellChunk}"></label>
                            <label class="th-field"><span>Reservar M</span><input class="th-input th-mono" type="number" min="0" data-cfg="sellReserveWood" value="${cfg.sellReserveWood}"></label>
                            <label class="th-field"><span>Reservar A/F</span><input class="th-input th-mono" type="number" min="0" data-cfg="sellReserveStone" value="${cfg.sellReserveStone}"></label>
                        </div>
                        <div class="th-check-row">
                            <label class="th-check"><input type="checkbox" data-cfg="progressiveSell" ${cfg.progressiveSell ? "checked" : ""}><span>Venda progressiva (vende mais quando a taxa cai muito)</span></label>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    public onAction(action: string, target: HTMLElement): void {
        if (action === "set-mode" && target.dataset.mode) {
            Store.setToolConfig(this.id, { mode: target.dataset.mode as PremiumExchangeConfig["mode"] });
        } else if (action === "clear-debug") {
            this.debugLog = [];
        }
    }

    public onChange(target: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement): void {
        const key = target.dataset.cfg;
        if (!key) return;
        const val = target instanceof HTMLInputElement && target.type === "checkbox"
            ? target.checked
            : target instanceof HTMLInputElement && target.type === "number" || key === "aggressivenessSec"
                ? Number(target.value)
                : target.value;
        Store.setToolConfig(this.id, { [key]: val });
    }
}
