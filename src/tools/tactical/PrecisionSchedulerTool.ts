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
import { UNIT_SPECS, UnitId, calcDistance, renderUnitIcon } from "../../game/UnitDatabase";
import { GameData } from "../../modules/game/GameData";
import { ICONS } from "../../ui/icons";
import { escapeHtml } from "../../ui/escapeHtml";

export type OpScenarioId = "nt_only" | "clear_nt" | "nt_antisnipe" | "nt_support" | "full_op";

export interface OpWaveSpec {
    role: "Limpeza" | "Nobre" | "Anti-Snipe" | "Apoio";
    offsetMs: number;
    slowestUnit: UnitId;
    originCoord: string;
    targetCoord: string;
    arrivalTs: number;
    launchTs: number;
    feasible: boolean;
}

const CATAPULT_TARGETS: Array<[string, string]> = [
    ["", "Padrão (Muralha)"],
    ["wall", "Muralha"],
    ["place", "Praça de Reuniões"],
    ["farm", "Quinta"],
    ["main", "Edifício Principal"],
    ["smith", "Ferreiro"],
    ["snob", "Academia"],
    ["storage", "Armazém"],
    ["barracks", "Quartel"],
    ["stable", "Estábulo"]
];

interface SchedulerConfig extends Record<string, unknown> {
    commandType: "attack" | "support" | "fake" | "backtime";
    triggerMode: "arrival" | "send";
    targetTime: string;
    targetMs: number;
    offsetMs: number;
    catapultTarget: string;
    reserveWhenArmed: boolean;
    // OP Builder
    opScenario: OpScenarioId;
    opTargetCoord: string;
    opArrivalTime: string;
    opArrivalMs: number;
    opClearOrigins: string;
    opNobleOrigin: string;
    opSupportOrigins: string;
    opGapMs: number;
    opCatapultTarget: string;
    // Bate-e-Volta
    bvTargetCoord: string;
    bvTimes: number;
    bvSendAs: "attack" | "support";
    // Backtime
    btOriginCoord: string;
    btEnemyCoord: string;
    btEnemyImpactHms: string;
    btEnemyUnit: UnitId;
    btMyUnit: UnitId;
    btBufferMs: number;
}

const DEFAULTS: SchedulerConfig = {
    commandType: "attack",
    triggerMode: "arrival",
    targetTime: "12:00:00",
    targetMs: 100,
    offsetMs: 0,
    catapultTarget: "",
    reserveWhenArmed: true,
    opScenario: "full_op",
    opTargetCoord: "505|485",
    opArrivalTime: "08:00:00",
    opArrivalMs: 100,
    opClearOrigins: "",
    opNobleOrigin: "",
    opSupportOrigins: "",
    opGapMs: 100,
    opCatapultTarget: "wall",
    bvTargetCoord: "500|500",
    bvTimes: 3,
    bvSendAs: "attack",
    btOriginCoord: "",
    btEnemyCoord: "",
    btEnemyImpactHms: "14:00:00",
    btEnemyUnit: "axe",
    btMyUnit: "light",
    btBufferMs: 200
};

/**
 * FASE 4 — Agendador de Precisão (ms) + OP Builder Avançado (5 cenários) + Bate-e-Volta + Backtime.
 */
export class PrecisionSchedulerTool implements HubTool {
    public readonly id = "precision-scheduler";
    public readonly name = "Agendador & OP Builder";
    public readonly shortDesc = "Disparo ao milissegundo, construtor de OPs multi-onda (5 cenários), alvo de catapulta e Backtime.";
    public readonly infoBanner =
        "Dispara na confirmação da Praça ao milissegundo exato, escolhe o alvo da Catapulta automaticamente e planeia Operações completas (Limpeza + NT + Anti-snipe + Apoio pós-nobre).";
    public readonly category = "ataque" as const;
    public readonly screenLabel = "Praça > Confirmar / Toda tela";
    public readonly targetScreen = { screen: "place" };
    public readonly accent = "#f43f5e";
    public readonly icon = ICONS.clock;

