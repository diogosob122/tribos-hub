import { CATEGORIES, ToolEngine, buildGameUrl, getCurrentScreenInfo } from "../core/ToolEngine";
import { Store } from "../core/Store";
import { ActivityLog } from "../core/ActivityLog";
import { HubPageId, HubTool, ToolCategory } from "../core/types";
import { GameData } from "../modules/game/GameData";
import { ArmyManager, BuildingManager, ResourcesManager } from "../managers";
import { ICONS } from "./icons";
import { escapeHtml } from "./escapeHtml";

const ACCENT_SWATCHES = ["#3b82f6", "#10b981", "#f59e0b", "#8b5cf6", "#ef4444", "#06b6d4"];

export class HubShell {
    private el: HTMLDivElement;
    private isOpen = false;
    private isMaximized = false;
    private currentPage: HubPageId = "overview";
    private selectedCategory: ToolCategory | "all" | "favorites" = "all";
    private searchQuery = "";
    private logFilter = "all";
    private backupMessage = "";

    constructor() {
        this.el = document.createElement("div");
        this.el.className = "th-window is-hidden";
        this.bindEvents();
        this.bindDrag();
        this.bindKeyboard();
    }

    public getElement(): HTMLDivElement {
        return this.el;
    }

    public open(page?: HubPageId): void {
        if (page) this.currentPage = page;
        this.isOpen = true;
        this.el.classList.remove("is-hidden");
        this.render();
    }

    public close(): void {
        this.isOpen = false;
        this.el.classList.add("is-hidden");
    }

    public toggle(): void {
        if (this.isOpen) this.close();
        else this.open();
    }

    public refreshIfOpen(): void {
        if (!this.isOpen) return;
        const active = document.activeElement;
        if (
            active &&
            this.el.contains(active) &&
            (active instanceof HTMLTextAreaElement ||
                (active instanceof HTMLInputElement && active.type !== "checkbox"))
        ) {
            return;
        }
        this.render();
    }

