import { HubTool, ToolRuntimeInfo, ToolSubTab } from "../../core/types";
import { Store } from "../../core/Store";
import { ActivityLog } from "../../core/ActivityLog";
import { ToolEngine } from "../../core/ToolEngine";
import { ServerClock } from "../../core/ServerClock";
import { GameSelectors } from "../../core/GameSelectors";
import { EventBus } from "../../core/EventBus";
import { WorldConfig } from "../../game/WorldConfig";
import { UNIT_SPECS, UnitId, calcDistance } from "../../game/UnitDatabase";
import { ICONS } from "../../ui/icons";
import { escapeHtml } from "../../ui/escapeHtml";

interface SchedulerConfig extends Record<string, unknown> {
    commandType: "attack" | "support" | "fake" | "backtime";
    triggerMode: "arrival" | "send";
    targetTime: string;
    targetMs: number;
    offsetMs: number;
    // Campos da calculadora de Backtime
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
    btOriginCoord: "",
    btEnemyCoord: "",
    btEnemyImpactHms: "14:00:00",
    btEnemyUnit: "axe",
    btMyUnit: "light",
    btBufferMs: 200
};

/**
 * FASE 5.3 — Agendador de Comandos de Precisão (Milissegundos) + Calculadora de Backtime.
 * Corrige o bug de leitura de `.relative_time` com `:ms` e o bug de offset negativo no segundo anterior.
 */
export class PrecisionSchedulerTool implements HubTool {
    public readonly id = "precision-scheduler";
    public readonly name = "Agendador de Precisão";
    public readonly shortDesc = "Agenda ataques, apoios, fakes e backtimes ao milissegundo com calibração automática.";
    public readonly infoBanner =
        "Dispara na página de confirmação (Praça > Confirmar) usando o relógio sincronizado do servidor. Inclui calculadora integrada de Backtime.";
    public readonly category = "ataque" as const;
    public readonly screenLabel = "Praça > Confirmar";
    public readonly targetScreen = { screen: "place" };
    public readonly accent = "#ef4444";
    public readonly icon = ICONS.clock;

    private armed = false;
    private cancelFn: (() => void) | null = null;
    private armedLaunchTs: number | null = null;
    private statusText = "Pronto";

    private getConfig(): SchedulerConfig {
        return Store.getToolConfig<SchedulerConfig>(this.id, DEFAULTS);
    }

    public matchesScreen(screen: string): boolean {
        return screen === "place";
    }

    public getSubTabs(): ToolSubTab[] {
        return [
            { id: "agendar", label: "Agendar Disparo", icon: ICONS.clock },
            { id: "backtime", label: "Calc. Backtime", icon: ICONS.swords }
        ];
    }

    public onDisable(): void {
        this.disarm();
    }

    private disarm(): void {
        this.cancelFn?.();
        this.cancelFn = null;
        this.armed = false;
        this.armedLaunchTs = null;
        this.statusText = "Desarmado";
        ToolEngine.notifyUpdate();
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
                // Fallback: calcula diferença entre chegada atual no DOM e chegada desejada
                const curArr = GameSelectors.readArrivalClockHms();
                const curArrTs = curArr ? ServerClock.resolveTargetTimestamp(curArr, 0, 0, now) : null;
                if (!curArrTs) {
                    this.statusText = "Não foi possível ler a duração de marcha na página.";
                    return;
                }
                const delta = arrivalTs - curArrTs;
                launchTs = now + delta;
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
        this.statusText = `Armado (${cfg.commandType.toUpperCase()}): envio às ${ServerClock.formatMs(launchTs)}`;
        ActivityLog.add(this.id, this.name, this.statusText, "success");

        this.cancelFn = ServerClock.scheduleAt(launchTs, () => {
            GameSelectors.getConfirmSubmitBtn()?.click();
            this.armed = false;
            this.armedLaunchTs = null;
            this.statusText = `Disparado às ${ServerClock.formatMs()}`;
            ActivityLog.add(this.id, this.name, this.statusText, "success");
            EventBus.emit("toast:show", { message: this.statusText, level: "success" });
            ToolEngine.notifyUpdate();
        });
        ToolEngine.notifyUpdate();
    }

    public getRuntimeInfo(): ToolRuntimeInfo {
        const countdownSec =
            this.armed && this.armedLaunchTs
                ? Math.max(0, Math.round((this.armedLaunchTs - ServerClock.now()) / 1000))
                : null;
        return {
            running: this.armed,
            statusText: this.statusText,
            countdownSec,
            nextRunAt: this.armedLaunchTs,
            alert: this.armed
        };
    }