    private armed = false;
    private cancelFn: (() => void) | null = null;
    private armedLaunchTs: number | null = null;
    private reservationId: string | null = null;
    private opWaves: OpWaveSpec[] = [];
    private bvRemaining = 0;
    private bvTimer: number | null = null;
    private statusText = "Pronto";

    private getConfig(): SchedulerConfig {
        return Store.getToolConfig<SchedulerConfig>(this.id, DEFAULTS);
    }

    public matchesScreen(): boolean {
        return true;
    }

    public getSubTabs(): ToolSubTab[] {
        return [
            { id: "agendar", label: "Agendar Disparo", icon: ICONS.clock },
            { id: "op", label: "OP Builder", icon: ICONS.swords, badge: this.opWaves.length || undefined },
            { id: "batevolta", label: "Bate-e-Volta", icon: ICONS.refresh, badge: this.bvRemaining || undefined },
            { id: "backtime", label: "Calc. Backtime", icon: ICONS.target }
        ];
    }

    public onDisable(): void {
        this.disarm();
        this.stopBateVolta();
    }

    private releaseReservation(): void {
        if (this.reservationId) {
            TroopReservationLedger.release(this.reservationId);
            this.reservationId = null;
        }
    }

    private disarm(): void {
        this.cancelFn?.();
        this.cancelFn = null;
        this.armed = false;
        this.armedLaunchTs = null;
        this.releaseReservation();
        this.statusText = "Desarmado";
        ToolEngine.notifyUpdate();
    }

    private applyCatapultTargetOnConfirm(building: string): void {
        if (!building) return;
        const sel = document.querySelector<HTMLSelectElement>("select[name='building']");
        if (sel && Array.from(sel.options).some(o => o.value === building)) {
            sel.value = building;
            sel.dispatchEvent(new Event("change", { bubbles: true }));
        }
    }

    private arm(): void {
        const submitBtn = GameSelectors.getConfirmSubmitBtn();
        if (!submitBtn) {
            this.statusText = "Abre a página de confirmação de ataque/apoio primeiro.";
            EventBus.emit("toast:show", { message: this.statusText, level: "warn" });
            return;
        }
        const cfg = this.getConfig();
        const now = ServerClock.now();
        let launchTs: number | null = null;

        if (cfg.triggerMode === "send") {
            launchTs = ServerClock.resolveTargetTimestamp(cfg.targetTime, cfg.targetMs, cfg.offsetMs, now);
        } else {
            const arrivalTs = ServerClock.resolveTargetTimestamp(cfg.targetTime, cfg.targetMs, cfg.offsetMs, now);
            const marchSec = GameSelectors.readMarchDurationSec();
            if (arrivalTs === null) {
                this.statusText = "Hora alvo inválida (usa HH:MM:SS).";
                return;
            }
            if (marchSec !== null) {
                launchTs = arrivalTs - marchSec * 1000;
            } else {
                const curArr = GameSelectors.readArrivalClockHms();
                const curArrTs = curArr ? ServerClock.resolveTargetTimestamp(curArr, 0, 0, now) : null;
                if (!curArrTs) {
                    this.statusText = "Não foi possível ler a duração de marcha na página.";
                    return;
                }
                launchTs = now + (arrivalTs - curArrTs);
            }
        }

        if (launchTs === null || launchTs <= now + 50) {
            this.statusText = "A hora calculada de envio já passou!";
            EventBus.emit("toast:show", { message: this.statusText, level: "warn" });
            return;
        }

        this.disarm();
        this.armed = true;
        this.armedLaunchTs = launchTs;

        if (cfg.reserveWhenArmed && GameData.villageId) {
            this.reservationId = TroopReservationLedger.reserve({
                villageId: GameData.villageId,
                source: "scheduler",
                label: `${cfg.commandType.toUpperCase()} às ${ServerClock.formatMs(launchTs).slice(0, 8)}`,
                units: PlaceDispatcher.readHomeUnitsFromDom(document) as Record<string, number>,
                expiresAt: launchTs + 30_000
            });
        }

        this.statusText = `Armado (${cfg.commandType.toUpperCase()}): envio às ${ServerClock.formatMs(launchTs)}`;
        ActivityLog.add(this.id, this.name, this.statusText, "success");

        this.cancelFn = ServerClock.scheduleAt(launchTs, () => {
            this.applyCatapultTargetOnConfirm(cfg.catapultTarget);
            GameSelectors.getConfirmSubmitBtn()?.click();
            this.releaseReservation();
            this.armed = false;
            this.armedLaunchTs = null;
            this.statusText = `Disparado às ${ServerClock.formatMs()}`;
            ActivityLog.add(this.id, this.name, this.statusText, "success");
            EventBus.emit("toast:show", { message: this.statusText, level: "success" });
            ToolEngine.notifyUpdate();
        });
        ToolEngine.notifyUpdate();
    }

