import { HubTool, ToolRuntimeInfo, ToolSubTab } from "../../core/types";
import { Store } from "../../core/Store";
import { ActivityLog } from "../../core/ActivityLog";
import { GameSelectors } from "../../core/GameSelectors";
import { RequestQueue } from "../../core/RequestQueue";
import { EventBus } from "../../core/EventBus";
import { WorldConfig } from "../../game/WorldConfig";
import { INCOMING_SPEED_ORDER, UNIT_SPECS, UnitId, calcDistance } from "../../game/UnitDatabase";
import { ICONS } from "../../ui/icons";
import { escapeHtml } from "../../ui/escapeHtml";

export type ThreatLevel = "noble" | "ram" | "infantry" | "fast" | "safe";

export interface DetectedIncoming {
    id: string;
    currentLabel: string;
    originCoord: string;
    targetCoord: string;
    remainingSec: number;
    distance: number;
    guessedUnit: UnitId;
    threat: ThreatLevel;
    suggestedTag: string;
}

export interface TagPreset {
    short: string;
    label: string;
    bg: string;
    fg: string;
    threat: ThreatLevel;
    append?: boolean;
}

const DEFAULT_TAGS: TagPreset[] = [
    { short: "NOB", label: "[NOBRE]", bg: "#dc2626", fg: "#ffffff", threat: "noble" },
    { short: "ARI", label: "[ARÍETE/FULL]", bg: "#ea580c", fg: "#ffffff", threat: "ram" },
    { short: "FA",  label: "[FAKE]", bg: "#2563eb", fg: "#ffffff", threat: "fast" },
    { short: "D",   label: "[Desviar]", bg: "#f59e0b", fg: "#0b0f17", threat: "infantry" },
    { short: "D!",  label: "[Desviado]", bg: "#16a34a", fg: "#ffffff", threat: "safe" },
    { short: "S",   label: "[Snipar]", bg: "#0284c7", fg: "#ffffff", threat: "noble" },
    { short: "S!",  label: "[Snipado]", bg: "#10b981", fg: "#ffffff", threat: "safe" },
    { short: "SC",  label: "[Snipe Cancel]", bg: "#9333ea", fg: "#ffffff", threat: "noble" },
    { short: "M",   label: "[Morto]", bg: "#22c55e", fg: "#052e16", threat: "safe" },
    { short: "✓",   label: " | ✓", bg: "#15803d", fg: "#ffffff", threat: "safe", append: true }
];

interface RenamerConfig extends Record<string, unknown> {
    fontSize: number;
    autoTagUntagged: boolean;
    preserveOriginalText: boolean;
    tags: TagPreset[];
}

const DEFAULTS: RenamerConfig = {
    fontSize: 10,
    autoTagUntagged: false,
    preserveOriginalText: false,
    tags: DEFAULT_TAGS
};

export function classifyUnitThreat(unit: UnitId): { threat: ThreatLevel; label: string; color: string } {
    if (unit === "snob") return { threat: "noble", label: "[NOBRE]", color: "#ef4444" };
    if (unit === "ram" || unit === "catapult") return { threat: "ram", label: "[ARÍETE]", color: "#f97316" };
    if (unit === "sword" || unit === "axe") return { threat: "infantry", label: `[${UNIT_SPECS[unit].short.toUpperCase()}]`, color: "#eab308" };
    return { threat: "fast", label: `[${UNIT_SPECS[unit].short.toUpperCase()}/FAKE]`, color: "#3b82f6" };
}

/**
 * Estima a unidade mais lenta possível dado o tempo restante (segundos) e distância (campos).
 * Retorna a unidade mais rápida cujo tempo total de viagem >= tempo restante observado.
 */
export function estimateSlowestUnit(distanceFields: number, remainingSec: number): UnitId {
    if (!Number.isFinite(distanceFields) || distanceFields <= 0 || remainingSec <= 0) {
        return "ram";
    }
    for (const unit of INCOMING_SPEED_ORDER) {
        const totalTravel = WorldConfig.travelSeconds(unit, distanceFields);
        if (remainingSec <= totalTravel + 30) {
            return unit;
        }
    }
    return "snob";
}

function parseHmsToSec(text: string): number {
    const m = text.trim().match(/(\d+):(\d{2}):(\d{2})/);
    if (!m) return 0;
    return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]);
}

/**
 * FASE 5.1 — Renomeador de Ataques com Cores, Deteção de Unidade Mais Lenta e Edição em Massa.
 */
