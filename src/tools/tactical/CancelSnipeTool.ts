import { HubTool, ToolRuntimeInfo, ToolSubTab } from "../../core/types";
import { Store } from "../../core/Store";
import { ActivityLog } from "../../core/ActivityLog";
import { ToolEngine } from "../../core/ToolEngine";
import { ServerClock } from "../../core/ServerClock";
import { GameSelectors } from "../../core/GameSelectors";
import { EventBus } from "../../core/EventBus";
import { TroopReservationLedger } from "../../core/TroopReservationLedger";
import { WorldConfig } from "../../game/WorldConfig";
import { PlaceDispatcher } from "../../game/PlaceDispatcher";
import { UnitId, renderUnitIcon } from "../../game/UnitDatabase";
import { GameData } from "../../modules/game/GameData";
import { ICONS } from "../../ui/icons";
import { escapeHtml } from "../../ui/escapeHtml";

const SNIPE_UNITS: UnitId[] = ["spear", "sword", "axe", "light", "heavy", "ram", "snob"];

interface CancelSnipeConfig extends Record<string, unknown> {
    mode: "cancel-snipe" | "anti-snipe";
    windowMode: "between_cmds" | "delta_ms" | "manual";
    targetTime: string;
    targetMs: number;
    gapStartMs: number;
    gapEndMs: number;
    roundTripMin: number;
    offsetMs: number;
    attempts: number;
    startBeforeSec: number;
    troopMode: "all_home" | "custom";
    customUnits: Partial<Record<UnitId, number>>;
    destMode: "origin" | "coord";
    destCoord: string;
    sendAs: "attack" | "support";
    execScope: "any_tab" | "place_only";
    autoSnipeEnabled: boolean;
    autoTriggerMode: "before_noble" | "before_green_noble" | "after_cmd_n" | "after_last_dodge";
    autoCmdIndex: number;
    autoAntiSnipeBeforeNoble: boolean;
    autoMaxPerVillage: number;
    hideReturnsInPlace: boolean;
    tagOnSchedule: string;
    tagOnComplete: string;
    reserveTroopsWhenArmed: boolean;
}

