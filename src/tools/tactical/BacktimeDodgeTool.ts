import { HubTool, ToolRuntimeInfo } from "../../core/types";
import { Store } from "../../core/Store";
import { ActivityLog } from "../../core/ActivityLog";
import { ToolEngine } from "../../core/ToolEngine";
import { ServerClock } from "../../core/ServerClock";
import { EventBus } from "../../core/EventBus";
import { PlaceDispatcher } from "../../game/PlaceDispatcher";
import { ICONS } from "../../ui/icons";
import { escapeHtml } from "../../ui/escapeHtml";

interface BacktimeDodgeConfig extends Record<string, unknown> {
    targetCoord: string;
    sendAs: "attack" | "support";
    intervalMs: number;
    maxDurationSec: number;
    triggerMode: "now" | "scheduled";
    triggerTime: string;
    triggerMs: number;
    stopOnSuccess: boolean;
    stopOnNoTroops: boolean;
    stopOnError: boolean;
}

const DEFAULTS: BacktimeDodgeConfig = {
    targetCoord: "500|500",
    sendAs: "attack",
    intervalMs: 220,
    maxDurationSec: 30,
    triggerMode: "now",
    triggerTime: "12:00:00",
    triggerMs: 0,
    stopOnSuccess: true,
    stopOnNoTroops: true,
    stopOnError: false
};

/**
 * FASE 2 — Esquiva de BT (Backtime Dodge):
 * Dispara rapidamente todas as tropas de volta para fora no instante exato em que o Full regressa,
 * funcionando em mundos Clássicos (sem Assistente de Saque) via Praça de Reuniões em prioridade crítica.
 */
export class BacktimeDodgeTool implements HubTool {
    public readonly id = "backtime-dodge";
    public readonly name = "Esquiva de BT";
    public readonly shortDesc = "Esquiva ultrarrápida contra Backtime (funciona com ou sem Assistente de Saque).";
    public readonly infoBanner =
        "Dispara continuamente assim que as tropas regressam à aldeia para escapar a Backtimes apertados (< 1s). Usa prioridade crítica na fila de execução.";
    public readonly category = "defesa" as const;
    public readonly screenLabel = "Praça / Toda tela";
    public readonly targetScreen = { screen: "place" };
    public readonly accent = "#f43f5e";
    public readonly icon = ICONS.zap;

    private active = false;
    private armedCancel: (() => void) | null = null;
    private loopTimer: number | null = null;
    private startedAt = 0;
    private attempts = 0;
    private statusText = "Pronto";

    private getConfig(): BacktimeDodgeConfig {
        return Store.getToolConfig<BacktimeDodgeConfig>(this.id, DEFAULTS);
    }

    public matchesScreen(): boolean {
        return true;
    }

    public onDisable(): void {
        this.stopAll("Parado");
    }

    public executeNow(): void {
        if (this.active) this.stopAll("Parado manualmente");
        else this.startOrArm();
    }

    private stopAll(reason: string): void {
        this.active = false;
        this.armedCancel?.();
        this.armedCancel = null;
        if (this.loopTimer !== null) {
            window.clearTimeout(this.loopTimer);
            this.loopTimer = null;
        }
        this.statusText = reason;
        ToolEngine.notifyUpdate();
    }

    private startOrArm(): void {
        const cfg = this.getConfig();
        if (!/^\d{3}\|\d{3}$/.test(cfg.targetCoord.trim())) {
            EventBus.emit("toast:show", { message: "Define uma coordenada alvo válida (ex.: 500|500).", level: "warn" });
            return;
        }

        if (cfg.triggerMode === "scheduled") {
            const ts = ServerClock.resolveTargetTimestamp(cfg.triggerTime, cfg.triggerMs, -150);
            if (!ts || ts <= ServerClock.now()) {
                EventBus.emit("toast:show", { message: "Hora de início já passou ou inválida.", level: "warn" });
                return;
            }
            this.active = true;
            this.statusText = `Armado para ${cfg.triggerTime}.${String(cfg.triggerMs).padStart(3, "0")}`;
            this.armedCancel = ServerClock.scheduleAt(ts, () => this.beginBurst());
            ToolEngine.notifyUpdate();
            return;
        }

        this.beginBurst();
    }

    private beginBurst(): void {
        this.active = true;
        this.startedAt = Date.now();
        this.attempts = 0;
        this.statusText = "Esquiva BT em disparo...";
        ToolEngine.notifyUpdate();
        void this.stepBurst();
    }

