import { HubTool, ToolRuntimeInfo, ToolSubTab } from "../core/types";
import { Store } from "../core/Store";
import { ActivityLog } from "../core/ActivityLog";
import { GameSelectors } from "../core/GameSelectors";
import { CaptchaGuard } from "../core/CaptchaGuard";
import { EventBus } from "../core/EventBus";
import { BuildingManager, ResourcesManager } from "../managers";
import { GameData } from "../modules/game/GameData";
import { ICONS } from "../ui/icons";
import { escapeHtml } from "../ui/escapeHtml";

const BUILDING_LABELS: Record<string, string> = {
    main: "Edifício principal",
    wood: "Bosque",
    stone: "Poço de argila",
    iron: "Mina de ferro",
    farm: "Quinta",
    storage: "Armazém",
    barracks: "Quartel",
    stable: "Estábulo",
    garage: "Oficina",
    smith: "Ferreiro",
    market: "Mercado",
    wall: "Muralha",
    place: "Praça de reunião",
    snob: "Academia",
    statue: "Estátua",
    hide: "Esconderijo",
    church: "Igreja",
    watchtower: "Torre de vigia"
};

const BUILDING_ALIASES: Record<string, string> = {
    "edificio principal": "main",
    "praca de reunioes": "place",
    "praca de reuniao": "place",
    "armazem": "storage",
    "mercado": "market",
    "estatua": "statue",
    "bosque": "wood",
    "poco de argila": "stone",
    "mina de ferro": "iron",
    "fazenda": "farm",
    "quinta": "farm",
    "quartel": "barracks",
    "ferreiro": "smith",
    "estabulo": "stable",
    "oficina": "garage",
    "academia": "snob",
    "muralha": "wall",
    "esconderijo": "hide",
    "igreja": "church",
    "torre de vigia": "watchtower"
};

interface BuildOrder {
    building: string;
    targetLevel: number;
    increment: number;
}

interface BuildRecommendation {
    id: string;
    name: string;
    desc: string;
    eta: string;
    targets: Record<string, number>;
}

const RECOMMENDATIONS: BuildRecommendation[] = [
    {
        id: "rush_cl",
        name: "Início Clássico — Rush CL",
        desc: "Desbloqueia Estábulo e Cavalaria Leve rapidamente para dominar o farm inicial.",
        eta: "~1d 6h",
        targets: { main: 10, barracks: 5, smith: 5, stable: 3, wood: 12, stone: 12, iron: 10, farm: 10, storage: 10, market: 3, wall: 5 }
    },
    {
        id: "troops",
        name: "Tropas & Defesa Rápida",
        desc: "Prioriza Quartel, Estábulo, Muralha e Quinta para produção contínua de exército.",
        eta: "~3d 14h",
        targets: { main: 15, barracks: 18, stable: 12, garage: 5, smith: 12, wall: 20, farm: 24, storage: 18, wood: 20, stone: 20, iron: 20 }
    },
    {
        id: "mines",
        name: "Minas (Foco Económico)",
        desc: "Maximiza produção horária quando o farm à volta é mais disputado.",
        eta: "~4d 8h",
        targets: { main: 15, wood: 26, stone: 26, iron: 24, storage: 22, farm: 18, market: 10, wall: 10 }
    },
    {
        id: "rush_snob",
        name: "Rush de Academia",
        desc: "Caminho direto aos requisitos da Academia (EP 20, Ferreiro 20, Mercado 10).",
        eta: "~5d 2h",
        targets: { main: 20, smith: 20, market: 10, snob: 1, storage: 22, farm: 22, barracks: 12, stable: 10, wood: 22, stone: 22, iron: 20 }
    },
    {
        id: "warehouse_market",
        name: "Armazém & Mercado (Feeder)",
        desc: "Ideal para aldeias de abastecimento e cunhagem de moedas.",
        eta: "~3d 4h",
        targets: { main: 20, storage: 30, market: 20, wood: 30, stone: 30, iron: 30, farm: 24, wall: 20 }
    }
];

