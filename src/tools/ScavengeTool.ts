import { HubTool, ToolRuntimeInfo, ToolSubTab } from "../core/types";
import { Store } from "../core/Store";
import { ActivityLog } from "../core/ActivityLog";
import { CaptchaGuard } from "../core/CaptchaGuard";
import { TroopReservationLedger } from "../core/TroopReservationLedger";
import { GameData } from "../modules/game/GameData";
import { UnitId, renderUnitIcon } from "../game/UnitDatabase";
import { ICONS } from "../ui/icons";

const OPTIMAL_WEIGHTS = [15, 6, 3, 2];
const SCAVENGE_UNITS: UnitId[] = ["spear", "sword", "axe", "archer", "light", "marcher", "heavy"];

interface ScavengeConfig extends Record<string, unknown> {
    strategy: "optimal" | "highest_first" | "single";
    preferredOption: number;
    enabledTiers: number[];
    enabledUnits: UnitId[];
    reserves: Partial<Record<UnitId, number>>;
    autoUnlock: boolean;
    skipUnderAttack: boolean;
    respectScheduled: boolean;
    pauseWindowEnabled: boolean;
    pauseStartHour: number;
    pauseEndHour: number;
    intervalSec: number;
}

const DEFAULTS: ScavengeConfig = {
    strategy: "optimal",
    preferredOption: 4,
    enabledTiers: [1, 2, 3, 4],
    enabledUnits: ["spear", "sword"],
    reserves: { spear: 0, sword: 0, axe: 0, archer: 0, light: 0, marcher: 0, heavy: 0 },
    autoUnlock: true,
    skipUnderAttack: true,
    respectScheduled: true,
    pauseWindowEnabled: false,
    pauseStartHour: 0,
    pauseEndHour: 6,
    intervalSec: 120
};

export function splitUnitsOptimal(available: number, activeTierIndices: number[]): Map<number, number> {
    const map = new Map<number, number>();
    if (available <= 0 || activeTierIndices.length === 0) return map;
    const totalWeight = activeTierIndices.reduce((acc, idx) => acc + (OPTIMAL_WEIGHTS[idx] ?? 1), 0);
    let remaining = available;
    activeTierIndices.forEach((tierIdx, pos) => {
        if (pos === activeTierIndices.length - 1) {
            map.set(tierIdx, Math.max(0, remaining));
        } else {
            const share = Math.floor((available * (OPTIMAL_WEIGHTS[tierIdx] ?? 1)) / totalWeight);
            map.set(tierIdx, share);
            remaining -= share;
        }
    });
    return map;
}

/**
 * FASE 3 — Coleta Ótima (Individual & Em Massa):
 * - Auto-desbloqueio de níveis de coleta
 * - Reserva por unidade + respeito total ao `TroopReservationLedger`
 * - Pular quando aldeia sob ataque + janela de pausa por horário
 * - Seleção de categorias (1, 2, 3, 4) e 3 estratégias (Ótima 15:6:3:2, Maiores primeiro, Nível único)
 */
export class ScavengeTool implements HubTool {
    public readonly id = "scavenge";
    public readonly name = "Coleta Ótima";
    public readonly shortDesc = "Coleta individual e em massa no rácio ótimo (15:6:3:2) com auto-desbloqueio, reservas e pausas.";
    public readonly category = "inicio" as const;
    public readonly screenLabel = "Praça > Coleta";
    public readonly targetScreen = { screen: "place", mode: "scavenge" };
    public readonly accent = "#14b8a6";
    public readonly icon = ICONS.compass;

    private running = false;
    private nextCheckAt = 0;
    private lastRunAt: number | null = null;
    private timers: number[] = [];
    private dispatches = 0;
    private statusText = "Pronto";

    private getConfig(): ScavengeConfig {
        const raw = Store.getToolConfig<ScavengeConfig>(this.id, DEFAULTS);
        return {
            ...DEFAULTS,
            ...raw,
            enabledTiers: Array.isArray(raw.enabledTiers) && raw.enabledTiers.length > 0 ? raw.enabledTiers : [1, 2, 3, 4],
            enabledUnits: Array.isArray(raw.enabledUnits) ? raw.enabledUnits : DEFAULTS.enabledUnits,
            reserves: { ...DEFAULTS.reserves, ...(raw.reserves ?? {}) }
        };
    }

