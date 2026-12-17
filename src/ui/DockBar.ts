import { Store } from "../core/Store";
import { ToolEngine } from "../core/ToolEngine";
import { HubPageId } from "../core/types";
import { ICONS } from "./icons";
import { escapeHtml } from "./escapeHtml";

const RING_RADIUS = 18;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function formatCountdown(sec: number): string {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${m}:${String(rem).padStart(2, "0")}`;
}

export class DockBar {
    private el: HTMLDivElement;
    private activePage: HubPageId = "overview";
    private maxCountdownByTool = new Map<string, number>();
    private onToggleWindow: () => void;
    private onOpenPage: (page: HubPageId) => void;
    private onOpenCommandPalette?: () => void;

    constructor(
        onToggleWindow: () => void,
        onOpenPage: (page: HubPageId) => void,
        onOpenCommandPalette?: () => void
    ) {
        this.onToggleWindow = onToggleWindow;
        this.onOpenPage = onOpenPage;
        this.onOpenCommandPalette = onOpenCommandPalette;

        this.el = document.createElement("div");
        this.el.className = "th-dock th-dock-bottom th-dock-md";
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
        if (target.closest("[data-dock-cmd]")) {
            this.onOpenCommandPalette?.();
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

    /** Atualização leve a cada 1s para animar contadores e anéis de progresso SVG sem reconstruir a Dock */
    public updateLiveTimers(): void {
        const settings = Store.load();
        if (settings.dockCollapsed) return;

        const buttons = this.el.querySelectorAll<HTMLElement>("[data-dock-tool]");
        buttons.forEach(btn => {
            const toolId = btn.dataset.dockTool;
            if (!toolId) return;
            const tool = ToolEngine.getById(toolId);
            if (!tool) return;
            const info = tool.getRuntimeInfo();

            const timerEl = btn.querySelector<HTMLElement>("[data-dock-timer]");
            const ringFg = btn.querySelector<SVGCircleElement>("[data-dock-ring-fg]");

            const hasCd = info.countdownSec != null && info.countdownSec > 0;
            if (timerEl) {
                timerEl.textContent = hasCd ? formatCountdown(info.countdownSec!) : "";
                timerEl.style.display = hasCd ? "" : "none";
            }

            if (ringFg) {
                const pct = this.computeProgressPct(toolId, info.progressPct, info.countdownSec, info.intervalSec);
                if (pct !== null) {
                    const offset = RING_CIRCUMFERENCE * (1 - pct / 100);
                    ringFg.style.strokeDashoffset = offset.toFixed(1);
                }
            }
        });
    }

    private computeProgressPct(
        toolId: string,
        explicitPct?: number | null,
        countdownSec?: number | null,
        intervalSec?: number | null
    ): number | null {
        if (typeof explicitPct === "number" && Number.isFinite(explicitPct)) {
            return Math.max(0, Math.min(100, explicitPct));
        }
        if (countdownSec == null || countdownSec <= 0) {
            this.maxCountdownByTool.delete(toolId);
            return null;
        }
        const observed = this.maxCountdownByTool.get(toolId) ?? 0;
        const total = Math.max(intervalSec ?? 0, observed, countdownSec, 1);
        if (total > observed) this.maxCountdownByTool.set(toolId, total);
        const pct = ((total - countdownSec) / total) * 100;
        return Math.max(4, Math.min(100, pct));
    }

    public render(): void {
        const settings = Store.load();
        const paused = ToolEngine.isGlobalPaused();
        const captcha = ToolEngine.isCaptchaDetected();
        const isVertical = settings.dockPosition === "left" || settings.dockPosition === "right";

        this.el.className = `th-dock th-dock-${settings.dockPosition} th-dock-${settings.dockSize}`;

        const brandClass = captcha
            ? "th-dock-brand is-alert"
            : paused
                ? "th-dock-brand is-paused"
                : "th-dock-brand";

        const allTools = ToolEngine.getAll();
        const dockTools = allTools.filter(
            t => settings.pinnedDock.includes(t.id) || Store.isToolEnabled(t.id)
        );

        const collapseIcon = isVertical
            ? (settings.dockCollapsed
                ? (settings.dockPosition === "left" ? ICONS.chevronRight : ICONS.chevronLeft)
                : (settings.dockPosition === "left" ? ICONS.chevronLeft : ICONS.chevronRight))
            : (settings.dockCollapsed ? ICONS.chevronUp : ICONS.chevronDown);

        const itemsHtml = settings.dockCollapsed
            ? ""
            : `
                <div class="th-dock-divider"></div>
                <div class="th-dock-items">
                    <button type="button" class="th-dock-btn ${this.activePage === "overview" ? "is-current" : ""}"
                        data-dock-page="overview" title="Visão Geral">${ICONS.grid}</button>
                    <button type="button" class="th-dock-btn ${this.activePage === "analytics" ? "is-current" : ""}"
                        data-dock-page="analytics" title="Analytics & Gráficos">${ICONS.chart}</button>
                    <button type="button" class="th-dock-btn" data-dock-cmd title="Paleta de Comandos (Ctrl+K)">${ICONS.command}</button>
                    <div class="th-dock-divider"></div>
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

                        const pct = this.computeProgressPct(tool.id, info.progressPct, info.countdownSec, info.intervalSec);
                        const ringHtml = pct !== null
                            ? `
                                <svg class="th-dock-ring" viewBox="0 0 40 40" aria-hidden="true">
                                    <circle class="th-dock-ring-bg" cx="20" cy="20" r="${RING_RADIUS}" />
                                    <circle class="th-dock-ring-fg" data-dock-ring-fg cx="20" cy="20" r="${RING_RADIUS}"
                                        stroke-dasharray="${RING_CIRCUMFERENCE.toFixed(1)}"
                                        stroke-dashoffset="${(RING_CIRCUMFERENCE * (1 - pct / 100)).toFixed(1)}" />
                                </svg>
                            `
                            : "";

                        const badgeHtml = info.badge !== undefined
                            ? `<span class="th-dock-badge">${escapeHtml(String(info.badge))}</span>`
                            : "";
                        const hasCd = info.countdownSec != null && info.countdownSec > 0;
                        const timerHtml = hasCd
                            ? `<span class="th-dock-timer" data-dock-timer>${formatCountdown(info.countdownSec!)}</span>`
                            : "";
                        const dotHtml = info.running && pct === null ? `<span class="th-dock-dot"></span>` : "";

                        return `
                            <button type="button" class="${cls}" data-dock-tool="${escapeHtml(tool.id)}"
                                title="${escapeHtml(tool.name)} — ${escapeHtml(info.statusText)}">
                                ${ringHtml}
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
                ${collapseIcon}
            </button>
        `;
    }
}