interface BuilderConfig extends Record<string, unknown> {
    autoBuild: boolean;
    autoInstantFree: boolean;
    autoCollectRewards: boolean;
    skipIfCantAfford: boolean;
    autoFarmBuilding: boolean;
    farmFreePctThreshold: number;
    autoStorageBuilding: boolean;
    storageFillPctThreshold: number;
    maxQueueLength: number;
    targetsByVillage: Record<string, Record<string, number>>;
    plansByVillage: Record<string, BuildOrder[]>;
}

const DEFAULTS: BuilderConfig = {
    autoBuild: false,
    autoInstantFree: true,
    autoCollectRewards: true,
    skipIfCantAfford: true,
    autoFarmBuilding: true,
    farmFreePctThreshold: 10,
    autoStorageBuilding: true,
    storageFillPctThreshold: 90,
    maxQueueLength: 2,
    targetsByVillage: {},
    plansByVillage: {}
};

function normalizeName(value: string): string {
    return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-PT").trim();
}

function parseBuildPlan(text: string): BuildOrder[] {
    const orders: BuildOrder[] = [];
    for (const line of text.split(/\r?\n/)) {
        const match = line.trim().match(/^(.+?)\s+\+(\d+)\s*\(N[ií]vel\s+(\d+)\)/i);
        if (!match) continue;
        const building = BUILDING_ALIASES[normalizeName(match[1])];
        const increment = Number(match[2]);
        const targetLevel = Number(match[3]);
        if (!building || !Number.isInteger(increment) || increment < 1 || !Number.isInteger(targetLevel) || targetLevel < 1 || targetLevel > 99) {
            continue;
        }
        orders.push({ building, targetLevel, increment });
    }
    return orders;
}

/**
 * FASE 3 — Construtor Avançado (4 abas: Fila & Modelo, Recomendações, Opções, Importar/Exportar):
 * - Auto-Quinta (< X% pop. livre) e Auto-Armazém (> Y% cheio)
 * - 5 modelos recomendados com 1 clique
 * - Conclusão grátis (< 3 min) + recolha automática de recompensas de missões
 * - Importação e exportação compatível com Gerente de Conta
 */
export class BuilderTool implements HubTool {
    public readonly id = "builder";
    public readonly name = "Construtor";
    public readonly shortDesc = "Auto-construção inteligente com recomendações, auto-Quinta, auto-Armazém e planos GC.";
    public readonly category = "inicio" as const;
    public readonly screenLabel = "Edifício Principal";
    public readonly targetScreen = { screen: "main" };
    public readonly accent = "#10b981";
    public readonly icon = ICONS.hammer;

    private running = false;
    private lastActionAt = 0;
    private importMessage = "";
    private statusText = "Pronto";

    private getConfig(): BuilderConfig {
        const raw = Store.getToolConfig<BuilderConfig>(this.id, DEFAULTS);
        return {
            ...DEFAULTS,
            ...raw,
            targetsByVillage: raw.targetsByVillage ?? {},
            plansByVillage: raw.plansByVillage ?? {}
        };
    }

    private vKey(): string {
        return String(GameData.villageId || 0);
    }

    private getTargets(): Record<string, number> {
        return this.getConfig().targetsByVillage[this.vKey()] ?? {};
    }

    private saveTargets(targets: Record<string, number>): void {
        const cfg = this.getConfig();
        Store.setToolConfig(this.id, {
            targetsByVillage: { ...cfg.targetsByVillage, [this.vKey()]: targets }
        });
    }

    private getPlan(): BuildOrder[] {
        return this.getConfig().plansByVillage[this.vKey()] ?? [];
    }

    private savePlan(orders: BuildOrder[]): void {
        const cfg = this.getConfig();
        Store.setToolConfig(this.id, {
            plansByVillage: { ...cfg.plansByVillage, [this.vKey()]: orders }
        });
    }

    public matchesScreen(screen: string): boolean {
        return screen === "main";
    }

