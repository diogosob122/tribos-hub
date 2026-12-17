import { HubTool, ToolRuntimeInfo, ToolSubTab } from "../../core/types";
import { Store } from "../../core/Store";
import { ActivityLog } from "../../core/ActivityLog";
import { ToolEngine } from "../../core/ToolEngine";
import { ServerClock } from "../../core/ServerClock";
import { EventBus } from "../../core/EventBus";
import { TabCoordinator } from "../../core/TabCoordinator";
import { TroopReservationLedger } from "../../core/TroopReservationLedger";
import { WorldConfig } from "../../game/WorldConfig";
import { PlaceDispatcher } from "../../game/PlaceDispatcher";
import { UnitId, renderUnitIcon } from "../../game/UnitDatabase";
import { GameData } from "../../modules/game/GameData";
import { ICONS } from "../../ui/icons";
import { escapeHtml } from "../../ui/escapeHtml";

const DODGE_UNITS: UnitId[] = ["spear", "sword", "axe", "spy", "light", "heavy", "ram", "catapult", "snob"];

export interface ScheduledDodge {
    id: string;
    villageId: number;
    villageCoord: string;
    attackTimeHms: string;
    attackTs: number;
    sendTs: number;
    cancelTs: number;
    returnTs: number;
    destCoord: string;
    commandType: "support" | "attack";
    status: "pending_send" | "sent_waiting_cancel" | "done" | "error";
    note?: string;
}

interface DodgeLogEntry {
    ts: number;
    coord: string;
    message: string;
    ok: boolean;
}

interface TroopDodgeConfig extends Record<string, unknown> {
    autoDodge: boolean;
    dodgeSmall: boolean;
    dodgeMedium: boolean;
    dodgeLarge: boolean;
    noblePolicy: "leave_for_snipe" | "dodge_too";
    destMode: "attacker" | "custom";
    customCoord: string;
    sendAs: "support" | "attack";
    keepInVillage: Partial<Record<UnitId, number>>;
    returnAfterSec: number;
    scheduledTroopPolicy: "guard" | "take_all";
    manualAttackTime: string;
    manualOriginCoord: string;
}

const DEFAULTS: TroopDodgeConfig = {
    autoDodge: false,
    dodgeSmall: false,
    dodgeMedium: true,
    dodgeLarge: true,
    noblePolicy: "leave_for_snipe",
    destMode: "custom",
    customCoord: "500|500",
    sendAs: "support",
    keepInVillage: {},
    returnAfterSec: 40,
    scheduledTroopPolicy: "guard",
    manualAttackTime: "12:00:00",
    manualOriginCoord: ""
};

export function computeDodgeTimeline(
    attackTs: number,
    returnAfterSec: number,
    cancelWindowMin: number,
    nowMs: number = ServerClock.now()
): { sendTs: number; cancelTs: number; returnTs: number; valid: boolean; reason?: string } {
    const returnTs = attackTs + Math.max(5, returnAfterSec) * 1000;
    const maxSafeHalfSec = Math.max(20, cancelWindowMin * 60 - 20);
    const availableSpanSec = Math.floor((returnTs - nowMs - 4000) / 1000);
    if (availableSpanSec < 20) {
        return {
            sendTs: nowMs,
            cancelTs: nowMs,
            returnTs,
            valid: false,
            reason: "Tempo insuficiente para enviar e cancelar antes do impacto."
        };
    }

    // Ideal: sai antes do impacto e cancela antes/perto do impacto dentro da janela de cancelamento
    const halfSec = Math.min(maxSafeHalfSec, Math.floor(availableSpanSec / 2));
    const sendTs = returnTs - halfSec * 2 * 1000;
    const cancelTs = returnTs - halfSec * 1000;

    return {
        sendTs,
        cancelTs,
        returnTs,
        valid: sendTs < attackTs && sendTs >= nowMs
    };
}

/**
 * FASE 2 — Desviar Tropas (Auto-Dodge & Desvio Agendado):
 * - Envia tropas para fora antes do impacto e cancela no instante exato para regressarem X segundos depois.
 * - Protege tropas reservadas no `TroopReservationLedger` (Snipes / OPs).
 * - Evita desvios duplicados quando vários ataques cabem na mesma janela de cobertura.
 */
