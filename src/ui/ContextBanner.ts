import { Store } from "../core/Store";
import { ToolEngine } from "../core/ToolEngine";
import { HubPageId } from "../core/types";
import { ICONS } from "./icons";
import { escapeHtml } from "./escapeHtml";

/**
 * Faixa contextual discreta no topo direito do jogo:
 * Quando estás num ecrã do jogo (ex.: Edifício Principal, Praça, Mercado, Quartel)
 * e uma ferramenta dedicada a esse ecrã está desligada, oferece 1 clique para Ligar ou Abrir.
 */
export class ContextBanner {
    private el: HTMLDivElement;
    private dismissed = false;
    private hubOpen = false;
    private onOpenPage: (page: HubPageId) => void;

    constructor(onOpenPage: (page: HubPageId) => void) {
        this.onOpenPage = onOpenPage;
        this.el = document.createElement("div");
        this.el.className = "th-context-strip is-hidden";
        this.el.addEventListener("click", e => this.handleClick(e));
        this.render();
    }

    public getElement(): HTMLDivElement {
        return this.el;
    }

    public setHubOpen(open: boolean): void {
        this.hubOpen = open;
        this.render();
    }

    private handleClick(e: MouseEvent): void {
        const target = e.target;
        if (!(target instanceof Element)) return;

        if (target.closest("[data-ctx-dismiss]")) {
            this.dismissed = true;
            this.render();
            return;
        }
        const enableBtn = target.closest<HTMLElement>("[data-ctx-enable]");
        if (enableBtn?.dataset.ctxEnable) {
            ToolEngine.toggleTool(enableBtn.dataset.ctxEnable, true);
            this.render();
            return;
        }
        const openBtn = target.closest<HTMLElement>("[data-ctx-open]");
        if (openBtn?.dataset.ctxOpen) {
            this.onOpenPage(`tool:${openBtn.dataset.ctxOpen}`);
        }
    }

    public render(): void {
        const settings = Store.load();
        if (this.dismissed || this.hubOpen || !settings.showContextBanner) {
            this.el.classList.add("is-hidden");
            return;
        }

        const disabledHere = ToolEngine.getToolsForCurrentScreen(true).filter(
            t => !Store.isToolEnabled(t.id)
        );
        if (disabledHere.length === 0) {
            this.el.classList.add("is-hidden");
            return;
        }

        const primary = disabledHere[0];
        const extra = disabledHere.length > 1 ? ` +${disabledHere.length - 1}` : "";

        this.el.classList.remove("is-hidden");
        this.el.innerHTML = `
            <span class="th-context-dot"></span>
            <span class="th-context-label">
                Desligada nesta tela: <strong>${escapeHtml(primary.name)}</strong>${escapeHtml(extra)}
            </span>
            <button type="button" class="th-btn th-btn-primary th-btn-xs" data-ctx-enable="${escapeHtml(primary.id)}">Ligar</button>
            <button type="button" class="th-btn th-btn-ghost th-btn-xs" data-ctx-open="${escapeHtml(primary.id)}">Abrir</button>
            <button type="button" class="th-icon-btn" style="width:22px;height:22px" data-ctx-dismiss title="Ocultar aviso">${ICONS.close}</button>
        `;
    }
}
