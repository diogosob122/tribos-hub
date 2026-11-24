import { HubTool, ToolRuntimeInfo } from "../core/types";
import { Store } from "../core/Store";
import { ActivityLog } from "../core/ActivityLog";
import { ToolEngine } from "../core/ToolEngine";
import { ICONS } from "../ui/icons";
import { escapeHtml } from "../ui/escapeHtml";

interface SnipeConfig extends Record<string, unknown> {
    targetTime: string; // HH:MM:SS
    targetMs: number;
    cancelWindowMin: number;
    offsetMs: number;
}

const DEFAULTS: SnipeConfig = {
    targetTime: "12:00:00",
    targetMs: 500,
    cancelWindowMin: 10,
    offsetMs: 0
};

function pad2(n: number): string {
    return String(Math.floor(Math.abs(n))).padStart(2, "0");
}

function pad3(n: number): string {
    return String(Math.floor(Math.abs(n))).padStart(3, "0");
}

function msToClock(ms: number): string {
    const norm = ((ms % 86400000) + 86400000) % 86400000;
    const h = Math.floor(norm / 3600000);
    const m = Math.floor((norm % 3600000) / 60000);
    const s = Math.floor((norm % 60000) / 1000);
    const rem = norm % 1000;
    return `${pad2(h)}:${pad2(m)}:${pad2(s)}.${pad3(rem)}`;
}

function parseClockToMs(clock: string, ms: number): number | null {
    const parts = clock.trim().split(":").map(Number);
    if (parts.length !== 3 || parts.some(p => !Number.isFinite(p))) return null;
    const [h, m, s] = parts;
    return (h * 3600 + m * 60 + s) * 1000 + Math.max(0, Math.min(999, ms));
}

export class SnipeCancelTool implements HubTool {
    public readonly id = "snipe-cancel";
    public readonly name = "Snipe por Cancelamento";
    public readonly shortDesc = "Calcula hora exata de envio e cancelamento ao milissegundo na Praça de Reunião.";
    public readonly category = "defesa" as const;
    public readonly screenLabel = "Praça de Reunião";
    public readonly targetScreen = { screen: "place" };
    public readonly accent = "#0ea5e9";
    public readonly icon = ICONS.scissors;

    private armed = false;
    private timerId: number | null = null;
    private sendTargetClock = "";
    private statusText = "Pronto";

    private getConfig(): SnipeConfig {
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
        if (this.timerId !== null) {
            window.clearInterval(this.timerId);
            this.timerId = null;
        }
        this.statusText = "Desarmado";
        ToolEngine.notifyUpdate();
    }

    private armSend(): void {
        const confirmBtn = document.getElementById("troop_confirm_submit");
        if (!confirmBtn) {
            this.statusText = "Abre a página de confirmação (Enviar ataque/apoio) primeiro.";
            ActivityLog.add(this.id, this.name, this.statusText, "warn");
            return;
        }
        const cfg = this.getConfig();
        const calc = this.compute(cfg);
        if (!calc) return;

        this.disarm();
        this.armed = true;
        this.sendTargetClock = calc.sendStr.slice(0, 8);
        const targetDelay = Math.max(0, calc.sendMs % 1000 + Number(cfg.offsetMs || 0));
        this.statusText = `Armado para enviar às ${calc.sendStr}`;
        ActivityLog.add(this.id, this.name, `Snipe Cancel armado: enviar às ${calc.sendStr}, cancelar às ${calc.cancelStr}.`, "success");

        this.timerId = window.setInterval(() => {
            const serverTime = document.getElementById("serverTime")?.textContent?.trim();
            if (!serverTime) return;
            if (serverTime === this.sendTargetClock) {
                if (this.timerId !== null) window.clearInterval(this.timerId);
                this.timerId = null;
                window.setTimeout(() => {
                    document.getElementById("troop_confirm_submit")?.click();
                    this.armed = false;
                    this.statusText = `Enviado! Cancelar às ${calc.cancelStr}`;
                    ActivityLog.add(this.id, this.name, `Comando enviado! Lembra-te de cancelar às ${calc.cancelStr}.`, "success");
                    ToolEngine.notifyUpdate();
                }, targetDelay);
            }
        }, 10);
        ToolEngine.notifyUpdate();
    }