export class TroopDodgeTool implements HubTool {
    public readonly id = "troop-dodge";
    public readonly name = "Desviar Tropas";
    public readonly shortDesc = "Retira tropas antes do impacto e cancela para voltar segundos depois, protegendo snipes.";
    public readonly infoBanner =
        "Calcula automaticamente saída e cancelamento dentro da janela do mundo para as tropas estarem fora no impacto e regressarem logo a seguir. Respeita o Livro de Reservas de Tropas.";
    public readonly category = "defesa" as const;
    public readonly screenLabel = "Toda tela";
    public readonly targetScreen = { screen: "place" };
    public readonly accent = "#f59e0b";
    public readonly icon = ICONS.shuffle;

    private running = false;
    private scheduled: ScheduledDodge[] = [];
    private activeTimers = new Map<string, () => void>();
    private logs: DodgeLogEntry[] = [];
    private statusText = "Em espera";

    private getConfig(): TroopDodgeConfig {
        const cfg = Store.getToolConfig<TroopDodgeConfig>(this.id, DEFAULTS);
        return {
            ...DEFAULTS,
            ...cfg,
            keepInVillage: { ...(cfg.keepInVillage ?? {}) }
        };
    }

    public matchesScreen(): boolean {
        return true;
    }

    public getSubTabs(): ToolSubTab[] {
        const pending = this.scheduled.filter(s => s.status === "pending_send" || s.status === "sent_waiting_cancel").length;
        return [
            { id: "config", label: "Configurações de Desvio", icon: ICONS.sliders },
            { id: "agendados", label: "Desvios Agendados", icon: ICONS.clock, badge: pending || undefined },
            { id: "logs", label: "Logs", icon: ICONS.list, badge: this.logs.length || undefined }
        ];
    }

    constructor() {
        EventBus.on("defense:handoff", payload => {
            if (payload.action !== "dodge") return;
            Store.setToolConfig(this.id, {
                manualAttackTime: payload.arrivalHms,
                manualOriginCoord: payload.originCoord
            });
            this.scheduleDodge(payload.arrivalTs, payload.originCoord, payload.targetVillageCoord);
            ToolEngine.notifyUpdate();
        });
    }

    public onEnable(): void {
        this.running = true;
        this.statusText = "A vigiar desvios";
    }

    public onDisable(): void {
        this.running = false;
        this.clearAllTimers();
        this.statusText = "Desligado";
    }

    private clearAllTimers(): void {
        this.activeTimers.forEach(fn => fn());
        this.activeTimers.clear();
    }

    private computeUnitsToDodge(home: Partial<Record<UnitId, number>>): Partial<Record<UnitId, number>> {
        const cfg = this.getConfig();
        const vid = GameData.villageId;
        let base: Record<string, number> = {};
        for (const [u, qty] of Object.entries(home)) base[u] = Math.max(0, Math.floor(qty ?? 0));

        if (cfg.scheduledTroopPolicy === "guard" && vid && Store.load().respectTroopReservations) {
            base = TroopReservationLedger.getAvailableAfterReservations(vid, base);
        }

        const out: Partial<Record<UnitId, number>> = {};
        for (const u of DODGE_UNITS) {
            const avail = base[u] ?? 0;
            const keep = Math.max(0, Math.floor(cfg.keepInVillage[u] ?? 0));
            const sendQty = Math.max(0, avail - keep);
            if (sendQty > 0) out[u] = sendQty;
        }
        return out;
    }

