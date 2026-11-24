import { HubTool, ToolRuntimeInfo } from "../core/types";
import { Store } from "../core/Store";
import { ActivityLog } from "../core/ActivityLog";
import { ICONS } from "../ui/icons";
import { escapeHtml } from "../ui/escapeHtml";

export interface TagPreset {
    short: string;
    label: string;
    bg: string;
    fg: string;
    append?: boolean;
}

const DEFAULT_TAGS: TagPreset[] = [
    { short: "FA", label: "[Fake]", bg: "#ec4899", fg: "#ffffff" },
    { short: "D", label: "[Desviar]", bg: "#f97316", fg: "#ffffff" },
    { short: "D!", label: "[Desviado]", bg: "#ea580c", fg: "#ffffff" },
    { short: "S", label: "[Snipar]", bg: "#3b82f6", fg: "#ffffff" },
    { short: "S!", label: "[Snipado]", bg: "#06b6d4", fg: "#ffffff" },
    { short: "SC", label: "[Snipe Cancel]", bg: "#ef4444", fg: "#ffffff" },
    { short: "M", label: "[Morto]", bg: "#10b981", fg: "#ffffff" },
    { short: "R", label: "[Reconquistar]", bg: "#64748b", fg: "#ffffff" },
    { short: "RF", label: "[Reforçar]", bg: "#1e293b", fg: "#f8fafc" },
    { short: "PV", label: "[Possível Full]", bg: "#1d4ed8", fg: "#ffffff" },
    { short: "✓", label: " | ✓", bg: "#22c55e", fg: "#052e16", append: true }
];

interface TaggerConfig extends Record<string, unknown> {
    fontSize: number;
    tags: TagPreset[];
}

const DEFAULTS: TaggerConfig = {
    fontSize: 10,
    tags: DEFAULT_TAGS
};

export class AttackTaggerTool implements HubTool {
    public readonly id = "attack-tagger";
    public readonly name = "Etiquetador & Cores";
    public readonly shortDesc = "Botões rápidos coloridos para renomear ataques recebidos com 1 clique.";
    public readonly category = "defesa" as const;
    public readonly screenLabel = "Ataques chegando / Visão geral";
    public readonly targetScreen = { screen: "overview_villages", mode: "incomings" };
    public readonly accent = "#3b82f6";
    public readonly icon = ICONS.tag;

    private running = false;
    private injectedCount = 0;

    private getConfig(): TaggerConfig {
        const cfg = Store.getToolConfig(this.id, DEFAULTS);
        return {
            fontSize: Number(cfg.fontSize) || 10,
            tags: Array.isArray(cfg.tags) && cfg.tags.length > 0 ? (cfg.tags as TagPreset[]) : DEFAULT_TAGS
        };
    }

    public matchesScreen(screen: string, mode: string): boolean {
        return (
            (screen === "overview_villages" && mode === "incomings") ||
            screen === "overview" ||
            screen === "info_village" ||
            screen === "place"
        );
    }

    public onEnable(): void {
        this.running = true;
        this.injectButtons();
    }

    public onDisable(): void {
        this.running = false;
        document.querySelectorAll(".th-tagger-bar").forEach(el => el.remove());
        this.injectedCount = 0;
    }

    public onTick(): void {
        if (!this.running) return;
        this.injectButtons();
    }

    private injectButtons(): void {
        const cfg = this.getConfig();
        const rows = document.querySelectorAll<HTMLElement>(
            "#incomings_table tr.nowrap, #commands_incomings .command-row"
        );
        let count = 0;
        rows.forEach(row => {
            const container = row.querySelector<HTMLElement>(".quickedit-content");
            if (!container) return;
            if (container.querySelector(".th-tagger-bar")) {
                count++;
                return;
            }
            const bar = document.createElement("span");
            bar.className = "th-tagger-bar";
            bar.style.cssText = "display:inline-flex;flex-wrap:wrap;gap:3px;margin-left:8px;vertical-align:middle;";

            cfg.tags.forEach(tag => {
                const btn = document.createElement("button");
                btn.type = "button";
                btn.textContent = tag.short;
                btn.title = tag.label;
                btn.style.cssText = `
                    border:none;border-radius:4px;padding:2px 5px;cursor:pointer;
                    font-weight:700;line-height:1.2;font-size:${cfg.fontSize}px;
                    background:${tag.bg};color:${tag.fg};
                `;
                btn.addEventListener("click", e => {
                    e.preventDefault();
                    e.stopPropagation();
                    const renameBtn = row.querySelector<HTMLElement>(".rename-icon");
                    renameBtn?.click();
                    const input = row.querySelector<HTMLInputElement>("input[type='text']");
                    const saveBtn = row.querySelector<HTMLInputElement>("input[type='button']");
                    if (input && saveBtn) {
                        const base = tag.append ? input.value.trim() : input.value.trim().split(" ")[0];
                        input.value = tag.append ? `${base}${tag.label}` : `${base} ${tag.label}`;
                        saveBtn.click();
                        ActivityLog.add(this.id, this.name, `Ataque etiquetado como ${tag.label}.`, "info");
                    }
                });
                bar.appendChild(btn);
            });

            container.appendChild(bar);
            count++;
        });
        this.injectedCount = count;
    }