    private buildOpPlan(): void {
        const cfg = this.getConfig();
        const target = cfg.opTargetCoord.trim();
        if (!/^\d{3}\|\d{3}$/.test(target)) {
            EventBus.emit("toast:show", { message: "Define uma coordenada alvo válida (XXX|YYY).", level: "warn" });
            return;
        }
        const baseTs = ServerClock.resolveTargetTimestamp(cfg.opArrivalTime, cfg.opArrivalMs, 0);
        if (!baseTs) {
            EventBus.emit("toast:show", { message: "Hora de chegada do 1º nobre inválida.", level: "warn" });
            return;
        }

        const fallbackOrig = GameData.villageCoord || "500|500";
        const clearCoords = cfg.opClearOrigins.match(/\b\d{3}\|\d{3}\b/g) ?? [fallbackOrig];
        const nobleOrigin = cfg.opNobleOrigin.match(/\b\d{3}\|\d{3}\b/)?.[0] ?? fallbackOrig;
        const supCoords = cfg.opSupportOrigins.match(/\b\d{3}\|\d{3}\b/g) ?? [fallbackOrig];
        const gap = Math.max(50, Math.min(500, Number(cfg.opGapMs) || 100));
        const now = ServerClock.now();

        const waves: Array<{ role: OpWaveSpec["role"]; offsetMs: number; unit: UnitId; origin: string }> = [];

        if (cfg.opScenario === "clear_nt" || cfg.opScenario === "full_op") {
            waves.push({ role: "Limpeza", offsetMs: -50, unit: "ram", origin: clearCoords[0] });
        }
        waves.push({ role: "Nobre", offsetMs: 0, unit: "snob", origin: nobleOrigin });
        if (cfg.opScenario === "nt_antisnipe" || cfg.opScenario === "full_op") {
            waves.push({ role: "Anti-Snipe", offsetMs: Math.round(gap / 2), unit: "axe", origin: clearCoords[1] ?? clearCoords[0] });
        }
        waves.push({ role: "Nobre", offsetMs: gap, unit: "snob", origin: nobleOrigin });
        waves.push({ role: "Nobre", offsetMs: gap * 2, unit: "snob", origin: nobleOrigin });
        waves.push({ role: "Nobre", offsetMs: gap * 3, unit: "snob", origin: nobleOrigin });

        if (cfg.opScenario === "nt_support" || cfg.opScenario === "full_op") {
            waves.push({ role: "Apoio", offsetMs: gap * 3 + 50, unit: "sword", origin: supCoords[0] });
        }

        this.opWaves = waves.map(w => {
            const dist = calcDistance(w.origin, target);
            const travelSec = WorldConfig.travelSeconds(w.unit, dist);
            const arrivalTs = baseTs + w.offsetMs;
            const launchTs = arrivalTs - travelSec * 1000;
            return {
                role: w.role,
                offsetMs: w.offsetMs,
                slowestUnit: w.unit,
                originCoord: w.origin,
                targetCoord: target,
                arrivalTs,
                launchTs,
                feasible: launchTs > now + 5000
            };
        });

        EventBus.emit("toast:show", {
            message: `Operação gerada com ${this.opWaves.length} ondas (${this.opWaves.filter(w => w.feasible).length} viáveis).`,
            level: "success"
        });
    }

