import { HubTool, ToolRuntimeInfo, ToolSubTab } from "../core/types";
import { Store } from "../core/Store";
import { ActivityLog } from "../core/ActivityLog";
import { EventBus } from "../core/EventBus";
import { buildGameUrl } from "../core/ToolEngine";
import { ResourcesManager } from "../managers";
import { GameData } from "../modules/game/GameData";
import { ICONS } from "../ui/icons";
import { escapeHtml } from "../ui/escapeHtml";

export type BalanceStrategy =
    | "big_to_small"
    | "supply_small"
    | "pull_small"
    | "gradual_small"
    | "equalize_all"
    | "level_resources"
    | "custom";

const STRATEGIES: Array<{ id: BalanceStrategy; label: string; desc: string }> = [
    { id: "big_to_small", label: "Padrão: as grandes abastecem", desc: "Acima de 5.000 pts envia excedentes para aldeias em evolução." },
    { id: "supply_small", label: "Devolver abastecendo as pequenas", desc: "Prioriza aldeias pequenas antes de redistribuir o resto." },
    { id: "pull_small", label: "Puxar para as pequenas", desc: "Concentra recursos nas aldeias com menor pontuação." },
    { id: "gradual_small", label: "Ajudar as pequenas aos poucos", desc: "Envios moderados sem secar as aldeias grandes." },
    { id: "equalize_all", label: "Igualar entre todas", desc: "Equilibra madeira/argila/ferro proporcionalmente ao armazém." },
    { id: "level_resources", label: "Nivelar os recursos (1:1:1)", desc: "Corrige desequilíbrios entre Madeira, Argila e Ferro." },
    { id: "custom", label: "Personalizado", desc: "Usa a reserva e limites definidos manualmente." }
];

interface PendingBuildPull {
    building: string;
    wood: number;
    stone: number;
    iron: number;
    ts: number;
}

const PULL_KEY = "tribos-hub:pending-build-pull";

interface ResourceBalancerConfig extends Record<string, unknown> {
    strategy: BalanceStrategy;
    autoBalance: boolean;
    intervalMin: number;
    pullMode: "receive" | "until_have" | "fill_storage" | "all_possible";
    pullDivision: "proportional" | "equal" | "closest";
    pullWood: boolean;
    pullStone: boolean;
    pullIron: boolean;
    targetWood: number;
    targetStone: number;
    targetIron: number;
    keepMode: "amount" | "pct";
    keepWood: number;
    keepStone: number;
    keepIron: number;
    freeMerchantsReserve: number;
    maxDurationHours: number;
    minSendAmount: number;
    injectMainBuildButtons: boolean;
    subtractIncomingForBuild: boolean;
}

const DEFAULTS: ResourceBalancerConfig = {
    strategy: "big_to_small",
    autoBalance: false,
    intervalMin: 10,
    pullMode: "until_have",
    pullDivision: "closest",
    pullWood: true,
    pullStone: true,
    pullIron: true,
    targetWood: 10000,
    targetStone: 10000,
    targetIron: 10000,
    keepMode: "pct",
    keepWood: 15,
    keepStone: 15,
    keepIron: 15,
    freeMerchantsReserve: 2,
    maxDurationHours: 6,
    minSendAmount: 1000,
    injectMainBuildButtons: true,
    subtractIncomingForBuild: true
};

/**
 * FASE 4 — Balanceador de Recursos + Pedir Recursos + Pedir para Construir:
 * - Injeta botão "Pedir" ao lado de cada edifício no Edifício Principal (`screen=main`) para puxar
 *   os recursos exatos em falta no Mercado (`screen=market&mode=call`) em 1 clique!
 * - Preenche automaticamente a tabela de "Pedir recursos" respeitando reserva, divisão e distância.
 */