    public matchesScreen(screen: string, mode: string): boolean {
        return screen === "place" && (mode === "scavenge" || mode === "scavenge_mass");
    }

    public getSubTabs(): ToolSubTab[] {
        return [
            { id: "tropas", label: "Coleta & Tropas", icon: ICONS.compass },
            { id: "regras", label: "Segurança & Pausas", icon: ICONS.clock }
        ];
    }

    public onEnable(): void {
        this.running = true;
        this.nextCheckAt = Date.now() + 2000;
        this.statusText = "A verificar coletas";
    }

    public onDisable(): void {
        this.running = false;
        this.nextCheckAt = 0;
        this.timers.forEach(t => window.clearTimeout(t));
        this.timers = [];
        this.statusText = "Desligado";
    }

    public onTick(now: number): void {
        if (!this.running || now < this.nextCheckAt) return;
        this.tryDispatch(this.getConfig());
        this.nextCheckAt = now + Math.max(30, Number(this.getConfig().intervalSec) || 120) * 1000;
    }

    public executeNow(): void {
        this.tryDispatch(this.getConfig());
    }

    private isInPauseWindow(cfg: ScavengeConfig): boolean {
        if (!cfg.pauseWindowEnabled) return false;
        const h = new Date().getHours();
        if (cfg.pauseStartHour === cfg.pauseEndHour) return false;
        if (cfg.pauseStartHour < cfg.pauseEndHour) return h >= cfg.pauseStartHour && h < cfg.pauseEndHour;
        return h >= cfg.pauseStartHour || h < cfg.pauseEndHour;
    }

    private readFreeUnits(cfg: ScavengeConfig): Partial<Record<UnitId, number>> {
        const raw: Record<string, number> = {};
        for (const u of SCAVENGE_UNITS) {
            const availEl = document.querySelector<HTMLElement>(`a.units-entry-all[data-unit='${u}']`);
            raw[u] = availEl ? parseInt(availEl.textContent?.replace(/\D/g, "") ?? "0", 10) : 0;
        }

        const afterLedger =
            cfg.respectScheduled && Store.load().respectTroopReservations && GameData.villageId
                ? TroopReservationLedger.getAvailableAfterReservations(GameData.villageId, raw)
                : raw;

        const out: Partial<Record<UnitId, number>> = {};
        for (const u of SCAVENGE_UNITS) {
            if (!cfg.enabledUnits.includes(u)) {
                out[u] = 0;
                continue;
            }
            const reserve = Math.max(0, Math.floor(cfg.reserves[u] ?? 0));
            out[u] = Math.max(0, (afterLedger[u] ?? 0) - reserve);
        }
        return out;
    }

    private setUnitInput(name: UnitId, qty: number): void {
        const input = document.querySelector<HTMLInputElement>(`input.unitsInput[name='${name}']`);
        if (!input) return;
        input.value = qty > 0 ? String(qty) : "";
        input.dispatchEvent(new Event("input", { bubbles: true }));
        input.dispatchEvent(new Event("change", { bubbles: true }));
    }

