import { CATEGORIES, ToolEngine, buildGameUrl, getCurrentScreenInfo } from "../core/ToolEngine";
import { Store } from "../core/Store";
import { ActivityLog } from "../core/ActivityLog";
import { ServerClock } from "../core/ServerClock";
import { RequestQueue } from "../core/RequestQueue";
import { EventBus } from "../core/EventBus";
import { TabCoordinator } from "../core/TabCoordinator";
import { TroopReservationLedger } from "../core/TroopReservationLedger";
import { DockPosition, DockSize, HubPageId, HubTool, RequestPriority, ThemePreset, ToolCategory } from "../core/types";
import { GameData } from "../modules/game/GameData";
import { WorldConfig } from "../game/WorldConfig";
import { ArmyManager, BuildingManager, ResourcesManager } from "../managers";
import { AnalyticsSummary, MetricsCollector, TimeframeKey } from "../analytics/MetricsCollector";
import { renderAnalyticsView } from "./views/AnalyticsView";
import { ICONS } from "./icons";
import { escapeHtml } from "./escapeHtml";

const ACCENT_SWATCHES = ["#e5a93b", "#14b8a6", "#f43f5e", "#38bdf8", "#10b981", "#a78bfa"];

const THEME_CARDS: Array<{ id: ThemePreset; name: string; desc: string; bg: string; surface: string; accent: string; soft: string }> = [
    {
        id: "aegis",
        name: "Aegis Obsidian",
        desc: "Ouro forjado + Ciano tático",
        bg: "#07090e",
        surface: "#141b2a",
        accent: "#e5a93b",
        soft: "#2dd4bf"
    },
    {
        id: "carbon",
        name: "Carbon Teal",
        desc: "Grafite limpo + Teal elétrico",
        bg: "#080a0d",
        surface: "#161b22",
        accent: "#14b8a6",
        soft: "#38bdf8"
    },
    {
        id: "crimson",
        name: "Crimson Forge",
        desc: "Ardósia vulcânica + Carmesim",
        bg: "#09070a",
        surface: "#1c151e",
        accent: "#f43f5e",
        soft: "#f59e0b"
    }
];

export class HubShell {
    private el: HTMLDivElement;
    private isOpen = false;
    private isMaximized = false;
    private isPeeking = false;
    private altPeeking = false;
    private currentPage: HubPageId = "overview";
    private subTabByTool = new Map<string, string>();
    private selectedCategory: ToolCategory | "all" | "favorites" = "all";
    private searchQuery = "";
    private logFilter = "all";
    private backupMessage = "";
    private analyticsTf: TimeframeKey = "24h";
    private analyticsData: AnalyticsSummary | null = null;
    private onPageChange?: (page: HubPageId) => void;
    private onOpenStateChange?: (open: boolean) => void;
    private onOpenCommandPalette?: () => void;

    // Referências para cleanup sem memory leaks
    private onDocMouseMove: (e: MouseEvent) => void;
    private onDocMouseUp: () => void;
    private onDocKeyDown: (e: KeyboardEvent) => void;
    private onDocKeyUp: (e: KeyboardEvent) => void;
    private dragging = false;
    private dragStartX = 0;
    private dragStartY = 0;
    private dragOrigLeft = 0;
    private dragOrigTop = 0;

    constructor(
        onPageChange?: (page: HubPageId) => void,
        onOpenStateChange?: (open: boolean) => void,
        onOpenCommandPalette?: () => void
    ) {
        this.onPageChange = onPageChange;
        this.onOpenStateChange = onOpenStateChange;
        this.onOpenCommandPalette = onOpenCommandPalette;

        this.el = document.createElement("div");
        this.el.className = "th-window is-hidden";

        this.onDocMouseMove = e => {
            if (!this.dragging) return;
            const left = Math.max(8, Math.min(window.innerWidth - 140, this.dragOrigLeft + (e.clientX - this.dragStartX)));
            const top = Math.max(8, Math.min(window.innerHeight - 60, this.dragOrigTop + (e.clientY - this.dragStartY)));
            this.el.style.left = `${left}px`;
            this.el.style.top = `${top}px`;
        };

        this.onDocMouseUp = () => {
            if (!this.dragging) return;
            this.dragging = false;
            document.body.style.userSelect = "";
        };

        this.onDocKeyDown = e => {
            if (!this.isOpen) return;
            const active = document.activeElement;
            const typing =
                active instanceof HTMLInputElement ||
                active instanceof HTMLTextAreaElement ||
                active instanceof HTMLSelectElement;

            // Segurar Alt ativa Peek Mode instantâneo para espreitar o jogo por trás
            if (e.key === "Alt" && !typing && !this.isPeeking) {
                this.altPeeking = true;
                this.el.classList.add("is-peeking");
                return;
            }

            if (e.key === "Escape") {
                if (this.isPeeking) {
                    this.setPeek(false);
                } else {
                    this.close();
                }
                return;
            }
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "f") {
                const search = this.el.querySelector<HTMLInputElement>("[data-hub-search]");
                if (search) {
                    e.preventDefault();
                    search.focus();
                    search.select();
                }
                return;
            }
            if (!typing && this.currentPage.startsWith("tool:")) {
                const toolId = this.currentPage.slice(5);
                const tool = ToolEngine.getById(toolId);
                const subTab = this.getActiveSubTab(tool);
                tool?.onKeyDown?.(e, subTab);
            }
        };

        this.onDocKeyUp = e => {
            if (e.key === "Alt" && this.altPeeking) {
                this.altPeeking = false;
                if (!this.isPeeking) {
                    this.el.classList.remove("is-peeking");
                }
            }
        };