const DEFAULTS: CancelSnipeConfig = {
    mode: "cancel-snipe",
    windowMode: "between_cmds",
    targetTime: "12:00:00",
    targetMs: 500,
    gapStartMs: 400,
    gapEndMs: 600,
    roundTripMin: 10,
    offsetMs: 0,
    attempts: 25,
    startBeforeSec: 15,
    troopMode: "all_home",
    customUnits: { spear: 500, sword: 500, heavy: 150 },
    destMode: "coord",
    destCoord: "500|500",
    sendAs: "attack",
    execScope: "any_tab",
    autoSnipeEnabled: false,
    autoTriggerMode: "before_noble",
    autoCmdIndex: 1,
    autoAntiSnipeBeforeNoble: false,
    autoMaxPerVillage: 1,
    hideReturnsInPlace: false,
    tagOnSchedule: "[Snipe Cancel]",
    tagOnComplete: "[Snipe Cancel✓]",
    reserveTroopsWhenArmed: true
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
 * FASE 2 — Cancel-Snipe & Anti-Snipe Avançado:
 * - Linha temporal interativa de brechas entre Nobres (1 clique calcula o ponto médio em ms)
 * - Reserva automática de tropas no `TroopReservationLedger` enquanto armado
 * - Execução na Praça de Reuniões OU em background a partir de qualquer aba (`PlaceDispatcher` crítico)
 * - Modo Automático configurável + ocultação de retornos/farm na Praça
 */
export class CancelSnipeTool implements HubTool {
    public readonly id = "cancel-snipe";
    public readonly name = "Cancel-Snipe & Anti-Snipe";
    public readonly shortDesc = "Calcula e executa envio + cancelamento ao milissegundo com brechas de NT, modo automático e reserva.";
    public readonly infoBanner =
        "Sincronizado ao milissegundo com o servidor. Reserva automaticamente as tropas selecionadas enquanto está armado para que o Farm e a Coleta não as gastem.";
    public readonly category = "defesa" as const;
    public readonly screenLabel = "Praça / Qualquer aba";
    public readonly targetScreen = { screen: "place" };
    public readonly accent = "#0ea5e9";
    public readonly icon = ICONS.scissors;

    private armedPhase: "idle" | "send" | "cancel" = "idle";
    private cancelTimerFn: (() => void) | null = null;
    private armedTargetTs: number | null = null;
    private activeReservationId: string | null = null;
    private statusText = "Em espera";
    private syncTestResult = "";

    private getConfig(): CancelSnipeConfig {
        const cfg = Store.getToolConfig<CancelSnipeConfig>(this.id, DEFAULTS);
        return {
            ...DEFAULTS,
            ...cfg,
            customUnits: { ...DEFAULTS.customUnits, ...(cfg.customUnits ?? {}) }
        };
    }

    public matchesScreen(screen: string): boolean {
        const cfg = this.getConfig();
        return cfg.execScope === "any_tab" ? true : screen === "place";
    }

    public getSubTabs(): ToolSubTab[] {
        return [
            { id: "calc", label: "Calculadora & Brecha", icon: ICONS.scissors },
            { id: "auto", label: "Automático", icon: ICONS.zap, badge: this.getConfig().autoSnipeEnabled ? "ON" : undefined },
            { id: "sync", label: "Calibração & Teste", icon: ICONS.clock },
            { id: "config", label: "Opções", icon: ICONS.sliders }
        ];
    }

    constructor() {
        EventBus.on("defense:handoff", payload => {
            if (payload.action !== "cancel-snipe") return;
            const cfg = this.getConfig();
            const midMs = Math.max(0, Math.min(999, payload.arrivalMs > 50 ? payload.arrivalMs - 50 : payload.arrivalMs));
            Store.setToolConfig(this.id, {
                targetTime: payload.arrivalHms,
                targetMs: midMs,
                gapStartMs: Math.max(0, payload.arrivalMs - 100),
                gapEndMs: payload.arrivalMs,
                destCoord: payload.originCoord || cfg.destCoord
            });
            this.statusText = `Alvo carregado: ${payload.arrivalHms}.${String(midMs).padStart(3, "0")} (${payload.label})`;
            ToolEngine.notifyUpdate();
        });
    }

    public onEnable(): void {
        this.applyHideReturnsInPlace();
    }

    public onDisable(): void {
        this.disarm();
        this.restoreReturnsInPlace();
    }

    private applyHideReturnsInPlace(): void {
        if (!this.getConfig().hideReturnsInPlace) {
            this.restoreReturnsInPlace();
            return;
        }
        document.querySelectorAll<HTMLElement>("#commands_outgoings tr.command-row").forEach(row => {
            const isReturn = Boolean(row.querySelector("img[src*='return']"));
            if (isReturn) row.style.display = "none";
        });
    }

    private restoreReturnsInPlace(): void {
        document.querySelectorAll<HTMLElement>("#commands_outgoings tr.command-row").forEach(row => {
            row.style.display = "";
        });
    }

    private releaseReservation(): void {
        if (this.activeReservationId) {
            TroopReservationLedger.release(this.activeReservationId);
            this.activeReservationId = null;
        }
    }

    private disarm(): void {
        this.cancelTimerFn?.();
        this.cancelTimerFn = null;
        this.armedPhase = "idle";
        this.armedTargetTs = null;
        this.releaseReservation();
        this.statusText = "Desarmado";
        ToolEngine.notifyUpdate();
    }

    private armSend(backgroundMode = false): void {
        const cfg = this.getConfig();
        const submitBtn = GameSelectors.getConfirmSubmitBtn();
        if (!backgroundMode && !submitBtn) {
            this.statusText = "Abre a confirmação da Praça ou usa 'Armar via Background (qualquer aba)'.";
            EventBus.emit("toast:show", { message: this.statusText, level: "warn" });
            return;
        }

        const effectiveMs =
            cfg.windowMode === "between_cmds"
                ? Math.round((cfg.gapStartMs + cfg.gapEndMs) / 2)
                : cfg.targetMs;

        const plan = computeCancelSnipePlan(
            cfg.targetTime,
            effectiveMs,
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

        // Reservar tropas no Livro de Reservas para Farm/Coleta/Desvio não mexerem nelas!
        if (cfg.reserveTroopsWhenArmed && GameData.villageId) {
            const unitsToLock =
                cfg.troopMode === "custom"
                    ? (cfg.customUnits as Record<string, number>)
                    : (PlaceDispatcher.readHomeUnitsFromDom(document) as Record<string, number>);
            this.activeReservationId = TroopReservationLedger.reserve({
                villageId: GameData.villageId,
                source: "snipe",
                label: `Cancel-Snipe ${cfg.targetTime}.${String(effectiveMs).padStart(3, "0")}`,
                units: unitsToLock,
                expiresAt: plan.cancelTs + 60_000
            });
        }

        this.statusText = `Armado (${backgroundMode ? "Background" : "Praça"}) — ENVIAR às ${plan.sendFormatted}`;
        ActivityLog.add(this.id, this.name, `Envio armado: ${plan.sendFormatted} | Cancelar: ${plan.cancelFormatted}.`, "success");
        sessionStorage.setItem("th_pending_cancel_ts", String(plan.cancelTs));

        this.cancelTimerFn = ServerClock.scheduleAt(plan.sendTs, () => {
            if (backgroundMode) {
                void this.runBackgroundSendAndCancel(plan);
            } else {
                GameSelectors.getConfirmSubmitBtn()?.click();
                this.armedPhase = "idle";
                this.armedTargetTs = null;
                this.statusText = `Enviado! Cancelar às ${plan.cancelFormatted}`;
                ActivityLog.add(this.id, this.name, `Comando enviado! Cancelar às ${plan.cancelFormatted}.`, "success");
                ToolEngine.notifyUpdate();
            }
        });
        ToolEngine.notifyUpdate();
    }

    private async runBackgroundSendAndCancel(plan: CancelSnipePlan): Promise<void> {
        const cfg = this.getConfig();
        const home = await PlaceDispatcher.fetchHomeUnits();
        const units = cfg.troopMode === "custom" ? cfg.customUnits : home;
        const res = await PlaceDispatcher.sendCommand(cfg.destCoord, units, {
            commandType: cfg.sendAs,
            critical: true
        });
        if (!res.ok) {
            this.statusText = `Falha no envio background: ${res.error ?? "erro"}`;
            this.disarm();
            EventBus.emit("toast:show", { message: this.statusText, level: "error" });
            return;
        }
        this.armedPhase = "cancel";
        this.armedTargetTs = plan.cancelTs;
        this.statusText = `Enviado! A aguardar cancelamento às ${plan.cancelFormatted}`;
        ToolEngine.notifyUpdate();

        this.cancelTimerFn = ServerClock.scheduleAt(plan.cancelTs, () => {
            void PlaceDispatcher.cancelOutgoingByCoord(cfg.destCoord).then(ok => {
                this.releaseReservation();
                this.armedPhase = "idle";
                this.armedTargetTs = null;
                this.statusText = ok
                    ? `Snipe concluído! Cancelado às ${ServerClock.formatMs()}`
                    : "Enviado, mas falha ao cancelar automaticamente!";
                ActivityLog.add(this.id, this.name, this.statusText, ok ? "success" : "error");
                ToolEngine.notifyUpdate();
            });
        });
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
            this.releaseReservation();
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
            alert: this.armedPhase !== "idle",
            priority: this.armedPhase !== "idle" ? "critical" : "normal"
        };
    }

    public renderTab(activeSubTab = "calc"): string {
        if (activeSubTab === "auto") return this.renderAutoTab();
        if (activeSubTab === "sync") return this.renderSyncTab();
        if (activeSubTab === "config") return this.renderConfigTab();
        return this.renderCalcTab();
    }

    private renderCalcTab(): string {
        const cfg = this.getConfig();
        const worldCancel = WorldConfig.get().cancelWindowMin;
        const effectiveMs = cfg.windowMode === "between_cmds" ? Math.round((cfg.gapStartMs + cfg.gapEndMs) / 2) : cfg.targetMs;
        const plan = computeCancelSnipePlan(cfg.targetTime, effectiveMs, cfg.roundTripMin, cfg.offsetMs, worldCancel);
        const onConfirm = Boolean(GameSelectors.getConfirmSubmitBtn());
        const hasCancelBtn = Boolean(document.querySelector("#commands_outgoings a.command-cancel, a.command-cancel"));
        const marchSec = GameSelectors.readMarchDurationSec();

        return `
            <div class="th-panel">
                <div class="th-panel-title">Janela de Retorno &amp; Brecha no Trem de Nobres</div>
                <div class="th-chips" style="margin-bottom:12px">
                    <button type="button" class="th-chip ${cfg.windowMode === "between_cmds" ? "is-active" : ""}" data-tool-action="set-win-mode" data-mode="between_cmds">Entre dois comandos (Brecha NT)</button>
                    <button type="button" class="th-chip ${cfg.windowMode === "delta_ms" ? "is-active" : ""}" data-tool-action="set-win-mode" data-mode="delta_ms">Diferença em ms</button>
                    <button type="button" class="th-chip ${cfg.windowMode === "manual" ? "is-active" : ""}" data-tool-action="set-win-mode" data-mode="manual">Horário manual exato</button>
                </div>

                ${cfg.windowMode === "between_cmds" ? `
                    <div class="th-nt-gap-box">
                        <div class="th-nt-node"><span class="th-badge th-badge-red">1º Nobre / Full</span><strong class="th-mono">${escapeHtml(cfg.targetTime)}.${String(cfg.gapStartMs).padStart(3, "0")}</strong></div>
                        <div class="th-nt-slot">
                            <span>↩ Suas tropas voltam aqui</span>
                            <strong class="th-mono">${escapeHtml(cfg.targetTime)}.${String(effectiveMs).padStart(3, "0")}</strong>
                            <span class="th-muted">(janela de ${Math.max(0, cfg.gapEndMs - cfg.gapStartMs)} ms)</span>
                        </div>
                        <div class="th-nt-node"><span class="th-badge th-badge-red">2º Nobre</span><strong class="th-mono">${escapeHtml(cfg.targetTime)}.${String(cfg.gapEndMs).padStart(3, "0")}</strong></div>
                    </div>
                ` : ""}

                <div class="th-form-grid th-grid-3" style="margin-top:12px">
                    <label class="th-field">
                        <span>Hora alvo (HH:MM:SS)</span>
                        <input class="th-input th-mono" type="text" data-cfg="targetTime" value="${escapeHtml(cfg.targetTime)}" placeholder="14:30:00">
                    </label>
                    ${cfg.windowMode === "between_cmds" ? `
                        <label class="th-field"><span>Início da brecha (ms)</span><input class="th-input th-mono" type="number" min="0" max="999" data-cfg="gapStartMs" value="${cfg.gapStartMs}"></label>
                        <label class="th-field"><span>Fim da brecha (ms)</span><input class="th-input th-mono" type="number" min="0" max="999" data-cfg="gapEndMs" value="${cfg.gapEndMs}"></label>
                    ` : `
                        <label class="th-field"><span>Milissegundos alvo (0–999)</span><input class="th-input th-mono" type="number" min="0" max="999" data-cfg="targetMs" value="${cfg.targetMs}"></label>
                        <label class="th-field"><span>Modo tático</span>
                            <select class="th-input" data-cfg="mode">
                                <option value="cancel-snipe" ${cfg.mode === "cancel-snipe" ? "selected" : ""}>Cancel-Snipe (Defesa)</option>
                                <option value="anti-snipe" ${cfg.mode === "anti-snipe" ? "selected" : ""}>Anti-Snipe (Ataque)</option>
                            </select>
                        </label>
                    `}
                    <label class="th-field">
                        <span>Ida + Volta (min pares · máx ${worldCancel * 2}m)</span>
                        <input class="th-input th-mono" type="number" min="2" max="${worldCancel * 2}" step="2" data-cfg="roundTripMin" value="${cfg.roundTripMin}">
                    </label>
                    <label class="th-field">
                        <span>Compensação Ping / Offset (ms)</span>
                        <input class="th-input th-mono" type="number" min="-1500" max="1500" data-cfg="offsetMs" value="${cfg.offsetMs}">
                    </label>
                    <label class="th-field">
                        <span>Destino (para modo Background)</span>
                        <input class="th-input th-mono" type="text" data-cfg="destCoord" value="${escapeHtml(cfg.destCoord)}" placeholder="500|500">
                    </label>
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
                        <div class="th-mini-stat">
                            <span class="th-mini-label">Marcha lida (Praça)</span>
                            <strong class="th-mini-val th-mono">${marchSec ? `${Math.floor(marchSec / 60)}m ${marchSec % 60}s` : "—"}</strong>
                        </div>
                    </div>
                    ${plan.warning ? `<p class="th-status-msg th-text-red">${escapeHtml(plan.warning)}</p>` : ""}
                ` : ""}

                <div class="th-divider"></div>
                <div class="th-inline-controls" style="margin-bottom:10px">
                    <span class="th-field" style="margin:0">Tropas para modo Background:</span>
                    <button type="button" class="th-chip ${cfg.troopMode === "all_home" ? "is-active" : ""}" data-tool-action="set-troop-mode" data-mode="all_home">Todas em casa</button>
                    <button type="button" class="th-chip ${cfg.troopMode === "custom" ? "is-active" : ""}" data-tool-action="set-troop-mode" data-mode="custom">Escolher quantidades</button>
                    <select class="th-input" style="width:auto" data-cfg="sendAs">
                        <option value="attack" ${cfg.sendAs === "attack" ? "selected" : ""}>Enviar como Ataque</option>
                        <option value="support" ${cfg.sendAs === "support" ? "selected" : ""}>Enviar como Apoio</option>
                    </select>
                </div>

                ${cfg.troopMode === "custom" ? `
                    <div class="th-table-wrap" style="margin-bottom:10px">
                        <table class="th-table">
                            <thead><tr>${SNIPE_UNITS.map(u => `<th class="th-center">${renderUnitIcon(u, 18)}</th>`).join("")}</tr></thead>
                            <tbody><tr>${SNIPE_UNITS.map(u => `<td class="th-center"><input class="th-unit-input" type="number" min="0" data-snipe-unit="${u}" value="${cfg.customUnits[u] ?? 0}"></td>`).join("")}</tr></tbody>
                        </table>
                    </div>
                ` : ""}

                <div class="th-btn-row">
                    ${this.armedPhase !== "idle"
                        ? `<button type="button" class="th-btn th-btn-danger" data-tool-action="disarm">Desarmar agora</button>`
                        : `
                            <button type="button" class="th-btn th-btn-primary" data-tool-action="arm-send" ${onConfirm ? "" : "disabled"}>
                                ${onConfirm ? "Armar Envio na Praça" : "Abre confirmação na Praça"}
                            </button>
                            <button type="button" class="th-btn th-btn-primary" data-tool-action="arm-bg">
                                ${ICONS.zap} Armar Envio + Cancelar Automático
                            </button>
                            <button type="button" class="th-btn th-btn-ghost" data-tool-action="arm-cancel" ${hasCancelBtn ? "" : "disabled"}>
                                ${hasCancelBtn ? "Armar Só Cancelar" : "Sem comando cancelável"}
                            </button>
                        `}
                </div>
                <p class="th-status-msg">${escapeHtml(this.statusText)}</p>
            </div>
        `;
    }

    private renderAutoTab(): string {
        const cfg = this.getConfig();
        return `
            <div class="th-panel">
                <div class="th-panel-title">Snipe por Cancelamento Automático</div>
                <p class="th-help">Agenda o cancel-snipe automaticamente quando um ataque com nobre entra na janela de 20 minutos antes do impacto.</p>
                <div class="th-check-row" style="margin-bottom:12px">
                    <label class="th-check"><input type="checkbox" data-cfg="autoSnipeEnabled" ${cfg.autoSnipeEnabled ? "checked" : ""}><span>Ativar Snipe Automático nesta conta</span></label>
                    <label class="th-check"><input type="checkbox" data-cfg="autoAntiSnipeBeforeNoble" ${cfg.autoAntiSnipeBeforeNoble ? "checked" : ""}><span>Usar apoio/anti-snipe leve antes do 1º nobre</span></label>
                </div>
                <div class="th-form-grid">
                    <label class="th-field">
                        <span>Onde as tropas devem voltar</span>
                        <select class="th-input" data-cfg="autoTriggerMode">
                            <option value="before_noble" ${cfg.autoTriggerMode === "before_noble" ? "selected" : ""}>Antes do nobre (corta no 2º nobre)</option>
                            <option value="before_green_noble" ${cfg.autoTriggerMode === "before_green_noble" ? "selected" : ""}>Antes do nobre verde (pequeno)</option>
                            <option value="after_cmd_n" ${cfg.autoTriggerMode === "after_cmd_n" ? "selected" : ""}>Depois do comando Nº selecionado</option>
                            <option value="after_last_dodge" ${cfg.autoTriggerMode === "after_last_dodge" ? "selected" : ""}>Depois do último comando (funciona como desvio)</option>
                        </select>
                    </label>
                    <label class="th-field"><span>Máximo de snipes simultâneos por aldeia</span><input class="th-input th-mono" type="number" min="1" max="5" data-cfg="autoMaxPerVillage" value="${cfg.autoMaxPerVillage}"></label>
                    <label class="th-field"><span>Tentativas de precisão</span><input class="th-input th-mono" type="number" min="1" max="50" data-cfg="attempts" value="${cfg.attempts}"></label>
                    <label class="th-field"><span>Começar tentativa antes (segundos)</span><input class="th-input th-mono" type="number" min="2" max="60" data-cfg="startBeforeSec" value="${cfg.startBeforeSec}"></label>
                </div>
            </div>
        `;
    }

    private renderSyncTab(): string {
        const clk = ServerClock.getState();
        const cfg = this.getConfig();
        return `
            <div class="th-kpi-row">
                <div class="th-mini-stat"><span class="th-mini-label">Fonte do Relógio</span><strong class="th-mini-val">${escapeHtml(clk.source)}</strong></div>
                <div class="th-mini-stat"><span class="th-mini-label">Offset Servidor</span><strong class="th-mini-val th-mono">${clk.offsetMs} ms</strong></div>
                <div class="th-mini-stat"><span class="th-mini-label">RTT / Ping Medido</span><strong class="th-mini-val th-mono">${clk.rttMs} ms</strong></div>
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Calibração de Latência &amp; Teste de Disparo</div>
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

    private renderConfigTab(): string {
        const cfg = this.getConfig();
        return `
            <div class="th-panel">
                <div class="th-panel-title">Onde Executar, Etiquetas &amp; Reserva</div>
                <div class="th-form-grid">
                    <label class="th-field">
                        <span>Onde os snipes são executados</span>
                        <select class="th-input" data-cfg="execScope">
                            <option value="any_tab" ${cfg.execScope === "any_tab" ? "selected" : ""}>Qualquer aba do jogo (a Praça tem prioridade)</option>
                            <option value="place_only" ${cfg.execScope === "place_only" ? "selected" : ""}>Apenas na aba fixa da Praça de Reuniões</option>
                        </select>
                    </label>
                    <label class="th-field"><span>Etiqueta ao agendar</span><input class="th-input" type="text" data-cfg="tagOnSchedule" value="${escapeHtml(cfg.tagOnSchedule)}"></label>
                    <label class="th-field"><span>Etiqueta ao concluir</span><input class="th-input" type="text" data-cfg="tagOnComplete" value="${escapeHtml(cfg.tagOnComplete)}"></label>
                </div>
                <div class="th-check-row">
                    <label class="th-check"><input type="checkbox" data-cfg="reserveTroopsWhenArmed" ${cfg.reserveTroopsWhenArmed ? "checked" : ""}><span>Reservar tropas no Livro de Reservas enquanto armado (impede Farm/Coleta de usá-las)</span></label>
                    <label class="th-check"><input type="checkbox" data-cfg="hideReturnsInPlace" ${cfg.hideReturnsInPlace ? "checked" : ""}><span>Ocultar retornos e farm na Praça de Reuniões</span></label>
                </div>
            </div>
        `;
    }

    public async onAction(action: string, target: HTMLElement): Promise<void> {
        if (action === "arm-send") {
            this.armSend(false);
        } else if (action === "arm-bg") {
            this.armSend(true);
        } else if (action === "arm-cancel") {
            this.armCancelCommand();
        } else if (action === "disarm") {
            this.disarm();
        } else if (action === "set-win-mode") {
            const mode = target.dataset.mode as CancelSnipeConfig["windowMode"];
            if (mode) Store.setToolConfig(this.id, { windowMode: mode });
        } else if (action === "set-troop-mode") {
            const mode = target.dataset.mode as CancelSnipeConfig["troopMode"];
            if (mode) Store.setToolConfig(this.id, { troopMode: mode });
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
        if (target.dataset.snipeUnit) {
            const cfg = this.getConfig();
            const unit = target.dataset.snipeUnit as UnitId;
            const qty = Math.max(0, Math.floor(Number(target.value) || 0));
            Store.setToolConfig(this.id, { customUnits: { ...cfg.customUnits, [unit]: qty } });
            return;
        }
        const key = target.dataset.cfg;
        if (!key) return;
        const val =
            target instanceof HTMLInputElement && target.type === "checkbox"
                ? target.checked
                : target instanceof HTMLInputElement && target.type === "number"
                    ? Number(target.value)
                    : target.value;
        Store.setToolConfig(this.id, { [key]: val });
        if (key === "hideReturnsInPlace") this.applyHideReturnsInPlace();
    }
}