    private formatOpBbCode(): string {
        const cfg = this.getConfig();
        const header = `[b]Operação — Alvo [coord]${cfg.opTargetCoord}[/coord][/b]${cfg.opCatapultTarget ? ` · Catapulta: ${cfg.opCatapultTarget}` : ""}\n`;
        const lines = this.opWaves.map((w, i) =>
            `${i + 1}. [b]${w.role}[/b] ([coord]${w.originCoord}[/coord] → ${UNIT_SPECS[w.slowestUnit].short}) · Saída: [b]${ServerClock.formatMs(w.launchTs)}[/b] · Chegada: ${ServerClock.formatMs(w.arrivalTs)}`
        );
        return header + lines.join("\n");
    }

    private stopBateVolta(): void {
        this.bvRemaining = 0;
        if (this.bvTimer !== null) {
            window.clearTimeout(this.bvTimer);
            this.bvTimer = null;
        }
    }

    private async runBateVoltaStep(): Promise<void> {
        if (this.bvRemaining <= 0) return;
        const cfg = this.getConfig();
        const home = await PlaceDispatcher.fetchHomeUnits();
        const total = Object.values(home).reduce((s, n) => s + (n ?? 0), 0);
        if (total > 0) {
            const res = await PlaceDispatcher.sendCommand(cfg.bvTargetCoord.trim(), home, {
                commandType: cfg.bvSendAs
            });
            if (res.ok) {
                this.bvRemaining--;
                ActivityLog.add(this.id, this.name, `Bate-e-Volta enviado para ${cfg.bvTargetCoord} (restam ${this.bvRemaining}).`, "success");
            }
        }
        if (this.bvRemaining > 0) {
            const origin = GameData.villageCoord;
            const dist = origin ? calcDistance(origin, cfg.bvTargetCoord.trim()) : 1;
            const waitMs = Math.max(30_000, WorldConfig.travelSeconds("light", dist) * 2 * 1000 + 4000);
            this.bvTimer = window.setTimeout(() => void this.runBateVoltaStep(), waitMs);
        }
        ToolEngine.notifyUpdate();
    }

    public getRuntimeInfo(): ToolRuntimeInfo {
        const countdownSec =
            this.armed && this.armedLaunchTs
                ? Math.max(0, Math.round((this.armedLaunchTs - ServerClock.now()) / 1000))
                : null;
        return {
            running: this.armed || this.bvRemaining > 0,
            statusText: this.bvRemaining > 0 ? `Bate-e-Volta (${this.bvRemaining} restantes)` : this.statusText,
            countdownSec,
            nextRunAt: this.armedLaunchTs,
            alert: this.armed,
            priority: this.armed ? "critical" : "normal"
        };
    }

    public renderTab(activeSubTab = "agendar"): string {
        if (activeSubTab === "op") return this.renderOpBuilderTab();
        if (activeSubTab === "batevolta") return this.renderBateVoltaTab();
        if (activeSubTab === "backtime") return this.renderBacktimeTab();
        return this.renderScheduleTab();
    }