    public getSubTabs(): ToolSubTab[] {
        const qLen = BuildingManager.getQueue().length;
        return [
            { id: "fila", label: "Fila e Modelo", icon: ICONS.hammer, badge: qLen || undefined },
            { id: "recs", label: "Recomendações", icon: ICONS.sparkles },
            { id: "opcoes", label: "Opções", icon: ICONS.sliders },
            { id: "import", label: "Importar / Exportar", icon: ICONS.cloud }
        ];
    }

    public onEnable(): void {
        this.running = true;
        this.statusText = "A monitorizar fila";
    }

    public onDisable(): void {
        this.running = false;
        this.statusText = "Desligado";
    }

    public onTick(now: number): void {
        if (!this.running || now - this.lastActionAt < 2500 || CaptchaGuard.check()) return;
        this.tryStep(now);
    }

    public executeNow(): void {
        this.tryStep(Date.now());
    }

    private tryStep(now: number): void {
        const cfg = this.getConfig();

        if (cfg.autoInstantFree) {
            const freeBtn = document.querySelector<HTMLElement>(".btn-instant-free");
            if (freeBtn && freeBtn.offsetParent !== null) {
                freeBtn.click();
                this.lastActionAt = now;
                this.statusText = "Concluído grátis!";
                ActivityLog.add(this.id, this.name, "Conclusão instantânea grátis acionada.", "success");
                return;
            }
        }

        if (cfg.autoCollectRewards) {
            const rewardBtn = document.querySelector<HTMLElement>(".reward-system-claim-button:not(.btn-disabled), .quest-complete-btn");
            if (rewardBtn && rewardBtn.offsetParent !== null) {
                rewardBtn.click();
                this.lastActionAt = now;
                ActivityLog.add(this.id, this.name, "Recompensa de missão recolhida automaticamente.", "success");
                return;
            }
        }

        if (!cfg.autoBuild) return;

        const currentQueueLen = GameSelectors.readBuildQueue().length;
        const maxQueue = Math.max(1, Number(cfg.maxQueueLength) || 2);
        if (currentQueueLen >= maxQueue) {
            this.statusText = `Fila cheia (${currentQueueLen}/${maxQueue})`;
            return;
        }

        const nextBuilding = this.findNextBuildable(cfg);
        if (!nextBuilding) {
            this.statusText = "A aguardar recursos / sem ordens";
            return;
        }

        const buildBtn = document.querySelector<HTMLAnchorElement>(`#main_buildrow_${nextBuilding} a.btn-build`);
        if (buildBtn && buildBtn.offsetParent !== null && !buildBtn.classList.contains("inactive")) {
            buildBtn.click();
            this.lastActionAt = now + 2000;
            this.statusText = `A construir ${BUILDING_LABELS[nextBuilding] ?? nextBuilding}`;
            ActivityLog.add(this.id, this.name, `Ordem enviada: ${BUILDING_LABELS[nextBuilding] ?? nextBuilding}.`, "success");
        }
    }

    private findNextBuildable(cfg: BuilderConfig): string | null {
        const buildings = GameData.buildings;

        // 1. Emergência: Quinta automática se população livre abaixo do limiar
        if (cfg.autoFarmBuilding && GameData.popMax > 0) {
            const freePct = ((GameData.popMax - GameData.pop) / GameData.popMax) * 100;
            if (freePct <= cfg.farmFreePctThreshold && (buildings.farm ?? 0) < 30 && this.canAffordInMain("farm")) {
                return "farm";
            }
        }

        // 2. Emergência: Armazém automático se qualquer recurso acima do limiar
        if (cfg.autoStorageBuilding) {
            const fc = ResourcesManager.getForecasts();
            const maxFill = Math.max(fc.wood.fillPercent ?? 0, fc.stone.fillPercent ?? 0, fc.iron.fillPercent ?? 0);
            if (maxFill >= cfg.storageFillPctThreshold && (buildings.storage ?? 0) < 30 && this.canAffordInMain("storage")) {
                return "storage";
            }
        }

        // 3. Plano sequencial (se definido)
        const plan = this.getPlan();
        if (plan.length > 0) {
            for (const order of plan) {
                const current = buildings[order.building] ?? 0;
                if (current < order.targetLevel) {
                    if (this.canAffordInMain(order.building)) return order.building;
                    if (!cfg.skipIfCantAfford) return null;
                }
            }
        }

        // 4. Metas por edifício
        const targets = this.getTargets();
        for (const [key, target] of Object.entries(targets)) {
            const current = buildings[key] ?? 0;
            if (current < target && this.canAffordInMain(key)) {
                return key;
            }
        }
        return null;
    }

