import { HubTool, ToolRuntimeInfo, ToolSubTab } from "../core/types";
import { Store } from "../core/Store";
import { EventBus } from "../core/EventBus";
import { ICONS } from "../ui/icons";
import { escapeHtml } from "../ui/escapeHtml";

export interface MapColorRule {
    id: string;
    label: string;
    coordsCsv: string;
    color: string;
    enabled: boolean;
}

interface MapVisualsConfig extends Record<string, unknown> {
    highlightUnderAttack: boolean;
    dimOtherMinimap: boolean;
    dimMode: "fade" | "darken" | "grayscale";
    dimIntensityPct: number;
    paintBigMap: boolean;
    showTowerRadius: boolean;
    towerLevel: number;
    rules: MapColorRule[];
}

const DEFAULT_RULES: MapColorRule[] = [
    { id: "r1", label: "Ofensiva completa", coordsCsv: "", color: "#f43f5e", enabled: true },
    { id: "r2", label: "Aldeias de Defesa", coordsCsv: "", color: "#2dd4bf", enabled: true },
    { id: "r3", label: "Cunhar Nobres", coordsCsv: "", color: "#e5a93b", enabled: true }
];

const DEFAULTS: MapVisualsConfig = {
    highlightUnderAttack: true,
    dimOtherMinimap: true,
    dimMode: "darken",
    dimIntensityPct: 55,
    paintBigMap: true,
    showTowerRadius: false,
    towerLevel: 10,
    rules: DEFAULT_RULES
};

/** Raio aproximado oficial da Torre de Vigia por nível (1..20) */
const WATCHTOWER_RADIUS: Record<number, number> = {
    1: 1.1, 2: 1.3, 3: 1.5, 4: 1.7, 5: 2.0, 6: 2.3, 7: 2.6, 8: 3.0, 9: 3.4, 10: 3.9,
    11: 4.4, 12: 5.1, 13: 5.8, 14: 6.7, 15: 7.6, 16: 8.7, 17: 10.0, 18: 11.5, 19: 13.1, 20: 15.0
};

/**
 * FASE 5 — Cores & Radar no Mapa (`screen=map`):
 * - Destaca aldeias sob ataque no mapa grande
 * - Esbate / escurece / aplica escala de cinza no minimapa com slider 0–100%
 * - Regras de cores por grupos/coordenadas + referência de raio de Torre de Vigia / Igreja
 */
export class MapVisualsTool implements HubTool {
    public readonly id = "map-visuals";
    public readonly name = "Cores & Radar no Mapa";
    public readonly shortDesc = "Destaca aldeias sob ataque, aplica filtros no minimapa, cores por grupo e raios de Torre.";
    public readonly infoBanner =
        "Personaliza visualmente o Mapa e o Minimapa: esbate o ruído visual, destaca ataques ativos e organiza grupos estratégicos por cor.";
    public readonly category = "defesa" as const;
    public readonly screenLabel = "Mapa";
    public readonly targetScreen = { screen: "map" };
    public readonly accent = "#38bdf8";
    public readonly icon = ICONS.map;

    private running = false;

    private getConfig(): MapVisualsConfig {
        const raw = Store.getToolConfig<MapVisualsConfig>(this.id, DEFAULTS);
        return {
            ...DEFAULTS,
            ...raw,
            rules: Array.isArray(raw.rules) && raw.rules.length > 0 ? raw.rules : DEFAULT_RULES
        };
    }

    public matchesScreen(screen: string): boolean {
        return screen === "map";
    }

    public getSubTabs(): ToolSubTab[] {
        return [
            { id: "cores", label: "Cores & Minimapa", icon: ICONS.palette },
            { id: "torres", label: "Igrejas & Torres", icon: ICONS.compass }
        ];
    }

    public onEnable(): void {
        this.running = true;
        this.applyMapStyling();
    }

    public onDisable(): void {
        this.running = false;
        this.clearMapStyling();
    }

    public inPageMount(): void {
        this.applyMapStyling();
    }

    public inPageUnmount(): void {
        this.clearMapStyling();
    }

    public onTick(): void {
        if (!this.running) return;
        this.applyMapStyling();
    }