    public renderTab(activeSubTab = "agendar"): string {
        if (activeSubTab === "backtime") return this.renderBacktimeTab();

        const cfg = this.getConfig();
        const onConfirm = Boolean(GameSelectors.getConfirmSubmitBtn());
        const arrivalDom = GameSelectors.readArrivalClockHms() ?? "—";
        const marchSec = GameSelectors.readMarchDurationSec();

        return `
            <div class="th-kpi-row">
                <div class="th-mini-stat">
                    <span class="th-mini-label">Chegada se enviar agora</span>
                    <strong class="th-mini-val th-mono">${escapeHtml(arrivalDom)}</strong>
                </div>
                <div class="th-mini-stat">
                    <span class="th-mini-label">Duração de marcha</span>
                    <strong class="th-mini-val th-mono">${marchSec ? ServerClock.formatCountdown(marchSec) : "—"}</strong>
                </div>
                <div class="th-mini-stat">
                    <span class="th-mini-label">Ping / RTT</span>
                    <strong class="th-mini-val th-mono">${ServerClock.getState().rttMs} ms</strong>
                </div>
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Agendar Comando ao Milissegundo</div>
                <div class="th-form-grid">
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
                        <span>Hora Alvo (HH:MM:SS)</span>
                        <input class="th-input" type="text" data-cfg="targetTime" value="${escapeHtml(cfg.targetTime)}" placeholder="14:30:00">
                    </label>
                    <label class="th-field">
                        <span>Milissegundos (0–999)</span>
                        <input class="th-input" type="number" min="0" max="999" data-cfg="targetMs" value="${cfg.targetMs}">
                    </label>
                    <label class="th-field">
                        <span>Offset de compensação (ms — pode ser negativo)</span>
                        <input class="th-input" type="number" min="-1500" max="1500" data-cfg="offsetMs" value="${cfg.offsetMs}">
                    </label>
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

    private renderBacktimeTab(): string {
        const cfg = this.getConfig();
        const dist = cfg.btOriginCoord && cfg.btEnemyCoord ? calcDistance(cfg.btOriginCoord, cfg.btEnemyCoord) : 0;
        const enemyTravelSec = dist > 0 ? WorldConfig.travelSeconds(cfg.btEnemyUnit, dist) : 0;
        const myTravelSec = dist > 0 ? WorldConfig.travelSeconds(cfg.btMyUnit, dist) : 0;
        const impactTs = ServerClock.resolveTargetTimestamp(cfg.btEnemyImpactHms, 0, 0);
        // No TW, tropas de regresso chegam sempre aos :000ms do segundo de regresso!
        const enemyReturnTs = impactTs !== null && enemyTravelSec > 0 ? impactTs + enemyTravelSec * 1000 : null;
        const myLaunchTs = enemyReturnTs !== null && myTravelSec > 0 ? enemyReturnTs + cfg.btBufferMs - myTravelSec * 1000 : null;

        const unitOpts = (selected: UnitId) =>
            (["light", "heavy", "axe", "sword", "ram", "catapult", "snob"] as UnitId[])
                .map(u => `<option value="${u}" ${selected === u ? "selected" : ""}>${UNIT_SPECS[u].name}</option>`)
                .join("");

        return `
            <div class="th-panel">
                <div class="th-panel-title">Calculadora de Backtime</div>
                <p class="th-help">No Tribal Wars, tropas que regressam à aldeia chegam sempre em <code>:000ms</code>. Calcula exatamente quando lançar para bater logo após o regresso inimigo.</p>
                <div class="th-form-grid">
                    <label class="th-field">
                        <span>Tua aldeia (XXX|YYY)</span>
                        <input class="th-input" type="text" data-cfg="btOriginCoord" value="${escapeHtml(cfg.btOriginCoord)}" placeholder="512|488">
                    </label>
                    <label class="th-field">
                        <span>Aldeia inimiga (XXX|YYY)</span>
                        <input class="th-input" type="text" data-cfg="btEnemyCoord" value="${escapeHtml(cfg.btEnemyCoord)}" placeholder="515|490">
                    </label>
                    <label class="th-field">
                        <span>Hora do impacto inimigo em ti (HH:MM:SS)</span>
                        <input class="th-input" type="text" data-cfg="btEnemyImpactHms" value="${escapeHtml(cfg.btEnemyImpactHms)}">
                    </label>
                    <label class="th-field">
                        <span>Unidade mais lenta do inimigo</span>
                        <select class="th-input" data-cfg="btEnemyUnit">${unitOpts(cfg.btEnemyUnit)}</select>
                    </label>
                    <label class="th-field">
                        <span>Unidade mais lenta do teu Backtime</span>
                        <select class="th-input" data-cfg="btMyUnit">${unitOpts(cfg.btMyUnit)}</select>
                    </label>
                    <label class="th-field">
                        <span>Margem após regresso (ms)</span>
                        <input class="th-input" type="number" min="50" max="2000" data-cfg="btBufferMs" value="${cfg.btBufferMs}">
                    </label>
                </div>

                ${enemyReturnTs && myLaunchTs ? `
                    <div class="th-kpi-row" style="margin-top:14px">
                        <div class="th-mini-stat">
                            <span class="th-mini-label">Regresso inimigo</span>
                            <strong class="th-mini-val th-text-amber th-mono">${ServerClock.formatMs(enemyReturnTs)}</strong>
                        </div>
                        <div class="th-mini-stat">
                            <span class="th-mini-label">Lançar Backtime às</span>
                            <strong class="th-mini-val th-text-green th-mono">${ServerClock.formatMs(myLaunchTs)}</strong>
                        </div>
                    </div>
                    <div class="th-btn-row">
                        <button type="button" class="th-btn th-btn-primary" data-tool-action="copy-bt-to-scheduler">
                            Enviar para o Agendador
                        </button>
                    </div>
                ` : ""}
            </div>
        `;
    }

    public async onAction(action: string): Promise<void> {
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
        const val = target instanceof HTMLInputElement && target.type === "number"
            ? Number(target.value)
            : target.value;
        Store.setToolConfig(this.id, { [key]: val });
    }
}