    private canAffordInMain(building: string): boolean {
        const row = document.getElementById(`main_buildrow_${building}`);
        if (!row) return false;
        const woodCost = Number(row.querySelector(".cost_wood")?.getAttribute("data-cost") ?? Infinity);
        const stoneCost = Number(row.querySelector(".cost_stone")?.getAttribute("data-cost") ?? Infinity);
        const ironCost = Number(row.querySelector(".cost_iron")?.getAttribute("data-cost") ?? Infinity);
        const res = ResourcesManager.getAll();
        return res.wood >= woodCost && res.stone >= stoneCost && res.iron >= ironCost;
    }

    private exportTargetsAsText(): string {
        const targets = this.getTargets();
        const lines: string[] = [];
        for (const [key, lvl] of Object.entries(targets)) {
            if (lvl > 0) lines.push(`${BUILDING_LABELS[key] ?? key} +1 (Nível ${lvl})`);
        }
        return lines.join("\n");
    }

    public getRuntimeInfo(): ToolRuntimeInfo {
        const queue = BuildingManager.getQueue();
        return {
            running: this.running,
            statusText: this.running ? this.statusText : "Desligado",
            badge: queue.length > 0 ? queue.length : undefined,
            lastRunAt: this.lastActionAt || null,
            canExecuteNow: true
        };
    }

    public renderTab(activeSubTab = "fila"): string {
        if (activeSubTab === "recs") return this.renderRecsTab();
        if (activeSubTab === "opcoes") return this.renderOptionsTab();
        if (activeSubTab === "import") return this.renderImportTab();
        return this.renderQueueAndModelTab();
    }

    private renderQueueAndModelTab(): string {
        const buildings = GameData.buildings;
        const targets = this.getTargets();
        const queue = BuildingManager.getQueue();

        const modelRows = Object.entries(BUILDING_LABELS)
            .filter(([key]) => buildings[key] !== undefined)
            .map(([key, label]) => {
                const current = buildings[key];
                const target = targets[key] ?? 0;
                const status = target === 0
                    ? `<span class="th-muted">—</span>`
                    : current >= target
                        ? `<span class="th-badge th-badge-green">Concluído</span>`
                        : `<span class="th-badge th-badge-blue">${current} → ${target}</span>`;
                return `
                    <tr>
                        <td>${escapeHtml(label)}</td>
                        <td class="th-mono"><strong>${current}</strong></td>
                        <td>
                            <input class="th-input th-input-sm th-mono" type="number" min="0" max="30"
                                data-building-target="${escapeHtml(key)}" value="${target || ""}" placeholder="—">
                        </td>
                        <td>${status}</td>
                    </tr>
                `;
            })
            .join("");

        const queueHtml = queue.length
            ? queue.map((item, i) => `<tr><td>${i + 1}</td><td>${escapeHtml(item.name)}</td><td class="th-mono">${escapeHtml(item.remainingTime)}</td></tr>`).join("")
            : `<tr><td colspan="3" class="th-muted">Sem fila ativa nesta tela.</td></tr>`;

        return `
            <div class="th-panel">
                <div class="th-panel-title">Fila de Construção Atual (${queue.length})</div>
                <div class="th-table-wrap">
                    <table class="th-table">
                        <thead><tr><th>#</th><th>Edifício</th><th>Restante</th></tr></thead>
                        <tbody>${queueHtml}</tbody>
                    </table>
                </div>
            </div>

            <div class="th-panel">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
                    <div class="th-panel-title" style="margin:0">Modelo de Metas desta Aldeia</div>
                    <button type="button" class="th-btn th-btn-ghost th-btn-xs" data-tool-action="clear-targets">Limpar metas</button>
                </div>
                ${modelRows
                    ? `<div class="th-table-wrap"><table class="th-table"><thead><tr><th>Edifício</th><th>Atual</th><th>Alvo</th><th>Estado</th></tr></thead><tbody>${modelRows}</tbody></table></div>`
                    : `<p class="th-muted">Abre o Edifício Principal para carregar os níveis atuais da aldeia.</p>`}
            </div>
        `;
    }