    private renderScheduleTab(): string {
        const cfg = this.getConfig();
        const onConfirm = Boolean(GameSelectors.getConfirmSubmitBtn());
        const arrivalDom = GameSelectors.readArrivalClockHms() ?? "—";
        const marchSec = GameSelectors.readMarchDurationSec();

        return `
            <div class="th-kpi-row">
                <div class="th-mini-stat"><span class="th-mini-label">Chegada se enviar agora</span><strong class="th-mini-val th-mono">${escapeHtml(arrivalDom)}</strong></div>
                <div class="th-mini-stat"><span class="th-mini-label">Duração de marcha</span><strong class="th-mini-val th-mono">${marchSec ? ServerClock.formatCountdown(marchSec) : "—"}</strong></div>
                <div class="th-mini-stat"><span class="th-mini-label">Ping / RTT</span><strong class="th-mini-val th-mono" style="color:var(--th-accent-soft)">${ServerClock.getState().rttMs} ms</strong></div>
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Agendar Comando ao Milissegundo</div>
                <div class="th-form-grid th-grid-3">
                    <label class="th-field">
                        <span>Tipo de comando</span>
                        <select class="th-input" data-cfg="commandType">
                            <option value="attack" ${cfg.commandType === "attack" ? "selected" : ""}>Ataque / Full</option>
                            <option value="support" ${cfg.commandType === "support" ? "selected" : ""}>Apoio / Snipe</option>
                            <option value="fake" ${cfg.commandType === "fake" ? "selected" : ""}>Fake</option>
                            <option value="backtime" ${cfg.commandType === "backtime" ? "selected" : ""}>Backtime</option>
                        </select>
                    </label>
                    <label class="th-field">
                        <span>Referência de tempo</span>
                        <select class="th-input" data-cfg="triggerMode">
                            <option value="arrival" ${cfg.triggerMode === "arrival" ? "selected" : ""}>Hora de Chegada (Arrival)</option>
                            <option value="send" ${cfg.triggerMode === "send" ? "selected" : ""}>Hora de Saída (Launch)</option>
                        </select>
                    </label>
                    <label class="th-field">
                        <span>Alvo da Catapulta</span>
                        <select class="th-input" data-cfg="catapultTarget">
                            ${CATAPULT_TARGETS.map(([val, label]) => `<option value="${val}" ${cfg.catapultTarget === val ? "selected" : ""}>${escapeHtml(label)}</option>`).join("")}
                        </select>
                    </label>
                    <label class="th-field"><span>Hora Alvo (HH:MM:SS)</span><input class="th-input th-mono" type="text" data-cfg="targetTime" value="${escapeHtml(cfg.targetTime)}"></label>
                    <label class="th-field"><span>Milissegundos (0–999)</span><input class="th-input th-mono" type="number" min="0" max="999" data-cfg="targetMs" value="${cfg.targetMs}"></label>
                    <label class="th-field"><span>Offset compensação (ms)</span><input class="th-input th-mono" type="number" min="-1500" max="1500" data-cfg="offsetMs" value="${cfg.offsetMs}"></label>
                </div>

                <div class="th-check-row">
                    <label class="th-check"><input type="checkbox" data-cfg="reserveWhenArmed" ${cfg.reserveWhenArmed ? "checked" : ""}><span>Reservar tropas no Livro de Reservas enquanto armado</span></label>
                </div>

                <div class="th-btn-row">
                    <button type="button" class="th-btn th-btn-ghost" data-tool-action="sync-now">Copiar hora atual</button>
                    <button type="button" class="th-btn th-btn-ghost" data-tool-action="calibrate">Calibrar RTT</button>
                    ${this.armed
                        ? `<button type="button" class="th-btn th-btn-danger" data-tool-action="disarm">Desarmar</button>`
                        : `<button type="button" class="th-btn th-btn-primary" data-tool-action="arm" ${onConfirm ? "" : "disabled"}>${onConfirm ? "Armar disparo" : "Abre a confirmação de ataque"}</button>`}
                </div>
                <p class="th-status-msg">${escapeHtml(this.statusText)}</p>
            </div>
        `;
    }

