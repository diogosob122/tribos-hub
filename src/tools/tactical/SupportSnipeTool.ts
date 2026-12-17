import { HubTool, ToolRuntimeInfo, ToolSubTab } from "../../core/types";
import { Store } from "../../core/Store";
import { ServerClock } from "../../core/ServerClock";
import { EventBus } from "../../core/EventBus";
import { WorldConfig } from "../../game/WorldConfig";
import { UNIT_SPECS, UnitId, calcDistance, renderUnitIcon } from "../../game/UnitDatabase";
import { GameData } from "../../modules/game/GameData";
import { ICONS } from "../../ui/icons";
import { escapeHtml } from "../../ui/escapeHtml";

const SUPPORT_UNITS: UnitId[] = ["spear", "sword", "archer", "spy", "heavy"];

interface SupportPlanItem {
    originCoord: string;
    distance: number;
    slowestUnit: UnitId;
    travelSec: number;
    launchTs: number;
    feasible: boolean;
    units: Partial<Record<UnitId, number>>;
}

interface SupportSnipeConfig extends Record<string, unknown> {
    targetCoord: string;
    arrivalTime: string;
    arrivalMs: number;
    originCoordsText: string;
    unitsPerSupport: Partial<Record<UnitId, number>>;
    orderMode: "closest" | "farthest";
    distribution: "max" | "fraction";
    splitBetween: number;
    excludeAttacked: boolean;
    excludeScheduled: boolean;
    reserveHomePct: number;
    minTroopThreshold: number;
    spacingSec: number;
    diversifyOrigins: boolean;
}

const DEFAULTS: SupportSnipeConfig = {
    targetCoord: "500|500",
    arrivalTime: "20:47:13",
    arrivalMs: 787,
    originCoordsText: "",
    unitsPerSupport: { spear: 1500, sword: 1500, heavy: 250 },
    orderMode: "closest",
    distribution: "max",
    splitBetween: 3,
    excludeAttacked: true,
    excludeScheduled: true,
    reserveHomePct: 10,
    minTroopThreshold: 100,
    spacingSec: 2,
    diversifyOrigins: true
};

/**
 * FASE 2 — Snipe por Apoio em Massa (Wizard 3 Passos: Aldeias → Ajustes → Plano & BB-Code).
 */
export class SupportSnipeTool implements HubTool {
    public readonly id = "support-snipe";
    public readonly name = "Snipe por Apoio em Massa";
    public readonly shortDesc = "Calcula saídas ao milissegundo de múltiplas aldeias para encaixar apoios nas brechas de NTs.";
    public readonly infoBanner =
        "Wizard em 3 passos: define a aldeia-alvo e a brecha exata do NT, escolhe as aldeias de origem/regras e gera o plano de saída + pedido BB-Code pronto para a tribo.";
    public readonly category = "defesa" as const;
    public readonly screenLabel = "Toda tela";
    public readonly accent = "#14b8a6";
    public readonly icon = ICONS.crosshair;

    private running = false;
    private plan: SupportPlanItem[] = [];

    constructor() {
        EventBus.on("defense:handoff", payload => {
            if (payload.action !== "support-snipe") return;
            Store.setToolConfig(this.id, {
                targetCoord: payload.targetVillageCoord || this.getConfig().targetCoord,
                arrivalTime: payload.arrivalHms,
                arrivalMs: payload.arrivalMs
            });
            this.generatePlan();
        });
    }

    private getConfig(): SupportSnipeConfig {
        const cfg = Store.getToolConfig<SupportSnipeConfig>(this.id, DEFAULTS);
        return {
            ...DEFAULTS,
            ...cfg,
            unitsPerSupport: { ...DEFAULTS.unitsPerSupport, ...(cfg.unitsPerSupport ?? {}) }
        };
    }

    public matchesScreen(): boolean {
        return true;
    }

    public getSubTabs(): ToolSubTab[] {
        return [
            { id: "aldeias", label: "1. Aldeia & Brecha", icon: ICONS.target },
            { id: "ajustes", label: "2. Ajustes", icon: ICONS.sliders },
            { id: "resultado", label: "3. Plano & Pedido", icon: ICONS.list, badge: this.plan.length || undefined }
        ];
    }