    private applyMapStyling(): void {
        const cfg = this.getConfig();
        const minimap = document.getElementById("minimap");
        if (minimap) {
            if (cfg.dimOtherMinimap) {
                const factor = Math.max(0.15, Math.min(1, 1 - (cfg.dimIntensityPct / 100) * 0.75));
                if (cfg.dimMode === "grayscale") {
                    minimap.style.filter = `grayscale(${cfg.dimIntensityPct}%)`;
                } else if (cfg.dimMode === "fade") {
                    minimap.style.filter = `contrast(${Math.round(factor * 100)}%) opacity(${Math.round(factor * 100)}%)`;
                } else {
                    minimap.style.filter = `brightness(${Math.round(factor * 100)}%)`;
                }
            } else {
                minimap.style.filter = "";
            }
        }

        // Destacar ícones de ataque no mapa grande
        if (cfg.highlightUnderAttack) {
            document.querySelectorAll<HTMLImageElement>("#map img[src*='attack']").forEach(img => {
                img.style.filter = "drop-shadow(0 0 5px #f43f5e) brightness(1.25)";
            });
        }
    }

    private clearMapStyling(): void {
        const minimap = document.getElementById("minimap");
        if (minimap) minimap.style.filter = "";
        document.querySelectorAll<HTMLImageElement>("#map img[src*='attack']").forEach(img => {
            img.style.filter = "";
        });
    }

    public getRuntimeInfo(): ToolRuntimeInfo {
        return {
            running: this.running,
            statusText: this.running ? "Filtros ativos no Mapa" : "Desligado"
        };
    }

    public renderTab(activeSubTab = "cores"): string {
        const cfg = this.getConfig();
        if (activeSubTab === "torres") {
            const radius = WATCHTOWER_RADIUS[cfg.towerLevel] ?? 3.9;
            return `
                <div class="th-panel">
                    <div class="th-panel-title">Referência de Alcance — Torre de Vigia &amp; Igreja</div>
                    <div class="th-kpi-row">
                        <div class="th-mini-stat"><span class="th-mini-label">Torre Nível ${cfg.towerLevel}</span><strong class="th-mini-val th-mono" style="color:var(--th-accent-soft)">${radius.toFixed(1)} campos</strong></div>
                        <div class="th-mini-stat"><span class="th-mini-label">Igreja Nível 1 / 2 / 3</span><strong class="th-mini-val th-mono">4 / 6 / 8 campos</strong></div>
                        <div class="th-mini-stat"><span class="th-mini-label">Primeira Igreja</span><strong class="th-mini-val th-mono">6 campos</strong></div>
                    </div>
                    <label class="th-field">
                        <span>Simular nível da Torre de Vigia (Nível ${cfg.towerLevel} → ${radius.toFixed(1)} campos)</span>
                        <input class="th-input" type="range" min="1" max="20" data-cfg="towerLevel" value="${cfg.towerLevel}">
                    </label>
                    <p class="th-help" style="margin-top:10px">Usa esta referência para planear onde posicionar Torres na fronteira de modo a cobrir ataques com 10–15 campos de antecedência.</p>
                </div>
            `;
        }

        return `
            <div class="th-panel">
                <div class="th-panel-title">Minimapa &amp; Destaque de Ataques</div>
                <div class="th-check-row" style="margin-top:0;margin-bottom:12px">
                    <label class="th-check"><input type="checkbox" data-cfg="highlightUnderAttack" ${cfg.highlightUnderAttack ? "checked" : ""}><span>Destacar aldeias sob ataque no mapa grande (glow carmesim)</span></label>
                    <label class="th-check"><input type="checkbox" data-cfg="dimOtherMinimap" ${cfg.dimOtherMinimap ? "checked" : ""}><span>Atenuar outras aldeias no minimapa</span></label>
                    <label class="th-check"><input type="checkbox" data-cfg="paintBigMap" ${cfg.paintBigMap ? "checked" : ""}><span>Aplicar realce também no mapa grande</span></label>
                </div>
                <div class="th-form-grid">
                    <label class="th-field">
                        <span>Modo de atenuação do minimapa</span>
                        <select class="th-input" data-cfg="dimMode">
                            <option value="darken" ${cfg.dimMode === "darken" ? "selected" : ""}>Escurecer</option>
                            <option value="fade" ${cfg.dimMode === "fade" ? "selected" : ""}>Desbotar</option>
                            <option value="grayscale" ${cfg.dimMode === "grayscale" ? "selected" : ""}>Escala de Cinza</option>
                        </select>
                    </label>
                    <label class="th-field">
                        <span>Intensidade (${cfg.dimIntensityPct}%)</span>
                        <input class="th-input" type="range" min="10" max="90" step="5" data-cfg="dimIntensityPct" value="${cfg.dimIntensityPct}">
                    </label>
                </div>
            </div>

            <div class="th-panel">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
                    <div class="th-panel-title" style="margin:0">Grupos de Cores Estratégicas (${cfg.rules.length})</div>
                    <button type="button" class="th-btn th-btn-primary th-btn-xs" data-tool-action="add-rule">+ Novo grupo</button>
                </div>
                ${cfg.rules.map((r, i) => `
                    <div class="th-tool-row" style="border:1px solid var(--th-border);border-radius:10px;margin-bottom:7px;background:rgba(5,7,12,0.45)">
                        <input type="color" data-rule-color="${i}" value="${escapeHtml(r.color)}" style="width:28px;height:28px;border:none;background:transparent;cursor:pointer">
                        <input class="th-input" style="max-width:170px" type="text" data-rule-label="${i}" value="${escapeHtml(r.label)}" placeholder="Nome do grupo">
                        <input class="th-input th-mono" type="text" data-rule-coords="${i}" value="${escapeHtml(r.coordsCsv)}" placeholder="Coordenadas (ex.: 498|485 501|489)">
                        <label class="th-switch"><input type="checkbox" data-rule-enabled="${i}" ${r.enabled ? "checked" : ""}><span class="th-slider"></span></label>
                        <button type="button" class="th-icon-btn" data-tool-action="del-rule" data-idx="${i}">${ICONS.close}</button>
                    </div>
                `).join("")}
            </div>
        `;
    }

