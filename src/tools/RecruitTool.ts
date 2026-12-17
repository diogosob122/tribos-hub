import { HubTool, ToolRuntimeInfo } from "../core/types";
import { Store } from "../core/Store";
import { ActivityLog } from "../core/ActivityLog";
import { GameSelectors } from "../core/GameSelectors";
import { CaptchaGuard } from "../core/CaptchaGuard";
import { GameData } from "../modules/game/GameData";
import { ICONS } from "../ui/icons";

const UNITS: Array<[string, string]> = [
    ["spear", "Lanceiro"],
    ["sword", "Espadachim"],
    ["axe", "Bárbaro"],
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
    reservePop: number;
    units: Record<string, number>;
}

const DEFAULTS: RecruitConfig = {
    intervalSec: 45,
    reservePop: 100,
    units: {
        spear: 5, sword: 5, axe: 0, archer: 0, spy: 0,
        light: 3, marcher: 0, heavy: 0, ram: 0, catapult: 0
    }
};

export class RecruitTool implements HubTool {
    public readonly id = "recruit";
    public readonly name = "Recrutamento";
    public readonly shortDesc = "Recruta lotes automaticamente no #train_form com reserva inteligente de população.";
    public readonly category = "inicio" as const;
    public readonly screenLabel = "Recrutar";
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
            intervalSec: Number(cfg.intervalSec) || 45,
            reservePop: Math.max(0, Number(cfg.reservePop) || 0),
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

    private executeRecruit(cfg: RecruitConfig): void {
        if (CaptchaGuard.check()) return;

        // Reserva de população na Quinta (evita bloquear Edifícios/Nobres)
        if (GameData.popMax > 0 && GameData.popMax - GameData.pop <= cfg.reservePop) {
            this.statusText = `Pausado (reserva de ${cfg.reservePop} pop.)`;
            return;
        }

        const form = document.getElementById("train_form") ?? document;
        let filled = 0;
        for (const [unit, qty] of Object.entries(cfg.units)) {
            if (!qty || qty <= 0) continue;
            const input = form.querySelector<HTMLInputElement>(`input[name='${unit}']`);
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
                ActivityLog.add(this.id, this.name, `Recrutamento submetido (${filled} tipos de unidade).`, "success");
            }
        }, 850);
    }

    public getRuntimeInfo(): ToolRuntimeInfo {
        const sec = this.running && this.nextRunAt > 0 ? Math.max(0, Math.round((this.nextRunAt - Date.now()) / 1000)) : null;
        return {
            running: this.running,
            statusText: this.running ? this.statusText : "Desligado",
            countdownSec: sec,
            nextRunAt: this.running ? this.nextRunAt : null,
            lastRunAt: this.lastRunAt,
            canExecuteNow: true
        };
    }

    public renderTab(): string {
        const cfg = this.getConfig();
        const freePop = Math.max(0, GameData.popMax - GameData.pop);
        const unitFields = UNITS.map(([key, label]) => `
            <label class="th-field">
                <span>${label}</span>
                <input class="th-input" type="number" min="0" max="5000" data-unit="${key}" value="${cfg.units[key] ?? 0}">
            </label>
        `).join("");

        return `
            <div class="th-panel">
                <div class="th-panel-title">Configuração de Recrutamento (Pop. livre atual: ${freePop})</div>
                <div class="th-form-grid">
                    <label class="th-field">
                        <span>Intervalo entre ciclos (segundos)</span>
                        <input class="th-input" type="number" min="15" max="3600" data-cfg="intervalSec" value="${cfg.intervalSec}">
                    </label>
                    <label class="th-field">
                        <span>Reservar população livre (parar abaixo de)</span>
                        <input class="th-input" type="number" min="0" max="10000" data-cfg="reservePop" value="${cfg.reservePop}">
                    </label>
                </div>
                <div class="th-form-grid th-grid-3" style="margin-top:12px">${unitFields}</div>
                <div class="th-btn-row">
                    <button class="th-btn th-btn-primary" type="button" data-tool-action="run-now">Recrutar agora</button>
                    <button class="th-btn th-btn-ghost" type="button" data-tool-action="clear-units">Zerar unidades</button>
                </div>
            </div>
        `;
    }

    public onAction(action: string): void {
        if (action === "run-now") this.executeRecruit(this.getConfig());
        else if (action === "clear-units") {
            Store.setToolConfig(this.id, { units: Object.fromEntries(UNITS.map(([k]) => [k, 0])) });
        }
    }

    public onChange(target: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement): void {
        if (target.dataset.cfg === "intervalSec") {
            Store.setToolConfig(this.id, { intervalSec: Math.max(15, Number(target.value) || 45) });
            return;
        }
        if (target.dataset.cfg === "reservePop") {
            Store.setToolConfig(this.id, { reservePop: Math.max(0, Number(target.value) || 0) });
            return;
        }
        const unit = target.dataset.unit;
        if (!unit) return;
        const cfg = this.getConfig();
        cfg.units[unit] = Math.max(0, Number(target.value) || 0);
        Store.setToolConfig(this.id, { units: cfg.units });
    }
}