    public getRuntimeInfo(): ToolRuntimeInfo {
        return {
            running: this.running,
            statusText: this.running ? `${this.injectedCount} linhas etiquetáveis` : "Desligado",
            badge: this.injectedCount > 0 ? this.injectedCount : undefined
        };
    }

    public renderTab(): string {
        const cfg = this.getConfig();
        const chips = cfg.tags.map((tag, i) => `
            <span class="th-tag-preview" style="background:${escapeHtml(tag.bg)};color:${escapeHtml(tag.fg)}">
                <strong>${escapeHtml(tag.short)}</strong> ${escapeHtml(tag.label)}
                <button type="button" class="th-tag-del" data-tool-action="remove-tag" data-index="${i}" title="Remover">×</button>
            </span>
        `).join("");

        return `
            <div class="th-panel">
                <div class="th-panel-title">Etiquetas Ativas (${cfg.tags.length})</div>
                <div class="th-tag-list">${chips}</div>
                <div class="th-form-grid" style="margin-top:14px">
                    <label class="th-field">
                        <span>Tamanho do texto nos botões (px)</span>
                        <input class="th-input" type="number" min="8" max="14" data-cfg="fontSize" value="${cfg.fontSize}">
                    </label>
                </div>
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Adicionar Nova Etiqueta</div>
                <div class="th-form-grid th-grid-3">
                    <label class="th-field">
                        <span>Sigla (ex: NT)</span>
                        <input class="th-input" type="text" maxlength="6" data-new-tag-short placeholder="NT">
                    </label>
                    <label class="th-field">
                        <span>Texto (ex: [Nobre Train])</span>
                        <input class="th-input" type="text" maxlength="30" data-new-tag-label placeholder="[Nobre Train]">
                    </label>
                    <label class="th-field">
                        <span>Cor</span>
                        <input class="th-input" type="color" data-new-tag-color value="#8b5cf6">
                    </label>
                </div>
                <div class="th-btn-row">
                    <button class="th-btn th-btn-primary" type="button" data-tool-action="add-tag">Adicionar etiqueta</button>
                    <button class="th-btn th-btn-ghost" type="button" data-tool-action="reset-tags">Repor predefinições</button>
                </div>
            </div>
        `;
    }

    public onAction(action: string, target: HTMLElement, container: HTMLElement): void {
        const cfg = this.getConfig();
        if (action === "remove-tag") {
            const idx = Number(target.dataset.index);
            if (!Number.isInteger(idx)) return;
            const next = cfg.tags.filter((_, i) => i !== idx);
            Store.setToolConfig(this.id, { tags: next });
        } else if (action === "add-tag") {
            const short = container.querySelector<HTMLInputElement>("[data-new-tag-short]")?.value.trim() ?? "";
            const label = container.querySelector<HTMLInputElement>("[data-new-tag-label]")?.value.trim() ?? "";
            const bg = container.querySelector<HTMLInputElement>("[data-new-tag-color]")?.value ?? "#8b5cf6";
            if (!short || !label) return;
            const next = [...cfg.tags, { short, label, bg, fg: "#ffffff" }];
            Store.setToolConfig(this.id, { tags: next });
            ActivityLog.add(this.id, this.name, `Etiqueta ${label} adicionada.`, "success");
        } else if (action === "reset-tags") {
            Store.setToolConfig(this.id, { tags: DEFAULT_TAGS });
        }
        if (this.running) {
            document.querySelectorAll(".th-tagger-bar").forEach(el => el.remove());
            this.injectButtons();
        }
    }

    public onChange(target: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement): void {
        if (target.dataset.cfg === "fontSize") {
            Store.setToolConfig(this.id, { fontSize: Math.min(14, Math.max(8, Number(target.value) || 10)) });
        }
    }
}
