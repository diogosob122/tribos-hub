import { HubTool, ToolRuntimeInfo, ToolSubTab } from "../core/types";
import { Store } from "../core/Store";
import { ActivityLog } from "../core/ActivityLog";
import { GameSelectors } from "../core/GameSelectors";
import { CaptchaGuard } from "../core/CaptchaGuard";
import { EventBus } from "../core/EventBus";
import { GameData } from "../modules/game/GameData";
import { UnitId, renderUnitIcon } from "../game/UnitDatabase";
import { ICONS } from "../ui/icons";
import { escapeHtml } from "../ui/escapeHtml";

const UNITS: Array<[UnitId, string, "barracks" | "stable" | "garage"]> = [
    ["spear", "Lanceiro", "barracks"],
    ["sword", "Espadachim", "barracks"],
    ["axe", "Bárbaro", "barracks"],
    ["archer", "Arqueiro", "barracks"],
    ["spy", "Batedor", "stable"],
    ["light", "Cav. Leve", "stable"],
    ["marcher", "Arq. a Cavalo", "stable"],
    ["heavy", "Cav. Pesada", "stable"],
    ["ram", "Aríete", "garage"],
    ["catapult", "Catapulta", "garage"]
];

const RECRUIT_PRESETS: Array<{ id: string; name: string; units: Record<string, number> }> = [
    { id: "classic_start", name: "Início Clássico (Lan+Esp+CL)", units: { spear: 5, sword: 5, light: 3 } },
    { id: "off_full", name: "Ataque (Bár+CL+Arí)", units: { axe: 20, light: 10, ram: 2 } },
    { id: "def_full", name: "Defesa (Lan+Esp+CP)", units: { spear: 15, sword: 15, heavy: 3 } },
    { id: "fast_hc", name: "Snipe Rápido (CP)", units: { heavy: 5 } }
];

interface RecruitConfig extends Record<string, unknown> {
    mode: "normal" | "mass";
    intervalSec: number;
    reservePop: number;
    reserveWood: number;
    reserveStone: number;
    reserveIron: number;
    maxPerOrderBarracks: number;
    maxPerOrderStable: number;
    maxPerOrderGarage: number;
    maxQueuePerBuilding: number;
    autoResearch: boolean;
    units: Record<string, number>;
}

const DEFAULTS: RecruitConfig = {
    mode: "normal",
    intervalSec: 45,
    reservePop: 100,
    reserveWood: 0,
    reserveStone: 0,
    reserveIron: 0,
    maxPerOrderBarracks: 10,
    maxPerOrderStable: 5,
    maxPerOrderGarage: 2,
    maxQueuePerBuilding: 2,
    autoResearch: false,
    units: {
        spear: 5, sword: 5, axe: 0, archer: 0, spy: 0,
        light: 3, marcher: 0, heavy: 0, ram: 0, catapult: 0
    }
};

/**
 * FASE 3 — Recrutamento Normal & Em Massa:
 * - Limites por pedido separados (Quartel / Estábulo / Oficina) + fila máxima
 * - Reserva de recursos (Madeira/Argila/Ferro) e População livre
 * - Modelos prontos (Início Clássico, Full Ataque, Full Defesa, CP)
 * - Suporte a `screen=train&mode=mass` (Recrutamento em Massa)
 */
export class RecruitTool implements HubTool {
    public readonly id = "recruit";
    public readonly name = "Recrutamento";
    public readonly shortDesc = "Recrutamento contínuo Normal e Em Massa com reservas de recursos/população e limites por edifício.";
    public readonly category = "inicio" as const;
    public readonly screenLabel = "Recrutar / Em massa";
    public readonly targetScreen = { screen: "train" };
    public readonly accent = "#06b6d4";
    public readonly icon = ICONS.users;

    private running = false;
    private nextRunAt = 0;
    private lastRunAt: number | null = null;
    private submitTimer: number | null = null;
    private cycles = 0;
    private statusText = "Pronto";

    private getConfig(): RecruitConfig {
        const cfg = Store.getToolConfig<RecruitConfig>(this.id, DEFAULTS);
        return {
            ...DEFAULTS,
            ...cfg,
            intervalSec: Math.max(15, Number(cfg.intervalSec) || 45),
            reservePop: Math.max(0, Number(cfg.reservePop) || 0),
            units: { ...DEFAULTS.units, ...(cfg.units ?? {}) }
        };
    }

    public matchesScreen(screen: string): boolean {
        return screen === "train" || screen === "barracks" || screen === "stable" || screen === "garage";
    }

