import { HubTool, ToolRuntimeInfo, ToolSubTab } from "../../core/types";
import { Store } from "../../core/Store";
import { ActivityLog } from "../../core/ActivityLog";
import { ToolEngine } from "../../core/ToolEngine";
import { ServerClock } from "../../core/ServerClock";
import { GameSelectors } from "../../core/GameSelectors";
import { EventBus } from "../../core/EventBus";
import { WorldConfig } from "../../game/WorldConfig";
import { ICONS } from "../../ui/icons";
import { escapeHtml } from "../../ui/escapeHtml";

interface CancelSnipeConfig extends Record<string, unknown> {
    mode: "cancel-snipe" | "anti-snipe";
    targetTime: string; // HH:MM:SS
    targetMs: number;
    roundTripMin: number; // Tempo total ida+volta (minutos pares, <= 2x janela de cancelamento)
    offsetMs: number;
    autoCancelAfterSend: boolean;
}

const DEFAULTS: CancelSnipeConfig = {
    mode: "cancel-snipe",
    targetTime: "12:00:00",
    targetMs: 500,
    roundTripMin: 10,
    offsetMs: 0,
    autoCancelAfterSend: false
};

export interface CancelSnipePlan {
    targetTs: number;
    sendTs: number;
    cancelTs: number;
    sendFormatted: string;
    cancelFormatted: string;
    valid: boolean;
    warning?: string;
}

/**
 * Calcula envio e cancelamento ao milissegundo usando timestamps reais (resolve viragem de meia-noite
 * e offsets negativos que recuam para o segundo anterior!).
 */
export function computeCancelSnipePlan(
    targetHms: string,
    targetMs: number,
    roundTripMin: number,
    offsetMs: number,
    maxCancelWindowMin: number,
    nowMs: number = ServerClock.now()
): CancelSnipePlan | null {
    const targetTs = ServerClock.resolveTargetTimestamp(targetHms, targetMs, 0, nowMs);
    if (targetTs === null) return null;

    const halfMs = Math.max(1, Math.floor((roundTripMin * 60_000) / 2));
    const totalMs = halfMs * 2;
    const cancelTs = targetTs - halfMs + Math.round(offsetMs);
    const sendTs = targetTs - totalMs + Math.round(offsetMs);

    const maxAllowedTotalMin = maxCancelWindowMin * 2;
    let warning: string | undefined;
    if (roundTripMin > maxAllowedTotalMin) {
        warning = `O tempo ida+volta (${roundTripMin}m) excede o dobro da janela de cancelamento do mundo (${maxCancelWindowMin}m).`;
    } else if (sendTs <= nowMs) {
        warning = "A hora de envio já passou! Reduz os minutos ida+volta (ex.: 8m, 6m, 4m, 2m).";
    }

    return {
        targetTs,
        sendTs,
        cancelTs,
        sendFormatted: ServerClock.formatMs(sendTs),
        cancelFormatted: ServerClock.formatMs(cancelTs),
        valid: !warning,
        warning
    };
}

/**
 * FASE 5.2 — Assistente de Cancel-Snipe e Anti-Snipe Automático com compensação RTT/ping.
 */
export class CancelSnipeTool implements HubTool {
    public readonly id = "cancel-snipe";
    public readonly name = "Cancel-Snipe & Anti-Snipe";
    public readonly shortDesc = "Calcula e executa envio + cancelamento ao milissegundo com compensação de ping.";
    public readonly infoBanner =
        "Usa o relógio sincronizado com o servidor do jogo ao milissegundo. Suporta compensação de latência negativa (recuando para o segundo anterior corretamente), teste de sincronização e cancelamento assistido ou automático.";
    public readonly category = "defesa" as const;
    public readonly screenLabel = "Praça de Reunião";
    public readonly targetScreen = { screen: "place" };
    public readonly accent = "#0ea5e9";
    public readonly icon = ICONS.scissors;

    private armedPhase: "idle" | "send" | "cancel" = "idle";
    private cancelTimerFn: (() => void) | null = null;
    private armedTargetTs: number | null = null;
    private statusText = "Em espera";
    private syncTestResult = "";