    private renderOpBuilderTab(): string {
        const cfg = this.getConfig();
        const scenarios: Array<{ id: OpScenarioId; label: string; desc: string }> = [
            { id: "nt_only", label: "Só Trem de Nobres", desc: "4 nobres sincronizados" },
            { id: "clear_nt", label: "Limpeza + Nobres", desc: "Full -50ms antes + 4 nobres" },
            { id: "nt_antisnipe", label: "Nobres + Anti-Snipe", desc: "Anti-snipe dentro da brecha do NT" },
            { id: "nt_support", label: "Nobres + Apoio", desc: "Apoio +50ms após o último nobre" },
            { id: "full_op", label: "Operação Completa", desc: "Limpeza + NT + Anti-snipe + Apoio" }
        ];

        return `
            <div class="th-panel">
                <div class="th-panel-title">Cenários Prontos de Operação (Multi-Onda ao ms)</div>
                <div class="th-chips" style="margin-bottom:12px">
                    ${scenarios.map(s => `
                        <button type="button" class="th-chip ${cfg.opScenario === s.id ? "is-active" : ""}" data-tool-action="set-op-scenario" data-scenario="${s.id}" title="${escapeHtml(s.desc)}">
                            ${escapeHtml(s.label)}
                        </button>
                    `).join("")}
                </div>

                <div class="th-form-grid th-grid-3">
                    <label class="th-field"><span>Alvo da OP (XXX|YYY)</span><input class="th-input th-mono" type="text" data-cfg="opTargetCoord" value="${escapeHtml(cfg.opTargetCoord)}"></label>
                    <label class="th-field"><span>Chegada 1º Nobre (HH:MM:SS)</span><input class="th-input th-mono" type="text" data-cfg="opArrivalTime" value="${escapeHtml(cfg.opArrivalTime)}"></label>
                    <label class="th-field"><span>Ms do 1º Nobre / Gap (ms)</span>
                        <div style="display:flex;gap:6px">
                            <input class="th-input th-mono" type="number" min="0" max="999" data-cfg="opArrivalMs" value="${cfg.opArrivalMs}" title="Milissegundo do 1º nobre">
                            <input class="th-input th-mono" type="number" min="50" max="500" data-cfg="opGapMs" value="${cfg.opGapMs}" title="Espaçamento entre nobres (ms)">
                        </div>
                    </label>
                    <label class="th-field"><span>Origens Limpeza / Anti-Snipe</span><input class="th-input th-mono" type="text" data-cfg="opClearOrigins" value="${escapeHtml(cfg.opClearOrigins)}" placeholder="498|485 499|486"></label>
                    <label class="th-field"><span>Origem do NT</span><input class="th-input th-mono" type="text" data-cfg="opNobleOrigin" value="${escapeHtml(cfg.opNobleOrigin)}" placeholder="498|485"></label>
                    <label class="th-field"><span>Origem Apoio Pós-Nobre</span><input class="th-input th-mono" type="text" data-cfg="opSupportOrigins" value="${escapeHtml(cfg.opSupportOrigins)}" placeholder="495|488"></label>
                </div>

                <div class="th-btn-row">
                    <button type="button" class="th-btn th-btn-primary" data-tool-action="build-op">${ICONS.swords} Gerar Cronograma da OP</button>
                    ${this.opWaves.length > 0 ? `<button type="button" class="th-btn th-btn-ghost" data-tool-action="copy-op-bb">Copiar Plano BB-Code</button>` : ""}
                </div>
            </div>

            ${this.opWaves.length > 0 ? `
                <div class="th-panel">
                    <div class="th-panel-title">Linha Temporal da Operação (${this.opWaves.length} ondas)</div>
                    <div class="th-table-wrap">
                        <table class="th-table">
                            <thead><tr><th>Onda</th><th>Origem</th><th>Unidade</th><th>Chegada Exata</th><th>Lançar às</th><th>Estado</th><th></th></tr></thead>
                            <tbody>
                                ${this.opWaves.map((w, idx) => {
                                    const badgeCls = w.role === "Nobre" ? "th-badge-red" : w.role === "Limpeza" ? "th-badge-amber" : w.role === "Apoio" ? "th-badge-green" : "th-badge-blue";
                                    return `
                                        <tr>
                                            <td><span class="th-badge ${badgeCls}">${escapeHtml(w.role)}</span></td>
                                            <td class="th-mono">${escapeHtml(w.originCoord)}</td>
                                            <td>${renderUnitIcon(w.slowestUnit, 16)} ${escapeHtml(UNIT_SPECS[w.slowestUnit].short)}</td>
                                            <td class="th-mono">${ServerClock.formatMs(w.arrivalTs)}</td>
                                            <td class="th-mono"><strong>${ServerClock.formatMs(w.launchTs)}</strong></td>
                                            <td>${w.feasible ? `<span class="th-badge th-badge-green">Viável</span>` : `<span class="th-badge th-badge-red">Passou</span>`}</td>
                                            <td class="th-num"><button type="button" class="th-btn th-btn-ghost th-btn-xs" data-tool-action="load-wave" data-idx="${idx}">Carregar</button></td>
                                        </tr>
                                    `;
                                }).join("")}
                            </tbody>
                        </table>
                    </div>
                </div>
            ` : ""}
        `;
    }