    private renderRecsTab(): string {
        return `
            <div class="th-panel">
                <div class="th-panel-title">${ICONS.sparkles} Modelos Recomendados (1 Clique)</div>
                <p class="th-help">Escolhe um modelo pronto para preencher as metas desta aldeia automaticamente.</p>
                <div style="display:flex;flex-direction:column;gap:9px">
                    ${RECOMMENDATIONS.map(rec => `
                        <div class="th-tool-row" style="border:1px solid var(--th-border);border-radius:11px;background:rgba(5,7,12,0.45)">
                            <div class="th-tool-info">
                                <div class="th-tool-name">${escapeHtml(rec.name)} <span class="th-badge th-badge-blue" style="margin-left:6px">${escapeHtml(rec.eta)}</span></div>
                                <div class="th-tool-desc">${escapeHtml(rec.desc)}</div>
                            </div>
                            <button type="button" class="th-btn th-btn-primary th-btn-xs" data-tool-action="use-rec" data-rec-id="${rec.id}">Usar modelo</button>
                        </div>
                    `).join("")}
                </div>
            </div>
        `;
    }

    private renderOptionsTab(): string {
        const cfg = this.getConfig();
        return `
            <div class="th-panel">
                <div class="th-panel-title">Automação, Quinta &amp; Armazém Automáticos</div>
                <div class="th-form-grid th-grid-3">
                    <label class="th-field"><span>Filas simultâneas (sem PP máx. 2)</span><input class="th-input th-mono" type="number" min="1" max="10" data-cfg="maxQueueLength" value="${cfg.maxQueueLength}"></label>
                    <label class="th-field"><span>Quinta auto se pop. livre &lt; (%)</span><input class="th-input th-mono" type="number" min="2" max="40" data-cfg="farmFreePctThreshold" value="${cfg.farmFreePctThreshold}"></label>
                    <label class="th-field"><span>Armazém auto se cheio &gt; (%)</span><input class="th-input th-mono" type="number" min="50" max="99" data-cfg="storageFillPctThreshold" value="${cfg.storageFillPctThreshold}"></label>
                </div>
                <div class="th-check-row">
                    <label class="th-check"><input type="checkbox" data-cfg="autoBuild" ${cfg.autoBuild ? "checked" : ""}><span>Construir automaticamente o próximo edifício do modelo/plano</span></label>
                    <label class="th-check"><input type="checkbox" data-cfg="autoFarmBuilding" ${cfg.autoFarmBuilding ? "checked" : ""}><span>Quinta automática (prioridade quando população está quase cheia)</span></label>
                    <label class="th-check"><input type="checkbox" data-cfg="autoStorageBuilding" ${cfg.autoStorageBuilding ? "checked" : ""}><span>Armazém automático (evita desperdiçar recursos a transbordar)</span></label>
                    <label class="th-check"><input type="checkbox" data-cfg="skipIfCantAfford" ${cfg.skipIfCantAfford ? "checked" : ""}><span>Sem recursos para o próximo: pular para o edifício seguinte que der para pagar</span></label>
                    <label class="th-check"><input type="checkbox" data-cfg="autoInstantFree" ${cfg.autoInstantFree ? "checked" : ""}><span>Clicar automaticamente em "Concluir grátis" (&lt; 3 min)</span></label>
                    <label class="th-check"><input type="checkbox" data-cfg="autoCollectRewards" ${cfg.autoCollectRewards ? "checked" : ""}><span>Recolher recompensas de missões de construção automaticamente</span></label>
                </div>
            </div>
        `;
    }