        this.bindEvents();
        document.addEventListener("mousemove", this.onDocMouseMove);
        document.addEventListener("mouseup", this.onDocMouseUp);
        document.addEventListener("keydown", this.onDocKeyDown);
        document.addEventListener("keyup", this.onDocKeyUp);
    }

    public destroy(): void {
        document.removeEventListener("mousemove", this.onDocMouseMove);
        document.removeEventListener("mouseup", this.onDocMouseUp);
        document.removeEventListener("keydown", this.onDocKeyDown);
        document.removeEventListener("keyup", this.onDocKeyUp);
        this.el.remove();
    }

    public getElement(): HTMLDivElement {
        return this.el;
    }

    public isWindowOpen(): boolean {
        return this.isOpen;
    }

    public setPeek(peeking: boolean): void {
        this.isPeeking = peeking;
        this.altPeeking = false;
        this.el.classList.toggle("is-peeking", peeking);
    }

    public togglePeek(): void {
        if (!this.isOpen) return;
        this.setPeek(!this.isPeeking);
    }

    public open(page?: HubPageId): void {
        if (page) {
            this.currentPage = page;
            this.onPageChange?.(page);
            if (page === "analytics") void this.loadAnalytics();
        }
        this.isOpen = true;
        this.setPeek(false);
        this.el.classList.remove("is-hidden");
        this.onOpenStateChange?.(true);
        this.render();
    }

    public close(): void {
        this.isOpen = false;
        this.setPeek(false);
        this.el.classList.add("is-hidden");
        this.onOpenStateChange?.(false);
    }

    public toggle(): void {
        if (this.isOpen) this.close();
        else this.open();
    }

    /**
     * Atualização incremental leve (ZERO re-render destrutivo):
     * Atualiza relógio ao ms, contagens decrescentes, estado e "Salvo às".
     */
    public updateLiveChrome(): void {
        if (!this.isOpen) return;

        const clockEl = this.el.querySelector<HTMLElement>("[data-live-clock]");
        if (clockEl) {
            clockEl.textContent = ServerClock.formatMs();
        }

        const savedEl = this.el.querySelector<HTMLElement>("[data-live-saved]");
        if (savedEl) {
            savedEl.textContent = `Salvo às ${ServerClock.formatHm(Store.getLastSavedAt())}`;
        }

        if (this.currentPage.startsWith("tool:")) {
            const tool = ToolEngine.getById(this.currentPage.slice(5));
            if (tool) {
                const info = tool.getRuntimeInfo();
                const cdEl = this.el.querySelector<HTMLElement>("[data-live-countdown]");
                if (cdEl) {
                    cdEl.textContent =
                        info.countdownSec != null && info.countdownSec > 0
                            ? `Próxima ${ServerClock.formatCountdown(info.countdownSec)}`
                            : "";
                }
                const stEl = this.el.querySelector<HTMLElement>("[data-live-status]");
                if (stEl) {
                    stEl.textContent = info.statusText;
                }
            }
        }
    }

    /** Re-render completo seguro (preserva foco de inputs e scroll) */
    public refreshIfOpen(): void {
        if (!this.isOpen) return;
        const active = document.activeElement;
        if (
            active &&
            this.el.contains(active) &&
            (active instanceof HTMLTextAreaElement ||
                active instanceof HTMLSelectElement ||
                (active instanceof HTMLInputElement && active.type !== "checkbox"))
        ) {
            return;
        }
        this.render();
    }

    private async loadAnalytics(): Promise<void> {
        this.analyticsData = await MetricsCollector.getSummary(this.analyticsTf);
        if (this.isOpen && this.currentPage === "analytics") {
            this.renderContentOnly();
        }
    }

    private getActiveSubTab(tool?: HubTool): string {
        if (!tool?.getSubTabs) return "";
        const tabs = tool.getSubTabs();
        if (tabs.length === 0) return "";
        const saved = this.subTabByTool.get(tool.id);
        return tabs.some(t => t.id === saved) ? saved! : tabs[0].id;
    }

    private bindEvents(): void {
        this.el.addEventListener("mousedown", e => {
            const target = e.target;
            if (!(target instanceof Element)) return;
            if (!target.closest(".th-topbar") || target.closest("button, input, a")) return;
            if (this.isMaximized || this.isPeeking) return;

            this.dragging = true;
            const rect = this.el.getBoundingClientRect();
            this.el.style.transform = "none";
            this.el.style.left = `${rect.left}px`;
            this.el.style.top = `${rect.top}px`;
            this.dragStartX = e.clientX;
            this.dragStartY = e.clientY;
            this.dragOrigLeft = rect.left;
            this.dragOrigTop = rect.top;
            document.body.style.userSelect = "none";
        });

        this.el.addEventListener("click", e => {
            const target = e.target;
            if (!(target instanceof Element)) return;

            if (target.closest("[data-win-peek]")) {
                this.togglePeek();
                return;
            }
            if (target.closest("[data-open-cmd]")) {
                this.onOpenCommandPalette?.();
                return;
            }
            if (target.closest("[data-win-close]")) {
                this.close();
                return;
            }
            if (target.closest("[data-win-max]")) {
                this.isMaximized = !this.isMaximized;
                this.el.classList.toggle("is-maximized", this.isMaximized);
                if (this.isMaximized) {
                    this.el.style.left = "50%";
                    this.el.style.top = "10px";
                    this.el.style.transform = "translateX(-50%)";
                }
                return;
            }
            if (target.closest("[data-toggle-sidebar]")) {
                Store.update({ sidebarCollapsed: !Store.load().sidebarCollapsed });
                this.render();
                return;
            }
            if (target.closest("[data-toggle-pause]")) {
                ToolEngine.setGlobalPaused(!ToolEngine.isGlobalPaused());
                this.render();
                return;
            }

            const navBtn = target.closest<HTMLElement>("[data-nav]");
            if (navBtn?.dataset.nav) {
                this.currentPage = navBtn.dataset.nav as HubPageId;
                this.onPageChange?.(this.currentPage);
                if (this.currentPage === "analytics") void this.loadAnalytics();
                this.render();
                return;
            }

            const subBtn = target.closest<HTMLElement>("[data-subtab]");
            if (subBtn?.dataset.subtab && this.currentPage.startsWith("tool:")) {
                this.subTabByTool.set(this.currentPage.slice(5), subBtn.dataset.subtab);
                this.renderContentOnly();
                return;
            }

            if (target.closest("[data-exec-now]") && this.currentPage.startsWith("tool:")) {
                const tool = ToolEngine.getById(this.currentPage.slice(5));
                if (tool?.executeNow) {
                    const res = tool.executeNow();
                    if (res instanceof Promise) void res.then(() => this.renderContentOnly());
                    else this.renderContentOnly();
                }
                return;
            }

            const tfBtn = target.closest<HTMLElement>("[data-analytics-tf]");
            if (tfBtn?.dataset.analyticsTf) {
                this.analyticsTf = tfBtn.dataset.analyticsTf as TimeframeKey;
                void this.loadAnalytics();
                return;
            }

            const catBtn = target.closest<HTMLElement>("[data-cat]");
            if (catBtn?.dataset.cat) {
                this.selectedCategory = catBtn.dataset.cat as ToolCategory | "all" | "favorites";
                this.renderContentOnly();
                return;
            }

            const favBtn = target.closest<HTMLElement>("[data-fav-tool]");
            if (favBtn?.dataset.favTool) {
                Store.toggleFavorite(favBtn.dataset.favTool);
                this.renderContentOnly();
                return;
            }

            const pinBtn = target.closest<HTMLElement>("[data-pin-tool]");
            if (pinBtn?.dataset.pinTool) {
                Store.togglePinned(pinBtn.dataset.pinTool);
                this.renderContentOnly();
                return;
            }

            const hubAction = target.closest<HTMLElement>("[data-hub-action]");
            if (hubAction?.dataset.hubAction) {
                this.handleHubAction(hubAction.dataset.hubAction, hubAction);
                return;
            }

            const toolAction = target.closest<HTMLElement>("[data-tool-action]");
            if (toolAction?.dataset.toolAction && this.currentPage.startsWith("tool:")) {
                const tool = ToolEngine.getById(this.currentPage.slice(5));
                const subTab = this.getActiveSubTab(tool);
                if (tool?.onAction) {
                    const res = tool.onAction(toolAction.dataset.toolAction, toolAction, this.el, subTab);
                    if (res instanceof Promise) void res.then(() => this.renderContentOnly());
                    else this.renderContentOnly();
                }
            }
        });

        this.el.addEventListener("input", e => {
            const target = e.target;
            if (target instanceof HTMLInputElement && target.dataset.hubSearch !== undefined) {
                this.searchQuery = target.value;
                this.renderContentOnly();
                const sb = this.el.querySelector(".th-sb-scroll");
                if (sb) sb.innerHTML = this.renderSidebarTools();
                return;
            }
        });

        this.el.addEventListener("change", e => {
            const target = e.target;
            if (!(target instanceof HTMLInputElement || target instanceof HTMLSelectElement || target instanceof HTMLTextAreaElement)) {
                return;
            }

            if (target instanceof HTMLInputElement && target.dataset.toggleTool) {
                ToolEngine.toggleTool(target.dataset.toggleTool, target.checked);
                this.render();
                return;
            }

            if (target instanceof HTMLSelectElement && target.dataset.logFilter !== undefined) {
                this.logFilter = target.value;
                this.renderContentOnly();
                return;
            }

            if (target.dataset.hubSetting) {
                const key = target.dataset.hubSetting;
                if (key === "dockPosition") {
                    Store.update({ dockPosition: target.value as DockPosition });
                } else if (key === "dockSize") {
                    Store.update({ dockSize: target.value as DockSize });
                } else if (key === "themeMode") {
                    Store.update({ themeMode: target.value as ThemePreset });
                } else if (key === "showContextBanner" && target instanceof HTMLInputElement) {
                    Store.update({ showContextBanner: target.checked });
                } else if (key === "respectTroopReservations" && target instanceof HTMLInputElement) {
                    Store.update({ respectTroopReservations: target.checked });
                } else if (key === "worldSpeed" || key === "unitSpeed" || key === "fakeLimitPct" || key === "cancelWindowMin") {
                    const parsed = Number(target.value);
                    WorldConfig.update({ [key]: Number.isFinite(parsed) && parsed >= 0 ? parsed : 0 });
                }
                this.render();
                return;
            }

            if (this.currentPage.startsWith("tool:")) {
                const tool = ToolEngine.getById(this.currentPage.slice(5));
                const subTab = this.getActiveSubTab(tool);
                if (tool?.onChange) {
                    tool.onChange(target, this.el, subTab);
                    this.renderContentOnly();
                }
            }
        });
    }

    private handleHubAction(action: string, el: HTMLElement): void {
        if (action === "clear-logs") {
            ActivityLog.clear();
            this.renderContentOnly();
        } else if (action === "clear-queue") {
            RequestQueue.clear("Fila limpa manualmente pelo utilizador.");
            EventBus.emit("toast:show", { message: "Fila de pedidos limpa.", level: "info" });
            this.renderContentOnly();
        } else if (action === "release-reservation") {
            const id = el.dataset.resId;
            if (id) {
                TroopReservationLedger.release(id);
                EventBus.emit("toast:show", { message: "Reserva de tropas libertada.", level: "info" });
                this.renderContentOnly();
            }
        } else if (action === "refresh-analytics") {
            void MetricsCollector.captureSnapshot().then(() => this.loadAnalytics());
        } else if (action === "set-theme") {
            const theme = el.dataset.theme as ThemePreset | undefined;
            const themeCard = THEME_CARDS.find(t => t.id === theme);
            if (themeCard) {
                Store.update({ themeMode: themeCard.id, accentColor: themeCard.accent });
                this.render();
            }
        } else if (action === "set-accent") {
            const color = el.dataset.color;
            if (color) {
                Store.update({ accentColor: color });
                this.render();
            }
        } else if (action === "copy-backup") {
            void navigator.clipboard?.writeText(Store.exportJson());
            this.backupMessage = "Configuração copiada para a área de transferência!";
            EventBus.emit("toast:show", { message: "Backup JSON copiado!", level: "success" });
            this.renderContentOnly();
        } else if (action === "import-backup") {
            const input = this.el.querySelector<HTMLTextAreaElement>("[data-backup-input]");
            if (!input) return;
            const res = Store.importJson(input.value);
            this.backupMessage = res.ok ? "Backup importado com sucesso!" : (res.error ?? "Erro ao importar.");
            EventBus.emit("toast:show", { message: this.backupMessage, level: res.ok ? "success" : "error" });
            this.render();
        } else if (action === "reset-all") {
            Store.reset();
            this.backupMessage = "Definições repostas para os valores de fábrica.";
            this.render();
        }
    }

    public render(): void {
        const prevSbScroll = this.el.querySelector(".th-sb-scroll")?.scrollTop ?? 0;
        const prevMainScroll = this.el.querySelector("#th-main-content")?.scrollTop ?? 0;

        const settings = Store.load();
        const root = document.getElementById("tribos-hub-root");
        if (root) {
            root.setAttribute("data-theme", settings.themeMode);
            if (settings.accentColor) root.style.setProperty("--th-accent", settings.accentColor);
        }

        const summary = ToolEngine.getSummary();
        const paused = ToolEngine.isGlobalPaused();
        const captcha = ToolEngine.isCaptchaDetected();
        const tabsCount = TabCoordinator.getOpenTabsCount();
        const pendingQ = RequestQueue.getPendingCount();

        const statusClass = captcha
            ? "th-status-pill is-alert"
            : paused
                ? "th-status-pill is-paused"
                : "th-status-pill";
        const statusText = captcha
            ? "CAPTCHA DETETADO"
            : paused
                ? "Hub em Pausa"
                : `Operacional · ${summary.runningHereCount} nesta tela · Fila ${pendingQ}`;

        const playerLabel = GameData.playerName || "Visitante";
        const worldLabel = GameData.world || "local";

        this.el.innerHTML = `
            <div class="th-shell-body">
                <aside class="th-sidebar ${settings.sidebarCollapsed ? "is-collapsed" : ""}">
                    <div class="th-sb-header">
                        <div class="th-sb-brand">
                            <div class="th-sb-logo">${ICONS.brand}</div>
                            <div style="min-width:0">
                                <div class="th-sb-title">Tribos Hub</div>
                                <div class="th-sb-sub">${escapeHtml(playerLabel)} · ${escapeHtml(worldLabel)}</div>
                            </div>
                        </div>
                        <button type="button" class="th-icon-btn" data-toggle-sidebar title="Recolher / Expandir barra lateral">
                            ${ICONS.panelLeft}
                        </button>
                    </div>

                    <div class="th-sb-search">
                        <div class="th-search-box">
                            ${ICONS.search}
                            <input type="text" data-hub-search value="${escapeHtml(this.searchQuery)}" placeholder="Filtrar módulo...">
                            <span class="th-kbd">Ctrl F</span>
                        </div>
                    </div>

                    <div class="th-sb-nav-grid">
                        ${this.renderNavPill("overview", "Visão geral", ICONS.grid)}
                        ${this.renderNavPill("analytics", "Analytics", ICONS.chart)}
                        ${this.renderNavPill("execution", "Execução", ICONS.activity)}
                        ${this.renderNavPill("logs", "Registo", ICONS.history)}
                    </div>

                    <div class="th-sb-scroll">
                        ${this.renderSidebarTools()}
                    </div>

                    <div class="th-sb-footer">
                        <button type="button" class="th-footer-btn ${this.currentPage === "appearance" ? "is-active" : ""}" data-nav="appearance">
                            ${ICONS.palette}<span>Tema</span>
                        </button>
                        <button type="button" class="th-footer-btn ${this.currentPage === "backup" ? "is-active" : ""}" data-nav="backup">
                            ${ICONS.cloud}<span>Backup</span>
                        </button>
                        <button type="button" class="th-footer-btn ${this.currentPage === "help" ? "is-active" : ""}" data-nav="help">
                            ${ICONS.help}<span>Guia</span>
                        </button>
                    </div>
                </aside>

                <div class="th-main">
                    <header class="th-topbar">
                        <div class="th-topbar-left">
                            <span class="${statusClass}">
                                <span class="th-live-dot" style="background:currentColor;box-shadow:none"></span>
                                ${escapeHtml(statusText)}
                            </span>
                            <button type="button" class="th-cmd-trigger" data-open-cmd title="Abrir Paleta de Comandos Rápidos (Ctrl+K)">
                                ${ICONS.command}
                                <span>Comando rápido</span>
                                <span class="th-kbd">Ctrl K</span>
                            </button>
                        </div>
                        <div class="th-topbar-right">
                            <button type="button" class="th-btn th-btn-ghost th-btn-xs th-peek-btn" data-win-peek title="Espreitar jogo por trás (ou segura Alt)">
                                ${ICONS.eye}<span>Espreitar</span>
                            </button>
                            <button type="button" class="th-btn th-btn-ghost th-btn-xs" data-nav="village">
                                ${ICONS.castle}<span>Aldeia</span>
                            </button>
                            <button type="button" class="th-btn th-btn-ghost th-btn-xs" data-toggle-pause>
                                ${ICONS.power}<span>${paused ? "Retomar" : "Pausar"}</span>
                            </button>
                            <button type="button" class="th-icon-btn" data-win-max title="Maximizar / Restaurar">${ICONS.maximize}</button>
                            <button type="button" class="th-icon-btn" data-win-close title="Minimizar">${ICONS.minus}</button>
                            <button type="button" class="th-icon-btn" data-win-close title="Fechar">${ICONS.close}</button>
                        </div>
                    </header>

                    <main class="th-content" id="th-main-content">
                        ${this.renderPageContent()}
                    </main>
                </div>
            </div>

            <footer class="th-tech-footer">
                <div class="th-footer-left">
                    <strong>${escapeHtml(playerLabel)}</strong>
                    <span>${escapeHtml(worldLabel)}</span>
                    <span>·</span>
                    <span>${escapeHtml(GameData.villageDisplayName || GameData.villageName || "Sem aldeia")}</span>
                    <span class="th-footer-chip" title="Abas sincronizadas via BroadcastChannel">
                        ${tabsCount} ${tabsCount === 1 ? "aba" : "abas"}
                    </span>
                </div>
                <div class="th-footer-right">
                    <div class="th-server-clock" title="Relógio sincronizado com o servidor do jogo ao milissegundo">
                        ${ICONS.clock}
                        <span>Servidor</span>
                        <strong class="th-mono" data-live-clock>${ServerClock.formatMs()}</strong>
                    </div>
                </div>
            </footer>
        `;

        const sb = this.el.querySelector(".th-sb-scroll");
        if (sb) sb.scrollTop = prevSbScroll;
        const main = this.el.querySelector("#th-main-content");
        if (main) main.scrollTop = prevMainScroll;
    }

    private renderContentOnly(): void {
        const main = this.el.querySelector("#th-main-content");
        if (!main) return;
        const prevScroll = main.scrollTop;
        main.innerHTML = this.renderPageContent();
        main.scrollTop = prevScroll;
    }

    private renderNavPill(page: HubPageId, label: string, icon: string): string {
        const active = this.currentPage === page ? "is-active" : "";
        return `
            <button type="button" class="th-nav-pill ${active}" data-nav="${page}">
                ${icon}<span>${escapeHtml(label)}</span>
            </button>
        `;
    }

    private renderSidebarTools(): string {
        const q = this.searchQuery.trim().toLowerCase();
        return CATEGORIES.map(cat => {
            const tools = ToolEngine.getByCategory(cat.id).filter(t =>
                !q || t.name.toLowerCase().includes(q) || t.shortDesc.toLowerCase().includes(q)
            );
            if (tools.length === 0) return "";
            return `
                <div class="th-sb-cat">${escapeHtml(cat.label)}</div>
                ${tools.map(t => {
                    const active = this.currentPage === `tool:${t.id}` ? "is-active" : "";
                    const enabled = Store.isToolEnabled(t.id);
                    return `
                        <button type="button" class="th-sb-tool ${active}" data-nav="tool:${escapeHtml(t.id)}" title="${escapeHtml(t.name)}">
                            <span class="th-sb-tool-icon" style="background:${escapeHtml(t.accent)}">${t.icon}</span>
                            <span class="th-sb-tool-name">${escapeHtml(t.name)}</span>
                            ${enabled ? `<span class="th-live-dot"></span>` : ""}
                        </button>
                    `;
                }).join("")}
            `;
        }).join("");
    }

    private renderPageContent(): string {
        if (this.currentPage === "overview") return this.renderOverview();
        if (this.currentPage === "analytics") return renderAnalyticsView(this.analyticsData, this.analyticsTf);
        if (this.currentPage === "execution") return this.renderExecution();
        if (this.currentPage === "logs") return this.renderLogs();
        if (this.currentPage === "village") return this.renderVillage();
        if (this.currentPage === "appearance") return this.renderAppearance();
        if (this.currentPage === "backup") return this.renderBackup();
        if (this.currentPage === "help") return this.renderHelp();

        if (this.currentPage.startsWith("tool:")) {
            const tool = ToolEngine.getById(this.currentPage.slice(5));
            if (tool) return this.renderDedicatedToolTab(tool);
        }
        return this.renderOverview();
    }

    private renderOverview(): string {
        const allTools = ToolEngine.getAll();
        const summary = ToolEngine.getSummary();
        const { screen, mode } = getCurrentScreenInfo();
        const forecasts = ResourcesManager.getForecasts();
        const maxStoragePct = Math.round(Math.max(
            forecasts.wood.fillPercent ?? 0,
            forecasts.stone.fillPercent ?? 0,
            forecasts.iron.fillPercent ?? 0
        ));
        const incomings = GameData.incomings;
        const reservationsCount = TroopReservationLedger.getAllActive().length;
        const q = this.searchQuery.trim().toLowerCase();

        const filtered = allTools.filter(t => {
            if (q && !t.name.toLowerCase().includes(q) && !t.shortDesc.toLowerCase().includes(q)) return false;
            if (this.selectedCategory === "favorites") return Store.isFavorite(t.id);
            if (this.selectedCategory !== "all" && t.category !== this.selectedCategory) return false;
            return true;
        });

        const onThisScreen = filtered.filter(t => t.matchesScreen(screen, mode));
        const otherScreens = filtered.filter(t => !t.matchesScreen(screen, mode));

        const chipsHtml = `
            <button type="button" class="th-chip ${this.selectedCategory === "all" ? "is-active" : ""}" data-cat="all">
                ${ICONS.grid} Todas <span class="th-chip-count">${summary.enabledCount}/${summary.total}</span>
            </button>
            <button type="button" class="th-chip ${this.selectedCategory === "favorites" ? "is-active" : ""}" data-cat="favorites">
                ${ICONS.star} Favoritas <span class="th-chip-count">${Store.load().favorites.length}</span>
            </button>
            ${CATEGORIES.map(c => {
                const catTools = ToolEngine.getByCategory(c.id);
                const enabled = catTools.filter(t => Store.isToolEnabled(t.id)).length;
                return `
                    <button type="button" class="th-chip ${this.selectedCategory === c.id ? "is-active" : ""}" data-cat="${c.id}">
                        <span style="color:${c.color};display:inline-flex">${c.icon}</span>
                        ${escapeHtml(c.label)}
                        <span class="th-chip-count">${enabled}/${catTools.length}</span>
                    </button>
                `;
            }).join("")}
        `;

        return `
            <div class="th-chips">${chipsHtml}</div>

            <div class="th-banner">
                <span>${escapeHtml(summary.activeActionText)}${reservationsCount > 0 ? ` · ${reservationsCount} reserva(s) de tropas protegidas` : ""}</span>
                <div style="display:flex;gap:6px">
                    <button type="button" class="th-btn th-btn-ghost th-btn-xs" data-nav="analytics">Analytics →</button>
                    <button type="button" class="th-btn th-btn-ghost th-btn-xs" data-nav="execution">Execução →</button>
                </div>
            </div>

            <div class="th-kpi-grid">
                <div class="th-kpi-card">
                    <div class="th-kpi-icon" style="background:linear-gradient(135deg,var(--th-accent),#8b5a12);color:var(--th-accent-fg)">${ICONS.power}</div>
                    <div><div class="th-kpi-val">${summary.enabledCount}/${summary.total}</div><div class="th-kpi-label">módulos ligados</div></div>
                </div>
                <div class="th-kpi-card">
                    <div class="th-kpi-icon" style="background:linear-gradient(135deg,#14b8a6,#0f766e)">${ICONS.activity}</div>
                    <div><div class="th-kpi-val">${summary.runningHereCount}</div><div class="th-kpi-label">ativos nesta tela</div></div>
                </div>
                <div class="th-kpi-card">
                    <div class="th-kpi-icon" style="background:${incomings > 0 ? "linear-gradient(135deg,#f43f5e,#9f1239)" : "linear-gradient(135deg,#10b981,#047857)"}">${ICONS.shield}</div>
                    <div><div class="th-kpi-val">${incomings}</div><div class="th-kpi-label">ataques a chegar</div></div>
                </div>
                <div class="th-kpi-card">
                    <div class="th-kpi-icon" style="background:linear-gradient(135deg,#f59e0b,#b45309)">${ICONS.scale}</div>
                    <div><div class="th-kpi-val">${maxStoragePct}%</div><div class="th-kpi-label">pico do armazém</div></div>
                </div>
            </div>

            ${onThisScreen.length ? `
                <div class="th-section-label">Nesta tela (${onThisScreen.length})</div>
                <div class="th-tool-list">${onThisScreen.map(t => this.renderToolRow(t)).join("")}</div>
            ` : ""}

            ${otherScreens.length ? `
                <div class="th-section-label">Outras telas (${otherScreens.length})</div>
                <div class="th-tool-list">${otherScreens.map(t => this.renderToolRow(t)).join("")}</div>
            ` : ""}
        `;
    }

    private renderToolRow(tool: HubTool): string {
        const enabled = Store.isToolEnabled(tool.id);
        const fav = Store.isFavorite(tool.id);
        const pinned = Store.isPinned(tool.id);
        const info = tool.getRuntimeInfo();
        const pillClass = info.running ? "th-run-pill is-running" : enabled ? "th-run-pill is-armed" : "th-run-pill";
        const pillText = info.running ? `• ${info.statusText}` : enabled ? "Ligada" : info.statusText;

        return `
            <div class="th-tool-row">
                <div class="th-tool-icon" style="background:${escapeHtml(tool.accent)}" data-nav="tool:${escapeHtml(tool.id)}">${tool.icon}</div>
                <div class="th-tool-info" data-nav="tool:${escapeHtml(tool.id)}">
                    <div class="th-tool-name">${escapeHtml(tool.name)}</div>
                    <div class="th-tool-desc">${escapeHtml(tool.shortDesc)}</div>
                </div>
                <span class="th-screen-tag">${escapeHtml(tool.screenLabel)}</span>
                <span class="${pillClass}">${escapeHtml(pillText)}</span>
                <div class="th-row-actions">
                    <button type="button" class="th-icon-btn ${pinned ? "th-pin-active" : ""}" data-pin-tool="${escapeHtml(tool.id)}" title="Fixar na Dock">${ICONS.pin}</button>
                    <button type="button" class="th-icon-btn ${fav ? "th-star-active" : ""}" data-fav-tool="${escapeHtml(tool.id)}" title="Favorito">${fav ? ICONS.starFilled : ICONS.star}</button>
                    <label class="th-switch"><input type="checkbox" data-toggle-tool="${escapeHtml(tool.id)}" ${enabled ? "checked" : ""}><span class="th-slider"></span></label>
                    <button type="button" class="th-icon-btn" data-nav="tool:${escapeHtml(tool.id)}">${ICONS.chevronRight}</button>
                </div>
            </div>
        `;
    }

    private renderDedicatedToolTab(tool: HubTool): string {
        const enabled = Store.isToolEnabled(tool.id);
        const fav = Store.isFavorite(tool.id);
        const pinned = Store.isPinned(tool.id);
        const info = tool.getRuntimeInfo();
        const { screen, mode } = getCurrentScreenInfo();
        const onRightScreen = tool.matchesScreen(screen, mode);
        const subTabs = tool.getSubTabs?.() ?? [];
        const activeSubTab = this.getActiveSubTab(tool);

        const openScreenBtn = !onRightScreen && tool.targetScreen
            ? `<a class="th-btn th-btn-ghost th-btn-xs" href="${escapeHtml(buildGameUrl(tool.targetScreen.screen, tool.targetScreen.mode))}">${ICONS.external} Abrir tela</a>`
            : "";

        const countdownText =
            info.countdownSec != null && info.countdownSec > 0
                ? `Próxima ${ServerClock.formatCountdown(info.countdownSec)}`
                : "";
        const lastRunText = info.lastRunAt
            ? `Última ${ServerClock.formatHm(info.lastRunAt)}${info.lastSummary ? ` · ${info.lastSummary}` : ""}`
            : "";

        const bodyHtml = tool.renderTab(activeSubTab);

        const subTabsHtml = subTabs.length > 0
            ? `
                <nav class="th-subtabs-bar" role="tablist">
                    ${subTabs.map(st => `
                        <button type="button" role="tab" aria-selected="${st.id === activeSubTab}" class="th-subtab-pill ${st.id === activeSubTab ? "is-active" : ""}" data-subtab="${escapeHtml(st.id)}">
                            ${st.icon}
                            <span>${escapeHtml(st.label)}</span>
                            ${st.badge !== undefined ? `<span class="th-subnav-badge">${escapeHtml(String(st.badge))}</span>` : ""}
                        </button>
                    `).join("")}
                </nav>
            `
            : "";

        return `
            <div class="th-mod-titlebar">
                <div class="th-mod-title-left">
                    <button type="button" class="th-icon-btn" data-nav="overview" title="Voltar">${ICONS.chevronLeft}</button>
                    <div class="th-tool-icon" style="background:${escapeHtml(tool.accent)}">${tool.icon}</div>
                    <div>
                        <div class="th-mod-title">${escapeHtml(tool.name)}</div>
                        <div class="th-mod-sub">Jogador: ${escapeHtml(GameData.playerName || "local")} · Mundo: ${escapeHtml(GameData.world.toUpperCase())}</div>
                    </div>
                </div>
                <div style="display:flex;align-items:center;gap:6px">
                    ${openScreenBtn}
                    <button type="button" class="th-icon-btn ${pinned ? "th-pin-active" : ""}" data-pin-tool="${escapeHtml(tool.id)}" title="Fixar na Dock">${ICONS.pin}</button>
                    <button type="button" class="th-icon-btn ${fav ? "th-star-active" : ""}" data-fav-tool="${escapeHtml(tool.id)}" title="Favorito">${fav ? ICONS.starFilled : ICONS.star}</button>
                </div>
            </div>

            <div class="th-mod-statusbar">
                <div class="th-mod-status-left">
                    <label class="th-switch" title="Ligar / Desligar módulo">
                        <input type="checkbox" data-toggle-tool="${escapeHtml(tool.id)}" ${enabled ? "checked" : ""}>
                        <span class="th-slider"></span>
                    </label>
                    <strong>${escapeHtml(tool.name)}</strong>
                    <span class="${info.running ? "th-text-green" : enabled ? "th-text-amber" : "th-muted"}">• <span data-live-status>${escapeHtml(info.running ? info.statusText : enabled && !onRightScreen ? "Ligada (aguarda tela)" : info.statusText)}</span></span>
                    <span class="th-muted th-mono" data-live-countdown>${escapeHtml(countdownText)}</span>
                    ${lastRunText ? `<span class="th-muted">${escapeHtml(lastRunText)}</span>` : ""}
                </div>
                <div class="th-mod-status-right">
                    <span class="th-saved-label">${ICONS.check} <span data-live-saved>Salvo às ${ServerClock.formatHm(Store.getLastSavedAt())}</span></span>
                    ${tool.executeNow ? `<button type="button" class="th-btn th-btn-primary th-btn-xs" data-exec-now>${ICONS.play} Executar agora</button>` : ""}
                </div>
            </div>

            ${tool.infoBanner ? `<div class="th-info-strip">${ICONS.info}<span>${escapeHtml(tool.infoBanner)}</span></div>` : ""}

            ${subTabsHtml}
            <div class="th-mod-pane">${bodyHtml}</div>
        `;
    }

    private renderExecution(): string {
        const enabledTools = ToolEngine.getAll().filter(t => Store.isToolEnabled(t.id));
        const { screen, mode } = getCurrentScreenInfo();
        const pendingItems = RequestQueue.getPendingItems(15);
        const activeLabel = RequestQueue.getActiveTaskLabel();
        const reservations = TroopReservationLedger.getAllActive();
        const tabs = TabCoordinator.getOpenTabsCount();

        return `
            <div class="th-kpi-row">
                <div class="th-mini-stat">
                    <span class="th-mini-label">Fila Pendente (Críticos)</span>
                    <strong class="th-mini-val th-mono">${RequestQueue.getPendingCount()} <span class="th-text-amber" style="font-size:12px">(${RequestQueue.getCriticalPendingCount()})</span></strong>
                </div>
                <div class="th-mini-stat">
                    <span class="th-mini-label">Pedidos Executados</span>
                    <strong class="th-mini-val th-mono">${RequestQueue.getCompletedCount()}</strong>
                </div>
                <div class="th-mini-stat">
                    <span class="th-mini-label">RTT Servidor</span>
                    <strong class="th-mini-val th-mono" style="color:var(--th-accent-soft)">${ServerClock.getState().rttMs} ms</strong>
                </div>
                <div class="th-mini-stat">
                    <span class="th-mini-label">Abas Sincronizadas</span>
                    <strong class="th-mini-val th-mono">${tabs}</strong>
                </div>
            </div>

            <div class="th-panel">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px">
                    <div class="th-panel-title" style="margin:0">${ICONS.layers} Fila de Prioridades (Snipe/Desvio passam sempre à frente)</div>
                    ${pendingItems.length > 0 ? `<button type="button" class="th-btn th-btn-ghost th-btn-xs" data-hub-action="clear-queue">Limpar fila</button>` : ""}
                </div>
                ${activeLabel ? `<p class="th-help">Em execução agora: <strong class="th-text-green">${escapeHtml(activeLabel)}</strong></p>` : ""}
                ${pendingItems.length === 0
                    ? `<p class="th-muted">Fila livre — pronta para disparo instantâneo.</p>`
                    : `<div class="th-table-wrap"><table class="th-table"><thead><tr><th>Prioridade</th><th>Tarefa</th><th>Estado</th></tr></thead><tbody>${pendingItems.map(p => {
                        const badge = p.priority >= RequestPriority.CRITICAL
                            ? `<span class="th-badge th-badge-red">CRÍTICA</span>`
                            : p.priority >= RequestPriority.HIGH
                                ? `<span class="th-badge th-badge-amber">ALTA</span>`
                                : `<span class="th-badge th-badge-blue">NORMAL</span>`;
                        return `<tr><td>${badge}</td><td>${escapeHtml(p.label)}</td><td class="th-muted">Em espera</td></tr>`;
                    }).join("")}</tbody></table></div>`}
            </div>

            <div class="th-panel">
                <div class="th-panel-title">${ICONS.lock} Livro de Reservas de Tropas (${reservations.length})</div>
                <p class="th-help">Tropas reservadas por Snipes, Desvios ou OPs ficam protegidas contra gastos acidentais do Farm e da Coleta.</p>
                ${reservations.length === 0
                    ? `<p class="th-muted">Nenhuma tropa reservada de momento.</p>`
                    : `<div class="th-table-wrap"><table class="th-table"><thead><tr><th>Origem</th><th>Aldeia</th><th>Descrição</th><th>Tropas</th><th></th></tr></thead><tbody>${reservations.map(r => {
                        const unitsTxt = Object.entries(r.units).map(([u, n]) => `${u}:${n}`).join(" · ");
                        return `
                            <tr>
                                <td><span class="th-badge th-badge-amber">${escapeHtml(r.source.toUpperCase())}</span></td>
                                <td class="th-mono">${r.villageId}</td>
                                <td>${escapeHtml(r.label)}</td>
                                <td class="th-mono">${escapeHtml(unitsTxt || "Todas")}</td>
                                <td class="th-num"><button type="button" class="th-btn th-btn-ghost th-btn-xs" data-hub-action="release-reservation" data-res-id="${escapeHtml(r.id)}">Libertar</button></td>
                            </tr>
                        `;
                    }).join("")}</tbody></table></div>`}
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Ferramentas Ativas (${enabledTools.length})</div>
                ${enabledTools.length === 0
                    ? `<p class="th-muted">Nenhuma ferramenta ligada de momento.</p>`
                    : `<div class="th-tool-list">${enabledTools.map(t => {
                        const info = t.getRuntimeInfo();
                        const here = t.matchesScreen(screen, mode);
                        return `
                            <div class="th-tool-row">
                                <div class="th-tool-icon" style="background:${escapeHtml(t.accent)}" data-nav="tool:${escapeHtml(t.id)}">${t.icon}</div>
                                <div class="th-tool-info" data-nav="tool:${escapeHtml(t.id)}">
                                    <div class="th-tool-name">${escapeHtml(t.name)}</div>
                                    <div class="th-tool-desc">${escapeHtml(info.statusText)}</div>
                                </div>
                                <span class="th-badge ${here ? "th-badge-green" : "th-badge-amber"}">${here ? "Nesta tela" : escapeHtml(t.screenLabel)}</span>
                                <label class="th-switch"><input type="checkbox" data-toggle-tool="${escapeHtml(t.id)}" checked><span class="th-slider"></span></label>
                            </div>
                        `;
                    }).join("")}</div>`}
            </div>
        `;
    }

    private renderLogs(): string {
        const logs = ActivityLog.getAll(this.logFilter);
        const tools = ToolEngine.getAll();
        return `
            <div class="th-panel">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px">
                    <div class="th-panel-title" style="margin:0">Registo de Atividade (${logs.length})</div>
                    <div style="display:flex;gap:8px;align-items:center">
                        <select class="th-input" style="width:auto" data-log-filter>
                            <option value="all" ${this.logFilter === "all" ? "selected" : ""}>Todas as ferramentas</option>
                            ${tools.map(t => `<option value="${escapeHtml(t.id)}" ${this.logFilter === t.id ? "selected" : ""}>${escapeHtml(t.name)}</option>`).join("")}
                        </select>
                        <button type="button" class="th-btn th-btn-ghost th-btn-xs" data-hub-action="clear-logs">Limpar</button>
                    </div>
                </div>
                ${logs.length === 0
                    ? `<p class="th-muted">Sem eventos registados nesta sessão.</p>`
                    : logs.map(l => `
                        <div class="th-log-row">
                            <span class="th-log-time">${ServerClock.formatMs(l.timestamp).slice(0, 8)}</span>
                            <span class="th-log-tool">${escapeHtml(l.toolName)}</span>
                            <span class="th-badge th-badge-${l.level === "error" ? "red" : l.level === "warn" ? "amber" : l.level === "success" ? "green" : "blue"}">${escapeHtml(l.level)}</span>
                            <span>${escapeHtml(l.message)}</span>
                        </div>
                    `).join("")}
            </div>
        `;
    }

    private renderVillage(): string {
        const res = ResourcesManager.getAll();
        const queue = BuildingManager.getQueue();
        return `
            <div class="th-kpi-row">
                <div class="th-mini-stat"><span class="th-mini-label">Madeira</span><strong class="th-mini-val th-mono" style="color:var(--th-wood)">${res.wood.toLocaleString()}</strong></div>
                <div class="th-mini-stat"><span class="th-mini-label">Argila</span><strong class="th-mini-val th-mono" style="color:var(--th-clay)">${res.stone.toLocaleString()}</strong></div>
                <div class="th-mini-stat"><span class="th-mini-label">Ferro</span><strong class="th-mini-val th-mono" style="color:var(--th-iron)">${res.iron.toLocaleString()}</strong></div>
                <div class="th-mini-stat"><span class="th-mini-label">População</span><strong class="th-mini-val th-mono">${GameData.pop} / ${GameData.popMax}</strong></div>
            </div>
            <div class="th-panel">
                <div class="th-panel-title">Tropas Visíveis na Aldeia</div>
                <div class="th-kpi-row" style="margin-bottom:0">
                    <div class="th-mini-stat"><span class="th-mini-label">Lanceiros</span><strong class="th-mono">${escapeHtml(ArmyManager.getSpear())}</strong></div>
                    <div class="th-mini-stat"><span class="th-mini-label">Espadachins</span><strong class="th-mono">${escapeHtml(ArmyManager.getSword())}</strong></div>
                    <div class="th-mini-stat"><span class="th-mini-label">Bárbaros</span><strong class="th-mono">${escapeHtml(ArmyManager.getAxe())}</strong></div>
                    <div class="th-mini-stat"><span class="th-mini-label">Cav. Leve</span><strong class="th-mono">${escapeHtml(ArmyManager.getLight())}</strong></div>
                    <div class="th-mini-stat"><span class="th-mini-label">Cav. Pesada</span><strong class="th-mono">${escapeHtml(ArmyManager.getHeavy())}</strong></div>
                </div>
            </div>
            <div class="th-panel">
                <div class="th-panel-title">Fila de Construção (${queue.length})</div>
                ${queue.length
                    ? `<div class="th-table-wrap"><table class="th-table"><thead><tr><th>#</th><th>Edifício</th><th>Tempo restante</th></tr></thead><tbody>${queue.map((q, i) => `<tr><td>${i + 1}</td><td>${escapeHtml(q.name)}</td><td class="th-mono">${escapeHtml(q.remainingTime)}</td></tr>`).join("")}</tbody></table></div>`
                    : `<p class="th-muted">Sem construções visíveis nesta tela.</p>`}
            </div>
        `;
    }

    private renderAppearance(): string {
        const settings = Store.load();
        const world = WorldConfig.get();
        return `
            <div class="th-panel">
                <div class="th-panel-title">${ICONS.sparkles} Identidade Visual do Tribos Hub</div>
                <div class="th-theme-cards">
                    ${THEME_CARDS.map(t => `
                        <button type="button" class="th-theme-card ${settings.themeMode === t.id ? "is-active" : ""}" data-hub-action="set-theme" data-theme="${t.id}">
                            <div class="th-theme-preview" style="background:${t.bg}">
                                <span class="th-theme-dot" style="background:${t.accent}"></span>
                                <span class="th-theme-dot" style="background:${t.soft}"></span>
                                <span style="flex:1;height:6px;border-radius:4px;background:${t.surface}"></span>
                            </div>
                            <strong style="font-size:12.5px">${escapeHtml(t.name)}</strong>
                            <span class="th-muted" style="font-size:11px">${escapeHtml(t.desc)}</span>
                        </button>
                    `).join("")}
                </div>

                <div class="th-form-grid">
                    <label class="th-field">
                        <span>Orientação da Dock Tática</span>
                        <select class="th-input" data-hub-setting="dockPosition">
                            <option value="bottom" ${settings.dockPosition === "bottom" ? "selected" : ""}>Horizontal — Fundo do ecrã</option>
                            <option value="top" ${settings.dockPosition === "top" ? "selected" : ""}>Horizontal — Topo do ecrã</option>
                            <option value="left" ${settings.dockPosition === "left" ? "selected" : ""}>Vertical — Lateral Esquerda</option>
                            <option value="right" ${settings.dockPosition === "right" ? "selected" : ""}>Vertical — Lateral Direita</option>
                        </select>
                    </label>
                    <label class="th-field">
                        <span>Tamanho da Dock Tática</span>
                        <select class="th-input" data-hub-setting="dockSize">
                            <option value="sm" ${settings.dockSize === "sm" ? "selected" : ""}>Compacta (discreta)</option>
                            <option value="md" ${settings.dockSize === "md" ? "selected" : ""}>Padrão (equilibrada)</option>
                            <option value="lg" ${settings.dockSize === "lg" ? "selected" : ""}>Grande (alta visibilidade)</option>
                        </select>
                    </label>
                    <div class="th-field">
                        <span>Cor de destaque personalizada</span>
                        <div class="th-swatches">
                            ${ACCENT_SWATCHES.map(c => `<button type="button" class="th-swatch ${settings.accentColor === c ? "is-active" : ""}" style="background:${c}" data-hub-action="set-accent" data-color="${c}"></button>`).join("")}
                        </div>
                    </div>
                    <div class="th-field">
                        <span>Experiência & Coordenação</span>
                        <div class="th-check-row" style="margin-top:4px">
                            <label class="th-check">
                                <input type="checkbox" data-hub-setting="showContextBanner" ${settings.showContextBanner ? "checked" : ""}>
                                <span>Mostrar aviso discreto de módulos desligados na tela</span>
                            </label>
                            <label class="th-check">
                                <input type="checkbox" data-hub-setting="respectTroopReservations" ${settings.respectTroopReservations ? "checked" : ""}>
                                <span>Respeitar reservas de tropas entre módulos</span>
                            </label>
                        </div>
                    </div>
                </div>
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Configurações do Mundo (usadas no Renomeador, Fake Limit e Snipe)</div>
                <div class="th-form-grid">
                    <label class="th-field">
                        <span>Velocidade do mundo</span>
                        <input class="th-input" type="number" step="0.1" min="0.5" max="10" data-hub-setting="worldSpeed" value="${world.worldSpeed}">
                    </label>
                    <label class="th-field">
                        <span>Velocidade das unidades</span>
                        <input class="th-input" type="number" step="0.1" min="0.5" max="10" data-hub-setting="unitSpeed" value="${world.unitSpeed}">
                    </label>
                    <label class="th-field">
                        <span>Limite de Fake (%)</span>
                        <input class="th-input" type="number" step="0.5" min="0" max="10" data-hub-setting="fakeLimitPct" value="${world.fakeLimitPct}">
                    </label>
                    <label class="th-field">
                        <span>Janela de cancelamento (minutos)</span>
                        <input class="th-input" type="number" min="1" max="30" data-hub-setting="cancelWindowMin" value="${world.cancelWindowMin}">
                    </label>
                </div>
            </div>
        `;
    }

    private renderBackup(): string {
        return `
            <div class="th-panel">
                <div class="th-panel-title">Exportar / Importar Configurações (Store Completo)</div>
                <p class="th-help">Inclui tema, orientação da Dock, modelos A/B/C do Assistente Clandestino, presets de Muralha, planos do Construtor e etiquetas.</p>
                <textarea class="th-textarea th-mono" rows="8" data-backup-input>${escapeHtml(Store.exportJson())}</textarea>
                <div class="th-btn-row">
                    <button type="button" class="th-btn th-btn-primary" data-hub-action="copy-backup">Copiar JSON</button>
                    <button type="button" class="th-btn th-btn-ghost" data-hub-action="import-backup">Importar JSON</button>
                    <button type="button" class="th-btn th-btn-danger" data-hub-action="reset-all">Repor predefinições</button>
                </div>
                ${this.backupMessage ? `<p class="th-status-msg">${escapeHtml(this.backupMessage)}</p>` : ""}
            </div>
        `;
    }

    private renderHelp(): string {
        const paused = ToolEngine.isGlobalPaused();
        const captcha = ToolEngine.isCaptchaDetected();
        const clk = ServerClock.getState();
        const { screen, mode } = getCurrentScreenInfo();
        const hereTools = ToolEngine.getToolsForCurrentScreen(false);
        const activeHere = hereTools.filter(t => Store.isToolEnabled(t.id)).length;
        const resCount = TroopReservationLedger.getAllActive().length;

        const guides: Array<{ category: string; title: string; steps: string; toolId: string }> = [
            {
                category: "Economia & Farm",
                title: "Saque Clandestino (Mundos Clássicos)",
                steps: "1. Configura Modelos A/B ou Speed (Teto/Mín.) → 2. Importa bárbaras na aba Lista → 3. Liga o módulo (ou usa teclas A/B/C).",
                toolId: "clandestine-farm"
            },
            {
                category: "Economia & Farm",
                title: "Construir Sozinho + Pedir Recursos",
                steps: "1. Escolhe uma Recomendação no Construtor → 2. Ativa Auto-Quinta e Auto-Armazém → 3. Usa o botão dourado 'Pedir' no Edifício Principal.",
                toolId: "builder"
            },
            {
                category: "Economia & Farm",
                title: "Recrutar & Coleta Ótima",
                steps: "1. Aplica um modelo em Recrutamento com reserva de população → 2. Liga Coleta Ótima com auto-desbloqueio e respeito a reservas.",
                toolId: "scavenge"
            },
            {
                category: "Economia & Farm",
                title: "Farmar Jogadores sem Bater em Bónus Noturno",
                steps: "1. Cola coordenadas de jogadores limpos → 2. Ativa 'Respeitar Bónus Noturno' → 3. Escolhe modelo Leve/Médio.",
                toolId: "farm-players"
            },
            {
                category: "Defesa & Precisão",
                title: "Dominar a Defesa Especializada (Modo Treino)",
                steps: "1. Abre Defesa Especializada → 2. Entra no Modo Treino (NT Clássico) → 3. Simula ondas e testa os botões Desviar / ✂ Snipe.",
                toolId: "attack-renamer"
            },
            {
                category: "Defesa & Precisão",
                title: "Primeiro Cancel-Snipe ao Milissegundo",
                steps: "1. Calibra RTT em Calibração & Teste → 2. Define a brecha do NT → 3. Arma o disparo (tropas ficam reservadas automaticamente).",
                toolId: "cancel-snipe"
            },
            {
                category: "Defesa & Precisão",
                title: "Desviar Tropas Protegendo Snipes",
                steps: "1. Define coordenada segura de Apoio → 2. Deixa 'Guardar tropas agendadas' ativo → 3. Agenda a partir da Defesa Especializada.",
                toolId: "troop-dodge"
            },
            {
                category: "Ataque & Operações",
                title: "Planear uma Operação Completa (OP Builder)",
                steps: "1. Escolhe um dos 5 cenários prontos no OP Builder → 2. Gera o cronograma ao ms → 3. Carrega cada onda ou copia em BB-Code.",
                toolId: "precision-scheduler"
            }
        ];

        return `
            <div class="th-panel">
                <div class="th-panel-title">${ICONS.alertTriangle} Diagnóstico Rápido — "Não está a funcionar?"</div>
                <div class="th-kpi-row" style="margin-bottom:10px">
                    <div class="th-mini-stat">
                        <span class="th-mini-label">Estado Global</span>
                        <strong class="th-mini-val ${captcha ? "th-text-red" : paused ? "th-text-amber" : "th-text-green"}">${captcha ? "CAPTCHA" : paused ? "Pausado" : "Ativo"}</strong>
                    </div>
                    <div class="th-mini-stat">
                        <span class="th-mini-label">Tela Atual</span>
                        <strong class="th-mini-val th-mono" style="font-size:13px">${escapeHtml(screen || "geral")}${mode ? `/${escapeHtml(mode)}` : ""}</strong>
                    </div>
                    <div class="th-mini-stat">
                        <span class="th-mini-label">Módulos nesta tela</span>
                        <strong class="th-mini-val th-mono">${activeHere} / ${hereTools.length}</strong>
                    </div>
                    <div class="th-mini-stat">
                        <span class="th-mini-label">Relógio &amp; Reservas</span>
                        <strong class="th-mini-val th-mono" style="font-size:13px">${clk.rttMs}ms · ${resCount} res.</strong>
                    </div>
                </div>
                <p class="th-help" style="margin-bottom:0">
                    • <strong>Paleta Rápida (<span class="th-kbd">Ctrl K</span>)</strong> salta para qualquer módulo ou ação · <strong>Segurar <span class="th-kbd">Alt</span></strong> ativa o modo Espreitar Jogo · <strong>Prioridades</strong> garantem que Snipes e Desvios passam sempre à frente de Farm/Mercado.
                </p>
            </div>

            <div class="th-panel">
                <div class="th-panel-title">${ICONS.sparkles} Modo Guiado — Passo a Passo por Funcionalidade</div>
                <div class="th-form-grid">
                    ${guides.map(g => `
                        <div class="th-panel" style="margin-bottom:0;background:rgba(5,7,12,0.52);display:flex;flex-direction:column;justify-content:space-between;gap:8px">
                            <div>
                                <span class="th-badge th-badge-blue" style="margin-bottom:6px">${escapeHtml(g.category)}</span>
                                <div style="font-weight:800;font-size:13px;color:#fff;margin-bottom:4px">${escapeHtml(g.title)}</div>
                                <p class="th-help" style="margin:0">${escapeHtml(g.steps)}</p>
                            </div>
                            <div style="display:flex;justify-content:flex-end">
                                <button type="button" class="th-btn th-btn-primary th-btn-xs" data-nav="tool:${escapeHtml(g.toolId)}">Começar →</button>
                            </div>
                        </div>
                    `).join("")}
                </div>
            </div>
        `;
    }
}