    private renderBateVoltaTab(): string {
        const cfg = this.getConfig();
        return `
            <div class="th-panel">
                <div class="th-panel-title">Bate-e-Volta Automático</div>
                <p class="th-help">Reenvia automaticamente as tropas para o mesmo alvo logo após regressarem, repetindo N vezes (ideal para catapultar ou limpar em ondas).</p>
                <div class="th-form-grid th-grid-3">
                    <label class="th-field"><span>Alvo (XXX|YYY)</span><input class="th-input th-mono" type="text" data-cfg="bvTargetCoord" value="${escapeHtml(cfg.bvTargetCoord)}"></label>
                    <label class="th-field"><span>Repetições (vezes)</span><input class="th-input th-mono" type="number" min="1" max="50" data-cfg="bvTimes" value="${cfg.bvTimes}"></label>
                    <label class="th-field"><span>Tipo</span>
                        <select class="th-input" data-cfg="bvSendAs">
                            <option value="attack" ${cfg.bvSendAs === "attack" ? "selected" : ""}>Ataque</option>
                            <option value="support" ${cfg.bvSendAs === "support" ? "selected" : ""}>Apoio</option>
                        </select>
                    </label>
                </div>
                <div class="th-btn-row">
                    ${this.bvRemaining > 0
                        ? `<button type="button" class="th-btn th-btn-danger" data-tool-action="bv-stop">Parar Bate-e-Volta (${this.bvRemaining} restantes)</button>`
                        : `<button type="button" class="th-btn th-btn-primary" data-tool-action="bv-start">${ICONS.refresh} Iniciar Bate-e-Volta</button>`}
                </div>
            </div>
        `;
    }

    private renderBacktimeTab(): string {
        const cfg = this.getConfig();
        const dist = cfg.btOriginCoord && cfg.btEnemyCoord ? calcDistance(cfg.btOriginCoord, cfg.btEnemyCoord) : 0;
        const enemyTravelSec = dist > 0 ? WorldConfig.travelSeconds(cfg.btEnemyUnit, dist) : 0;
        const myTravelSec = dist > 0 ? WorldConfig.travelSeconds(cfg.btMyUnit, dist) : 0;
        const impactTs = ServerClock.resolveTargetTimestamp(cfg.btEnemyImpactHms, 0, 0);
        const enemyReturnTs = impactTs !== null && enemyTravelSec > 0 ? impactTs + enemyTravelSec * 1000 : null;
        const myLaunchTs = enemyReturnTs !== null && myTravelSec > 0 ? enemyReturnTs + cfg.btBufferMs - myTravelSec * 1000 : null;

        const unitOpts = (selected: UnitId) =>
            (["light", "heavy", "axe", "sword", "ram", "catapult", "snob"] as UnitId[])
                .map(u => `<option value="${u}" ${selected === u ? "selected" : ""}>${UNIT_SPECS[u].name}</option>`)
                .join("");

        return `
            <div class="th-panel">
                <div class="th-panel-title">Calculadora de Backtime</div>
                <p class="th-help">No Tribal Wars, tropas de regresso chegam sempre em <code>:000ms</code>. Calcula exatamente quando lançar para apanhar o Full inimigo na aldeia.</p>
                <div class="th-form-grid">
                    <label class="th-field"><span>Tua aldeia (XXX|YYY)</span><input class="th-input th-mono" type="text" data-cfg="btOriginCoord" value="${escapeHtml(cfg.btOriginCoord)}" placeholder="512|488"></label>
                    <label class="th-field"><span>Aldeia inimiga (XXX|YYY)</span><input class="th-input th-mono" type="text" data-cfg="btEnemyCoord" value="${escapeHtml(cfg.btEnemyCoord)}" placeholder="515|490"></label>
                    <label class="th-field"><span>Hora do impacto inimigo em ti (HH:MM:SS)</span><input class="th-input th-mono" type="text" data-cfg="btEnemyImpactHms" value="${escapeHtml(cfg.btEnemyImpactHms)}"></label>
                    <label class="th-field"><span>Unidade mais lenta do inimigo</span><select class="th-input" data-cfg="btEnemyUnit">${unitOpts(cfg.btEnemyUnit)}</select></label>
                    <label class="th-field"><span>Unidade mais lenta do teu Backtime</span><select class="th-input" data-cfg="btMyUnit">${unitOpts(cfg.btMyUnit)}</select></label>
                    <label class="th-field"><span>Margem após regresso (ms)</span><input class="th-input th-mono" type="number" min="50" max="2000" data-cfg="btBufferMs" value="${cfg.btBufferMs}"></label>
                </div>

                ${enemyReturnTs && myLaunchTs ? `
                    <div class="th-kpi-row" style="margin-top:14px">
                        <div class="th-mini-stat"><span class="th-mini-label">Regresso inimigo</span><strong class="th-mini-val th-text-amber th-mono">${ServerClock.formatMs(enemyReturnTs)}</strong></div>
                        <div class="th-mini-stat"><span class="th-mini-label">Lançar Backtime às</span><strong class="th-mini-val th-text-green th-mono">${ServerClock.formatMs(myLaunchTs)}</strong></div>
                    </div>
                    <div class="th-btn-row">
                        <button type="button" class="th-btn th-btn-primary" data-tool-action="copy-bt-to-scheduler">Enviar para o Agendador</button>
                    </div>
                ` : ""}
            </div>
        `;
    }

