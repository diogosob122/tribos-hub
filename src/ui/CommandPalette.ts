import { ToolEngine } from "../core/ToolEngine";
import { Store } from "../core/Store";
import { ServerClock } from "../core/ServerClock";
import { RequestQueue } from "../core/RequestQueue";
import { EventBus } from "../core/EventBus";
import { HubPageId } from "../core/types";
import { ICONS } from "./icons";
import { escapeHtml } from "./escapeHtml";

interface PaletteItem {
    id: string;
    group: "Ações Rápidas" | "Navegação" | "Ferramentas";
    label: string;
    sub: string;
    icon: string;
    accent?: string;
    run: () => void;
}

export class CommandPalette {
    private el: HTMLDivElement;
    private isOpen = false;
    private query = "";
    private selectedIndex = 0;
    private onOpenPage: (page: HubPageId) => void;
    private onTogglePeek: () => void;

    constructor(onOpenPage: (page: HubPageId) => void, onTogglePeek: () => void) {
        this.onOpenPage = onOpenPage;
        this.onTogglePeek = onTogglePeek;

        this.el = document.createElement("div");
        this.el.className = "th-cmd-backdrop is-hidden";
        this.bindEvents();
    }

    public getElement(): HTMLDivElement {
        return this.el;
    }

    public open(): void {
        this.isOpen = true;
        this.query = "";
        this.selectedIndex = 0;
        this.el.classList.remove("is-hidden");
        this.render();
        const input = this.el.querySelector<HTMLInputElement>("[data-cmd-input]");
        input?.focus();
    }

    public close(): void {
        if (!this.isOpen) return;
        this.isOpen = false;
        this.el.classList.add("is-hidden");
    }

    public toggle(): void {
        if (this.isOpen) this.close();
        else this.open();
    }

    public isVisible(): boolean {
        return this.isOpen;
    }

    private getItems(): PaletteItem[] {
        const paused = ToolEngine.isGlobalPaused();
        const items: PaletteItem[] = [
            {
                id: "act:pause",
                group: "Ações Rápidas",
                label: paused ? "Retomar execução global" : "Pausar todas as ferramentas",
                sub: paused ? "Reativa módulos" : "Pausa de emergência",
                icon: ICONS.power,
                run: () => ToolEngine.setGlobalPaused(!paused)
            },
            {
                id: "act:peek",
                group: "Ações Rápidas",
                label: "Alternar modo Espreitar Jogo (Peek)",
                sub: "Ou segura Alt",
                icon: ICONS.eye,
                run: () => this.onTogglePeek()
            },
            {
                id: "act:calibrate",
                group: "Ações Rápidas",
                label: "Calibrar relógio do servidor (RTT)",
                sub: `RTT atual: ${ServerClock.getState().rttMs} ms`,
                icon: ICONS.clock,
                run: () => {
                    void ServerClock.calibrateRtt().then(st => {
                        EventBus.emit("toast:show", {
                            message: `Relógio calibrado · RTT ${st.rttMs} ms`,
                            level: "success"
                        });
                    });
                }
            },
            {
                id: "act:clear-queue",
                group: "Ações Rápidas",
                label: "Limpar fila de pedidos pendentes",
                sub: `${RequestQueue.getPendingCount()} pendente(s)`,
                icon: ICONS.refresh,
                run: () => {
                    RequestQueue.clear("Fila limpa via paleta de comandos.");
                    EventBus.emit("toast:show", { message: "Fila de pedidos limpa.", level: "info" });
                }
            },
            {
                id: "nav:overview",
                group: "Navegação",
                label: "Visão Geral",
                sub: "Painel principal",
                icon: ICONS.grid,
                run: () => this.onOpenPage("overview")
            },
            {
                id: "nav:analytics",
                group: "Navegação",
                label: "Analytics & Gráficos",
                sub: "Estatísticas locais",
                icon: ICONS.chart,
                run: () => this.onOpenPage("analytics")
            },
            {
                id: "nav:execution",
                group: "Navegação",
                label: "Execução, Fila & Reservas",
                sub: "Prioridades e tropas reservadas",
                icon: ICONS.activity,
                run: () => this.onOpenPage("execution")
            },
            {
                id: "nav:appearance",
                group: "Navegação",
                label: "Aparência, Temas & Dock",
                sub: "Aegis / Carbon / Crimson",
                icon: ICONS.palette,
                run: () => this.onOpenPage("appearance")
            },
            {
                id: "nav:backup",
                group: "Navegação",
                label: "Backup & Sincronização JSON",
                sub: "Exportar / Importar",
                icon: ICONS.cloud,
                run: () => this.onOpenPage("backup")
            }
        ];

        for (const tool of ToolEngine.getAll()) {
            const enabled = Store.isToolEnabled(tool.id);
            items.push({
                id: `tool:${tool.id}`,
                group: "Ferramentas",
                label: tool.name,
                sub: `${enabled ? "Ligada" : "Desligada"} · ${tool.screenLabel}`,
                icon: tool.icon,
                accent: tool.accent,
                run: () => this.onOpenPage(`tool:${tool.id}`)
            });
        }

        const q = this.query.trim().toLowerCase();
        if (!q) return items;
        return items.filter(
            i =>
                i.label.toLowerCase().includes(q) ||
                i.sub.toLowerCase().includes(q) ||
                i.group.toLowerCase().includes(q)
        );
    }

