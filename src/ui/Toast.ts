import { EventBus } from "../core/EventBus";
import { escapeHtml } from "./escapeHtml";

export class ToastHost {
    private el: HTMLDivElement;
    private unsub: (() => void) | null = null;

    constructor() {
        this.el = document.createElement("div");
        this.el.className = "th-toast-stack";
        this.unsub = EventBus.on("toast:show", payload => {
            this.show(payload.message, payload.level ?? "info", payload.durationMs ?? 3200);
        });
    }

    public getElement(): HTMLDivElement {
        return this.el;
    }

    public show(message: string, level: "info" | "success" | "warn" | "error" = "info", durationMs = 3200): void {
        const toast = document.createElement("div");
        toast.className = `th-toast is-${level}`;
        toast.innerHTML = `<span class="th-toast-dot"></span><span>${escapeHtml(message)}</span>`;
        this.el.appendChild(toast);

        window.setTimeout(() => {
            toast.classList.add("is-leaving");
            window.setTimeout(() => toast.remove(), 220);
        }, durationMs);
    }

    public destroy(): void {
        this.unsub?.();
        this.unsub = null;
        this.el.remove();
    }
}
