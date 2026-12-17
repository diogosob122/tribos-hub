import { EventBus } from "./EventBus";

const BOT_TEXT_PATTERNS = [
    "proteção contra robôs",
    "proteção contra bots",
    "bot protection",
    "bot-schutz",
    "ochrona botowa"
];

class CaptchaGuardImpl {
    private detected = false;
    private reason = "";
    private observer: MutationObserver | null = null;

    public start(): void {
        this.check();
        if (this.observer || !document.body) return;
        this.observer = new MutationObserver(() => {
            this.check();
        });
        this.observer.observe(document.body, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ["data-bot-protect", "class", "id"]
        });
    }

    public stop(): void {
        this.observer?.disconnect();
        this.observer = null;
    }

    public isDetected(): boolean {
        return this.detected;
    }

    public getReason(): string {
        return this.reason;
    }

    public reset(): void {
        const wasDetected = this.detected;
        this.detected = false;
        this.reason = "";
        if (wasDetected) {
            EventBus.emit("captcha:cleared", { timestamp: Date.now() });
        }
    }

    public check(): boolean {
        let foundReason = "";

        if (document.getElementById("bot_check")) {
            foundReason = "Elemento #bot_check detetado";
        } else if (document.querySelector(".botcheck-overlay, .captcha, .h-captcha, .g-recaptcha")) {
            foundReason = "Overlay de Captcha/hCaptcha detetado";
        } else if (document.querySelector('iframe[src*="captcha"], iframe[src*="hcaptcha"], iframe[src*="recaptcha"]')) {
            foundReason = "Iframe de Captcha detetado";
        } else if (document.body?.dataset?.botProtect !== undefined) {
            foundReason = "Atributo data-bot-protect ativo";
        } else {
            const questEl = document.querySelector("#botprotection_quest, #popup_box_bot_protection");
            if (questEl) {
                foundReason = "Popup de proteção anti-bot ativo";
            } else {
                const contentText = (document.getElementById("content_value")?.textContent ?? "").toLowerCase();
                if (contentText && BOT_TEXT_PATTERNS.some(p => contentText.includes(p))) {
                    foundReason = "Texto de proteção contra bots no conteúdo";
                }
            }
        }

        if (foundReason) {
            if (!this.detected) {
                this.detected = true;
                this.reason = foundReason;
                EventBus.emit("captcha:detected", { reason: foundReason, timestamp: Date.now() });
            }
            return true;
        }
        return false;
    }
}

export const CaptchaGuard = new CaptchaGuardImpl();
