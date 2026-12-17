import { Store } from "../core/Store";
import { ToolEngine } from "../core/ToolEngine";
import { HubPageId } from "../core/types";
import { ICONS } from "./icons";
import { escapeHtml } from "./escapeHtml";

function formatCountdown(sec: number): string {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, "0")}`;
}

export class DockBar {
    private el: HTMLDivElement;
    private activePage: HubPageId = "overview";
    private onToggleWindow: () => void;
    private onOpenPage: (page: HubPageId) => void;

    constructor(onToggleWindow: () => void, onOpenPage: (page: HubPageId) => void) {
        this.onToggleWindow = onToggleWindow;
        this.onOpenPage = onOpenPage;

        this.el = document.createElement("div");
        this.el.className = "th-dock th-dock-bottom";
        this.el.addEventListener("click", e => this.handleClick(e));
        this.render();
    }

    public getElement(): HTMLDivElement {
        return this.el;
    }

    public setActivePage(page: HubPageId): void {
        this.activePage = page;
        this.render();
    }

    private handleClick(e: MouseEvent): void {
        const target = e.target;
        if (!(target instanceof Element)) return;

        if (target.closest("[data-dock-brand]")) {
            this.onToggleWindow();
            return;
        }
        if (target.closest("[data-dock-collapse]")) {
            Store.update({ dockCollapsed: !Store.load().dockCollapsed });
            this.render();
            return;
        }
        const navBtn = target.closest<HTMLElement>("[data-dock-page]");
        if (navBtn?.dataset.dockPage) {
            this.onOpenPage(navBtn.dataset.dockPage as HubPageId);
            return;
        }
        const toolBtn = target.closest<HTMLElement>("[data-dock-tool]");
        if (toolBtn?.dataset.dockTool) {
            this.onOpenPage(`tool:${toolBtn.dataset.dockTool}`);
        }
    }

    public render(): void {
        const settings = Store.load();
        const paused = ToolEngine.isGlobalPaused();
        const captcha = ToolEngine.isCaptchaDetected();

        this.el.className = `th-dock th-dock-${settings.dockPosition}`;

        const brandClass = captcha
            ? "th-dock-brand is-alert"
            : paused
                ? "th-dock-brand is-paused"
                : "th-dock-brand";

        const allTools = ToolEngine.getAll();
        const dockTools = allTools.filter(
            t => settings.pinnedDock.includes(t.id) || Store.isToolEnabled(t.id)
        );

        const itemsHtml = settings.dockCollapsed
            ? ""
            : `
                <div class="th-dock-divider"></div>
                <div class="th-dock-items">
                    <button type="button" class="th-dock-btn ${this.activePage === "overview" ? "is-current" : ""}"
                        data-dock-page="overview" title="Visão Geral">${ICONS.grid}</button>
                    <button type="button" class="th-dock-btn ${this.activePage === "analytics" ? "is-current" : ""}"
                        data-dock-page="analytics" title="Analytics & Gráficos">${ICONS.chart}</button>
                    ${dockTools.map(tool => {
                        const enabled = Store.isToolEnabled(tool.id);
                        const info = tool.getRuntimeInfo();
                        const isCurrent = this.activePage === `tool:${tool.id}`;
                        const cls = [
                            "th-dock-btn",
                            isCurrent ? "is-current" : "",
                            enabled ? "is-enabled" : "",
                            info.running ? "is-running" : "",
                            info.alert ? "is-alert" : ""
                        ].filter(Boolean).join(" ");

                        const badgeHtml = info.badge !== undefined
                            ? `<span class="th-dock-badge">${escapeHtml(String(info.badge))}</span>`
                            : "";
                        const timerHtml = info.countdownSec != null && info.countdownSec > 0
                            ? `<span class="th-dock-timer">${formatCountdown(info.countdownSec)}</span>`
                            : "";
                        const dotHtml = info.running ? `<span class="th-dock-dot"></span>` : "";

                        return `
                            <button type="button" class="${cls}" data-dock-tool="${escapeHtml(tool.id)}"
                                title="${escapeHtml(tool.name)} — ${escapeHtml(info.statusText)}">
                                ${tool.icon}
                                ${dotHtml}
                                ${badgeHtml}
                                ${timerHtml}
                            </button>
                        `;
                    }).join("")}
                </div>
            `;

        this.el.innerHTML = `
            <button type="button" class="${brandClass}" data-dock-brand title="Abrir / Fechar Tribos Hub">
                ${ICONS.brand}
            </button>
            ${itemsHtml}
            <button type="button" class="th-dock-toggle" data-dock-collapse title="${settings.dockCollapsed ? "Expandir barra" : "Recolher barra"}">
                ${settings.dockCollapsed ? ICONS.chevronUp : ICONS.chevronDown}
            </button>
        `;
    }
}