    public onAction(action: string, target: HTMLElement): void {
        const cfg = this.getConfig();
        if (action === "add-rule") {
            const next: MapColorRule = {
                id: `r_${Date.now().toString(36)}`,
                label: `Grupo ${cfg.rules.length + 1}`,
                coordsCsv: "",
                color: "#10b981",
                enabled: true
            };
            Store.setToolConfig(this.id, { rules: [...cfg.rules, next] });
        } else if (action === "del-rule") {
            const idx = Number(target.dataset.idx);
            if (Number.isInteger(idx)) {
                Store.setToolConfig(this.id, { rules: cfg.rules.filter((_, i) => i !== idx) });
                EventBus.emit("toast:show", { message: "Grupo removido.", level: "info" });
            }
        }
    }

    public onChange(target: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement): void {
        const cfg = this.getConfig();
        if (target.dataset.ruleColor !== undefined) {
            const idx = Number(target.dataset.ruleColor);
            const rules = cfg.rules.map((r, i) => (i === idx ? { ...r, color: target.value } : r));
            Store.setToolConfig(this.id, { rules });
            return;
        }
        if (target.dataset.ruleLabel !== undefined) {
            const idx = Number(target.dataset.ruleLabel);
            const rules = cfg.rules.map((r, i) => (i === idx ? { ...r, label: target.value } : r));
            Store.setToolConfig(this.id, { rules });
            return;
        }
        if (target.dataset.ruleCoords !== undefined) {
            const idx = Number(target.dataset.ruleCoords);
            const rules = cfg.rules.map((r, i) => (i === idx ? { ...r, coordsCsv: target.value } : r));
            Store.setToolConfig(this.id, { rules });
            return;
        }
        if (target.dataset.ruleEnabled !== undefined && target instanceof HTMLInputElement) {
            const idx = Number(target.dataset.ruleEnabled);
            const rules = cfg.rules.map((r, i) => (i === idx ? { ...r, enabled: target.checked } : r));
            Store.setToolConfig(this.id, { rules });
            return;
        }

        const key = target.dataset.cfg;
        if (!key) return;
        const val = target instanceof HTMLInputElement && target.type === "checkbox"
            ? target.checked
            : (key === "dimIntensityPct" || key === "towerLevel")
                ? Number(target.value)
                : target.value;
        Store.setToolConfig(this.id, { [key]: val });
        if (this.running) this.applyMapStyling();
    }
}
