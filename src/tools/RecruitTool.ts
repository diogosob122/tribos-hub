import { HubTool, ToolRuntimeInfo } from "../core/types";
import { Store } from "../core/Store";
import { ActivityLog } from "../core/ActivityLog";
import { ICONS } from "../ui/icons";

const UNITS: Array<[string, string]> = [
    ["spear", "Lanceiro"],
    ["sword", "Espadachim"],
    ["axe", "Viking"],
    ["archer", "Arqueiro"],
    ["spy", "Batedor"],
    ["light", "Cav. Leve"],
    ["marcher", "Arq. a Cavalo"],
    ["heavy", "Cav. Pesada"],
    ["ram", "Aríete"],
    ["catapult", "Catapulta"]
];

interface RecruitConfig extends Record<string, unknown> {
    intervalSec: number;
    units: Record<string, number>;
}

const DEFAULTS: RecruitConfig = {
    intervalSec: 45,
    units: {
        spear: 5,
        sword: 5,
        axe: 0,
        archer: 0,
        spy: 0,
        light: 3,
        marcher: 0,
        heavy: 0,
        ram: 0,
        catapult: 0
    }
};

export class RecruitTool implements HubTool {
    public readonly id = "recruit";
    public readonly name = "Recrutamento";
    public readonly shortDesc = "Recruta lotes de tropas automaticamente no Quartel/Estábulo/Recrutamento.";
    public readonly category = "inicio" as const;
    public readonly screenLabel = "Recrutar";
    public readonly targetScreen = { screen: "train" };
    public readonly accent = "#06b6d4";
    public readonly icon = ICONS.users;

    private running = false;
    private nextRunAt = 0;
    private cycles = 0;
    private statusText = "Pronto";

    private getConfig(): RecruitConfig {
        const cfg = Store.getToolConfig(this.id, DEFAULTS);
        return {
            intervalSec: Number(cfg.intervalSec) || 45,
            units: { ...DEFAULTS.units, ...(cfg.units ?? {}) }
        };
    }

    public matchesScreen(screen: string): boolean {
        return screen === "train" || screen === "barracks" || screen === "stable" || screen === "garage";
    }

    public onEnable(): void {
        this.running = true;
        this.nextRunAt = Date.now() + 2000;
        this.statusText = "A aguardar ciclo";
    }

    public onDisable(): void {
        this.running = false;
        this.nextRunAt = 0;
        this.statusText = "Parado";
    }

    public onTick(now: number): void {
        if (!this.running || now < this.nextRunAt) return;
        const cfg = this.getConfig();
        this.executeRecruit(cfg);
        this.nextRunAt = now + Math.max(15, cfg.intervalSec) * 1000;
    }

    private executeRecruit(cfg: RecruitConfig): void {
        let filled = 0;
        for (const [unit, qty] of Object.entries(cfg.units)) {
            if (!qty || qty <= 0) continue;
            const input = document.querySelector<HTMLInputElement>(`input[name='${unit}']`);
            if (input && !input.disabled) {
                input.value = String(qty);
                input.dispatchEvent(new Event("input", { bubbles: true }));
                input.dispatchEvent(new Event("change", { bubbles: true }));
                filled++;
            }
        }
        if (filled === 0) {
            this.statusText = "Sem campos disponíveis";
            return;
        }
        window.setTimeout(() => {
            if (!this.running) return;
            const submit = document.querySelector<HTMLInputElement>("input.btn-recruit[type='submit'], input[type='submit'][value]");
            if (submit) {
                submit.click();
                this.cycles++;
                this.statusText = `Ciclo #${this.cycles} enviado`;
                ActivityLog.add(this.id, this.name, `Recrutamento submetido (${filled} tipos de unidade).`, "success");
            }
        }, 900);
    }

    public getRuntimeInfo(): ToolRuntimeInfo {
        const sec = this.running && this.nextRunAt > 0 ? Math.max(0, Math.round((this.nextRunAt - Date.now()) / 1000)) : null;
        return {
            running: this.running,
            statusText: this.running ? this.statusText : "Desligado",
            countdownSec: sec
        };
    }

    public renderTab(): string {
        const cfg = this.getConfig();
        const unitFields = UNITS.map(([key, label]) => `
            <label class="th-field">
                <span>${label}</span>
                <input class="th-input" type="number" min="0" max="5000" data-unit="${key}" value="${cfg.units[key] ?? 0}">
            </label>
        `).join("");

        return `
            <div class="th-panel">
                <div class="th-panel-title">Configuração de Recrutamento por Lote</div>
                <div class="th-form-grid">
                    <label class="th-field">
                        <span>Intervalo entre ciclos (segundos)</span>
                        <input class="th-input" type="number" min="15" max="3600" data-cfg="intervalSec" value="${cfg.intervalSec}">
                    </label>
                </div>
                <div class="th-form-grid th-grid-3">${unitFields}</div>
                <div class="th-btn-row">
                    <button class="th-btn th-btn-primary" type="button" data-tool-action="run-now">Recrutar agora</button>
                    <button class="th-btn th-btn-ghost" type="button" data-tool-action="clear-units">Zerar unidades</button>
                </div>
            </div>
        `;
    }

    public onAction(action: string): void {
        if (action === "run-now") {
            this.executeRecruit(this.getConfig());
        } else if (action === "clear-units") {
            const zeroed = Object.fromEntries(UNITS.map(([k]) => [k, 0]));
            Store.setToolConfig(this.id, { units: zeroed });
        }
    }

    public onChange(target: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement): void {
        if (target.dataset.cfg === "intervalSec") {
            Store.setToolConfig(this.id, { intervalSec: Math.max(15, Number(target.value) || 45) });
            return;
        }
        const unit = target.dataset.unit;
        if (!unit) return;
        const cfg = this.getConfig();
        cfg.units[unit] = Math.max(0, Number(target.value) || 0);
        Store.setToolConfig(this.id, { units: cfg.units });
    }
}