    private getConfig(): CancelSnipeConfig {
        return Store.getToolConfig<CancelSnipeConfig>(this.id, DEFAULTS);
    }

    public matchesScreen(screen: string): boolean {
        return screen === "place";
    }

    public getSubTabs(): ToolSubTab[] {
        return [
            { id: "calc", label: "Calculadora & Disparo", icon: ICONS.scissors },
            { id: "sync", label: "Calibração & Teste", icon: ICONS.clock }
        ];
    }

    public onDisable(): void {
        this.disarm();
    }

    private disarm(): void {
        this.cancelTimerFn?.();
        this.cancelTimerFn = null;
        this.armedPhase = "idle";
        this.armedTargetTs = null;
        this.statusText = "Desarmado";
        ToolEngine.notifyUpdate();
    }

    private armSend(): void {
        const submitBtn = GameSelectors.getConfirmSubmitBtn();
        if (!submitBtn) {
            this.statusText = "Abre a página de confirmação da Praça de Reunião primeiro.";
            EventBus.emit("toast:show", { message: this.statusText, level: "warn" });
            return;
        }
        const cfg = this.getConfig();
        const plan = computeCancelSnipePlan(
            cfg.targetTime,
            cfg.targetMs,
            cfg.roundTripMin,
            cfg.offsetMs,
            WorldConfig.get().cancelWindowMin
        );
        if (!plan || !plan.valid) {
            this.statusText = plan?.warning ?? "Hora alvo inválida (usa HH:MM:SS).";
            EventBus.emit("toast:show", { message: this.statusText, level: "warn" });
            return;
        }

        this.disarm();
        this.armedPhase = "send";
        this.armedTargetTs = plan.sendTs;
        this.statusText = `Armado para ENVIAR às ${plan.sendFormatted}`;
        ActivityLog.add(this.id, this.name, `Envio armado: ${plan.sendFormatted} | Cancelar: ${plan.cancelFormatted}.`, "success");

        // Guardar hora de cancelamento para retomar automaticamente após o reload da Praça
        sessionStorage.setItem("th_pending_cancel_ts", String(plan.cancelTs));

        this.cancelTimerFn = ServerClock.scheduleAt(plan.sendTs, () => {
            GameSelectors.getConfirmSubmitBtn()?.click();
            this.armedPhase = "idle";
            this.armedTargetTs = null;
            this.statusText = `Enviado! Cancelar às ${plan.cancelFormatted}`;
            ActivityLog.add(this.id, this.name, `Comando enviado! Cancelar às ${plan.cancelFormatted}.`, "success");
            ToolEngine.notifyUpdate();
        });
        ToolEngine.notifyUpdate();
    }

    private armCancelCommand(): void {
        const cancelLink = document.querySelector<HTMLAnchorElement>("#commands_outgoings a.command-cancel, a.command-cancel");
        if (!cancelLink) {
            this.statusText = "Nenhum botão de cancelar comando visível na Praça de Reunião.";
            EventBus.emit("toast:show", { message: this.statusText, level: "warn" });
            return;
        }
        const storedTs = Number(sessionStorage.getItem("th_pending_cancel_ts"));
        const cfg = this.getConfig();
        const plan = computeCancelSnipePlan(
            cfg.targetTime,
            cfg.targetMs,
            cfg.roundTripMin,
            cfg.offsetMs,
            WorldConfig.get().cancelWindowMin
        );
        const cancelTs = Number.isFinite(storedTs) && storedTs > ServerClock.now() ? storedTs : (plan?.cancelTs ?? 0);
        if (!cancelTs || cancelTs <= ServerClock.now()) {
            this.statusText = "Hora de cancelamento inválida ou já ultrapassada.";
            return;
        }

        this.disarm();
        this.armedPhase = "cancel";
        this.armedTargetTs = cancelTs;
        this.statusText = `Armado para CANCELAR às ${ServerClock.formatMs(cancelTs)}`;

        this.cancelTimerFn = ServerClock.scheduleAt(cancelTs, () => {
            const link = document.querySelector<HTMLAnchorElement>("#commands_outgoings a.command-cancel, a.command-cancel");
            link?.click();
            sessionStorage.removeItem("th_pending_cancel_ts");
            this.armedPhase = "idle";
            this.armedTargetTs = null;
            this.statusText = `Cancelado às ${ServerClock.formatMs()}`;
            ActivityLog.add(this.id, this.name, this.statusText, "success");
            ToolEngine.notifyUpdate();
        });
        ToolEngine.notifyUpdate();
    }