    public onEnable(): void {
        this.running = true;
    }

    public onDisable(): void {
        this.running = false;
    }

    private findSlowestSelectedUnit(units: Partial<Record<UnitId, number>>): UnitId {
        let slowest: UnitId = "heavy";
        let maxBase = 0;
        for (const u of SUPPORT_UNITS) {
            if ((units[u] ?? 0) > 0 && UNIT_SPECS[u].baseMinPerField > maxBase) {
                maxBase = UNIT_SPECS[u].baseMinPerField;
                slowest = u;
            }
        }
        return slowest;
    }

    private generatePlan(): void {
        const cfg = this.getConfig();
        const arrivalTs = ServerClock.resolveTargetTimestamp(cfg.arrivalTime, cfg.arrivalMs, 0);
        if (!arrivalTs) {
            EventBus.emit("toast:show", { message: "Hora de chegada inválida (usa HH:MM:SS).", level: "warn" });
            return;
        }
        const rawOrigins = cfg.originCoordsText.match(/\b\d{3}\|\d{3}\b/g) ?? [];
        const uniqueOrigins = Array.from(new Set(rawOrigins)).filter(c => c !== cfg.targetCoord.trim());
        const curCoord = GameData.villageCoord;
        if (uniqueOrigins.length === 0 && curCoord && curCoord !== cfg.targetCoord.trim()) {
            uniqueOrigins.push(curCoord);
        }

        const slowest = this.findSlowestSelectedUnit(cfg.unitsPerSupport);
        const now = ServerClock.now();
        const items: SupportPlanItem[] = uniqueOrigins.map(origin => {
            const dist = calcDistance(origin, cfg.targetCoord.trim());
            const travelSec = WorldConfig.travelSeconds(slowest, dist);
            const launchTs = arrivalTs - travelSec * 1000;
            const factor = cfg.distribution === "fraction" && cfg.splitBetween > 1 ? 1 / cfg.splitBetween : 1;
            const units: Partial<Record<UnitId, number>> = {};
            for (const u of SUPPORT_UNITS) {
                const q = Math.floor((cfg.unitsPerSupport[u] ?? 0) * factor);
                if (q > 0) units[u] = q;
            }
            return {
                originCoord: origin,
                distance: dist,
                slowestUnit: slowest,
                travelSec,
                launchTs,
                feasible: launchTs > now + 5000,
                units
            };
        });

        items.sort((a, b) => (cfg.orderMode === "closest" ? a.distance - b.distance : b.distance - a.distance));
        this.plan = items.slice(0, Math.max(1, cfg.splitBetween || 10));
        EventBus.emit("toast:show", {
            message: `Plano gerado: ${this.plan.filter(p => p.feasible).length}/${this.plan.length} aldeias viáveis.`,
            level: "success"
        });
    }

    private buildSupportBbCode(): string {
        const cfg = this.getConfig();
        const unitTxt = SUPPORT_UNITS
            .filter(u => (cfg.unitsPerSupport[u] ?? 0) > 0)
            .map(u => `${cfg.unitsPerSupport[u]} ${UNIT_SPECS[u].short}`)
            .join(" + ");
        return `[b]Pedido de Snipe por Apoio[/b]\nAlvo: [coord]${cfg.targetCoord}[/coord]\nChegada ideal: [b]${cfg.arrivalTime}.${String(cfg.arrivalMs).padStart(3, "0")}[/b]\nMeta por apoio: ${unitTxt || "Defesa disponível"}`;
    }

    public getRuntimeInfo(): ToolRuntimeInfo {
        const feasible = this.plan.filter(p => p.feasible).length;
        return {
            running: this.running,
            statusText: feasible > 0 ? `${feasible} saída(s) viável(is)` : this.running ? "Pronto" : "Desligado",
            badge: feasible || undefined
        };
    }