export class AttackRenamerTool implements HubTool {
    public readonly id = "attack-renamer";
    public readonly name = "Renomeador de Ataques";
    public readonly shortDesc = "Identifica unidade mais lenta, aplica tags com cores por ameaça e renomeia em massa.";
    public readonly infoBanner =
        "Calcula automaticamente a unidade mais lenta (Nobre, Aríete, Espada, Bárbaro, CL, Batedor) pela distância e tempo restante, destacando ameaças por cor em Ataques a Chegar.";
    public readonly category = "defesa" as const;
    public readonly screenLabel = "Ataques chegando";
    public readonly targetScreen = { screen: "overview_villages", mode: "incomings" };
    public readonly accent = "#3b82f6";
    public readonly icon = ICONS.tag;

    private running = false;
    private detected: DetectedIncoming[] = [];
    private threatFilter: ThreatLevel | "all" = "all";
    private lastRunAt: number | null = null;
    private lastRenamedCount = 0;

    private getConfig(): RenamerConfig {
        const cfg = Store.getToolConfig<RenamerConfig>(this.id, DEFAULTS);
        return {
            ...DEFAULTS,
            ...cfg,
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

    public getSubTabs(): ToolSubTab[] {
        return [
            { id: "ataques", label: "Ataques", icon: ICONS.shield, badge: this.detected.length || undefined },
            { id: "etiquetas", label: "Etiquetas & Cores", icon: ICONS.tag }
        ];
    }

    public onEnable(): void {
        this.running = true;
        this.scanAndInject();
    }

    public onDisable(): void {
        this.running = false;
        document.querySelectorAll(".th-tagger-bar, .th-threat-chip").forEach(el => el.remove());
    }

    public onTick(): void {
        if (!this.running) return;
        this.scanAndInject();
    }

    public async executeNow(): Promise<void> {
        await this.bulkRenameUntagged();
    }

    private scanAndInject(): void {
        const cfg = this.getConfig();
        const rows = GameSelectors.getIncomingRows();
        const nextDetected: DetectedIncoming[] = [];

        rows.forEach(row => {
            const cells = Array.from(row.querySelectorAll("td"));
            const labelEl = row.querySelector<HTMLElement>(".quickedit-label");
            const currentLabel = labelEl?.textContent?.trim() ?? "Ataque";
            const id =
                row.getAttribute("data-command-id") ||
                row.querySelector<HTMLInputElement>("input[id^='select_']")?.id.replace("select_", "") ||
                "";

            // Extrair coordenadas origem/destino das células da linha
            const coords = cells
                .map(c => c.textContent?.match(/\b\d{3}\|\d{3}\b/)?.[0] ?? null)
                .filter((c): c is string => Boolean(c));
            const targetCoord = coords[0] ?? "";
            const originCoord = coords[1] ?? "";
            const remainingCell = cells.find(c => /\d+:\d{2}:\d{2}/.test(c.textContent ?? "") && !c.textContent?.includes("às"));
            const remainingSec = remainingCell ? parseHmsToSec(remainingCell.textContent ?? "") : 0;
            const distance = originCoord && targetCoord ? calcDistance(originCoord, targetCoord) : 0;
            const guessedUnit = estimateSlowestUnit(distance, remainingSec);
            const info = classifyUnitThreat(guessedUnit);

            const isSafe = /desviado|snipado|morto|✓/i.test(currentLabel);
            const threat: ThreatLevel = isSafe ? "safe" : info.threat;
            const suggestedTag = `${info.label} ${originCoord ? `(${originCoord})` : ""}`.trim();

            if (id) {
                nextDetected.push({
                    id,
                    currentLabel,
                    originCoord,
                    targetCoord,
                    remainingSec,
                    distance,
                    guessedUnit,
                    threat,
                    suggestedTag
                });
            }

            // Aplicar destaque visual na linha do jogo + botões rápidos
            const container = row.querySelector<HTMLElement>(".quickedit-content");
            if (!container) return;

            row.style.borderLeft = `3px solid ${isSafe ? "#22c55e" : info.color}`;

            if (!container.querySelector(".th-threat-chip") && distance > 0) {
                const chip = document.createElement("span");
                chip.className = "th-threat-chip";
                chip.textContent = info.label;
                chip.style.cssText = `
                    display:inline-block;margin-left:6px;padding:1px 6px;border-radius:999px;
                    font-size:10px;font-weight:700;background:${isSafe ? "#16a34a" : info.color};color:#fff;
                `;
                container.appendChild(chip);
            }

            if (!container.querySelector(".th-tagger-bar")) {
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
                        void this.applyRenameToRow(row, tag.label, Boolean(tag.append));
                    });
                    bar.appendChild(btn);
                });
                container.appendChild(bar);
            }
        });

        this.detected = nextDetected;
    }

    /** Renomeia de forma assíncrona aguardando o input QuickEdit montar no DOM (corrige bug síncrono da v2) */
    private async applyRenameToRow(row: HTMLElement, tagText: string, append: boolean): Promise<boolean> {
        const renameBtn = row.querySelector<HTMLElement>(".rename-icon");
        if (!renameBtn) return false;
        renameBtn.click();

        const input = await new Promise<HTMLInputElement | null>(resolve => {
            let tries = 0;
            const poll = () => {
                const el = row.querySelector<HTMLInputElement>(".quickedit-edit input[type='text'], input[type='text']");
                if (el) return resolve(el);
                if (++tries >= 10) return resolve(null);
                window.setTimeout(poll, 35);
            };
            poll();
        });

        const saveBtn = row.querySelector<HTMLInputElement>(".quickedit-edit input[type='button'], input[type='button']");
        if (!input || !saveBtn) return false;

        const cfg = this.getConfig();
        const prev = input.value.trim();
        if (append) {
            input.value = prev.includes(tagText.trim()) ? prev : `${prev}${tagText}`;
        } else if (cfg.preserveOriginalText && prev && prev !== "Ataque" && prev !== "Attack") {
            input.value = `${tagText} ${prev}`;
        } else {
            input.value = tagText;
        }
        saveBtn.click();
        ActivityLog.add(this.id, this.name, `Ataque renomeado para ${input.value}.`, "info");
        return true;
    }

    private async bulkRenameUntagged(): Promise<void> {
        const rows = GameSelectors.getIncomingRows();
        let renamed = 0;

        for (const row of rows) {
            const label = row.querySelector(".quickedit-label")?.textContent?.trim() ?? "";
            if (label && label !== "Ataque" && label !== "Attack") continue;
            const id = row.getAttribute("data-command-id") ||
                row.querySelector<HTMLInputElement>("input[id^='select_']")?.id.replace("select_", "");
            const meta = this.detected.find(d => d.id === id);
            if (!meta) continue;

            const ok = await RequestQueue.enqueue(`Renomear ${meta.id}`, () =>
                this.applyRenameToRow(row, meta.suggestedTag, false)
            );
            if (ok) renamed++;
        }

        this.lastRunAt = Date.now();
        this.lastRenamedCount = renamed;
        EventBus.emit("toast:show", {
            message: renamed > 0 ? `${renamed} ataque(s) etiquetado(s) em massa!` : "Nenhum ataque por etiquetar nesta tela.",
            level: renamed > 0 ? "success" : "info"
        });
    }

    public getRuntimeInfo(): ToolRuntimeInfo {
        const nobles = this.detected.filter(d => d.threat === "noble").length;
        return {
            running: this.running,
            statusText: this.running
                ? `${this.detected.length} ataque(s) · ${nobles} nobre(s)`
                : "Desligado",
            badge: this.detected.length || undefined,
            lastRunAt: this.lastRunAt,
            lastSummary: this.lastRunAt ? `${this.lastRenamedCount} renomeados em massa` : undefined,
            alert: nobles > 0,
            canExecuteNow: true
        };
    }

    public renderTab(activeSubTab = "ataques"): string {
        if (activeSubTab === "etiquetas") return this.renderTagsTab();

        const filtered = this.threatFilter === "all"
            ? this.detected
            : this.detected.filter(d => d.threat === this.threatFilter);

        const rowsHtml = filtered.map(d => {
            const c = classifyUnitThreat(d.guessedUnit);
            return `
                <tr>
                    <td><strong>${escapeHtml(d.currentLabel)}</strong></td>
                    <td>${escapeHtml(d.originCoord || "—")} → ${escapeHtml(d.targetCoord || "—")}</td>
                    <td class="th-num">${d.distance ? d.distance.toFixed(1) : "—"}</td>
                    <td><span class="th-badge" style="background:${d.threat === "safe" ? "#16a34a" : c.color};color:#fff">${escapeHtml(UNIT_SPECS[d.guessedUnit].name)}</span></td>
                    <td><code>${escapeHtml(d.suggestedTag)}</code></td>
                </tr>
            `;
        }).join("");

        return `
            <div class="th-panel">
                <div class="th-panel-title">Filtro de Ameaça & Edição em Massa</div>
                <div class="th-chips" style="margin-bottom:12px">
                    ${(["all", "noble", "ram", "infantry", "fast", "safe"] as const).map(f => `
                        <button type="button" class="th-chip ${this.threatFilter === f ? "is-active" : ""}"
                            data-tool-action="filter-threat" data-threat="${f}">
                            ${({ all: "Todos", noble: "Nobre", ram: "Aríete/Full", infantry: "Infantaria", fast: "Fake/Rápido", safe: "Verificados" })[f]}
                        </button>
                    `).join("")}
                </div>
                <div class="th-btn-row" style="margin-top:0;margin-bottom:12px">
                    <button type="button" class="th-btn th-btn-primary" data-tool-action="bulk-rename">Renomear não etiquetados em massa</button>
                </div>
                ${filtered.length === 0
                    ? `<p class="th-muted">Abre <strong>Visão Geral &gt; Ataques a Chegar</strong> para analisar e etiquetar comandos.</p>`
                    : `<div class="th-table-wrap">
                        <table class="th-table">
                            <thead><tr><th>Atual</th><th>Rota</th><th class="th-num">Campos</th><th>Unidade provável</th><th>Etiqueta sugerida</th></tr></thead>
                            <tbody>${rowsHtml}</tbody>
                        </table>
                       </div>`}
            </div>
        `;
    }

    private renderTagsTab(): string {
        const cfg = this.getConfig();
        const chips = cfg.tags.map((tag, i) => `
            <span class="th-tag-preview" style="background:${escapeHtml(tag.bg)};color:${escapeHtml(tag.fg)}">
                <strong>${escapeHtml(tag.short)}</strong> ${escapeHtml(tag.label)}
                <button type="button" class="th-tag-del" data-tool-action="remove-tag" data-index="${i}">×</button>
            </span>
        `).join("");

        return `
            <div class="th-panel">
                <div class="th-panel-title">Etiquetas Rápidas (${cfg.tags.length})</div>
                <div class="th-tag-list">${chips}</div>
                <div class="th-form-grid" style="margin-top:14px">
                    <label class="th-field">
                        <span>Tamanho do texto nos botões (px)</span>
                        <input class="th-input" type="number" min="8" max="14" data-cfg="fontSize" value="${cfg.fontSize}">
                    </label>
                </div>
                <div class="th-check-row">
                    <label class="th-check">
                        <input type="checkbox" data-cfg="preserveOriginalText" ${cfg.preserveOriginalText ? "checked" : ""}>
                        <span>Preservar texto anterior ao aplicar nova etiqueta</span>
                    </label>
                </div>
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Criar Nova Etiqueta</div>
                <div class="th-form-grid th-grid-3">
                    <label class="th-field">
                        <span>Sigla</span>
                        <input class="th-input" type="text" maxlength="6" data-new-tag-short placeholder="NT">
                    </label>
                    <label class="th-field">
                        <span>Texto da etiqueta</span>
                        <input class="th-input" type="text" maxlength="32" data-new-tag-label placeholder="[Noble Train]">
                    </label>
                    <label class="th-field">
                        <span>Cor</span>
                        <input class="th-input" type="color" data-new-tag-color value="#ef4444">
                    </label>
                </div>
                <div class="th-btn-row">
                    <button type="button" class="th-btn th-btn-primary" data-tool-action="add-tag">Adicionar</button>
                    <button type="button" class="th-btn th-btn-ghost" data-tool-action="reset-tags">Repor predefinições</button>
                </div>
            </div>
        `;
    }

    public async onAction(action: string, target: HTMLElement, container: HTMLElement): Promise<void> {
        const cfg = this.getConfig();
        if (action === "filter-threat") {
            this.threatFilter = (target.dataset.threat as ThreatLevel | "all") ?? "all";
        } else if (action === "bulk-rename") {
            await this.bulkRenameUntagged();
        } else if (action === "remove-tag") {
            const idx = Number(target.dataset.index);
            if (!Number.isInteger(idx)) return;
            Store.setToolConfig(this.id, { tags: cfg.tags.filter((_, i) => i !== idx) });
        } else if (action === "add-tag") {
            const short = container.querySelector<HTMLInputElement>("[data-new-tag-short]")?.value.trim() ?? "";
            const label = container.querySelector<HTMLInputElement>("[data-new-tag-label]")?.value.trim() ?? "";
            const bg = container.querySelector<HTMLInputElement>("[data-new-tag-color]")?.value ?? "#ef4444";
            if (!short || !label) return;
            Store.setToolConfig(this.id, {
                tags: [...cfg.tags, { short, label, bg, fg: "#ffffff", threat: "noble" }]
            });
        } else if (action === "reset-tags") {
            Store.setToolConfig(this.id, { tags: DEFAULT_TAGS });
        }
        if (this.running) {
            document.querySelectorAll(".th-tagger-bar").forEach(el => el.remove());
            this.scanAndInject();
        }
    }

    public onChange(target: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement): void {
        const key = target.dataset.cfg;
        if (!key) return;
        const val =
            target instanceof HTMLInputElement && target.type === "checkbox"
                ? target.checked
                : Number(target.value) || 10;
        Store.setToolConfig(this.id, { [key]: val });
    }
}