    public scheduleDodge(attackTs: number, attackerCoord = "", villageCoord = GameData.villageCoord || ""): boolean {
        const cfg = this.getConfig();
        const destCoord =
            cfg.destMode === "attacker" && /\d{3}\|\d{3}/.test(attackerCoord)
                ? attackerCoord
                : cfg.customCoord.trim();
        if (!/^\d{3}\|\d{3}$/.test(destCoord)) {
            EventBus.emit("toast:show", { message: "Define uma coordenada de destino válida para o desvio.", level: "warn" });
            return false;
        }

        // Verifica cobertura: se já existe desvio agendado cuja janela cobre este ataque, não duplica!
        const covered = this.scheduled.find(
            s =>
                (s.status === "pending_send" || s.status === "sent_waiting_cancel") &&
                s.sendTs <= attackTs &&
                s.returnTs >= attackTs
        );
        if (covered) {
            this.pushLog(destCoord, `Ataque das ${ServerClock.formatMs(attackTs).slice(0, 8)} já coberto pelo desvio existente.`, true);
            EventBus.emit("toast:show", { message: "Ataque já coberto por um desvio agendado!", level: "info" });
            return true;
        }

        const tl = computeDodgeTimeline(attackTs, cfg.returnAfterSec, WorldConfig.get().cancelWindowMin);
        if (!tl.valid) {
            EventBus.emit("toast:show", { message: tl.reason ?? "Janela de desvio inválida.", level: "warn" });
            return false;
        }

        const id = `ddg_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`;
        const entry: ScheduledDodge = {
            id,
            villageId: GameData.villageId,
            villageCoord: villageCoord || GameData.villageCoord || "—",
            attackTimeHms: ServerClock.formatMs(attackTs).slice(0, 8),
            attackTs,
            sendTs: tl.sendTs,
            cancelTs: tl.cancelTs,
            returnTs: tl.returnTs,
            destCoord,
            commandType: cfg.sendAs,
            status: "pending_send"
        };

        this.scheduled.push(entry);
        this.armDodgeTimers(entry);
        ActivityLog.add(
            this.id,
            this.name,
            `Desvio agendado: sai ${ServerClock.formatMs(entry.sendTs).slice(0, 8)} → cancela ${ServerClock.formatMs(entry.cancelTs).slice(0, 8)} → volta ${ServerClock.formatMs(entry.returnTs).slice(0, 8)}.`,
            "success"
        );
        ToolEngine.notifyUpdate();
        return true;
    }

    private armDodgeTimers(entry: ScheduledDodge): void {
        const stopSend = ServerClock.scheduleAt(entry.sendTs, () => {
            void this.executeSendStep(entry);
        });
        this.activeTimers.set(`${entry.id}:send`, stopSend);
    }

    private async executeSendStep(entry: ScheduledDodge): Promise<void> {
        if (!TabCoordinator.claimCommandLock(`dodge-send:${entry.id}`, 30_000)) return;
        const home = await PlaceDispatcher.fetchHomeUnits();
        const units = this.computeUnitsToDodge(home);
        const total = Object.values(units).reduce((s, n) => s + (n ?? 0), 0);
        if (total <= 0) {
            entry.status = "error";
            entry.note = "Sem tropas disponíveis para desviar (após reservas).";
            this.pushLog(entry.destCoord, entry.note, false);
            ToolEngine.notifyUpdate();
            return;
        }

        const res = await PlaceDispatcher.sendCommand(entry.destCoord, units, {
            commandType: entry.commandType,
            critical: true,
            villageId: entry.villageId || undefined
        });

        if (!res.ok) {
            entry.status = "error";
            entry.note = res.error ?? "Falha ao enviar desvio.";
            this.pushLog(entry.destCoord, entry.note, false);
            ToolEngine.notifyUpdate();
            return;
        }

        entry.status = "sent_waiting_cancel";
        this.pushLog(entry.destCoord, `Desvio enviado (${total} tropas como ${entry.commandType}). A aguardar cancelamento.`, true);
        ToolEngine.notifyUpdate();

        const stopCancel = ServerClock.scheduleAt(entry.cancelTs, () => {
            void this.executeCancelStep(entry);
        });
        this.activeTimers.set(`${entry.id}:cancel`, stopCancel);
    }

    private async executeCancelStep(entry: ScheduledDodge): Promise<void> {
        if (!TabCoordinator.claimCommandLock(`dodge-cancel:${entry.id}`, 30_000)) return;
        const ok = await PlaceDispatcher.cancelOutgoingByCoord(entry.destCoord, entry.villageId || undefined);
        entry.status = ok ? "done" : "error";
        entry.note = ok ? `Cancelado às ${ServerClock.formatMs().slice(0, 8)}` : "Não foi possível cancelar o comando.";
        this.pushLog(entry.destCoord, entry.note, ok);
        ActivityLog.add(this.id, this.name, `Desvio ${entry.destCoord}: ${entry.note}`, ok ? "success" : "error");
        ToolEngine.notifyUpdate();
    }

