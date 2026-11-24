import { HubTool, ToolRuntimeInfo } from "../core/types";
import { Store } from "../core/Store";
import { ActivityLog } from "../core/ActivityLog";
import { ToolEngine, getCurrentScreenInfo } from "../core/ToolEngine";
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

export class SecurityAlertsTool implements HubTool {
    public readonly id = "security-alerts";
    public readonly name = "Notificações & Segurança";
    public readonly shortDesc = "Escudo Anti-Captcha, alertas sonoros e notificações de ataques no Discord.";
    public readonly category = "defesa" as const;
    public readonly screenLabel = "Toda tela";
    public readonly accent = "#ef4444";
    public readonly icon = ICONS.bell;

    private running = false;
    private lastIncomings = -1;
    private sentLabels = new Set<string>();
    private testStatus = "";

    private getConfig(): SecurityConfig {
        return Store.getToolConfig(this.id, DEFAULTS);
    }

    public matchesScreen(): boolean {
        return true;
    }

    public onEnable(): void {
        this.running = true;
        this.lastIncomings = GameData.incomings;
    }

    public onDisable(): void {
        this.running = false;
    }

    public onTick(): void {
        if (!this.running) return;
        const cfg = this.getConfig();

        const currentIncomings = GameData.incomings;
        if (this.lastIncomings >= 0 && currentIncomings > this.lastIncomings && cfg.notifyNewIncomings) {
            const diff = currentIncomings - this.lastIncomings;
            const msg = `Novo(s) ${diff} ataque(s) a chegar! Total atual: ${currentIncomings}.`;
            ActivityLog.add(this.id, this.name, msg, "warn");
            if (cfg.soundAlert) this.playBeep();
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
            const storageKey = `tribos-hub:discord-label:${GameData.world}:${id}`;
            if (localStorage.getItem(storageKey) === label) {
                this.sentLabels.add(cacheKey);
                return;
            }
            this.sentLabels.add(cacheKey);
            localStorage.setItem(storageKey, label);
            void this.sendDiscord(label, "ETIQUETA");
        });
    }

    private playBeep(): void {
        try {
            const ctx = new AudioContext();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = "sine";
            osc.frequency.value = 880;
            gain.gain.value = 0.08;
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start();
            osc.stop(ctx.currentTime + 0.18);
        } catch {
            // AudioContext may require user interaction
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
            statusText: ToolEngine.isCaptchaDetected()
                ? "CAPTCHA DETETADO!"
                : inc > 0
                    ? `${inc} ataque(s) a chegar`
                    : "A vigiar",
            badge: inc > 0 ? inc : undefined,
            alert: inc > 0 || ToolEngine.isCaptchaDetected()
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
                    <strong class="th-mini-val th-text-green">${ToolEngine.isCaptchaDetected() ? "ALERTA" : "Ativo"}</strong>
                </div>
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Proteção & Alertas</div>
                <div class="th-check-row">
                    <label class="th-check">
                        <input type="checkbox" data-cfg="antiCaptchaPause" ${cfg.antiCaptchaPause ? "checked" : ""}>
                        <span>Pausar automaticamente todas as ferramentas se surgir Captcha</span>
                    </label>
                    <label class="th-check">
                        <input type="checkbox" data-cfg="notifyNewIncomings" ${cfg.notifyNewIncomings ? "checked" : ""}>
                        <span>Detetar e avisar quando aumentarem os ataques a chegar</span>
                    </label>
                    <label class="th-check">
                        <input type="checkbox" data-cfg="soundAlert" ${cfg.soundAlert ? "checked" : ""}>
                        <span>Tocar alerta sonoro em novo ataque</span>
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
                        <span>Enviar etiquetas de ataques (sem repetição) em Visão Geral &gt; Chegando</span>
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
            const ok = await this.sendDiscord("Teste de ligação do Tribos Hub v2.0 concluído com sucesso.", "TESTE");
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