    public getSubTabs(): ToolSubTab[] {
        return [
            { id: "tropas", label: "Tropas & Modelos", icon: ICONS.users },
            { id: "opcoes", label: "Limites & Reservas", icon: ICONS.sliders }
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
        if (this.submitTimer !== null) {
            window.clearTimeout(this.submitTimer);
            this.submitTimer = null;
        }
        this.statusText = "Desligado";
    }

    public onTick(now: number): void {
        if (!this.running || now < this.nextRunAt) return;
        const cfg = this.getConfig();
        this.executeRecruit(cfg);
        this.nextRunAt = now + Math.max(15, cfg.intervalSec) * 1000;
    }

    public executeNow(): void {
        this.executeRecruit(this.getConfig());
    }

    private capForBuilding(building: "barracks" | "stable" | "garage", cfg: RecruitConfig): number {
        if (building === "barracks") return cfg.maxPerOrderBarracks > 0 ? cfg.maxPerOrderBarracks : Infinity;
        if (building === "stable") return cfg.maxPerOrderStable > 0 ? cfg.maxPerOrderStable : Infinity;
        return cfg.maxPerOrderGarage > 0 ? cfg.maxPerOrderGarage : Infinity;
    }

    private executeRecruit(cfg: RecruitConfig): void {
        if (CaptchaGuard.check()) return;

        // Verificar reservas de população e recursos
        if (GameData.popMax > 0 && GameData.popMax - GameData.pop <= cfg.reservePop) {
            this.statusText = `Pausado (reserva de ${cfg.reservePop} pop.)`;
            return;
        }
        if (
            GameData.wood < cfg.reserveWood ||
            GameData.stone < cfg.reserveStone ||
            GameData.iron < cfg.reserveIron
        ) {
            this.statusText = "Pausado (abaixo da reserva de recursos)";
            return;
        }

        const isMass = new URLSearchParams(window.location.search).get("mode") === "mass";
        if (isMass) {
            this.executeMassRecruit(cfg);
            return;
        }

        // Verificar limite de pedidos já na fila
        const queueRows = document.querySelectorAll("#trainqueue_wrap_barracks tr.sortable_row, #trainqueue_wrap_stable tr.sortable_row, .trainqueue_wrap tr.sortable_row").length;
        if (cfg.maxQueuePerBuilding > 0 && queueRows >= cfg.maxQueuePerBuilding * 3) {
            this.statusText = `Fila cheia (${queueRows} pedidos)`;
            return;
        }

        const form = document.getElementById("train_form") ?? document;
        let filled = 0;
        for (const [unit, , bld] of UNITS) {
            const rawQty = Number(cfg.units[unit]) || 0;
            if (rawQty <= 0) continue;
            const capped = Math.min(rawQty, this.capForBuilding(bld, cfg));
            if (capped <= 0) continue;
            const input = form.querySelector<HTMLInputElement>(`input[name='${unit}']`);
            if (input && !input.disabled) {
                input.value = String(capped);
                input.dispatchEvent(new Event("input", { bubbles: true }));
                input.dispatchEvent(new Event("change", { bubbles: true }));
                filled++;
            }
        }
        if (filled === 0) {
            this.statusText = "Sem campos disponíveis";
            return;
        }

        if (this.submitTimer !== null) window.clearTimeout(this.submitTimer);
        this.submitTimer = window.setTimeout(() => {
            this.submitTimer = null;
            if (!this.running || CaptchaGuard.check()) return;
            const submit = GameSelectors.getTrainSubmitBtn();
            if (submit) {
                submit.click();
                this.cycles++;
                this.lastRunAt = Date.now();
                this.statusText = `Ciclo #${this.cycles} enviado`;
                ActivityLog.add(this.id, this.name, `Recrutamento submetido (${filled} unidades).`, "success");
            }
        }, 850);
    }

    private executeMassRecruit(cfg: RecruitConfig): void {
        const table = document.querySelector<HTMLTableElement>("#mass_train_table");
        if (!table) {
            this.statusText = "Tabela de recrutamento em massa não encontrada";
            return;
        }
        let filled = 0;
        table.querySelectorAll<HTMLTableRowElement>("tbody tr").forEach(row => {
            for (const [unit, , bld] of UNITS) {
                const rawQty = Number(cfg.units[unit]) || 0;
                if (rawQty <= 0) continue;
                const inp = row.querySelector<HTMLInputElement>(`input[name$='[${unit}]']`);
                if (!inp || inp.disabled) continue;
                const capped = Math.min(rawQty, this.capForBuilding(bld, cfg));
                inp.value = String(capped);
                inp.dispatchEvent(new Event("input", { bubbles: true }));
                filled++;
            }
        });
        if (filled > 0) {
            const btn = document.querySelector<HTMLInputElement>("input.btn-recruit[type='submit'], input[type='submit'][value]");
            btn?.click();
            this.cycles++;
            this.lastRunAt = Date.now();
            this.statusText = `Em massa: ${filled} entradas preenchidas`;
            ActivityLog.add(this.id, this.name, `Recrutamento em massa submetido (${filled} células).`, "success");
        }
    }

    public getRuntimeInfo(): ToolRuntimeInfo {
        const cfg = this.getConfig();
        const sec = this.running && this.nextRunAt > 0 ? Math.max(0, Math.round((this.nextRunAt - Date.now()) / 1000)) : null;
        return {
            running: this.running,
            statusText: this.running ? this.statusText : "Desligado",
            countdownSec: sec,
            intervalSec: Math.max(15, cfg.intervalSec),
            nextRunAt: this.running ? this.nextRunAt : null,
            lastRunAt: this.lastRunAt,
            canExecuteNow: true
        };
    }

    public renderTab(activeSubTab = "tropas"): string {
        const cfg = this.getConfig();
        if (activeSubTab === "opcoes") {
            return `
                <div class="th-panel">
                    <div class="th-panel-title">Limites por Pedido &amp; Reservas por Aldeia</div>
                    <div class="th-form-grid th-grid-3">
                        <label class="th-field"><span>Máx./pedido — Quartel</span><input class="th-input th-mono" type="number" min="0" max="500" data-cfg="maxPerOrderBarracks" value="${cfg.maxPerOrderBarracks}"></label>
                        <label class="th-field"><span>Máx./pedido — Estábulo</span><input class="th-input th-mono" type="number" min="0" max="500" data-cfg="maxPerOrderStable" value="${cfg.maxPerOrderStable}"></label>
                        <label class="th-field"><span>Máx./pedido — Oficina</span><input class="th-input th-mono" type="number" min="0" max="200" data-cfg="maxPerOrderGarage" value="${cfg.maxPerOrderGarage}"></label>
                        <label class="th-field"><span>Pedidos máx. na fila / edifício</span><input class="th-input th-mono" type="number" min="0" max="10" data-cfg="maxQueuePerBuilding" value="${cfg.maxQueuePerBuilding}"></label>
                        <label class="th-field"><span>Intervalo entre ciclos (seg)</span><input class="th-input th-mono" type="number" min="15" max="3600" data-cfg="intervalSec" value="${cfg.intervalSec}"></label>
                        <label class="th-field"><span>Reservar população livre</span><input class="th-input th-mono" type="number" min="0" max="10000" data-cfg="reservePop" value="${cfg.reservePop}"></label>
                        <label class="th-field"><span>Reservar Madeira</span><input class="th-input th-mono" type="number" min="0" max="400000" data-cfg="reserveWood" value="${cfg.reserveWood}"></label>
                        <label class="th-field"><span>Reservar Argila</span><input class="th-input th-mono" type="number" min="0" max="400000" data-cfg="reserveStone" value="${cfg.reserveStone}"></label>
                        <label class="th-field"><span>Reservar Ferro</span><input class="th-input th-mono" type="number" min="0" max="400000" data-cfg="reserveIron" value="${cfg.reserveIron}"></label>
                    </div>
                </div>
            `;
        }

        const freePop = Math.max(0, GameData.popMax - GameData.pop);
        return `
            <div class="th-panel">
                <div class="th-panel-title">Modelos Prontos &amp; Tropas por Lote (Pop. livre: ${freePop})</div>
                <div class="th-chips" style="margin-bottom:12px">
                    ${RECRUIT_PRESETS.map(pr => `
                        <button type="button" class="th-chip" data-tool-action="apply-preset" data-preset="${pr.id}">${escapeHtml(pr.name)}</button>
                    `).join("")}
                </div>
                <div class="th-table-wrap">
                    <table class="th-table">
                        <thead>
                            <tr>${UNITS.map(([id, label]) => `<th class="th-center" title="${label}">${renderUnitIcon(id, 18)}</th>`).join("")}</tr>
                        </thead>
                        <tbody>
                            <tr>
                                ${UNITS.map(([id]) => `
                                    <td class="th-center">
                                        <input class="th-unit-input" type="number" min="0" max="5000" data-unit="${id}" value="${cfg.units[id] ?? 0}">
                                    </td>
                                `).join("")}
                            </tr>
                        </tbody>
                    </table>
                </div>
                <div class="th-btn-row">
                    <button class="th-btn th-btn-primary" type="button" data-tool-action="run-now">Recrutar agora</button>
                    <button class="th-btn th-btn-ghost" type="button" data-tool-action="clear-units">Zerar unidades</button>
                </div>
            </div>
        `;
    }

    public onAction(action: string, target: HTMLElement): void {
        if (action === "run-now") {
            this.executeRecruit(this.getConfig());
        } else if (action === "clear-units") {
            Store.setToolConfig(this.id, { units: Object.fromEntries(UNITS.map(([k]) => [k, 0])) });
        } else if (action === "apply-preset" && target.dataset.preset) {
            const preset = RECRUIT_PRESETS.find(p => p.id === target.dataset.preset);
            if (!preset) return;
            const nextUnits = Object.fromEntries(UNITS.map(([k]) => [k, preset.units[k] ?? 0]));
            Store.setToolConfig(this.id, { units: nextUnits });
            EventBus.emit("toast:show", { message: `Modelo "${preset.name}" aplicado!`, level: "success" });
        }
    }

    public onChange(target: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement): void {
        const key = target.dataset.cfg;
        if (key) {
            const val = target instanceof HTMLInputElement && target.type === "checkbox"
                ? target.checked
                : Math.max(0, Number(target.value) || 0);
            Store.setToolConfig(this.id, { [key]: val });
            return;
        }
        const unit = target.dataset.unit;
        if (!unit) return;
        const cfg = this.getConfig();
        cfg.units[unit] = Math.max(0, Number(target.value) || 0);
        Store.setToolConfig(this.id, { units: cfg.units });
    }
}
