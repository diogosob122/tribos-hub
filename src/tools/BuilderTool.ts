import { HubTool, ToolRuntimeInfo } from "../core/types";
import { Store } from "../core/Store";
import { ActivityLog } from "../core/ActivityLog";
import { GameSelectors } from "../core/GameSelectors";
import { CaptchaGuard } from "../core/CaptchaGuard";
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

interface BuilderConfig extends Record<string, unknown> {
    autoBuild: boolean;
    autoInstantFree: boolean;
    maxQueueLength: number;
    targetsByVillage: Record<string, Record<string, number>>;
    plansByVillage: Record<string, BuildOrder[]>;
}

const DEFAULTS: BuilderConfig = {
    autoBuild: false,
    autoInstantFree: true,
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

export class BuilderTool implements HubTool {
    public readonly id = "builder";
    public readonly name = "Construtor";
    public readonly shortDesc = "Modelo de construção por aldeia (incluído no Backup), importação de fila e auto-construção.";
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
                ActivityLog.add(this.id, this.name, "Botão de conclusão instantânea grátis acionado.", "success");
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

        const nextBuilding = this.findNextBuildable();
        if (!nextBuilding) {
            this.statusText = "Sem ordens pendentes / recursos insuficientes";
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

    private findNextBuildable(): string | null {
        const buildings = GameData.buildings;
        const plan = this.getPlan();
        const targets = this.getTargets();

        if (plan.length > 0) {
            for (const order of plan) {
                const current = buildings[order.building] ?? 0;
                if (current < order.targetLevel) {
                    return this.canAffordInMain(order.building) ? order.building : null;
                }
            }
        }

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

    public renderTab(): string {
        const cfg = this.getConfig();
        const buildings = GameData.buildings;
        const targets = this.getTargets();
        const plan = this.getPlan();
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
                        <td><strong>${current}</strong></td>
                        <td>
                            <input class="th-input th-input-sm" type="number" min="0" max="99"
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
                <div class="th-panel-title">Automação no Edifício Principal</div>
                <div class="th-form-grid">
                    <label class="th-field">
                        <span>Tamanho máx. da fila</span>
                        <input class="th-input" type="number" min="1" max="10" data-cfg="maxQueueLength" value="${cfg.maxQueueLength}">
                    </label>
                </div>
                <div class="th-check-row">
                    <label class="th-check">
                        <input type="checkbox" data-cfg="autoInstantFree" ${cfg.autoInstantFree ? "checked" : ""}>
                        <span>Clicar automaticamente em "Concluir grátis" (&lt; 3 min)</span>
                    </label>
                    <label class="th-check">
                        <input type="checkbox" data-cfg="autoBuild" ${cfg.autoBuild ? "checked" : ""}>
                        <span>Construir automaticamente o próximo edifício do modelo/plano</span>
                    </label>
                </div>
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Fila de Construção Atual (${queue.length})</div>
                <table class="th-table">
                    <thead><tr><th>#</th><th>Edifício</th><th>Restante</th></tr></thead>
                    <tbody>${queueHtml}</tbody>
                </table>
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Importar Plano de Construção (${plan.length} ordens guardadas)</div>
                <p class="th-help">Cola linhas no formato <code>Edifício principal +1 (Nível 5)</code>. Guardado no Store (incluído no Backup JSON).</p>
                <textarea class="th-textarea" rows="4" data-build-plan-input placeholder="Edifício principal +1 (Nível 2)&#10;Bosque +1 (Nível 3)"></textarea>
                <div class="th-btn-row">
                    <button class="th-btn th-btn-primary" type="button" data-tool-action="import-plan">Importar plano</button>
                    <button class="th-btn th-btn-ghost" type="button" data-tool-action="clear-plan">Limpar plano</button>
                </div>
                ${this.importMessage ? `<p class="th-status-msg">${escapeHtml(this.importMessage)}</p>` : ""}
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Modelo de Metas desta Aldeia</div>
                ${modelRows
                    ? `<table class="th-table"><thead><tr><th>Edifício</th><th>Atual</th><th>Alvo</th><th>Estado</th></tr></thead><tbody>${modelRows}</tbody></table>`
                    : `<p class="th-muted">Abre uma página do jogo com dados da aldeia para configurar metas.</p>`}
            </div>
        `;
    }

    public onAction(action: string, _target: HTMLElement, container: HTMLElement): void {
        if (action === "import-plan") {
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
            this.importMessage = `Importado: ${orders.length} ordens em ${Object.keys(targets).length} edifícios.`;
            ActivityLog.add(this.id, this.name, this.importMessage, "success");
        } else if (action === "clear-plan") {
            this.savePlan([]);
            this.importMessage = "Plano limpo para esta aldeia.";
        }
    }

    public onChange(target: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement): void {
        const building = target.dataset.buildingTarget;
        if (building && building in BUILDING_LABELS) {
            const level = Number(target.value);
            if (!Number.isInteger(level) || level < 0 || level > 99) return;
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