    private pushLog(coord: string, message: string, ok: boolean): void {
        this.logs.unshift({ ts: ServerClock.now(), coord, message, ok });
        if (this.logs.length > 80) this.logs.pop();
    }

    public getRuntimeInfo(): ToolRuntimeInfo {
        const active = this.scheduled.filter(s => s.status === "pending_send" || s.status === "sent_waiting_cancel");
        const nextTs = active.length > 0
            ? Math.min(...active.map(s => (s.status === "pending_send" ? s.sendTs : s.cancelTs)))
            : null;
        const countdownSec = nextTs ? Math.max(0, Math.round((nextTs - ServerClock.now()) / 1000)) : null;

        return {
            running: this.running || active.length > 0,
            statusText: active.length > 0
                ? `${active.length} desvio(s) armado(s)`
                : this.running
                    ? this.statusText
                    : "Desligado",
            badge: active.length || undefined,
            countdownSec,
            alert: active.length > 0,
            priority: active.length > 0 ? "critical" : "normal"
        };
    }

    public renderTab(activeSubTab = "config"): string {
        if (activeSubTab === "agendados") return this.renderScheduledTab();
        if (activeSubTab === "logs") return this.renderLogsTab();
        return this.renderConfigTab();
    }

    private renderConfigTab(): string {
        const cfg = this.getConfig();
        const worldCancel = WorldConfig.get().cancelWindowMin;
        const previewAtkTs = ServerClock.resolveTargetTimestamp(cfg.manualAttackTime, 0, 0) ?? (ServerClock.now() + 25 * 60_000);
        const tl = computeDodgeTimeline(previewAtkTs, cfg.returnAfterSec, worldCancel);

        return `
            <div class="th-panel">
                <div class="th-panel-title">Como o Desvio Acontece (Janela do Mundo: ${worldCancel} min)</div>
                <div class="th-timeline-strip">
                    <div class="th-tl-step">
                        <span class="th-tl-dot is-blue"></span>
                        <strong class="th-mono">${ServerClock.formatMs(tl.sendTs).slice(0, 8)}</strong>
                        <span>Tropas saem</span>
                    </div>
                    <div class="th-tl-line"></div>
                    <div class="th-tl-step">
                        <span class="th-tl-dot is-amber"></span>
                        <strong class="th-mono">${ServerClock.formatMs(tl.cancelTs).slice(0, 8)}</strong>
                        <span>Cancela a caminho</span>
                    </div>
                    <div class="th-tl-line"></div>
                    <div class="th-tl-step">
                        <span class="th-tl-dot is-red"></span>
                        <strong class="th-mono">${ServerClock.formatMs(previewAtkTs).slice(0, 8)}</strong>
                        <span>Ataque bate vazio</span>
                    </div>
                    <div class="th-tl-line"></div>
                    <div class="th-tl-step">
                        <span class="th-tl-dot is-green"></span>
                        <strong class="th-mono">${ServerClock.formatMs(tl.returnTs).slice(0, 8)}</strong>
                        <span>Volta (+${cfg.returnAfterSec}s)</span>
                    </div>
                </div>
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Agendar Desvio Rápido</div>
                <div class="th-form-grid th-grid-3">
                    <label class="th-field">
                        <span>Hora do ataque (HH:MM:SS)</span>
                        <input class="th-input th-mono" type="text" data-cfg="manualAttackTime" value="${escapeHtml(cfg.manualAttackTime)}" placeholder="14:30:00">
                    </label>
                    <label class="th-field">
                        <span>Origem do ataque (opcional)</span>
                        <input class="th-input th-mono" type="text" data-cfg="manualOriginCoord" value="${escapeHtml(cfg.manualOriginCoord)}" placeholder="504|480">
                    </label>
                    <label class="th-field">
                        <span>Voltar após impacto (segundos)</span>
                        <input class="th-input th-mono" type="number" min="5" max="300" data-cfg="returnAfterSec" value="${cfg.returnAfterSec}">
                    </label>
                </div>
                <div class="th-btn-row">
                    <button type="button" class="th-btn th-btn-primary" data-tool-action="schedule-manual">${ICONS.shuffle} Agendar Desvio</button>
                </div>
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Regras, Destino &amp; Proteção de Comandos</div>
                <div class="th-form-grid">
                    <label class="th-field">
                        <span>Destino das tropas</span>
                        <select class="th-input" data-cfg="destMode">
                            <option value="custom" ${cfg.destMode === "custom" ? "selected" : ""}>Outra coordenada (Recomendado)</option>
                            <option value="attacker" ${cfg.destMode === "attacker" ? "selected" : ""}>Aldeia do atacante</option>
                        </select>
                    </label>
                    <label class="th-field">
                        <span>Coordenada segura de destino</span>
                        <input class="th-input th-mono" type="text" data-cfg="customCoord" value="${escapeHtml(cfg.customCoord)}" placeholder="500|500">
                    </label>
                    <label class="th-field">
                        <span>Enviar comando como</span>
                        <select class="th-input" data-cfg="sendAs">
                            <option value="support" ${cfg.sendAs === "support" ? "selected" : ""}>Apoio (mais seguro se falhar cancelamento)</option>
                            <option value="attack" ${cfg.sendAs === "attack" ? "selected" : ""}>Ataque</option>
                        </select>
                    </label>
                    <label class="th-field">
                        <span>Política para Nobres a chegar</span>
                        <select class="th-input" data-cfg="noblePolicy">
                            <option value="leave_for_snipe" ${cfg.noblePolicy === "leave_for_snipe" ? "selected" : ""}>Deixar para o Snipe (Recomendado)</option>
                            <option value="dodge_too" ${cfg.noblePolicy === "dodge_too" ? "selected" : ""}>Desviar também</option>
                        </select>
                    </label>
                    <label class="th-field">
                        <span>Comandos agendados saindo desta aldeia</span>
                        <select class="th-input" data-cfg="scheduledTroopPolicy">
                            <option value="guard" ${cfg.scheduledTroopPolicy === "guard" ? "selected" : ""}>Guardar as tropas deles (Recomendado)</option>
                            <option value="take_all" ${cfg.scheduledTroopPolicy === "take_all" ? "selected" : ""}>Levar tudo no desvio</option>
                        </select>
                    </label>
                    <div class="th-field">
                        <span>Desvio automático (tamanhos)</span>
                        <div class="th-inline-controls" style="margin-top:6px">
                            <label class="th-check"><input type="checkbox" data-cfg="autoDodge" ${cfg.autoDodge ? "checked" : ""}><span>Auto</span></label>
                            <label class="th-check"><input type="checkbox" data-cfg="dodgeLarge" ${cfg.dodgeLarge ? "checked" : ""}><span>Grandes</span></label>
                            <label class="th-check"><input type="checkbox" data-cfg="dodgeMedium" ${cfg.dodgeMedium ? "checked" : ""}><span>Médios</span></label>
                            <label class="th-check"><input type="checkbox" data-cfg="dodgeSmall" ${cfg.dodgeSmall ? "checked" : ""}><span>Pequenos</span></label>
                        </div>
                    </div>
                </div>

                <div class="th-divider"></div>
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
                    <span class="th-field" style="margin:0">Manter na aldeia (0 = desviar todas as tropas desta unidade)</span>
                    <button type="button" class="th-btn th-btn-ghost th-btn-xs" data-tool-action="zero-keep">Zerar</button>
                </div>
                <div class="th-table-wrap">
                    <table class="th-table">
                        <thead><tr>${DODGE_UNITS.map(u => `<th class="th-center">${renderUnitIcon(u, 18)}</th>`).join("")}</tr></thead>
                        <tbody>
                            <tr>
                                ${DODGE_UNITS.map(u => `
                                    <td class="th-center">
                                        <input class="th-unit-input" type="number" min="0" data-keep-unit="${u}" value="${cfg.keepInVillage[u] ?? 0}">
                                    </td>
                                `).join("")}
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    }

    private renderScheduledTab(): string {
        if (this.scheduled.length === 0) {
            return `<div class="th-panel"><p class="th-muted">Nenhum desvio agendado de momento. Agenda acima ou clica em <strong>Desviar</strong> no Centro de Defesa Especializada.</p></div>`;
        }
        return `
            <div class="th-panel">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
                    <div class="th-panel-title" style="margin:0">Desvios Agendados (${this.scheduled.length})</div>
                    <button type="button" class="th-btn th-btn-ghost th-btn-xs" data-tool-action="clear-done">Limpar concluídos</button>
                </div>
                <div class="th-table-wrap">
                    <table class="th-table">
                        <thead><tr><th>Ataque</th><th>Sai</th><th>Cancela</th><th>Volta</th><th>Destino</th><th>Estado</th><th></th></tr></thead>
                        <tbody>
                            ${this.scheduled.map(s => {
                                const stBadge =
                                    s.status === "done"
                                        ? `<span class="th-badge th-badge-green">Concluído</span>`
                                        : s.status === "error"
                                            ? `<span class="th-badge th-badge-red">${escapeHtml(s.note || "Erro")}</span>`
                                            : s.status === "sent_waiting_cancel"
                                                ? `<span class="th-badge th-badge-amber">A cancelar</span>`
                                                : `<span class="th-badge th-badge-blue">Para enviar</span>`;
                                return `
                                    <tr>
                                        <td class="th-mono"><strong>${escapeHtml(s.attackTimeHms)}</strong></td>
                                        <td class="th-mono">${ServerClock.formatMs(s.sendTs).slice(0, 8)}</td>
                                        <td class="th-mono">${ServerClock.formatMs(s.cancelTs).slice(0, 8)}</td>
                                        <td class="th-mono">${ServerClock.formatMs(s.returnTs).slice(0, 8)}</td>
                                        <td class="th-mono">${escapeHtml(s.destCoord)} (${s.commandType === "support" ? "Apoio" : "Ataque"})</td>
                                        <td>${stBadge}</td>
                                        <td class="th-num"><button type="button" class="th-btn th-btn-ghost th-btn-xs" data-tool-action="cancel-dodge" data-dodge-id="${escapeHtml(s.id)}">Remover</button></td>
                                    </tr>
                                `;
                            }).join("")}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    }