    private tryDispatch(cfg: ScavengeConfig): void {
        if (CaptchaGuard.check()) return;
        if (cfg.skipUnderAttack && GameData.incomings > 0) {
            this.statusText = "Pausada (ataques a chegar)";
            return;
        }
        if (this.isInPauseWindow(cfg)) {
            this.statusText = `Em pausa programada (${cfg.pauseStartHour}h–${cfg.pauseEndHour}h)`;
            return;
        }

        // Auto-desbloquear níveis de coleta disponíveis
        if (cfg.autoUnlock) {
            const unlockBtn = document.querySelector<HTMLElement>(".unlock-button:not(.btn-disabled)");
            if (unlockBtn && unlockBtn.offsetParent !== null) {
                unlockBtn.click();
                this.statusText = "A desbloquear nível de coleta...";
                ActivityLog.add(this.id, this.name, "Desbloqueio automático de nível de coleta acionado.", "success");
                return;
            }
        }

        const optionContainers = Array.from(document.querySelectorAll<HTMLElement>(".scavenge-option"));
        const freeButtons = optionContainers
            .map((el, idx) => ({ idx, btn: el.querySelector<HTMLAnchorElement>(".free_send_button:not(.btn-disabled)") }))
            .filter((x): x is { idx: number; btn: HTMLAnchorElement } =>
                Boolean(x.btn) && cfg.enabledTiers.includes(x.idx + 1)
            );

        if (freeButtons.length === 0) {
            this.statusText = "Todas as coletas ativas em curso";
            return;
        }

        const avail = this.readFreeUnits(cfg);
        const totalAvail = Object.values(avail).reduce((s, n) => s + (n ?? 0), 0);
        if (totalAvail <= 0) {
            this.statusText = "Sem tropas livres (respeitando reservas)";
            return;
        }

        if (cfg.strategy === "single" || cfg.strategy === "highest_first") {
            const target = cfg.strategy === "highest_first"
                ? freeButtons[freeButtons.length - 1]
                : (freeButtons.find(b => b.idx + 1 === cfg.preferredOption) ?? freeButtons[freeButtons.length - 1]);
            for (const u of SCAVENGE_UNITS) this.setUnitInput(u, avail[u] ?? 0);
            const tid = window.setTimeout(() => {
                if (CaptchaGuard.check()) return;
                target.btn.click();
                this.dispatches++;
                this.lastRunAt = Date.now();
                this.statusText = `Coleta #${target.idx + 1} enviada`;
                ActivityLog.add(this.id, this.name, `Coleta nível ${target.idx + 1} despachada.`, "success");
            }, 600);
            this.timers.push(tid);
            return;
        }

        const indices = freeButtons.map(b => b.idx);
        const splits = new Map<UnitId, Map<number, number>>();
        for (const u of SCAVENGE_UNITS) {
            splits.set(u, splitUnitsOptimal(avail[u] ?? 0, indices));
        }

        freeButtons.forEach((slot, step) => {
            const tid = window.setTimeout(() => {
                if (CaptchaGuard.check()) return;
                for (const u of SCAVENGE_UNITS) {
                    this.setUnitInput(u, splits.get(u)?.get(slot.idx) ?? 0);
                }
                slot.btn.click();
                this.dispatches++;
                this.lastRunAt = Date.now();
                this.statusText = `Ótima: coleta ${slot.idx + 1} enviada`;
                ActivityLog.add(this.id, this.name, `Coleta ótima nível ${slot.idx + 1} enviada.`, "success");
            }, step * 950 + 350);
            this.timers.push(tid);
        });
    }

    public getRuntimeInfo(): ToolRuntimeInfo {
        const cfg = this.getConfig();
        const sec = this.running && this.nextCheckAt > 0 ? Math.max(0, Math.round((this.nextCheckAt - Date.now()) / 1000)) : null;
        return {
            running: this.running,
            statusText: this.running ? this.statusText : "Desligado",
            badge: this.dispatches > 0 ? this.dispatches : undefined,
            countdownSec: sec,
            intervalSec: Math.max(30, cfg.intervalSec),
            nextRunAt: this.running ? this.nextCheckAt : null,
            lastRunAt: this.lastRunAt,
            canExecuteNow: true
        };
    }

