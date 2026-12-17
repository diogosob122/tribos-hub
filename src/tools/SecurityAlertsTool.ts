import { HubTool, ToolRuntimeInfo } from "../core/types";
import { Store } from "../core/Store";
import { ActivityLog } from "../core/ActivityLog";
import { ToolEngine, getCurrentScreenInfo } from "../core/ToolEngine";
import { EventBus } from "../core/EventBus";
import { CaptchaGuard } from "../core/CaptchaGuard";
import { GameData } from "../modules/game/GameData";
import { ICONS } from "../ui/icons";
import { escapeHtml } from "../ui/escapeHtml";

interface SecurityConfig extends Record<string, unknown> {
    antiCaptchaPause: boolean;
    discordEnabled: boolean;
    discordWebhook: string;
    notifyNewIncomings: boolean;
    notifyTaggedIncomings: boolean;
    soundAlert: boolean;
}

const DEFAULTS: SecurityConfig = {
    antiCaptchaPause: true,
    discordEnabled: false,
    discordWebhook: "",
    notifyNewIncomings: true,
    notifyTaggedIncomings: true,
    soundAlert: true
};

/**
 * Segurança & Notificações (corrigido na v3.0):
 * - Reutiliza um único AudioContext (elimina leak de recursos de áudio)
 * - Escuta diretamente `captcha:detected` no EventBus (envia alerta Discord mesmo com engine pausada!)
 * - Deduplicação em memória limitada a 300 entradas (elimina crescimento infinito no localStorage)
 */
export class SecurityAlertsTool implements HubTool {
    public readonly id = "security-alerts";
    public readonly name = "Notificações & Segurança";
    public readonly shortDesc = "Escudo Anti-Captcha com aviso imediato no Discord, som e monitor de ataques.";
    public readonly category = "defesa" as const;
    public readonly screenLabel = "Toda tela";
    public readonly accent = "#ef4444";
    public readonly icon = ICONS.bell;

    private running = false;
    private lastIncomings = -1;
    private sentLabels = new Set<string>();
    private audioCtx: AudioContext | null = null;
    private unsubCaptcha: (() => void) | null = null;
    private testStatus = "";

    private getConfig(): SecurityConfig {
        return Store.getToolConfig<SecurityConfig>(this.id, DEFAULTS);
    }

    public matchesScreen(): boolean {
        return true;
    }

    public onEnable(): void {
        this.running = true;
        this.lastIncomings = GameData.incomings;
        this.unsubCaptcha?.();
        this.unsubCaptcha = EventBus.on("captcha:detected", ({ reason }) => {
            const cfg = this.getConfig();
            if (cfg.soundAlert) this.playBeep(660, 0.3);
            if (cfg.discordEnabled) {
                void this.sendDiscord(`⚠️ Proteção anti-bot / Captcha detetado (${reason}). Todas as tarefas foram pausadas!`, "CAPTCHA");
            }
        });
    }

    public onDisable(): void {
        this.running = false;
        this.unsubCaptcha?.();
        this.unsubCaptcha = null;
    }

    public onTick(): void {
        if (!this.running) return;
        const cfg = this.getConfig();

        const currentIncomings = GameData.incomings;
        if (this.lastIncomings >= 0 && currentIncomings > this.lastIncomings && cfg.notifyNewIncomings) {
            const diff = currentIncomings - this.lastIncomings;
            const msg = `Novo(s) ${diff} ataque(s) a chegar! Total atual: ${currentIncomings}.`;
            ActivityLog.add(this.id, this.name, msg, "warn");
            EventBus.emit("attack:incoming", { count: currentIncomings, delta: diff, timestamp: Date.now() });
            if (cfg.soundAlert) this.playBeep(880, 0.2);
            if (cfg.discordEnabled) void this.sendDiscord(msg, "ATAQUE");
            ToolEngine.notifyUpdate();
        }
        this.lastIncomings = currentIncomings;

        const { mode } = getCurrentScreenInfo();
        if (cfg.notifyTaggedIncomings && cfg.discordEnabled && mode === "incomings") {
            this.scanTaggedIncomings();
        }
    }

    private scanTaggedIncomings(): void {
        const rows = document.querySelectorAll<HTMLElement>("#incomings_table tr.nowrap, .command-row");
        rows.forEach(row => {
            const label = row.querySelector(".quickedit-label")?.textContent?.trim();
            if (!label || label === "Ataque" || label === "Attack") return;
            const id = row.getAttribute("data-command-id") ||
                row.querySelector<HTMLInputElement>("input[id^='select_']")?.id.replace("select_", "");
            if (!id) return;
            const cacheKey = `${id}:${label}`;
            if (this.sentLabels.has(cacheKey)) return;

            this.sentLabels.add(cacheKey);
            if (this.sentLabels.size > 300) {
                const first = this.sentLabels.values().next().value;
                if (first) this.sentLabels.delete(first);
            }
            void this.sendDiscord(label, "ETIQUETA");
        });
    }