    private runSyncDriftTest(): void {
        const targetTs = ServerClock.now() + 2000;
        this.syncTestResult = "A medir precisão (2s)...";
        ToolEngine.notifyUpdate();
        ServerClock.scheduleAt(targetTs, () => {
            const actual = ServerClock.now();
            const drift = actual - targetTs;
            this.syncTestResult = `Alvo: ${ServerClock.formatMs(targetTs)} · Disparado: ${ServerClock.formatMs(actual)} · Desvio: ${drift >= 0 ? "+" : ""}${drift}ms`;
            ActivityLog.add(this.id, this.name, `Teste de sincronização: ${this.syncTestResult}`, "info");
            ToolEngine.notifyUpdate();
        });
    }

    public getRuntimeInfo(): ToolRuntimeInfo {
        const countdownSec =
            this.armedPhase !== "idle" && this.armedTargetTs
                ? Math.max(0, Math.round((this.armedTargetTs - ServerClock.now()) / 1000))
                : null;
        return {
            running: this.armedPhase !== "idle",
            statusText: this.statusText,
            countdownSec,
            nextRunAt: this.armedTargetTs,
            alert: this.armedPhase !== "idle"
        };
    }

    public renderTab(activeSubTab = "calc"): string {
        if (activeSubTab === "sync") return this.renderSyncTab();

        const cfg = this.getConfig();
        const worldCancel = WorldConfig.get().cancelWindowMin;
        const plan = computeCancelSnipePlan(cfg.targetTime, cfg.targetMs, cfg.roundTripMin, cfg.offsetMs, worldCancel);
        const onConfirm = Boolean(GameSelectors.getConfirmSubmitBtn());
        const hasCancelBtn = Boolean(document.querySelector("#commands_outgoings a.command-cancel, a.command-cancel"));
        const marchSec = GameSelectors.readMarchDurationSec();

        return `
            <div class="th-panel">
                <div class="th-panel-title">Configuração de Cancel-Snipe / Anti-Snipe</div>
                <div class="th-form-grid">
                    <label class="th-field">
                        <span>Modo</span>
                        <select class="th-input" data-cfg="mode">
                            <option value="cancel-snipe" ${cfg.mode === "cancel-snipe" ? "selected" : ""}>Cancel-Snipe Defensivo (cortar NT)</option>
                            <option value="anti-snipe" ${cfg.mode === "anti-snipe" ? "selected" : ""}>Anti-Snipe (encaixar limpeza antes do nobre)</option>
                        </select>
                    </label>
                    <label class="th-field">
                        <span>Hora alvo de impacto (HH:MM:SS)</span>
                        <input class="th-input" type="text" data-cfg="targetTime" value="${escapeHtml(cfg.targetTime)}" placeholder="14:30:00">
                    </label>
                    <label class="th-field">
                        <span>Milissegundos alvo (0–999)</span>
                        <input class="th-input" type="number" min="0" max="999" data-cfg="targetMs" value="${cfg.targetMs}">
                    </label>
                    <label class="th-field">
                        <span>Ida + Volta (minutos pares · máx ${worldCancel * 2}m)</span>
                        <input class="th-input" type="number" min="2" max="${worldCancel * 2}" step="2" data-cfg="roundTripMin" value="${cfg.roundTripMin}">
                    </label>
                    <label class="th-field">
                        <span>Compensação de Ping / Offset (ms — aceita negativo!)</span>
                        <input class="th-input" type="number" min="-1500" max="1500" data-cfg="offsetMs" value="${cfg.offsetMs}">
                    </label>
                    <div class="th-field">
                        <span>Duração lida do TW (confirmação)</span>
                        <div class="th-input" style="opacity:.8">${marchSec ? `${Math.floor(marchSec / 60)}m ${marchSec % 60}s` : "Abre a confirmação"}</div>
                    </div>
                </div>

                ${plan ? `
                    <div class="th-kpi-row" style="margin-top:14px">
                        <div class="th-mini-stat">
                            <span class="th-mini-label">1. Enviar comando às</span>
                            <strong class="th-mini-val th-text-blue th-mono">${escapeHtml(plan.sendFormatted)}</strong>
                        </div>
                        <div class="th-mini-stat">
                            <span class="th-mini-label">2. Cancelar comando às</span>
                            <strong class="th-mini-val th-text-amber th-mono">${escapeHtml(plan.cancelFormatted)}</strong>
                        </div>
                    </div>
                    ${plan.warning ? `<p class="th-status-msg th-text-red">${escapeHtml(plan.warning)}</p>` : ""}
                ` : ""}

                <div class="th-btn-row">
                    ${this.armedPhase !== "idle"
                        ? `<button type="button" class="th-btn th-btn-danger" data-tool-action="disarm">Desarmar agora</button>`
                        : `
                            <button type="button" class="th-btn th-btn-primary" data-tool-action="arm-send" ${onConfirm ? "" : "disabled"}>
                                ${onConfirm ? "Armar Envio Automático" : "Abre a confirmação de ataque"}
                            </button>
                            <button type="button" class="th-btn th-btn-ghost" data-tool-action="arm-cancel" ${hasCancelBtn ? "" : "disabled"}>
                                ${hasCancelBtn ? "Armar Cancelamento Automático" : "Sem comando cancelável na Praça"}
                            </button>
                        `}
                </div>
                <p class="th-status-msg">${escapeHtml(this.statusText)}</p>
            </div>
        `;
    }