    private renderImportTab(): string {
        const plan = this.getPlan();
        return `
            <div class="th-panel">
                <div class="th-panel-title">Gerente de Conta — Importar / Exportar (${plan.length} etapas na fila)</div>
                <p class="th-help">Cola linhas no formato <code>Edifício principal +1 (Nível 5)</code> para importar a fila sequencial, ou exporta o modelo atual.</p>
                <textarea class="th-textarea th-mono" rows="6" data-build-plan-input placeholder="Edifício principal +1 (Nível 5)&#10;Bosque +1 (Nível 6)">${escapeHtml(this.exportTargetsAsText())}</textarea>
                <div class="th-btn-row">
                    <button class="th-btn th-btn-primary" type="button" data-tool-action="import-plan">Importar para a fila</button>
                    <button class="th-btn th-btn-ghost" type="button" data-tool-action="copy-plan">Copiar formato GC</button>
                    <button class="th-btn th-btn-ghost" type="button" data-tool-action="clear-plan">Limpar fila</button>
                </div>
                ${this.importMessage ? `<p class="th-status-msg">${escapeHtml(this.importMessage)}</p>` : ""}
            </div>
        `;
    }

    public onAction(action: string, target: HTMLElement, container: HTMLElement): void {
        if (action === "use-rec" && target.dataset.recId) {
            const rec = RECOMMENDATIONS.find(r => r.id === target.dataset.recId);
            if (!rec) return;
            this.saveTargets({ ...rec.targets });
            EventBus.emit("toast:show", { message: `Modelo "${rec.name}" aplicado a esta aldeia!`, level: "success" });
            ActivityLog.add(this.id, this.name, `Modelo recomendado "${rec.name}" aplicado.`, "success");
        } else if (action === "clear-targets") {
            this.saveTargets({});
        } else if (action === "copy-plan") {
            void navigator.clipboard?.writeText(this.exportTargetsAsText());
            EventBus.emit("toast:show", { message: "Plano copiado!", level: "success" });
        } else if (action === "import-plan") {
            const textarea = container.querySelector<HTMLTextAreaElement>("[data-build-plan-input]");
            if (!textarea) return;
            const orders = parseBuildPlan(textarea.value);
            if (!orders.length) {
                this.importMessage = "Nenhuma ordem válida encontrada. Usa: Edifício +1 (Nível 2).";
                return;
            }
            const targets: Record<string, number> = {};
            for (const o of orders) targets[o.building] = Math.max(targets[o.building] ?? 0, o.targetLevel);
            this.saveTargets(targets);
            this.savePlan(orders);
            this.importMessage = `Importado: ${orders.length} etapas em ${Object.keys(targets).length} edifícios.`;
            ActivityLog.add(this.id, this.name, this.importMessage, "success");
        } else if (action === "clear-plan") {
            this.savePlan([]);
            this.importMessage = "Fila sequencial limpa para esta aldeia.";
        }
    }

    public onChange(target: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement): void {
        const building = target.dataset.buildingTarget;
        if (building && building in BUILDING_LABELS) {
            const level = Number(target.value);
            if (!Number.isInteger(level) || level < 0 || level > 30) return;
            const targets = { ...this.getTargets() };
            if (level === 0) delete targets[building];
            else targets[building] = level;
            this.saveTargets(targets);
            return;
        }
        const key = target.dataset.cfg;
        if (!key) return;
        const val = target instanceof HTMLInputElement && target.type === "checkbox"
            ? target.checked
            : Number(target.value);
        Store.setToolConfig(this.id, { [key]: val });
    }
}