    public async onAction(action: string, target: HTMLElement): Promise<void> {
        const cfg = this.getConfig();
        if (action === "arm") {
            this.arm();
        } else if (action === "disarm") {
            this.disarm();
        } else if (action === "calibrate") {
            const st = await ServerClock.calibrateRtt(3);
            Store.setToolConfig(this.id, { offsetMs: -Math.round(st.rttMs / 2) });
            EventBus.emit("toast:show", { message: `RTT ${st.rttMs}ms calibrado`, level: "success" });
        } else if (action === "sync-now") {
            const hms = cfg.triggerMode === "arrival"
                ? GameSelectors.readArrivalClockHms()
                : ServerClock.formatMs().slice(0, 8);
            if (hms) Store.setToolConfig(this.id, { targetTime: hms });
        } else if (action === "set-op-scenario" && target.dataset.scenario) {
            Store.setToolConfig(this.id, { opScenario: target.dataset.scenario as OpScenarioId });
        } else if (action === "build-op") {
            this.buildOpPlan();
        } else if (action === "copy-op-bb") {
            void navigator.clipboard?.writeText(this.formatOpBbCode());
            EventBus.emit("toast:show", { message: "Plano da OP em BB-Code copiado!", level: "success" });
        } else if (action === "load-wave") {
            const w = this.opWaves[Number(target.dataset.idx)];
            if (!w) return;
            const formatted = ServerClock.formatMs(w.arrivalTs);
            Store.setToolConfig(this.id, {
                commandType: w.role === "Apoio" ? "support" : "attack",
                triggerMode: "arrival",
                targetTime: formatted.slice(0, 8),
                targetMs: Number(formatted.slice(9, 12)),
                catapultTarget: cfg.opCatapultTarget
            });
            EventBus.emit("toast:show", { message: `Onda "${w.role}" carregada no Agendador (${formatted})!`, level: "success" });
        } else if (action === "bv-start") {
            if (!/^\d{3}\|\d{3}$/.test(cfg.bvTargetCoord.trim())) {
                EventBus.emit("toast:show", { message: "Coordenada alvo inválida.", level: "warn" });
                return;
            }
            this.bvRemaining = Math.max(1, cfg.bvTimes);
            void this.runBateVoltaStep();
        } else if (action === "bv-stop") {
            this.stopBateVolta();
        } else if (action === "copy-bt-to-scheduler") {
            const dist = calcDistance(cfg.btOriginCoord, cfg.btEnemyCoord);
            const enemyTravelSec = WorldConfig.travelSeconds(cfg.btEnemyUnit, dist);
            const impactTs = ServerClock.resolveTargetTimestamp(cfg.btEnemyImpactHms, 0, 0);
            if (impactTs !== null && enemyTravelSec > 0) {
                const targetArrival = impactTs + enemyTravelSec * 1000 + cfg.btBufferMs;
                const formatted = ServerClock.formatMs(targetArrival);
                Store.setToolConfig(this.id, {
                    commandType: "backtime",
                    triggerMode: "arrival",
                    targetTime: formatted.slice(0, 8),
                    targetMs: Number(formatted.slice(9, 12))
                });
                EventBus.emit("toast:show", { message: `Backtime carregado no Agendador (${formatted})!`, level: "success" });
            }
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