    private renderLogsTab(): string {
        return `
            <div class="th-panel">
                <div class="th-panel-title">Histórico de Desvios (${this.logs.length})</div>
                ${this.logs.length === 0
                    ? `<p class="th-muted">Nenhum evento registado ainda.</p>`
                    : this.logs.map(l => `
                        <div class="th-log-row">
                            <span class="th-log-time">${ServerClock.formatMs(l.ts).slice(0, 8)}</span>
                            <span class="th-log-tool th-mono">${escapeHtml(l.coord)}</span>
                            <span class="th-badge ${l.ok ? "th-badge-green" : "th-badge-red"}">${l.ok ? "OK" : "ERRO"}</span>
                            <span>${escapeHtml(l.message)}</span>
                        </div>
                    `).join("")}
            </div>
        `;
    }

    public onAction(action: string, target: HTMLElement): void {
        const cfg = this.getConfig();
        if (action === "schedule-manual") {
            const ts = ServerClock.resolveTargetTimestamp(cfg.manualAttackTime, 0, 0);
            if (!ts) {
                EventBus.emit("toast:show", { message: "Hora inválida. Usa o formato HH:MM:SS.", level: "warn" });
                return;
            }
            this.scheduleDodge(ts, cfg.manualOriginCoord);
        } else if (action === "zero-keep") {
            Store.setToolConfig(this.id, { keepInVillage: {} });
        } else if (action === "clear-done") {
            this.scheduled = this.scheduled.filter(s => s.status === "pending_send" || s.status === "sent_waiting_cancel");
        } else if (action === "cancel-dodge") {
            const id = target.dataset.dodgeId;
            if (!id) return;
            this.activeTimers.get(`${id}:send`)?.();
            this.activeTimers.get(`${id}:cancel`)?.();
            this.activeTimers.delete(`${id}:send`);
            this.activeTimers.delete(`${id}:cancel`);
            this.scheduled = this.scheduled.filter(s => s.id !== id);
        }
    }

    public onChange(target: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement): void {
        if (target.dataset.keepUnit) {
            const cfg = this.getConfig();
            const unit = target.dataset.keepUnit as UnitId;
            const val = Math.max(0, Math.floor(Number(target.value) || 0));
            Store.setToolConfig(this.id, {
                keepInVillage: { ...cfg.keepInVillage, [unit]: val }
            });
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
    }
}
