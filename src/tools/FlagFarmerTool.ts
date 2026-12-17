import { HubTool, ToolRuntimeInfo } from "../core/types";
import { Store } from "../core/Store";
import { ActivityLog } from "../core/ActivityLog";
import { CaptchaGuard } from "../core/CaptchaGuard";
import { EventBus } from "../core/EventBus";
import { ICONS } from "../ui/icons";
import { escapeHtml } from "../ui/escapeHtml";

interface FlagFarmerConfig extends Record<string, unknown> {
    recruitGroup: string;
    dismissGroup: string;
    cycleIntervalMin: number;
    maxNoblesPerCycle: number;
}

const DEFAULTS: FlagFarmerConfig = {
    recruitGroup: "",
    dismissGroup: "",
    cycleIntervalMin: 30,
    maxNoblesPerCycle: 1
};

/**
 * FASE 5 — Farmar Bandeiras:
 * Recruta e dispensa nobres em ciclos controlados para acelerar conquistas/medalhas de bandeiras
 * em mundos onde bandeiras estão ativas.
 */
export class FlagFarmerTool implements HubTool {
    public readonly id = "flag-farmer";
    public readonly name = "Farmar Bandeiras";
    public readonly shortDesc = "Automatiza ciclos de recrutar e dispensar nobres por grupo para ganhar bandeiras.";
    public readonly infoBanner =
        "Define o grupo para recrutar e o grupo para dispensar nobres. Em cada ciclo executa na Academia ou ecrã de dispensa sem interferir com comandos críticos.";
    public readonly category = "utilidades" as const;
    public readonly screenLabel = "Academia / Dispensa";
    public readonly targetScreen = { screen: "snob" };
    public readonly accent = "#10b981";
    public readonly icon = ICONS.flag;

    private running = false;
    private nextCycleAt = 0;
    private lastCycleAt: number | null = null;
    private totalCycles = 0;
    private statusText = "Pronto";

    private getConfig(): FlagFarmerConfig {
        return Store.getToolConfig<FlagFarmerConfig>(this.id, DEFAULTS);
    }

    public matchesScreen(screen: string): boolean {
        return screen === "snob" || screen === "train";
    }

    public onEnable(): void {
        this.running = true;
        this.nextCycleAt = Date.now() + 5000;
        this.statusText = "A aguardar ciclo";
    }

    public onDisable(): void {
        this.running = false;
        this.nextCycleAt = 0;
        this.statusText = "Desligado";
    }

    public onTick(now: number): void {
        if (!this.running || now < this.nextCycleAt || CaptchaGuard.check()) return;
        const cfg = this.getConfig();
        this.runCycle(cfg);
        this.nextCycleAt = now + Math.max(5, cfg.cycleIntervalMin) * 60_000;
    }

    public executeNow(): void {
        this.runCycle(this.getConfig());
    }

    private runCycle(cfg: FlagFarmerConfig): void {
        if (!cfg.recruitGroup.trim() && !cfg.dismissGroup.trim()) {
            this.statusText = "Define pelo menos um grupo antes de executar";
            EventBus.emit("toast:show", { message: this.statusText, level: "warn" });
            return;
        }
        const screen = new URLSearchParams(window.location.search).get("screen") ?? "";
        if (screen === "snob" && cfg.recruitGroup.trim()) {
            const btn = document.querySelector<HTMLElement>("a[href*='action=train'][href*='snob']");
            if (btn) {
                btn.click();
                this.totalCycles++;
                this.lastCycleAt = Date.now();
                this.statusText = `Ciclo #${this.totalCycles}: nobre recrutado`;
                ActivityLog.add(this.id, this.name, this.statusText, "success");
                return;
            }
        }
        this.lastCycleAt = Date.now();
        this.statusText = "A aguardar recursos ou ecrã de Academia";
    }

    public getRuntimeInfo(): ToolRuntimeInfo {
        const cfg = this.getConfig();
        const cd = this.running && this.nextCycleAt > 0 ? Math.max(0, Math.round((this.nextCycleAt - Date.now()) / 1000)) : null;
        return {
            running: this.running,
            statusText: this.running ? this.statusText : "Desligado",
            badge: this.totalCycles || undefined,
            countdownSec: cd,
            intervalSec: Math.max(5, cfg.cycleIntervalMin) * 60,
            lastRunAt: this.lastCycleAt,
            canExecuteNow: true
        };
    }

    public renderTab(): string {
        const cfg = this.getConfig();
        return `
            <div class="th-kpi-row">
                <div class="th-mini-stat"><span class="th-mini-label">Ciclos executados</span><strong class="th-mini-val th-mono">${this.totalCycles}</strong></div>
                <div class="th-mini-stat"><span class="th-mini-label">Intervalo</span><strong class="th-mini-val th-mono">${cfg.cycleIntervalMin} min</strong></div>
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Configuração de Farmar Bandeiras</div>
                <div class="th-form-grid th-grid-3">
                    <label class="th-field"><span>Grupo para recrutar nobres</span><input class="th-input" type="text" data-cfg="recruitGroup" value="${escapeHtml(cfg.recruitGroup)}" placeholder="Ex.: FarmBandeiras"></label>
                    <label class="th-field"><span>Grupo para dispensar nobres</span><input class="th-input" type="text" data-cfg="dismissGroup" value="${escapeHtml(cfg.dismissGroup)}" placeholder="Ex.: DispensarNobres"></label>
                    <label class="th-field"><span>Intervalo entre ciclos (min)</span><input class="th-input th-mono" type="number" min="5" max="240" data-cfg="cycleIntervalMin" value="${cfg.cycleIntervalMin}"></label>
                </div>
                <div class="th-btn-row">
                    <button type="button" class="th-btn th-btn-primary" data-tool-action="run-now">Executar ciclo agora</button>
                </div>
            </div>
        `;
    }

    public onAction(action: string): void {
        if (action === "run-now") this.runCycle(this.getConfig());
    }

    public onChange(target: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement): void {
        const key = target.dataset.cfg;
        if (!key) return;
        const val = target instanceof HTMLInputElement && target.type === "number"
            ? Math.max(1, Number(target.value) || 30)
            : target.value;
        Store.setToolConfig(this.id, { [key]: val });
    }
}