    private bindEvents(): void {
        this.el.addEventListener("mousedown", e => {
            if (e.target === this.el) this.close();
        });

        this.el.addEventListener("input", e => {
            const target = e.target;
            if (target instanceof HTMLInputElement && target.dataset.cmdInput !== undefined) {
                this.query = target.value;
                this.selectedIndex = 0;
                this.renderListOnly();
            }
        });

        this.el.addEventListener("keydown", e => {
            if (!this.isOpen) return;
            const items = this.getItems();
            if (e.key === "Escape") {
                e.preventDefault();
                this.close();
                return;
            }
            if (e.key === "ArrowDown") {
                e.preventDefault();
                if (items.length > 0) {
                    this.selectedIndex = (this.selectedIndex + 1) % items.length;
                    this.renderListOnly();
                }
                return;
            }
            if (e.key === "ArrowUp") {
                e.preventDefault();
                if (items.length > 0) {
                    this.selectedIndex = (this.selectedIndex - 1 + items.length) % items.length;
                    this.renderListOnly();
                }
                return;
            }
            if (e.key === "Enter") {
                e.preventDefault();
                const chosen = items[this.selectedIndex];
                if (chosen) {
                    this.close();
                    chosen.run();
                }
            }
        });

        this.el.addEventListener("click", e => {
            const target = e.target;
            if (!(target instanceof Element)) return;
            const itemBtn = target.closest<HTMLElement>("[data-cmd-idx]");
            if (itemBtn?.dataset.cmdIdx !== undefined) {
                const idx = Number(itemBtn.dataset.cmdIdx);
                const chosen = this.getItems()[idx];
                if (chosen) {
                    this.close();
                    chosen.run();
                }
            }
        });
    }

    private render(): void {
        this.el.innerHTML = `
            <div class="th-cmd-modal" role="dialog" aria-label="Paleta de Comandos Tribos Hub">
                <div class="th-cmd-head">
                    ${ICONS.command}
                    <input type="text" data-cmd-input value="${escapeHtml(this.query)}" placeholder="Ir para módulo, ação rápida ou definição..." autocomplete="off">
                    <span class="th-kbd">ESC</span>
                </div>
                <div class="th-cmd-list" data-cmd-list>
                    ${this.renderItemsHtml()}
                </div>
                <div class="th-cmd-foot">
                    <span>↑↓ navegar · Enter abrir</span>
                    <span>Tribos Hub · Paleta Rápida</span>
                </div>
            </div>
        `;
    }

    private renderListOnly(): void {
        const list = this.el.querySelector<HTMLElement>("[data-cmd-list]");
        if (!list) return;
        list.innerHTML = this.renderItemsHtml();
        const selected = list.querySelector<HTMLElement>(".is-selected");
        selected?.scrollIntoView({ block: "nearest" });
    }

    private renderItemsHtml(): string {
        const items = this.getItems();
        if (items.length === 0) {
            return `<div class="th-chart-empty">Nenhum resultado para "${escapeHtml(this.query)}".</div>`;
        }

        let html = "";
        let lastGroup = "";
        items.forEach((item, idx) => {
            if (item.group !== lastGroup) {
                lastGroup = item.group;
                html += `<div class="th-cmd-group">${escapeHtml(item.group)}</div>`;
            }
            const sel = idx === this.selectedIndex ? "is-selected" : "";
            const iconBox = item.accent
                ? `<span class="th-sb-tool-icon" style="background:${escapeHtml(item.accent)}">${item.icon}</span>`
                : `<span class="th-sb-tool-icon" style="background:var(--th-surface-3);color:var(--th-accent)">${item.icon}</span>`;
            html += `
                <button type="button" class="th-cmd-item ${sel}" data-cmd-idx="${idx}">
                    ${iconBox}
                    <span>${escapeHtml(item.label)}</span>
                    <span class="th-cmd-item-sub">${escapeHtml(item.sub)}</span>
                </button>
            `;
        });
        return html;
    }
}