    public renderTab(activeSubTab = "tropas"): string {
        const cfg = this.getConfig();
        if (activeSubTab === "regras") {
            return `
                <div class="th-panel">
                    <div class="th-panel-title">Segurança, Comandos Agendados &amp; Pausa Programada</div>
                    <div class="th-check-row" style="margin-top:0;margin-bottom:12px">
                        <label class="th-check"><input type="checkbox" data-cfg="autoUnlock" ${cfg.autoUnlock ? "checked" : ""}><span>Desbloquear níveis de coleta automaticamente</span></label>
                        <label class="th-check"><input type="checkbox" data-cfg="respectScheduled" ${cfg.respectScheduled ? "checked" : ""}><span>Respeitar Livro de Reservas (não envia tropas de Snipe/Desvio/OP)</span></label>
                        <label class="th-check"><input type="checkbox" data-cfg="skipUnderAttack" ${cfg.skipUnderAttack ? "checked" : ""}><span>Pular coleta quando houver ataques a chegar</span></label>
                        <label class="th-check"><input type="checkbox" data-cfg="pauseWindowEnabled" ${cfg.pauseWindowEnabled ? "checked" : ""}><span>Ativar janela de pausa diária</span></label>
                    </div>
                    <div class="th-form-grid">
                        <label class="th-field"><span>Pausar a partir das (hora 0–23)</span><input class="th-input th-mono" type="number" min="0" max="23" data-cfg="pauseStartHour" value="${cfg.pauseStartHour}"></label>
                        <label class="th-field"><span>Retomar às (hora 0–23)</span><input class="th-input th-mono" type="number" min="0" max="23" data-cfg="pauseEndHour" value="${cfg.pauseEndHour}"></label>
                    </div>
                </div>
            `;
        }

        return `
            <div class="th-panel">
                <div class="th-panel-title">Estratégia &amp; Categorias Ativas</div>
                <div class="th-form-grid">
                    <label class="th-field">
                        <span>Distribuição</span>
                        <select class="th-input" data-cfg="strategy">
                            <option value="optimal" ${cfg.strategy === "optimal" ? "selected" : ""}>Equilibrada Ótima (15:6:3:2 nos 4 níveis)</option>
                            <option value="highest_first" ${cfg.strategy === "highest_first" ? "selected" : ""}>Maiores níveis primeiro</option>
                            <option value="single" ${cfg.strategy === "single" ? "selected" : ""}>Nível único preferencial</option>
                        </select>
                    </label>
                    <label class="th-field">
                        <span>Intervalo de verificação (segundos)</span>
                        <input class="th-input th-mono" type="number" min="30" max="1800" data-cfg="intervalSec" value="${cfg.intervalSec}">
                    </label>
                </div>

                <div style="margin-top:12px">
                    <span class="th-field" style="margin-bottom:6px">Categorias permitidas</span>
                    <div class="th-chips" style="margin-bottom:0">
                        ${[1, 2, 3, 4].map(tier => `
                            <button type="button" class="th-chip ${cfg.enabledTiers.includes(tier) ? "is-active" : ""}" data-tool-action="toggle-tier" data-tier="${tier}">
                                Nível ${tier}
                            </button>
                        `).join("")}
                    </div>
                </div>

                <div class="th-divider"></div>
                <div class="th-panel-title">Tropas Permitidas &amp; Reserva ("Fica na aldeia")</div>
                <div class="th-table-wrap">
                    <table class="th-table">
                        <thead><tr><th></th>${SCAVENGE_UNITS.map(u => `<th class="th-center">${renderUnitIcon(u, 18)}</th>`).join("")}</tr></thead>
                        <tbody>
                            <tr>
                                <td><strong>Usar</strong></td>
                                ${SCAVENGE_UNITS.map(u => `<td class="th-center"><input type="checkbox" data-scav-use="${u}" ${cfg.enabledUnits.includes(u) ? "checked" : ""}></td>`).join("")}
                            </tr>
                            <tr>
                                <td>Fica na aldeia</td>
                                ${SCAVENGE_UNITS.map(u => `<td class="th-center"><input class="th-unit-input" type="number" min="0" data-scav-res="${u}" value="${cfg.reserves[u] ?? 0}"></td>`).join("")}
                            </tr>
                        </tbody>
                    </table>
                </div>
                <div class="th-btn-row">
                    <button class="th-btn th-btn-primary" type="button" data-tool-action="dispatch-now">Enviar coleta agora</button>
                </div>
            </div>
        `;
    }

    public onAction(action: string, target: HTMLElement): void {
        if (action === "dispatch-now") {
            this.tryDispatch(this.getConfig());
        } else if (action === "toggle-tier") {
            const tier = Number(target.dataset.tier);
            if (!Number.isInteger(tier)) return;
            const cfg = this.getConfig();
            const set = new Set(cfg.enabledTiers);
            if (set.has(tier) && set.size > 1) set.delete(tier);
            else set.add(tier);
            Store.setToolConfig(this.id, { enabledTiers: Array.from(set).sort() });
        }
    }

    public onChange(target: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement): void {
        const cfg = this.getConfig();
        if (target.dataset.scavUse && target instanceof HTMLInputElement) {
            const u = target.dataset.scavUse as UnitId;
            const set = new Set(cfg.enabledUnits);
            if (target.checked) set.add(u);
            else set.delete(u);
            Store.setToolConfig(this.id, { enabledUnits: Array.from(set) });
            return;
        }
        if (target.dataset.scavRes) {
            const u = target.dataset.scavRes as UnitId;
            Store.setToolConfig(this.id, {
                reserves: { ...cfg.reserves, [u]: Math.max(0, Math.floor(Number(target.value) || 0)) }
            });
            return;
        }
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