    private async stepBurst(): Promise<void> {
        if (!this.active) return;
        const cfg = this.getConfig();
        const elapsedSec = (Date.now() - this.startedAt) / 1000;
        if (elapsedSec >= cfg.maxDurationSec) {
            this.stopAll(`Tempo máximo (${cfg.maxDurationSec}s) atingido após ${this.attempts} tentativa(s).`);
            return;
        }

        this.attempts++;
        const home = await PlaceDispatcher.fetchHomeUnits();
        const total = Object.values(home).reduce((s, n) => s + (n ?? 0), 0);

        if (total > 0) {
            const res = await PlaceDispatcher.sendCommand(cfg.targetCoord.trim(), home, {
                commandType: cfg.sendAs,
                critical: true
            });
            if (res.ok) {
                ActivityLog.add(this.id, this.name, `Esquiva BT concluída! ${total} tropas enviadas para ${cfg.targetCoord}.`, "success");
                EventBus.emit("toast:show", { message: `Esquiva BT enviada (${total} tropas)!`, level: "success" });
                if (cfg.stopOnSuccess) {
                    this.stopAll(`Concluído! ${total} tropas salvas.`);
                    return;
                }
            } else if (cfg.stopOnError) {
                this.stopAll(`Erro: ${res.error ?? "falha no envio"}`);
                return;
            }
        } else if (cfg.stopOnNoTroops && this.attempts > 3) {
            this.stopAll("Sem tropas em casa — parado.");
            return;
        }

        if (this.active) {
            this.loopTimer = window.setTimeout(() => void this.stepBurst(), Math.max(150, cfg.intervalMs));
        }
    }

    public getRuntimeInfo(): ToolRuntimeInfo {
        return {
            running: this.active,
            statusText: this.statusText,
            alert: this.active,
            canExecuteNow: true,
            priority: this.active ? "critical" : "normal"
        };
    }

    public renderTab(): string {
        const cfg = this.getConfig();
        return `
            <div class="th-panel">
                <div class="th-panel-title">Configuração de Esquiva de Backtime</div>
                <div class="th-form-grid th-grid-3">
                    <label class="th-field"><span>Alvo de fuga (bárbara / coord)</span><input class="th-input th-mono" type="text" data-cfg="targetCoord" value="${escapeHtml(cfg.targetCoord)}" placeholder="500|500"></label>
                    <label class="th-field"><span>Enviar como</span>
                        <select class="th-input" data-cfg="sendAs">
                            <option value="attack" ${cfg.sendAs === "attack" ? "selected" : ""}>Ataque (mais rápido em bárbara)</option>
                            <option value="support" ${cfg.sendAs === "support" ? "selected" : ""}>Apoio (aldeia segura)</option>
                        </select>
                    </label>
                    <label class="th-field"><span>Quando iniciar</span>
                        <select class="th-input" data-cfg="triggerMode">
                            <option value="now" ${cfg.triggerMode === "now" ? "selected" : ""}>Agora (imediato)</option>
                            <option value="scheduled" ${cfg.triggerMode === "scheduled" ? "selected" : ""}>No horário de retorno</option>
                        </select>
                    </label>
                    <label class="th-field"><span>Intervalo tentativas (ms)</span><input class="th-input th-mono" type="number" min="150" max="2000" data-cfg="intervalMs" value="${cfg.intervalMs}"></label>
                    <label class="th-field"><span>Duração máxima (segundos)</span><input class="th-input th-mono" type="number" min="5" max="120" data-cfg="maxDurationSec" value="${cfg.maxDurationSec}"></label>
                    ${cfg.triggerMode === "scheduled" ? `
                        <label class="th-field"><span>Hora de retorno (HH:MM:SS)</span><input class="th-input th-mono" type="text" data-cfg="triggerTime" value="${escapeHtml(cfg.triggerTime)}"></label>
                    ` : `<div></div>`}
                </div>
                <div class="th-check-row">
                    <label class="th-check"><input type="checkbox" data-cfg="stopOnSuccess" ${cfg.stopOnSuccess ? "checked" : ""}><span>Parar assim que conseguir enviar</span></label>
                    <label class="th-check"><input type="checkbox" data-cfg="stopOnNoTroops" ${cfg.stopOnNoTroops ? "checked" : ""}><span>Parar se continuar sem tropas após 3 tentativas</span></label>
                    <label class="th-check"><input type="checkbox" data-cfg="stopOnError" ${cfg.stopOnError ? "checked" : ""}><span>Parar imediatamente em erro</span></label>
                </div>
                <div class="th-btn-row">
                    ${this.active
                        ? `<button type="button" class="th-btn th-btn-danger" data-tool-action="stop">Parar Esquiva BT</button>`
                        : `<button type="button" class="th-btn th-btn-primary" data-tool-action="start">${ICONS.zap} ${cfg.triggerMode === "scheduled" ? "Armar Esquiva BT" : "Iniciar Esquiva Agora"}</button>`}
                </div>
                <p class="th-status-msg">${escapeHtml(this.statusText)}</p>
            </div>
        `;
    }

    public onAction(action: string): void {
        if (action === "start") this.startOrArm();
        else if (action === "stop") this.stopAll("Parado manualmente");
    }

    public onChange(target: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement): void {
        const key = target.dataset.cfg;
        if (!key) return;
        const val =
            target instanceof HTMLInputElement && target.type === "checkbox"
                ? target.checked
                : target instanceof HTMLInputElement && target.type === "number"
                    ? Number(target.value)
                    : target.value;
        Store.setToolConfig(this.id, { [key]: val });
    }
}