    private compute(cfg: SnipeConfig): { sendMs: number; cancelMs: number; sendStr: string; cancelStr: string } | null {
        const attackMs = parseClockToMs(cfg.targetTime, Number(cfg.targetMs) || 0);
        if (attackMs === null) return null;
        const halfWindowMs = Math.max(1, Number(cfg.cancelWindowMin) || 10) * 60 * 1000;
        // Para snipe por cancelamento: o tempo de ida + volta = ataque - envio.
        // Cancelando exatamente no ponto médio: cancel = attack - halfWindow/2, send = attack - halfWindow.
        const cancelMs = attackMs - Math.floor(halfWindowMs / 2);
        const sendMs = attackMs - halfWindowMs;
        return {
            sendMs,
            cancelMs,
            sendStr: msToClock(sendMs),
            cancelStr: msToClock(cancelMs)
        };
    }

    public getRuntimeInfo(): ToolRuntimeInfo {
        return {
            running: this.armed,
            statusText: this.armed ? this.statusText : "Em espera"
        };
    }

    public renderTab(): string {
        const cfg = this.getConfig();
        const calc = this.compute(cfg);
        const onConfirm = Boolean(document.getElementById("troop_confirm_submit"));

        return `
            <div class="th-panel">
                <div class="th-panel-title">Calculadora de Snipe por Cancelamento</div>
                <div class="th-form-grid">
                    <label class="th-field">
                        <span>Hora do ataque inimigo (HH:MM:SS)</span>
                        <input class="th-input" type="text" data-cfg="targetTime" value="${escapeHtml(cfg.targetTime)}" placeholder="14:30:00">
                    </label>
                    <label class="th-field">
                        <span>Milissegundos alvo (0-999)</span>
                        <input class="th-input" type="number" min="0" max="999" data-cfg="targetMs" value="${cfg.targetMs}">
                    </label>
                    <label class="th-field">
                        <span>Tempo total ida+volta (minutos pares, ex: 10)</span>
                        <input class="th-input" type="number" min="2" max="20" step="2" data-cfg="cancelWindowMin" value="${cfg.cancelWindowMin}">
                    </label>
                    <label class="th-field">
                        <span>Offset de compensação (ms)</span>
                        <input class="th-input" type="number" min="-500" max="500" data-cfg="offsetMs" value="${cfg.offsetMs}">
                    </label>
                </div>

                ${calc ? `
                    <div class="th-kpi-row" style="margin-top:14px">
                        <div class="th-mini-stat">
                            <span class="th-mini-label">Enviar às</span>
                            <strong class="th-mini-val th-text-blue">${escapeHtml(calc.sendStr)}</strong>
                        </div>
                        <div class="th-mini-stat">
                            <span class="th-mini-label">Cancelar às</span>
                            <strong class="th-mini-val th-text-amber">${escapeHtml(calc.cancelStr)}</strong>
                        </div>
                    </div>
                ` : ""}

                <div class="th-btn-row">
                    ${this.armed
                        ? `<button class="th-btn th-btn-danger" type="button" data-tool-action="disarm">Cancelar agendamento</button>`
                        : `<button class="th-btn th-btn-primary" type="button" data-tool-action="arm" ${onConfirm ? "" : "disabled"}>${onConfirm ? "Armar envio automático" : "Abre a confirmação de ataque para armar"}</button>`}
                </div>
                <p class="th-status-msg">${escapeHtml(this.statusText)}</p>
            </div>
        `;
    }

    public onAction(action: string): void {
        if (action === "arm") this.armSend();
        else if (action === "disarm") this.disarm();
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