    private renderSyncTab(): string {
        const clk = ServerClock.getState();
        const cfg = this.getConfig();
        return `
            <div class="th-kpi-row">
                <div class="th-mini-stat">
                    <span class="th-mini-label">Fonte do Relógio</span>
                    <strong class="th-mini-val">${escapeHtml(clk.source)}</strong>
                </div>
                <div class="th-mini-stat">
                    <span class="th-mini-label">Offset Servidor</span>
                    <strong class="th-mini-val th-mono">${clk.offsetMs} ms</strong>
                </div>
                <div class="th-mini-stat">
                    <span class="th-mini-label">RTT / Ping Medido</span>
                    <strong class="th-mini-val th-mono">${clk.rttMs} ms</strong>
                </div>
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Calibração de Latência & Teste de Disparo</div>
                <p class="th-help">Calibra o RTT contra o servidor e aplica metade do ping (<code>-RTT/2</code>) automaticamente como offset, ou executa um teste de 2s sem enviar tropas reais.</p>
                <div class="th-btn-row">
                    <button type="button" class="th-btn th-btn-primary" data-tool-action="calibrate-rtt">Calibrar Ping / RTT</button>
                    <button type="button" class="th-btn th-btn-ghost" data-tool-action="apply-rtt-offset">Aplicar -${Math.round(clk.rttMs / 2)}ms no Offset (atual: ${cfg.offsetMs}ms)</button>
                    <button type="button" class="th-btn th-btn-ghost" data-tool-action="test-drift">Testar precisão (2s)</button>
                </div>
                ${this.syncTestResult ? `<p class="th-status-msg th-mono">${escapeHtml(this.syncTestResult)}</p>` : ""}
            </div>
        `;
    }

    public async onAction(action: string): Promise<void> {
        if (action === "arm-send") {
            this.armSend();
        } else if (action === "arm-cancel") {
            this.armCancelCommand();
        } else if (action === "disarm") {
            this.disarm();
        } else if (action === "calibrate-rtt") {
            const state = await ServerClock.calibrateRtt(3);
            this.syncTestResult = `Calibrado: RTT=${state.rttMs}ms · Offset=${state.offsetMs}ms (${state.source})`;
            EventBus.emit("toast:show", { message: `Ping calibrado: ${state.rttMs}ms`, level: "success" });
        } else if (action === "apply-rtt-offset") {
            const halfRtt = -Math.round(ServerClock.getState().rttMs / 2);
            Store.setToolConfig(this.id, { offsetMs: halfRtt });
        } else if (action === "test-drift") {
            this.runSyncDriftTest();
        }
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