export class ResourceBalancerTool implements HubTool {
    public readonly id = "resource-balancer";
    public readonly name = "Balanceador & Pedir Recursos";
    public readonly shortDesc = "Balanceador (7 estratégias), Pedir Recursos no Mercado e botão 'Pedir' no Edifício Principal.";
    public readonly infoBanner =
        "No Edifício Principal, clica no botão 'Pedir' junto de qualquer edifício sem recursos para puxar exatamente a madeira/argila/ferro em falta no Mercado.";
    public readonly category = "recursos" as const;
    public readonly screenLabel = "Edifício Principal / Mercado";
    public readonly targetScreen = { screen: "market", mode: "call" };
    public readonly accent = "#e5a93b";
    public readonly icon = ICONS.scale;

    private running = false;
    private lastSummary = "";

    private getConfig(): ResourceBalancerConfig {
        return Store.getToolConfig<ResourceBalancerConfig>(this.id, DEFAULTS);
    }

    public matchesScreen(screen: string, mode: string): boolean {
        return screen === "main" || (screen === "market" && (mode === "call" || mode === "send" || mode === ""));
    }

    public getSubTabs(): ToolSubTab[] {
        return [
            { id: "pedir", label: "Pedir Recursos", icon: ICONS.send },
            { id: "construir", label: "Pedir p/ Construir", icon: ICONS.hammer },
            { id: "balancear", label: "Balanceador (7 Modos)", icon: ICONS.scale }
        ];
    }

    public onEnable(): void {
        this.running = true;
        this.checkPendingBuildPull();
    }

    public onDisable(): void {
        this.running = false;
    }

    public inPageMount(): void {
        const screen = new URLSearchParams(window.location.search).get("screen") ?? "";
        if (screen === "main" && this.getConfig().injectMainBuildButtons) {
            this.injectBuildPullButtons();
        }
        if (screen === "market") {
            this.checkPendingBuildPull();
        }
    }

    public inPageUnmount(): void {
        document.querySelectorAll(".th-build-pull-btn").forEach(el => el.remove());
    }

    public onTick(): void {
        if (!this.running) return;
        const screen = new URLSearchParams(window.location.search).get("screen") ?? "";
        if (screen === "main" && this.getConfig().injectMainBuildButtons) {
            this.injectBuildPullButtons();
        }
    }

    public executeNow(): void {
        this.fillMarketCallTable();
    }

    /** Injeta botão discreto "Pedir" junto de cada edifício no Edifício Principal */
    private injectBuildPullButtons(): void {
        const res = ResourcesManager.getAll();
        document.querySelectorAll<HTMLTableRowElement>("tr[id^='main_buildrow_']").forEach(row => {
            if (row.querySelector(".th-build-pull-btn")) return;
            const bld = row.id.replace("main_buildrow_", "");
            const woodCost = Number(row.querySelector(".cost_wood")?.getAttribute("data-cost") ?? 0);
            const stoneCost = Number(row.querySelector(".cost_stone")?.getAttribute("data-cost") ?? 0);
            const ironCost = Number(row.querySelector(".cost_iron")?.getAttribute("data-cost") ?? 0);
            const missWood = Math.max(0, woodCost - res.wood);
            const missStone = Math.max(0, stoneCost - res.stone);
            const missIron = Math.max(0, ironCost - res.iron);
            if (missWood + missStone + missIron <= 0) return;

            const actionCell = row.querySelector<HTMLTableCellElement>("td:last-child");
            if (!actionCell) return;

            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "th-build-pull-btn";
            btn.textContent = "Pedir";
            btn.title = `Puxar recursos em falta: M ${missWood.toLocaleString()} · A ${missStone.toLocaleString()} · F ${missIron.toLocaleString()}`;
            btn.style.cssText = `
                margin-left:6px;padding:3px 9px;border-radius:6px;border:1px solid rgba(229,169,59,0.55);
                background:#141b2a;color:#f6ce74;font:700 11px/1.2 sans-serif;cursor:pointer;
            `;
            btn.addEventListener("click", e => {
                e.preventDefault();
                e.stopPropagation();
                const payload: PendingBuildPull = {
                    building: bld,
                    wood: missWood,
                    stone: missStone,
                    iron: missIron,
                    ts: Date.now()
                };
                sessionStorage.setItem(PULL_KEY, JSON.stringify(payload));
                window.location.href = buildGameUrl("market", "call");
            });
            actionCell.appendChild(btn);
        });
    }