    public renderTab(activeSubTab = "aldeias"): string {
        const cfg = this.getConfig();
        if (activeSubTab === "ajustes") {
            return `
                <div class="th-panel">
                    <div class="th-panel-title">Regras de Origem &amp; Distribuição</div>
                    <div class="th-form-grid">
                        <label class="th-field">
                            <span>Quem usar primeiro</span>
                            <select class="th-input" data-cfg="orderMode">
                                <option value="closest" ${cfg.orderMode === "closest" ? "selected" : ""}>Mais próximas primeiro</option>
                                <option value="farthest" ${cfg.orderMode === "farthest" ? "selected" : ""}>Mais distantes primeiro</option>
                            </select>
                        </label>
                        <label class="th-field">
                            <span>Distribuição</span>
                            <select class="th-input" data-cfg="distribution">
                                <option value="max" ${cfg.distribution === "max" ? "selected" : ""}>Máximo por aldeia</option>
                                <option value="fraction" ${cfg.distribution === "fraction" ? "selected" : ""}>Fracionado entre aldeias</option>
                            </select>
                        </label>
                        <label class="th-field"><span>Dividir entre (aldeias)</span><input class="th-input th-mono" type="number" min="1" max="50" data-cfg="splitBetween" value="${cfg.splitBetween}"></label>
                        <label class="th-field"><span>Reserva em casa (%)</span><input class="th-input th-mono" type="number" min="0" max="90" data-cfg="reserveHomePct" value="${cfg.reserveHomePct}"></label>
                        <label class="th-field"><span>Mínimo por tropa</span><input class="th-input th-mono" type="number" min="0" max="5000" data-cfg="minTroopThreshold" value="${cfg.minTroopThreshold}"></label>
                        <label class="th-field"><span>Espaçamento entre saídas (s)</span><input class="th-input th-mono" type="number" min="0" max="60" data-cfg="spacingSec" value="${cfg.spacingSec}"></label>
                    </div>
                    <div class="th-check-row">
                        <label class="th-check"><input type="checkbox" data-cfg="excludeAttacked" ${cfg.excludeAttacked ? "checked" : ""}><span>Não usar aldeias sob ataque</span></label>
                        <label class="th-check"><input type="checkbox" data-cfg="excludeScheduled" ${cfg.excludeScheduled ? "checked" : ""}><span>Descontar tropas já agendadas</span></label>
                        <label class="th-check"><input type="checkbox" data-cfg="diversifyOrigins" ${cfg.diversifyOrigins ? "checked" : ""}><span>Diversificar origens para não coincidir saída</span></label>
                    </div>
                </div>
            `;
        }

        if (activeSubTab === "resultado") {
            return `
                <div class="th-panel">
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
                        <div class="th-panel-title" style="margin:0">Plano de Saídas (${this.plan.length})</div>
                        <div style="display:flex;gap:6px">
                            <button type="button" class="th-btn th-btn-primary th-btn-xs" data-tool-action="generate">Gerar plano</button>
                            <button type="button" class="th-btn th-btn-ghost th-btn-xs" data-tool-action="copy-bbcode">Copiar Pedido BB-Code</button>
                        </div>
                    </div>
                    ${this.plan.length === 0
                        ? `<p class="th-muted">Cola as coordenadas das tuas aldeias de defesa no passo 1 e clica em <strong>Gerar plano</strong>.</p>`
                        : `<div class="th-table-wrap"><table class="th-table">
                            <thead><tr><th>Origem</th><th class="th-num">Campos</th><th>Unid. lenta</th><th>Saída Exata</th><th>Estado</th></tr></thead>
                            <tbody>
                                ${this.plan.map(p => `
                                    <tr>
                                        <td class="th-mono"><strong>${escapeHtml(p.originCoord)}</strong></td>
                                        <td class="th-num th-mono">${p.distance.toFixed(1)}</td>
                                        <td>${renderUnitIcon(p.slowestUnit, 16)} ${escapeHtml(UNIT_SPECS[p.slowestUnit].short)}</td>
                                        <td class="th-mono"><strong>${ServerClock.formatMs(p.launchTs)}</strong></td>
                                        <td>${p.feasible ? `<span class="th-badge th-badge-green">Viável</span>` : `<span class="th-badge th-badge-red">Tarde demais</span>`}</td>
                                    </tr>
                                `).join("")}
                            </tbody>
                           </table></div>`}
                </div>
            `;
        }

        return `
            <div class="th-panel">
                <div class="th-panel-title">Alvo, Brecha do NT &amp; Tropas do Apoio</div>
                <div class="th-form-grid th-grid-3">
                    <label class="th-field"><span>Aldeia alvo</span><input class="th-input th-mono" type="text" data-cfg="targetCoord" value="${escapeHtml(cfg.targetCoord)}"></label>
                    <label class="th-field"><span>Chegada ideal (HH:MM:SS)</span><input class="th-input th-mono" type="text" data-cfg="arrivalTime" value="${escapeHtml(cfg.arrivalTime)}"></label>
                    <label class="th-field"><span>Milissegundos (.ms)</span><input class="th-input th-mono" type="number" min="0" max="999" data-cfg="arrivalMs" value="${cfg.arrivalMs}"></label>
                </div>

                <div class="th-btn-row" style="margin-bottom:10px">
                    <button type="button" class="th-btn th-btn-ghost th-btn-xs" data-tool-action="preset-std">Defesa Padrão (1500/1500/250)</button>
                    <button type="button" class="th-btn th-btn-ghost th-btn-xs" data-tool-action="preset-hc">Snipe Rápido CP (600 CP)</button>
                </div>

                <div class="th-table-wrap">
                    <table class="th-table">
                        <thead><tr>${SUPPORT_UNITS.map(u => `<th class="th-center">${renderUnitIcon(u, 18)}</th>`).join("")}</tr></thead>
                        <tbody><tr>${SUPPORT_UNITS.map(u => `<td class="th-center"><input class="th-unit-input" type="number" min="0" data-sup-unit="${u}" value="${cfg.unitsPerSupport[u] ?? 0}"></td>`).join("")}</tr></tbody>
                    </table>
                </div>

                <label class="th-field" style="margin-top:12px">
                    <span>Aldeias de origem disponíveis (uma coordenada por linha ou separadas por espaço)</span>
                    <textarea class="th-textarea th-mono" rows="3" data-cfg="originCoordsText" placeholder="495|488 499|490 502|486">${escapeHtml(cfg.originCoordsText)}</textarea>
                </label>

                <div class="th-btn-row">
                    <button type="button" class="th-btn th-btn-primary" data-tool-action="generate">Gerar Plano de Saídas</button>
                    <button type="button" class="th-btn th-btn-ghost" data-tool-action="copy-bbcode">Copiar Pedido BB-Code</button>
                </div>
            </div>
        `;
    }