    private bindKeyboard(): void {
        document.addEventListener("keydown", e => {
            if (!this.isOpen) return;
            if (e.key === "Escape") {
                this.close();
            } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "f") {
                const search = this.el.querySelector<HTMLInputElement>("[data-hub-search]");
                if (search) {
                    e.preventDefault();
                    search.focus();
                    search.select();
                }
            }
        });
    }

    private bindDrag(): void {
        let dragging = false;
        let startX = 0;
        let startY = 0;
        let origLeft = 0;
        let origTop = 0;

        this.el.addEventListener("mousedown", e => {
            const target = e.target;
            if (!(target instanceof Element)) return;
            if (!target.closest(".th-topbar") || target.closest("button, input, a")) return;
            if (this.isMaximized) return;

            dragging = true;
            const rect = this.el.getBoundingClientRect();
            this.el.style.transform = "none";
            this.el.style.left = `${rect.left}px`;
            this.el.style.top = `${rect.top}px`;
            startX = e.clientX;
            startY = e.clientY;
            origLeft = rect.left;
            origTop = rect.top;
            document.body.style.userSelect = "none";
        });

        document.addEventListener("mousemove", e => {
            if (!dragging) return;
            const left = Math.max(8, Math.min(window.innerWidth - 120, origLeft + (e.clientX - startX)));
            const top = Math.max(8, Math.min(window.innerHeight - 60, origTop + (e.clientY - startY)));
            this.el.style.left = `${left}px`;
            this.el.style.top = `${top}px`;
        });

        document.addEventListener("mouseup", () => {
            if (!dragging) return;
            dragging = false;
            document.body.style.userSelect = "";
        });
    }

    private bindEvents(): void {
        this.el.addEventListener("click", e => {
            const target = e.target;
            if (!(target instanceof Element)) return;

            // Window controls
            if (target.closest("[data-win-close]")) {
                this.close();
                return;
            }
            if (target.closest("[data-win-max]")) {
                this.isMaximized = !this.isMaximized;
                this.el.classList.toggle("is-maximized", this.isMaximized);
                if (this.isMaximized) {
                    this.el.style.left = "50%";
                    this.el.style.top = "56px";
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

            // Navigation
            const navBtn = target.closest<HTMLElement>("[data-nav]");
            if (navBtn?.dataset.nav) {
                this.currentPage = navBtn.dataset.nav as HubPageId;
                this.render();
                return;
            }

            // Category chip
            const catBtn = target.closest<HTMLElement>("[data-cat]");
            if (catBtn?.dataset.cat) {
                this.selectedCategory = catBtn.dataset.cat as ToolCategory | "all" | "favorites";
                this.render();
                return;
            }

            // Favorite / Pin buttons
            const favBtn = target.closest<HTMLElement>("[data-fav-tool]");
            if (favBtn?.dataset.favTool) {
                Store.toggleFavorite(favBtn.dataset.favTool);
                this.render();
                return;
            }
            const pinBtn = target.closest<HTMLElement>("[data-pin-tool]");
            if (pinBtn?.dataset.pinTool) {
                Store.togglePinned(pinBtn.dataset.pinTool);
                this.render();
                return;
            }

            // Appearance / Backup / Logs actions
            const hubAction = target.closest<HTMLElement>("[data-hub-action]");
            if (hubAction?.dataset.hubAction) {
                this.handleHubAction(hubAction.dataset.hubAction, hubAction);
                return;
            }

            // Tool-specific actions inside dedicated tab
            const toolAction = target.closest<HTMLElement>("[data-tool-action]");
            if (toolAction?.dataset.toolAction && this.currentPage.startsWith("tool:")) {
                const tool = ToolEngine.getById(this.currentPage.slice(5));
                if (tool?.onAction) {
                    const res = tool.onAction(toolAction.dataset.toolAction, toolAction, this.el);
                    if (res instanceof Promise) {
                        void res.then(() => this.render());
                    } else {
                        this.render();
                    }
                }
            }
        });

        this.el.addEventListener("input", e => {
            const target = e.target;
            if (target instanceof HTMLInputElement && target.dataset.hubSearch !== undefined) {
                this.searchQuery = target.value;
                this.renderContentOnly();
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
                this.render();
                return;
            }

            if (target.dataset.hubSetting) {
                const key = target.dataset.hubSetting;
                if (key === "dockPosition") {
                    Store.update({ dockPosition: target.value === "bottom" ? "bottom" : "top" });
                }
                this.render();
                return;
            }

            if (this.currentPage.startsWith("tool:")) {
                const tool = ToolEngine.getById(this.currentPage.slice(5));
                if (tool?.onChange) {
                    tool.onChange(target, this.el);
                    this.render();
                }
            }
        });
    }

    private handleHubAction(action: string, el: HTMLElement): void {
        if (action === "clear-logs") {
            ActivityLog.clear();
            this.render();
        } else if (action === "set-accent") {
            const color = el.dataset.color;
            if (color) {
                Store.update({ accentColor: color });
                const root = document.getElementById("tribos-hub-root");
                root?.style.setProperty("--th-accent", color);
                this.render();
            }
        } else if (action === "copy-backup") {
            void navigator.clipboard?.writeText(Store.exportJson());
            this.backupMessage = "Configuração copiada para a área de transferência!";
            this.render();
        } else if (action === "import-backup") {
            const input = this.el.querySelector<HTMLTextAreaElement>("[data-backup-input]");
            if (!input) return;
            const res = Store.importJson(input.value);
            this.backupMessage = res.ok ? "Backup importado com sucesso!" : (res.error ?? "Erro ao importar.");
            this.render();
        } else if (action === "reset-all") {
            Store.reset();
            this.backupMessage = "Definições repostas para os valores de fábrica.";
            this.render();
        }
    }

    public render(): void {
        const settings = Store.load();
        const root = document.getElementById("tribos-hub-root");
        if (root && settings.accentColor) {
            root.style.setProperty("--th-accent", settings.accentColor);
        }

        const summary = ToolEngine.getSummary();
        const paused = ToolEngine.isGlobalPaused();
        const captcha = ToolEngine.isCaptchaDetected();

        const statusClass = captcha
            ? "th-status-pill is-alert"
            : paused
                ? "th-status-pill is-paused"
                : "th-status-pill";
        const statusText = captcha
            ? "CAPTCHA DETETADO"
            : paused
                ? "Hub em Pausa"
                : `Ativo · ${summary.runningHereCount} nesta tela`;

        const playerLabel = GameData.playerName || "Visitante";
        const worldLabel = GameData.world || "local";
        const villageLabel = GameData.villageDisplayName || GameData.villageName || "Sem aldeia";

        this.el.innerHTML = `
            <aside class="th-sidebar ${settings.sidebarCollapsed ? "is-collapsed" : ""}">
                <div class="th-sb-header">
                    <div class="th-sb-brand">
                        <div class="th-sb-logo">${ICONS.brand}</div>
                        <div style="min-width:0">
                            <div class="th-sb-title">Tribos Hub</div>
                            <div class="th-sb-sub">${escapeHtml(playerLabel)} · ${escapeHtml(worldLabel)}</div>
                        </div>
                    </div>
                    <button type="button" class="th-icon-btn" data-toggle-sidebar title="Recolher/Expandir barra lateral">
                        ${ICONS.panelLeft}
                    </button>
                </div>

                <div class="th-sb-search">
                    <div class="th-search-box">
                        ${ICONS.search}
                        <input type="text" data-hub-search value="${escapeHtml(this.searchQuery)}" placeholder="Buscar ferramenta">
                        <span class="th-kbd">Ctrl F</span>
                    </div>
                </div>

                <div class="th-sb-nav-grid">
                    ${this.renderNavPill("overview", "Visão geral", ICONS.grid)}
                    ${this.renderNavPill("execution", "Execução", ICONS.activity)}
                    ${this.renderNavPill("logs", "Registo", ICONS.history)}
                    ${this.renderNavPill("village", "Aldeia", ICONS.castle)}
                </div>

                <div class="th-sb-scroll">
                    ${this.renderSidebarTools()}
                </div>

                <div class="th-sb-footer">
                    <button type="button" class="th-footer-btn ${this.currentPage === "appearance" ? "is-active" : ""}" data-nav="appearance">
                        ${ICONS.palette}<span>Aparência</span>
                    </button>
                    <button type="button" class="th-footer-btn ${this.currentPage === "backup" ? "is-active" : ""}" data-nav="backup">
                        ${ICONS.cloud}<span>Backup</span>
                    </button>
                    <button type="button" class="th-footer-btn ${this.currentPage === "help" ? "is-active" : ""}" data-nav="help">
                        ${ICONS.help}<span>Ajuda</span>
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
                        <span class="th-village-pill" title="${escapeHtml(villageLabel)}">${escapeHtml(villageLabel)}</span>
                    </div>
                    <div class="th-topbar-right">
                        <button type="button" class="th-btn th-btn-ghost th-btn-xs" data-toggle-pause>
                            ${ICONS.power}
                            <span>${paused ? "Retomar" : "Pausar tudo"}</span>
                        </button>
                        <button type="button" class="th-icon-btn" data-win-max title="Maximizar / Restaurar">${ICONS.maximize}</button>
                        <button type="button" class="th-icon-btn" data-win-close title="Minimizar para a Dock">${ICONS.minus}</button>
                        <button type="button" class="th-icon-btn" data-win-close title="Fechar">${ICONS.close}</button>
                    </div>
                </header>

                <main class="th-content" id="th-main-content">
                    ${this.renderPageContent()}
                </main>
            </div>
        `;
    }

    private renderContentOnly(): void {
        const content = this.el.querySelector("#th-main-content");
        if (content) content.innerHTML = this.renderPageContent();
        const sb = this.el.querySelector(".th-sb-scroll");
        if (sb) sb.innerHTML = this.renderSidebarTools();
    }

    private renderNavPill(page: HubPageId, label: string, icon: string): string {
        const active = this.currentPage === page ? "is-active" : "";
        return `
            <button type="button" class="th-nav-pill ${active}" data-nav="${page}">
                ${icon}
                <span>${escapeHtml(label)}</span>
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
                <span>${escapeHtml(summary.activeActionText)}</span>
                <button type="button" class="th-btn th-btn-ghost th-btn-xs" data-nav="execution">Ver execução →</button>
            </div>

            <div class="th-kpi-grid">
                <div class="th-kpi-card">
                    <div class="th-kpi-icon" style="background:#8b5cf6">${ICONS.power}</div>
                    <div>
                        <div class="th-kpi-val">${summary.enabledCount}/${summary.total}</div>
                        <div class="th-kpi-label">ligadas</div>
                    </div>
                </div>
                <div class="th-kpi-card">
                    <div class="th-kpi-icon" style="background:#3b82f6">${ICONS.activity}</div>
                    <div>
                        <div class="th-kpi-val">${summary.runningHereCount}</div>
                        <div class="th-kpi-label">a rodar aqui</div>
                    </div>
                </div>
                <div class="th-kpi-card">
                    <div class="th-kpi-icon" style="background:${incomings > 0 ? "#ef4444" : "#10b981"}">${ICONS.shield}</div>
                    <div>
                        <div class="th-kpi-val">${incomings}</div>
                        <div class="th-kpi-label">ataques a chegar</div>
                    </div>
                </div>
                <div class="th-kpi-card">
                    <div class="th-kpi-icon" style="background:#f59e0b">${ICONS.scale}</div>
                    <div>
                        <div class="th-kpi-val">${maxStoragePct}%</div>
                        <div class="th-kpi-label">pico do armazém</div>
                    </div>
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

            ${filtered.length === 0 ? `<div class="th-panel"><p class="th-muted">Nenhuma ferramenta encontrada para "${escapeHtml(this.searchQuery)}".</p></div>` : ""}
        `;
    }

    private renderToolRow(tool: HubTool): string {
        const enabled = Store.isToolEnabled(tool.id);
        const fav = Store.isFavorite(tool.id);
        const pinned = Store.isPinned(tool.id);
        const info = tool.getRuntimeInfo();

        const pillClass = info.running
            ? "th-run-pill is-running"
            : enabled
                ? "th-run-pill is-armed"
                : "th-run-pill";
        const pillText = info.running
            ? "• Rodando"
            : enabled
                ? "Ligada"
                : info.statusText;

        return `
            <div class="th-tool-row">
                <div class="th-tool-icon" style="background:${escapeHtml(tool.accent)}" data-nav="tool:${escapeHtml(tool.id)}">
                    ${tool.icon}
                </div>
                <div class="th-tool-info" data-nav="tool:${escapeHtml(tool.id)}">
                    <div class="th-tool-name">${escapeHtml(tool.name)}</div>
                    <div class="th-tool-desc">${escapeHtml(tool.shortDesc)}</div>
                </div>
                <span class="th-screen-tag" title="${escapeHtml(tool.screenLabel)}">${escapeHtml(tool.screenLabel)}</span>
                <span class="${pillClass}">${escapeHtml(pillText)}</span>
                <div class="th-row-actions">
                    <button type="button" class="th-icon-btn ${pinned ? "th-pin-active" : ""}" data-pin-tool="${escapeHtml(tool.id)}" title="${pinned ? "Remover da barra flutuante" : "Fixar na barra flutuante"}">
                        ${ICONS.pin}
                    </button>
                    <button type="button" class="th-icon-btn ${fav ? "th-star-active" : ""}" data-fav-tool="${escapeHtml(tool.id)}" title="Favorito">
                        ${fav ? ICONS.starFilled : ICONS.star}
                    </button>
                    <label class="th-switch" title="Ligar / Desligar">
                        <input type="checkbox" data-toggle-tool="${escapeHtml(tool.id)}" ${enabled ? "checked" : ""}>
                        <span class="th-slider"></span>
                    </label>
                    <button type="button" class="th-icon-btn" data-nav="tool:${escapeHtml(tool.id)}" title="Abrir aba dedicada">
                        ${ICONS.chevronRight}
                    </button>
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
        const recentLogs = ActivityLog.getAll(tool.id).slice(0, 6);

        const openScreenBtn = !onRightScreen && tool.targetScreen
            ? `<a class="th-btn th-btn-ghost th-btn-xs" href="${escapeHtml(buildGameUrl(tool.targetScreen.screen, tool.targetScreen.mode))}">${ICONS.external} Abrir tela</a>`
            : "";

        const tabPillClass = info.running
            ? "th-run-pill is-running"
            : enabled
                ? "th-run-pill is-armed"
                : "th-run-pill";
        const tabPillText = info.running
            ? info.statusText
            : enabled && !onRightScreen
                ? "Ligada (aguarda tela)"
                : info.statusText;

        return `
            <div class="th-tab-header">
                <div class="th-tab-header-left">
                    <button type="button" class="th-icon-btn" data-nav="overview" title="Voltar à Visão Geral">
                        ${ICONS.chevronLeft}
                    </button>
                    <div class="th-tool-icon" style="background:${escapeHtml(tool.accent)}">${tool.icon}</div>
                    <div style="min-width:0">
                        <div class="th-tool-name" style="font-size:15px">${escapeHtml(tool.name)}</div>
                        <div class="th-tool-desc">${escapeHtml(tool.shortDesc)}</div>
                    </div>
                </div>
                <div class="th-tab-header-right">
                    ${openScreenBtn}
                    <button type="button" class="th-icon-btn ${pinned ? "th-pin-active" : ""}" data-pin-tool="${escapeHtml(tool.id)}" title="Fixar na barra flutuante">${ICONS.pin}</button>
                    <button type="button" class="th-icon-btn ${fav ? "th-star-active" : ""}" data-fav-tool="${escapeHtml(tool.id)}" title="Favorito">${fav ? ICONS.starFilled : ICONS.star}</button>
                    <span class="${tabPillClass}">${escapeHtml(tabPillText)}</span>
                    <label class="th-switch" title="Ligar / Desligar ferramenta">
                        <input type="checkbox" data-toggle-tool="${escapeHtml(tool.id)}" ${enabled ? "checked" : ""}>
                        <span class="th-slider"></span>
                    </label>
                </div>
            </div>

            ${tool.renderTab()}

            ${recentLogs.length ? `
                <div class="th-panel">
                    <div class="th-panel-title">Atividade Recente (${escapeHtml(tool.name)})</div>
                    ${recentLogs.map(l => `
                        <div class="th-log-row">
                            <span class="th-log-time">${new Date(l.timestamp).toLocaleTimeString()}</span>
                            <span class="th-badge th-badge-${l.level === "error" ? "red" : l.level === "warn" ? "amber" : l.level === "success" ? "green" : "blue"}">${escapeHtml(l.level)}</span>
                            <span>${escapeHtml(l.message)}</span>
                        </div>
                    `).join("")}
                </div>
            ` : ""}
        `;
    }

    private renderExecution(): string {
        const enabledTools = ToolEngine.getAll().filter(t => Store.isToolEnabled(t.id));
        const { screen, mode } = getCurrentScreenInfo();

        return `
            <div class="th-panel">
                <div class="th-panel-title">Ferramentas Ativas (${enabledTools.length})</div>
                ${enabledTools.length === 0
                    ? `<p class="th-muted">Nenhuma ferramenta ligada de momento. Liga ferramentas na Visão Geral ou na respetiva aba.</p>`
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
                                <label class="th-switch">
                                    <input type="checkbox" data-toggle-tool="${escapeHtml(t.id)}" checked>
                                    <span class="th-slider"></span>
                                </label>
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
                            <span class="th-log-time">${new Date(l.timestamp).toLocaleTimeString()}</span>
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
                <div class="th-mini-stat">
                    <span class="th-mini-label">Madeira</span>
                    <strong class="th-mini-val th-text-green">${res.wood.toLocaleString()}</strong>
                </div>
                <div class="th-mini-stat">
                    <span class="th-mini-label">Argila</span>
                    <strong class="th-mini-val th-text-amber">${res.stone.toLocaleString()}</strong>
                </div>
                <div class="th-mini-stat">
                    <span class="th-mini-label">Ferro</span>
                    <strong class="th-mini-val">${res.iron.toLocaleString()}</strong>
                </div>
                <div class="th-mini-stat">
                    <span class="th-mini-label">População</span>
                    <strong class="th-mini-val">${GameData.pop} / ${GameData.popMax}</strong>
                </div>
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Tropas Visíveis na Aldeia</div>
                <div class="th-kpi-row" style="margin-bottom:0">
                    <div class="th-mini-stat"><span class="th-mini-label">Lanceiros</span><strong>${escapeHtml(ArmyManager.getSpear())}</strong></div>
                    <div class="th-mini-stat"><span class="th-mini-label">Espadachins</span><strong>${escapeHtml(ArmyManager.getSword())}</strong></div>
                    <div class="th-mini-stat"><span class="th-mini-label">Vikings</span><strong>${escapeHtml(ArmyManager.getAxe())}</strong></div>
                    <div class="th-mini-stat"><span class="th-mini-label">Cav. Leve</span><strong>${escapeHtml(ArmyManager.getLight())}</strong></div>
                    <div class="th-mini-stat"><span class="th-mini-label">Cav. Pesada</span><strong>${escapeHtml(ArmyManager.getHeavy())}</strong></div>
                </div>
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Fila de Construção</div>
                ${queue.length
                    ? `<table class="th-table"><thead><tr><th>#</th><th>Edifício</th><th>Tempo restante</th></tr></thead><tbody>${queue.map((q, i) => `<tr><td>${i + 1}</td><td>${escapeHtml(q.name)}</td><td>${escapeHtml(q.remainingTime)}</td></tr>`).join("")}</tbody></table>`
                    : `<p class="th-muted">Sem construções visíveis nesta tela.</p>`}
            </div>
        `;
    }

    private renderAppearance(): string {
        const settings = Store.load();
        return `
            <div class="th-panel">
                <div class="th-panel-title">Aparência & Barra Flutuante</div>
                <div class="th-form-grid">
                    <label class="th-field">
                        <span>Posição da barra flutuante (Dock)</span>
                        <select class="th-input" data-hub-setting="dockPosition">
                            <option value="top" ${settings.dockPosition === "top" ? "selected" : ""}>Topo (estilo barra flutuante)</option>
                            <option value="bottom" ${settings.dockPosition === "bottom" ? "selected" : ""}>Fundo do ecrã</option>
                        </select>
                    </label>
                    <div class="th-field">
                        <span>Cor de destaque (Accent)</span>
                        <div class="th-swatches">
                            ${ACCENT_SWATCHES.map(c => `
                                <button type="button" class="th-swatch ${settings.accentColor === c ? "is-active" : ""}"
                                    style="background:${c}" data-hub-action="set-accent" data-color="${c}"></button>
                            `).join("")}
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    private renderBackup(): string {
        return `
            <div class="th-panel">
                <div class="th-panel-title">Exportar / Importar Configurações</div>
                <p class="th-help">Guarda ou transfere todas as tuas configurações, etiquetas, listas de fakes e ferramentas favoritas entre mundos ou navegadores.</p>
                <textarea class="th-textarea" rows="8" data-backup-input>${escapeHtml(Store.exportJson())}</textarea>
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
        return `
            <div class="th-panel">
                <div class="th-panel-title">Como usar o Tribos Hub v2.0</div>
                <p class="th-help">• <strong>Barra Flutuante (Dock):</strong> Clica no escudo para abrir/fechar o Hub ou clica em qualquer ícone fixado para saltar diretamente para a aba dessa ferramenta.</p>
                <p class="th-help">• <strong>Aba dedicada por ferramenta:</strong> Cada script tem a sua própria aba na barra lateral, configurações independentes, botão Ligar/Desligar e registo de atividade.</p>
                <p class="th-help">• <strong>Atalhos de teclado:</strong> <code>Ctrl + F</code> pesquisa ferramentas · <code>Esc</code> fecha a janela.</p>
                <p class="th-help">• <strong>Segurança:</strong> 100% código limpo e local, sem scripts remotos nem rastreadores. Pausa automática se surgir Captcha.</p>
            </div>
            <div class="th-panel">
                <div class="th-panel-title">Como adicionar novos scripts no futuro</div>
                <p class="th-help">A arquitetura modular permite adicionar qualquer script em 2 passos:</p>
                <p class="th-help">1. Cria um novo ficheiro em <code>src/tools/MeuScriptTool.ts</code> a implementar <code>HubTool</code>.</p>
                <p class="th-help">2. Regista-o em <code>src/tools/index.ts</code>.</p>
                <p class="th-help">Ele passa automaticamente a ter a sua própria aba, toggle, favoritos, pin na Dock Bar e backup JSON.</p>
            </div>
        `;
    }
}
