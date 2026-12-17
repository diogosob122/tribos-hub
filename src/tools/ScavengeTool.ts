import { HubTool, ToolRuntimeInfo } from "../core/types";
import { Store } from "../core/Store";
import { ActivityLog } from "../core/ActivityLog";
import { CaptchaGuard } from "../core/CaptchaGuard";
import { ICONS } from "../ui/icons";

/** Rácios matemáticos ótimos para maximizar recursos/hora nas 4 coletas em simultâneo */
const OPTIMAL_WEIGHTS = [15, 6, 3, 2];

interface ScavengeConfig extends Record<string, unknown> {
    strategy: "optimal" | "single";
    reserveSpear: number;
    reserveSword: number;
    useAxe: boolean;
    useLight: boolean;
    preferredOption: number;
    intervalSec: number;
}

const DEFAULTS: ScavengeConfig = {
    strategy: "optimal",
    reserveSpear: 0,
    reserveSword: 0,
    useAxe: false,
    useLight: false,
    preferredOption: 4,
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

export class ScavengeTool implements HubTool {
    public readonly id = "scavenge";
    public readonly name = "Coleta Ótima";
    public readonly shortDesc = "Distribui tropas automaticamente pelos 4 níveis de coleta no rácio ideal (15:6:3:2).";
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
        return Store.getToolConfig<ScavengeConfig>(this.id, DEFAULTS);
    }

    public matchesScreen(screen: string, mode: string): boolean {
        return screen === "place" && mode === "scavenge";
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

    private readFreeUnit(name: string, reserve: number): number {
        const availEl = document.querySelector<HTMLElement>(`a.units-entry-all[data-unit='${name}']`);
        if (!availEl) return 0;
        const total = parseInt(availEl.textContent?.replace(/\D/g, "") ?? "0", 10);
        return Math.max(0, total - reserve);
    }

    private setUnitInput(name: string, qty: number): void {
        const input = document.querySelector<HTMLInputElement>(`input.unitsInput[name='${name}']`);
        if (!input) return;
        input.value = qty > 0 ? String(qty) : "";
        input.dispatchEvent(new Event("input", { bubbles: true }));
        input.dispatchEvent(new Event("change", { bubbles: true }));
    }

    private tryDispatch(cfg: ScavengeConfig): void {
        if (CaptchaGuard.check()) return;
        const optionContainers = Array.from(document.querySelectorAll<HTMLElement>(".scavenge-option"));
        const freeButtons = optionContainers
            .map((el, idx) => ({ idx, btn: el.querySelector<HTMLAnchorElement>(".free_send_button:not(.btn-disabled)") }))
            .filter((x): x is { idx: number; btn: HTMLAnchorElement } => Boolean(x.btn));

        if (freeButtons.length === 0) {
            this.statusText = "Todas as coletas em curso";
            return;
        }

        const avail = {
            spear: this.readFreeUnit("spear", Number(cfg.reserveSpear) || 0),
            sword: this.readFreeUnit("sword", Number(cfg.reserveSword) || 0),
            axe: cfg.useAxe ? this.readFreeUnit("axe", 0) : 0,
            light: cfg.useLight ? this.readFreeUnit("light", 0) : 0
        };

        if (avail.spear + avail.sword + avail.axe + avail.light <= 0) {
            this.statusText = "Sem tropas livres para coleta";
            return;
        }

        if (cfg.strategy === "single") {
            const target = freeButtons.find(b => b.idx + 1 === cfg.preferredOption) ?? freeButtons[freeButtons.length - 1];
            this.setUnitInput("spear", avail.spear);
            this.setUnitInput("sword", avail.sword);
            this.setUnitInput("axe", avail.axe);
            this.setUnitInput("light", avail.light);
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

        // Modo Ótimo (4 níveis em simultâneo usando pesos 15:6:3:2)
        const indices = freeButtons.map(b => b.idx);
        const splitSpear = splitUnitsOptimal(avail.spear, indices);
        const splitSword = splitUnitsOptimal(avail.sword, indices);
        const splitAxe = splitUnitsOptimal(avail.axe, indices);
        const splitLight = splitUnitsOptimal(avail.light, indices);

        freeButtons.forEach((slot, step) => {
            const tid = window.setTimeout(() => {
                if (CaptchaGuard.check()) return;
                this.setUnitInput("spear", splitSpear.get(slot.idx) ?? 0);
                this.setUnitInput("sword", splitSword.get(slot.idx) ?? 0);
                this.setUnitInput("axe", splitAxe.get(slot.idx) ?? 0);
                this.setUnitInput("light", splitLight.get(slot.idx) ?? 0);
                slot.btn.click();
                this.dispatches++;
                this.lastRunAt = Date.now();
                this.statusText = `Ótimo: coleta ${slot.idx + 1} enviada`;
                ActivityLog.add(this.id, this.name, `Coleta ótima nível ${slot.idx + 1} enviada.`, "success");
            }, step * 950 + 350);
            this.timers.push(tid);
        });
    }

    public getRuntimeInfo(): ToolRuntimeInfo {
        const sec = this.running && this.nextCheckAt > 0 ? Math.max(0, Math.round((this.nextCheckAt - Date.now()) / 1000)) : null;
        return {
            running: this.running,
            statusText: this.running ? this.statusText : "Desligado",
            badge: this.dispatches > 0 ? this.dispatches : undefined,
            countdownSec: sec,
            nextRunAt: this.running ? this.nextCheckAt : null,
            lastRunAt: this.lastRunAt,
            canExecuteNow: true
        };
    }

    public renderTab(): string {
        const cfg = this.getConfig();
        return `
            <div class="th-panel">
                <div class="th-panel-title">Configuração de Coleta</div>
                <div class="th-form-grid">
                    <label class="th-field">
                        <span>Estratégia</span>
                        <select class="th-input" data-cfg="strategy">
                            <option value="optimal" ${cfg.strategy === "optimal" ? "selected" : ""}>Matemática Ótima (divide pelos 4 níveis — 15:6:3:2)</option>
                            <option value="single" ${cfg.strategy === "single" ? "selected" : ""}>Nível único preferencial</option>
                        </select>
                    </label>
                    <label class="th-field">
                        <span>Intervalo de verificação (seg)</span>
                        <input class="th-input" type="number" min="30" max="1800" data-cfg="intervalSec" value="${cfg.intervalSec}">
                    </label>
                    <label class="th-field">
                        <span>Reservar Lanceiros na aldeia</span>
                        <input class="th-input" type="number" min="0" max="20000" data-cfg="reserveSpear" value="${cfg.reserveSpear}">
                    </label>
                    <label class="th-field">
                        <span>Reservar Espadachins na aldeia</span>
                        <input class="th-input" type="number" min="0" max="20000" data-cfg="reserveSword" value="${cfg.reserveSword}">
                    </label>
                </div>
                <div class="th-check-row">
                    <label class="th-check">
                        <input type="checkbox" data-cfg="useAxe" ${cfg.useAxe ? "checked" : ""}>
                        <span>Incluir Bárbaros</span>
                    </label>
                    <label class="th-check">
                        <input type="checkbox" data-cfg="useLight" ${cfg.useLight ? "checked" : ""}>
                        <span>Incluir Cavalaria Leve</span>
                    </label>
                </div>
                <div class="th-btn-row">
                    <button class="th-btn th-btn-primary" type="button" data-tool-action="dispatch-now">Enviar coleta agora</button>
                </div>
            </div>
        `;
    }

    public onAction(action: string): void {
        if (action === "dispatch-now") this.tryDispatch(this.getConfig());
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