    private playBeep(freq = 880, durationSec = 0.18): void {
        try {
            if (!this.audioCtx || this.audioCtx.state === "closed") {
                this.audioCtx = new AudioContext();
            }
            if (this.audioCtx.state === "suspended") {
                void this.audioCtx.resume();
            }
            const osc = this.audioCtx.createOscillator();
            const gain = this.audioCtx.createGain();
            osc.type = "sine";
            osc.frequency.value = freq;
            gain.gain.value = 0.08;
            osc.connect(gain);
            gain.connect(this.audioCtx.destination);
            osc.start();
            osc.stop(this.audioCtx.currentTime + durationSec);
        } catch {
            // AudioContext exige gesto prévio nalguns browsers
        }
    }

    private async sendDiscord(message: string, tag: string): Promise<boolean> {
        const cfg = this.getConfig();
        const url = String(cfg.discordWebhook || "").trim();
        if (!url.startsWith("https://discord.com/api/webhooks/")) return false;
        try {
            const res = await fetch(url, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    content: `🚨 **${tag} [${GameData.playerName || "Jogador"} · ${GameData.world}]**\n${message}`
                })
            });
            return res.ok;
        } catch {
            return false;
        }
    }

    public getRuntimeInfo(): ToolRuntimeInfo {
        const inc = GameData.incomings;
        return {
            running: this.running,
            statusText: CaptchaGuard.isDetected()
                ? "CAPTCHA DETETADO!"
                : inc > 0
                    ? `${inc} ataque(s) a chegar`
                    : "A vigiar",
            badge: inc > 0 ? inc : undefined,
            alert: inc > 0 || CaptchaGuard.isDetected()
        };
    }

    public renderTab(): string {
        const cfg = this.getConfig();
        const inc = GameData.incomings;
        return `
            <div class="th-kpi-row">
                <div class="th-mini-stat">
                    <span class="th-mini-label">Ataques a chegar</span>
                    <strong class="th-mini-val ${inc > 0 ? "th-text-red" : ""}">${inc}</strong>
                </div>
                <div class="th-mini-stat">
                    <span class="th-mini-label">Escudo Captcha</span>
                    <strong class="th-mini-val ${CaptchaGuard.isDetected() ? "th-text-red" : "th-text-green"}">${CaptchaGuard.isDetected() ? "ALERTA" : "Ativo"}</strong>
                </div>
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Proteção & Alertas</div>
                <div class="th-check-row">
                    <label class="th-check">
                        <input type="checkbox" data-cfg="antiCaptchaPause" ${cfg.antiCaptchaPause ? "checked" : ""}>
                        <span>Pausar fila global e avisar Discord imediatamente se surgir Captcha</span>
                    </label>
                    <label class="th-check">
                        <input type="checkbox" data-cfg="notifyNewIncomings" ${cfg.notifyNewIncomings ? "checked" : ""}>
                        <span>Alertar quando aumentarem os ataques a chegar</span>
                    </label>
                    <label class="th-check">
                        <input type="checkbox" data-cfg="soundAlert" ${cfg.soundAlert ? "checked" : ""}>
                        <span>Alerta sonoro (AudioContext reutilizável sem leaks)</span>
                    </label>
                </div>
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Integração Discord (Webhook)</div>
                <div class="th-check-row">
                    <label class="th-check">
                        <input type="checkbox" data-cfg="discordEnabled" ${cfg.discordEnabled ? "checked" : ""}>
                        <span>Ativar envio de alertas para o Discord</span>
                    </label>
                    <label class="th-check">
                        <input type="checkbox" data-cfg="notifyTaggedIncomings" ${cfg.notifyTaggedIncomings ? "checked" : ""}>
                        <span>Enviar etiquetas de ataques em Visão Geral &gt; Chegando</span>
                    </label>
                </div>
                <label class="th-field" style="margin-top:10px">
                    <span>URL do Webhook Discord</span>
                    <input class="th-input" type="password" data-cfg="discordWebhook" value="${escapeHtml(cfg.discordWebhook)}" placeholder="https://discord.com/api/webhooks/...">
                </label>
                <div class="th-btn-row">
                    <button class="th-btn th-btn-primary" type="button" data-tool-action="test-discord">Testar Webhook</button>
                    <button class="th-btn th-btn-ghost" type="button" data-tool-action="test-sound">Testar Som</button>
                </div>
                ${this.testStatus ? `<p class="th-status-msg">${escapeHtml(this.testStatus)}</p>` : ""}
            </div>
        `;
    }

    public async onAction(action: string): Promise<void> {
        if (action === "test-sound") {
            this.playBeep();
            this.testStatus = "Som de alerta reproduzido.";
        } else if (action === "test-discord") {
            const ok = await this.sendDiscord("Teste de ligação do Tribos Hub concluído com sucesso.", "TESTE");
            this.testStatus = ok ? "Mensagem enviada para o Discord!" : "Falha ao enviar — verifica o URL do Webhook.";
            ActivityLog.add(this.id, this.name, this.testStatus, ok ? "success" : "error");
        }
    }

    public onChange(target: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement): void {
        const key = target.dataset.cfg;
        if (!key) return;
        const val = target instanceof HTMLInputElement && target.type === "checkbox"
            ? target.checked
            : target.value;
        Store.setToolConfig(this.id, { [key]: val });
    }
}