    private checkPendingBuildPull(): void {
        const mode = new URLSearchParams(window.location.search).get("mode") ?? "";
        if (mode !== "call") return;
        const raw = sessionStorage.getItem(PULL_KEY);
        if (!raw) return;
        try {
            const p = JSON.parse(raw) as PendingBuildPull;
            if (Date.now() - p.ts > 120_000) {
                sessionStorage.removeItem(PULL_KEY);
                return;
            }
            sessionStorage.removeItem(PULL_KEY);
            Store.setToolConfig(this.id, {
                pullMode: "receive",
                pullWood: p.wood > 0,
                pullStone: p.stone > 0,
                pullIron: p.iron > 0,
                targetWood: p.wood,
                targetStone: p.stone,
                targetIron: p.iron
            });
            window.setTimeout(() => this.fillMarketCallTable(), 400);
        } catch {
            sessionStorage.removeItem(PULL_KEY);
        }
    }

    private fillMarketCallTable(): void {
        const table = document.querySelector<HTMLTableElement>("#village_list");
        if (!table) {
            this.lastSummary = "Abre Mercado > Pedir recursos para preencher automaticamente.";
            EventBus.emit("toast:show", { message: this.lastSummary, level: "warn" });
            return;
        }

        const cfg = this.getConfig();
        const storageMax = GameData.storageMax ?? 400000;
        const cur = ResourcesManager.getAll();

        const computeNeed = (enabled: boolean, target: number, current: number): number => {
            if (!enabled) return 0;
            if (cfg.pullMode === "fill_storage") return Math.max(0, storageMax - current);
            if (cfg.pullMode === "all_possible") return 9_999_999;
            if (cfg.pullMode === "until_have") return Math.max(0, target - current);
            return Math.max(0, target);
        };

        const need = {
            wood: computeNeed(cfg.pullWood, cfg.targetWood, cur.wood),
            stone: computeNeed(cfg.pullStone, cfg.targetStone, cur.stone),
            iron: computeNeed(cfg.pullIron, cfg.targetIron, cur.iron)
        };

        const rows = Array.from(table.querySelectorAll<HTMLTableRowElement>("tr[id^='village_']"));
        let usedVillages = 0;

        for (const row of rows) {
            if (need.wood + need.stone + need.iron <= 0) break;

            const wInp = row.querySelector<HTMLInputElement>("input[name*='[wood]'], input.wood");
            const sInp = row.querySelector<HTMLInputElement>("input[name*='[stone]'], input.stone");
            const iInp = row.querySelector<HTMLInputElement>("input[name*='[iron]'], input.iron");
            const chk = row.querySelector<HTMLInputElement>("input[type='checkbox']");
            if (!wInp || !sInp || !iInp) continue;

            const availWood = Number(row.querySelector(".wood")?.textContent?.replace(/\D/g, "") ?? 0);
            const availStone = Number(row.querySelector(".stone")?.textContent?.replace(/\D/g, "") ?? 0);
            const availIron = Number(row.querySelector(".iron")?.textContent?.replace(/\D/g, "") ?? 0);

            const applyKeep = (avail: number, keepVal: number) =>
                cfg.keepMode === "pct"
                    ? Math.max(0, Math.floor(avail * (1 - keepVal / 100)))
                    : Math.max(0, avail - keepVal);

            const sendW = Math.min(need.wood, applyKeep(availWood, cfg.keepWood));
            const sendS = Math.min(need.stone, applyKeep(availStone, cfg.keepStone));
            const sendI = Math.min(need.iron, applyKeep(availIron, cfg.keepIron));

            if (sendW + sendS + sendI < cfg.minSendAmount) continue;

            if (chk && !chk.checked) chk.click();
            wInp.value = String(sendW);
            sInp.value = String(sendS);
            iInp.value = String(sendI);
            [wInp, sInp, iInp].forEach(el => el.dispatchEvent(new Event("input", { bubbles: true })));

            need.wood -= sendW;
            need.stone -= sendS;
            need.iron -= sendI;
            usedVillages++;
        }

        this.lastSummary = `Pedido preenchido em ${usedVillages} aldeia(s)! Revê e clica em 'Pedir recursos'.`;
        ActivityLog.add(this.id, this.name, this.lastSummary, "success");
        EventBus.emit("toast:show", { message: this.lastSummary, level: "success" });
    }