    public onAction(action: string): void {
        if (action === "generate") {
            this.generatePlan();
        } else if (action === "copy-bbcode") {
            void navigator.clipboard?.writeText(this.buildSupportBbCode());
            EventBus.emit("toast:show", { message: "Pedido de apoio BB-Code copiado!", level: "success" });
        } else if (action === "preset-std") {
            Store.setToolConfig(this.id, { unitsPerSupport: { spear: 1500, sword: 1500, heavy: 250 } });
        } else if (action === "preset-hc") {
            Store.setToolConfig(this.id, { unitsPerSupport: { spear: 0, sword: 0, archer: 0, spy: 0, heavy: 600 } });
        }
    }

    public onChange(target: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement): void {
        if (target.dataset.supUnit) {
            const cfg = this.getConfig();
            const unit = target.dataset.supUnit as UnitId;
            const val = Math.max(0, Math.floor(Number(target.value) || 0));
            Store.setToolConfig(this.id, { unitsPerSupport: { ...cfg.unitsPerSupport, [unit]: val } });
            return;
        }
        const key = target.dataset.cfg;
        if (!key) return;
        const val =
            target instanceof HTMLInputElement && target.type === "checkbox"
                ? target.checked
                : target instanceof HTMLInputElement && target.type === "number"
                    ? Number(target.value)
                    : target.value;
        Store.setToolConfig(this.id, { [key]: val });
    }
}
