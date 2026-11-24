import { HubTool, ToolRuntimeInfo } from "../core/types";
import { Store } from "../core/Store";
import { ActivityLog } from "../core/ActivityLog";
import { ToolEngine } from "../core/ToolEngine";
import { ICONS } from "../ui/icons";
import { escapeHtml } from "../ui/escapeHtml";

interface ArrivalConfig extends Record<string, unknown> {
    mode: "arrival" | "send";
    targetTime: string;
    targetMs: number;
    offsetMs: number;
}

const DEFAULTS: ArrivalConfig = {
    mode: "arrival",
    targetTime: "12:00:00",
    targetMs: 100,
    offsetMs: 0
};

export class ArrivalTimerTool implements HubTool {
    public readonly id = "arrival-timer";
    public readonly name = "Agendador de Chegada";
    public readonly shortDesc = "Envia ataques ou apoios na hora e milissegundo exatos (Set Arrival / Send Time).";
    public readonly category = "ataque" as const;
    public readonly screenLabel = "Praça > Confirmar";
    public readonly targetScreen = { screen: "place" };
    public readonly accent = "#ef4444";
    public readonly icon = ICONS.clock;

    private armed = false;
    private intervalId: number | null = null;
    private statusText = "Pronto";

    private getConfig(): ArrivalConfig {
        return Store.getToolConfig(this.id, DEFAULTS);
    }

    public matchesScreen(screen: string): boolean {
        return screen === "place";
    }

    public onDisable(): void {
        this.disarm();
    }

    private disarm(): void {
        this.armed = false;
        if (this.intervalId !== null) {
            window.clearInterval(this.intervalId);
            this.intervalId = null;
        }
        this.statusText = "Desarmado";
        ToolEngine.notifyUpdate();
    }

    private arm(): void {
        const submitBtn = document.getElementById("troop_confirm_submit");
        if (!submitBtn) {
            this.statusText = "Abre a página de confirmação de comando primeiro.";
            return;
        }
        const cfg = this.getConfig();
        const targetClock = cfg.targetTime.trim();
        if (!/^\d{2}:\d{2}:\d{2}$/.test(targetClock)) {
            this.statusText = "Formato de hora inválido. Usa HH:MM:SS.";
            return;
        }
        const delay = Math.max(0, (Number(cfg.targetMs) || 0) + (Number(cfg.offsetMs) || 0));

        this.disarm();
        this.armed = true;
        this.statusText = `Armado (${cfg.mode === "arrival" ? "Chegada" : "Envio"}): ${targetClock}.${String(cfg.targetMs).padStart(3, "0")}`;
        ActivityLog.add(this.id, this.name, this.statusText, "success");

        this.intervalId = window.setInterval(() => {
            const currentClock = cfg.mode === "arrival"
                ? document.querySelector(".relative_time")?.textContent?.trim().slice(-8)
                : document.getElementById("serverTime")?.textContent?.trim();

            if (!currentClock) return;
            if (currentClock === targetClock) {
                if (this.intervalId !== null) window.clearInterval(this.intervalId);
                this.intervalId = null;
                window.setTimeout(() => {
                    document.getElementById("troop_confirm_submit")?.click();
                    this.armed = false;
                    this.statusText = `Disparado às ${targetClock} (+${delay}ms)`;
                    ActivityLog.add(this.id, this.name, this.statusText, "success");
                    ToolEngine.notifyUpdate();
                }, delay);
            }
        }, 5);
        ToolEngine.notifyUpdate();
    }

    public getRuntimeInfo(): ToolRuntimeInfo {
        return {
            running: this.armed,
            statusText: this.armed ? this.statusText : "Em espera"
        };
    }

    public renderTab(): string {
        const cfg = this.getConfig();
        const onConfirm = Boolean(document.getElementById("troop_confirm_submit"));
        const currentArrival = document.querySelector(".relative_time")?.textContent?.trim().slice(-8) ?? "—";
        const serverTime = document.getElementById("serverTime")?.textContent?.trim() ?? "—";

        return `
            <div class="th-kpi-row">
                <div class="th-mini-stat">
                    <span class="th-mini-label">Hora do Servidor</span>
                    <strong class="th-mini-val">${escapeHtml(serverTime)}</strong>
                </div>
                <div class="th-mini-stat">
                    <span class="th-mini-label">Chegada Atual</span>
                    <strong class="th-mini-val">${escapeHtml(currentArrival)}</strong>
                </div>
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Agendamento Preciso (100% local)</div>
                <div class="th-form-grid">
                    <label class="th-field">
                        <span>Modo</span>
                        <select class="th-input" data-cfg="mode">
                            <option value="arrival" ${cfg.mode === "arrival" ? "selected" : ""}>Hora de Chegada (Arrival Time)</option>
                            <option value="send" ${cfg.mode === "send" ? "selected" : ""}>Hora de Envio (Send Time)</option>
                        </select>
                    </label>
                    <label class="th-field">
                        <span>Hora Alvo (HH:MM:SS)</span>
                        <input class="th-input" type="text" data-cfg="targetTime" value="${escapeHtml(cfg.targetTime)}" placeholder="12:00:00">
                    </label>
                    <label class="th-field">
                        <span>Milissegundos (0-999)</span>
                        <input class="th-input" type="number" min="0" max="999" data-cfg="targetMs" value="${cfg.targetMs}">
                    </label>
                    <label class="th-field">
                        <span>Offset de compensação (ms)</span>
                        <input class="th-input" type="number" min="-500" max="500" data-cfg="offsetMs" value="${cfg.offsetMs}">
                    </label>
                </div>

                <div class="th-btn-row">
                    <button class="th-btn th-btn-ghost" type="button" data-tool-action="sync-now">Copiar hora atual</button>
                    ${this.armed
                        ? `<button class="th-btn th-btn-danger" type="button" data-tool-action="disarm">Desarmar</button>`
                        : `<button class="th-btn th-btn-primary" type="button" data-tool-action="arm" ${onConfirm ? "" : "disabled"}>${onConfirm ? "Armar disparo" : "Abre a confirmação de ataque"}</button>`}
                </div>
                <p class="th-status-msg">${escapeHtml(this.statusText)}</p>
            </div>
        `;
    }

    public onAction(action: string): void {
        if (action === "arm") {
            this.arm();
        } else if (action === "disarm") {
            this.disarm();
        } else if (action === "sync-now") {
            const cfg = this.getConfig();
            const clock = cfg.mode === "arrival"
                ? document.querySelector(".relative_time")?.textContent?.trim().slice(-8)
                : document.getElementById("serverTime")?.textContent?.trim();
            if (clock && /^\d{2}:\d{2}:\d{2}$/.test(clock)) {
                Store.setToolConfig(this.id, { targetTime: clock });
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