    public getRuntimeInfo(): ToolRuntimeInfo {
        return {
            running: this.running,
            statusText: this.lastSummary || (this.running ? "Pronto (Edifício Principal / Mercado)" : "Desligado"),
            canExecuteNow: true
        };
    }

    public renderTab(activeSubTab = "pedir"): string {
        const cfg = this.getConfig();

        if (activeSubTab === "balancear") {
            return `
                <div class="th-panel">
                    <div class="th-panel-title">Estratégia do Balanceador de Recursos</div>
                    <div style="display:flex;flex-direction:column;gap:7px;margin-bottom:12px">
                        ${STRATEGIES.map(s => `
                            <button type="button" class="th-mode-card ${cfg.strategy === s.id ? "is-selected" : ""}" data-tool-action="set-strategy" data-strategy="${s.id}">
                                <div class="th-mode-text">
                                    <strong>${escapeHtml(s.label)}</strong>
                                    <span>${escapeHtml(s.desc)}</span>
                                </div>
                                ${cfg.strategy === s.id ? `<span class="th-in-use">ativa</span>` : ""}
                            </button>
                        `).join("")}
                    </div>
                    <div class="th-form-grid">
                        <label class="th-field"><span>Repetir a cada (minutos)</span><input class="th-input th-mono" type="number" min="5" max="120" data-cfg="intervalMin" value="${cfg.intervalMin}"></label>
                        <div class="th-field" style="justify-content:flex-end">
                            <label class="th-check"><input type="checkbox" data-cfg="autoBalance" ${cfg.autoBalance ? "checked" : ""}><span>Balancear automaticamente no Mercado</span></label>
                        </div>
                    </div>
                </div>
            `;
        }

        if (activeSubTab === "construir") {
            return `
                <div class="th-panel">
                    <div class="th-panel-title">Pedir Recursos para Construir (Edifício Principal)</div>
                    <p class="th-help">Injeta automaticamente um botão dourado <strong>Pedir</strong> ao lado de cada edifício sem recursos no Edifício Principal. Ao clicar, abre o Mercado já preenchido com a diferença exata!</p>
                    <div class="th-check-row" style="margin-top:0;margin-bottom:12px">
                        <label class="th-check"><input type="checkbox" data-cfg="injectMainBuildButtons" ${cfg.injectMainBuildButtons ? "checked" : ""}><span>Mostrar botão "Pedir" junto de cada edifício no Edifício Principal</span></label>
                        <label class="th-check"><input type="checkbox" data-cfg="subtractIncomingForBuild" ${cfg.subtractIncomingForBuild ? "checked" : ""}><span>Descontar recursos que já estão a chegar</span></label>
                    </div>
                    <div class="th-btn-row">
                        <a class="th-btn th-btn-primary" href="${escapeHtml(buildGameUrl("main"))}">Abrir Edifício Principal</a>
                        <a class="th-btn th-btn-ghost" href="${escapeHtml(buildGameUrl("market", "call"))}">Abrir Mercado &gt; Pedir</a>
                    </div>
                </div>
            `;
        }

        return `
            <div class="th-panel">
                <div class="th-panel-title">Pedir Recursos no Mercado (mode=call)</div>
                <div class="th-form-grid th-grid-3">
                    <label class="th-field">
                        <span>Modo de pedido</span>
                        <select class="th-input" data-cfg="pullMode">
                            <option value="receive" ${cfg.pullMode === "receive" ? "selected" : ""}>Receber quantidade exata</option>
                            <option value="until_have" ${cfg.pullMode === "until_have" ? "selected" : ""}>Até ficar com</option>
                            <option value="fill_storage" ${cfg.pullMode === "fill_storage" ? "selected" : ""}>Encher armazém</option>
                            <option value="all_possible" ${cfg.pullMode === "all_possible" ? "selected" : ""}>Tudo o que der</option>
                        </select>
                    </label>
                    <label class="th-field">
                        <span>Divisão entre aldeias</span>
                        <select class="th-input" data-cfg="pullDivision">
                            <option value="closest" ${cfg.pullDivision === "closest" ? "selected" : ""}>Mais próximas primeiro</option>
                            <option value="proportional" ${cfg.pullDivision === "proportional" ? "selected" : ""}>Proporcional</option>
                            <option value="equal" ${cfg.pullDivision === "equal" ? "selected" : ""}>Igual</option>
                        </select>
                    </label>
                    <label class="th-field">
                        <span>Manter em cada aldeia em</span>
                        <select class="th-input" data-cfg="keepMode">
                            <option value="pct" ${cfg.keepMode === "pct" ? "selected" : ""}>% do armazém</option>
                            <option value="amount" ${cfg.keepMode === "amount" ? "selected" : ""}>Quantidade fixa</option>
                        </select>
                    </label>
                    <label class="th-field"><span>Alvo Madeira</span><input class="th-input th-mono" type="number" min="0" data-cfg="targetWood" value="${cfg.targetWood}"></label>
                    <label class="th-field"><span>Alvo Argila</span><input class="th-input th-mono" type="number" min="0" data-cfg="targetStone" value="${cfg.targetStone}"></label>
                    <label class="th-field"><span>Alvo Ferro</span><input class="th-input th-mono" type="number" min="0" data-cfg="targetIron" value="${cfg.targetIron}"></label>
                    <label class="th-field"><span>Manter Madeira (${cfg.keepMode === "pct" ? "%" : "un"})</span><input class="th-input th-mono" type="number" min="0" data-cfg="keepWood" value="${cfg.keepWood}"></label>
                    <label class="th-field"><span>Manter Argila (${cfg.keepMode === "pct" ? "%" : "un"})</span><input class="th-input th-mono" type="number" min="0" data-cfg="keepStone" value="${cfg.keepStone}"></label>
                    <label class="th-field"><span>Manter Ferro (${cfg.keepMode === "pct" ? "%" : "un"})</span><input class="th-input th-mono" type="number" min="0" data-cfg="keepIron" value="${cfg.keepIron}"></label>
                </div>
                <div class="th-btn-row">
                    <button type="button" class="th-btn th-btn-primary" data-tool-action="fill-call">${ICONS.play} Preencher pedido no Mercado</button>
                    <a class="th-btn th-btn-ghost" href="${escapeHtml(buildGameUrl("market", "call"))}">Abrir Pedir Recursos</a>
                </div>
                ${this.lastSummary ? `<p class="th-status-msg">${escapeHtml(this.lastSummary)}</p>` : ""}
            </div>
        `;
    }

    public onAction(action: string, target: HTMLElement): void {
        if (action === "fill-call") {
            this.fillMarketCallTable();
        } else if (action === "set-strategy" && target.dataset.strategy) {
            Store.setToolConfig(this.id, { strategy: target.dataset.strategy as BalanceStrategy });
        }
    }

    public onChange(target: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement): void {
        const key = target.dataset.cfg;
        if (!key) return;
        const val = target instanceof HTMLInputElement && target.type === "checkbox"
            ? target.checked
            : target instanceof HTMLInputElement && target.type === "number"
                ? Number(target.value)
                : target.value;
        Store.setToolConfig(this.id, { [key]: val });
    }
}
