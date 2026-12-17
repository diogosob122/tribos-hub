import { HubTool, ToolRuntimeInfo, ToolSubTab } from "../core/types";
import { Store } from "../core/Store";
import { ActivityLog } from "../core/ActivityLog";
import { CaptchaGuard } from "../core/CaptchaGuard";
import { EventBus } from "../core/EventBus";
import { buildGameUrl } from "../core/ToolEngine";
import { ICONS } from "../ui/icons";
import { escapeHtml } from "../ui/escapeHtml";

interface AccountUtilitiesConfig extends Record<string, unknown> {
    sumProductionWarehouse: boolean;
    autoRecruitNobles: boolean;
    nobleIntervalSec: number;
    maxNoblesToQueue: number;
    savedGroupsJson: string;
}

const DEFAULTS: AccountUtilitiesConfig = {
    sumProductionWarehouse: true,
    autoRecruitNobles: false,
    nobleIntervalSec: 120,
    maxNoblesToQueue: 1,
    savedGroupsJson: ""
};

interface ProductionTotals {
    villages: number;
    wood: number;
    stone: number;
    iron: number;
    storageTotal: number;
}

/**
 * FASE 5 — Utilidades de Conta:
 * 1. Somar Recursos do Armazém (barra ao vivo injetada em Visão Geral > Produção)
 * 2. Recrutar Nobres automaticamente na Academia (`screen=snob`)
 * 3. Exportar / Importar Grupos de Aldeias em JSON
 */
export class AccountUtilitiesTool implements HubTool {
    public readonly id = "account-utilities";
    public readonly name = "Somar Armazéns & Nobres";
    public readonly shortDesc = "Soma total de recursos na Visão Produção, recrutamento automático de Nobres e backup de grupos.";
    public readonly infoBanner =
        "Em Visão Geral > Produção calcula automaticamente o total de Madeira, Argila e Ferro de toda a conta. Na Academia pode recrutar nobres automaticamente.";
    public readonly category = "utilidades" as const;
    public readonly screenLabel = "Produção / Academia";
    public readonly targetScreen = { screen: "overview_villages", mode: "prod" };
    public readonly accent = "#e5a93b";
    public readonly icon = ICONS.layers;

    private running = false;
    private lastNobleCheck = 0;
    private recruitedNobles = 0;
    private lastTotals: ProductionTotals | null = null;
    private groupsExportText = "";

    private getConfig(): AccountUtilitiesConfig {
        return Store.getToolConfig<AccountUtilitiesConfig>(this.id, DEFAULTS);
    }

    public matchesScreen(screen: string, mode: string): boolean {
        return (screen === "overview_villages" && (mode === "prod" || mode === "groups" || mode === "")) || screen === "snob";
    }

    public getSubTabs(): ToolSubTab[] {
        return [
            { id: "armazens", label: "Somar Armazéns", icon: ICONS.layers },
            { id: "nobres", label: "Recrutar Nobres", icon: ICONS.castle, badge: this.recruitedNobles || undefined },
            { id: "grupos", label: "Exportar Grupos", icon: ICONS.cloud }
        ];
    }

    public onEnable(): void {
        this.running = true;
        this.injectProductionSummary();
    }

    public onDisable(): void {
        this.running = false;
        document.getElementById("th-prod-sum-bar")?.remove();
    }

    public inPageMount(): void {
        this.injectProductionSummary();
    }

    public inPageUnmount(): void {
        document.getElementById("th-prod-sum-bar")?.remove();
    }

    public onTick(now: number): void {
        if (!this.running || CaptchaGuard.check()) return;
        const cfg = this.getConfig();
        const params = new URLSearchParams(window.location.search);
        const screen = params.get("screen") ?? "";

        if (screen === "overview_villages" && cfg.sumProductionWarehouse) {
            this.injectProductionSummary();
        }
        if (screen === "snob" && cfg.autoRecruitNobles && now - this.lastNobleCheck >= Math.max(30, cfg.nobleIntervalSec) * 1000) {
            this.lastNobleCheck = now;
            this.tryRecruitNoble(cfg);
        }
    }

    public executeNow(): void {
        const screen = new URLSearchParams(window.location.search).get("screen") ?? "";
        if (screen === "snob") this.tryRecruitNoble(this.getConfig());
        else this.injectProductionSummary();
    }

    private computeProductionTotals(): ProductionTotals | null {
        const table = document.getElementById("production_table");
        if (!table) return null;
        let villages = 0;
        let wood = 0;
        let stone = 0;
        let iron = 0;
        let storageTotal = 0;

        table.querySelectorAll<HTMLTableRowElement>("tbody tr.nowrap, tbody tr.row_a, tbody tr.row_b").forEach(row => {
            const w = Number(row.querySelector(".res.wood")?.textContent?.replace(/\D/g, "") ?? 0);
            const s = Number(row.querySelector(".res.stone")?.textContent?.replace(/\D/g, "") ?? 0);
            const i = Number(row.querySelector(".res.iron")?.textContent?.replace(/\D/g, "") ?? 0);
            if (w + s + i === 0 && !row.querySelector(".res.wood")) return;
            villages++;
            wood += w;
            stone += s;
            iron += i;
            const cells = Array.from(row.querySelectorAll("td"));
            const stCell = cells[4]?.textContent?.replace(/\D/g, "");
            if (stCell) storageTotal += Number(stCell);
        });

        if (villages === 0) return null;
        return { villages, wood, stone, iron, storageTotal };
    }

    private injectProductionSummary(): void {
        if (!this.getConfig().sumProductionWarehouse) return;
        const totals = this.computeProductionTotals();
        if (!totals) return;
        this.lastTotals = totals;

        const table = document.getElementById("production_table");
        if (!table || !table.parentElement) return;

        let bar = document.getElementById("th-prod-sum-bar");
        if (!bar) {
            bar = document.createElement("div");
            bar.id = "th-prod-sum-bar";
            bar.style.cssText = `
                display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;
                margin:8px 0;padding:10px 14px;border-radius:10px;
                background:#0e131e;border:1px solid rgba(229,169,59,0.4);color:#f3f6fb;
                font:600 12px/1.4 "Segoe UI",system-ui,sans-serif;
            `;
            table.parentElement.insertBefore(bar, table);
        }

        const totalAll = totals.wood + totals.stone + totals.iron;
        bar.innerHTML = `
            <span style="color:#f6ce74;font-weight:800">TRIBOS HUB · Soma de Armazéns (${totals.villages} aldeias)</span>
            <span style="font-family:Consolas,monospace">
                Madeira: <strong style="color:#d29756">${totals.wood.toLocaleString()}</strong> ·
                Argila: <strong style="color:#de7550">${totals.stone.toLocaleString()}</strong> ·
                Ferro: <strong style="color:#a8bbd0">${totals.iron.toLocaleString()}</strong> ·
                Total: <strong style="color:#2dd4bf">${totalAll.toLocaleString()}</strong>
            </span>
        `;
    }

    private tryRecruitNoble(cfg: AccountUtilitiesConfig): void {
        const trainBtn = document.querySelector<HTMLElement>(
            "#snob_train_form a.btn-recruit, a[href*='action=train'][href*='snob'], input[type='submit'][value*='Nobre']"
        );
        if (!trainBtn) return;
        const inQueue = document.querySelectorAll("#trainqueue_snob tr.sortable_row").length;
        if (inQueue >= Math.max(1, cfg.maxNoblesToQueue)) return;

        trainBtn.click();
        this.recruitedNobles++;
        ActivityLog.add(this.id, this.name, `Ordem de recrutamento de Nobre enviada (#${this.recruitedNobles}).`, "success");
        EventBus.emit("toast:show", { message: "Nobre colocado em recrutamento!", level: "success" });
    }

    private scanGroupsFromDom(): void {
        const items: Array<{ name: string; coords: string[] }> = [];
        const groupMap = new Map<string, string[]>();
        document.querySelectorAll<HTMLTableRowElement>("#group_assign_table tr").forEach(row => {
            const coord = row.textContent?.match(/\b\d{3}\|\d{3}\b/)?.[0];
            if (!coord) return;
            const grpCell = row.querySelector<HTMLElement>("td:nth-child(4)");
            const names = (grpCell?.textContent ?? "").split(";").map(s => s.trim()).filter(Boolean);
            for (const g of names) {
                const list = groupMap.get(g) ?? [];
                list.push(coord);
                groupMap.set(g, list);
            }
        });
        for (const [name, coords] of groupMap.entries()) {
            items.push({ name, coords });
        }
        this.groupsExportText = JSON.stringify(items, null, 2);
        Store.setToolConfig(this.id, { savedGroupsJson: this.groupsExportText });
        EventBus.emit("toast:show", {
            message: items.length > 0 ? `${items.length} grupo(s) exportado(s)!` : "Abre Visão Geral > Grupos para extrair os grupos.",
            level: items.length > 0 ? "success" : "warn"
        });
    }

    public getRuntimeInfo(): ToolRuntimeInfo {
        return {
            running: this.running,
            statusText: this.lastTotals
                ? `${this.lastTotals.villages} aldeias somadas`
                : this.running
                    ? "Ativo"
                    : "Desligado",
            canExecuteNow: true
        };
    }

    public renderTab(activeSubTab = "armazens"): string {
        const cfg = this.getConfig();
        if (activeSubTab === "nobres") {
            return `
                <div class="th-panel">
                    <div class="th-panel-title">Recrutar Nobres Automaticamente (Academia)</div>
                    <div class="th-form-grid">
                        <label class="th-field"><span>Intervalo de verificação (segundos)</span><input class="th-input th-mono" type="number" min="30" max="1800" data-cfg="nobleIntervalSec" value="${cfg.nobleIntervalSec}"></label>
                        <label class="th-field"><span>Máx. nobres simultâneos na fila</span><input class="th-input th-mono" type="number" min="1" max="5" data-cfg="maxNoblesToQueue" value="${cfg.maxNoblesToQueue}"></label>
                    </div>
                    <div class="th-check-row">
                        <label class="th-check"><input type="checkbox" data-cfg="autoRecruitNobles" ${cfg.autoRecruitNobles ? "checked" : ""}><span>Recrutar Nobres automaticamente quando estiver na Academia</span></label>
                    </div>
                    <div class="th-btn-row">
                        <button type="button" class="th-btn th-btn-primary" data-tool-action="recruit-noble">Recrutar Nobre agora</button>
                        <a class="th-btn th-btn-ghost" href="${escapeHtml(buildGameUrl("snob"))}">Abrir Academia</a>
                    </div>
                </div>
            `;
        }

        if (activeSubTab === "grupos") {
            const text = this.groupsExportText || cfg.savedGroupsJson;
            return `
                <div class="th-panel">
                    <div class="th-panel-title">Exportar / Guardar Grupos de Aldeias</div>
                    <p class="th-help">Abre <strong>Visão Geral &gt; Grupos</strong> e clica em <strong>Extrair grupos da tela</strong> para gerar um backup estruturado por coordenadas.</p>
                    <textarea class="th-textarea th-mono" rows="7" readonly>${escapeHtml(text || "Sem grupos extraídos ainda.")}</textarea>
                    <div class="th-btn-row">
                        <button type="button" class="th-btn th-btn-primary" data-tool-action="scan-groups">Extrair grupos da tela</button>
                        <button type="button" class="th-btn th-btn-ghost" data-tool-action="copy-groups">Copiar JSON</button>
                        <a class="th-btn th-btn-ghost" href="${escapeHtml(buildGameUrl("overview_villages", "groups"))}">Abrir Grupos</a>
                    </div>
                </div>
            `;
        }

        const t = this.lastTotals;
        return `
            <div class="th-panel">
                <div class="th-panel-title">Somar Recursos do Armazém (Visão Produção)</div>
                ${t ? `
                    <div class="th-kpi-row">
                        <div class="th-mini-stat"><span class="th-mini-label">Madeira Total (${t.villages} ald.)</span><strong class="th-mini-val th-mono" style="color:var(--th-wood)">${t.wood.toLocaleString()}</strong></div>
                        <div class="th-mini-stat"><span class="th-mini-label">Argila Total</span><strong class="th-mini-val th-mono" style="color:var(--th-clay)">${t.stone.toLocaleString()}</strong></div>
                        <div class="th-mini-stat"><span class="th-mini-label">Ferro Total</span><strong class="th-mini-val th-mono" style="color:var(--th-iron)">${t.iron.toLocaleString()}</strong></div>
                        <div class="th-mini-stat"><span class="th-mini-label">Total Combinado</span><strong class="th-mini-val th-mono" style="color:var(--th-accent-soft)">${(t.wood + t.stone + t.iron).toLocaleString()}</strong></div>
                    </div>
                ` : `<p class="th-muted">Abre <strong>Visão Geral &gt; Produção</strong> para somar os armazéns de toda a conta.</p>`}
                <div class="th-check-row">
                    <label class="th-check"><input type="checkbox" data-cfg="sumProductionWarehouse" ${cfg.sumProductionWarehouse ? "checked" : ""}><span>Injetar barra de soma total diretamente acima da tabela de Produção</span></label>
                </div>
                <div class="th-btn-row">
                    <button type="button" class="th-btn th-btn-primary" data-tool-action="sum-now">Atualizar soma agora</button>
                    <a class="th-btn th-btn-ghost" href="${escapeHtml(buildGameUrl("overview_villages", "prod"))}">Abrir Visão Produção</a>
                </div>
            </div>
        `;
    }

    public onAction(action: string): void {
        if (action === "sum-now") this.injectProductionSummary();
        else if (action === "recruit-noble") this.tryRecruitNoble(this.getConfig());
        else if (action === "scan-groups") this.scanGroupsFromDom();
        else if (action === "copy-groups") {
            const text = this.groupsExportText || this.getConfig().savedGroupsJson;
            if (text) {
                void navigator.clipboard?.writeText(text);
                EventBus.emit("toast:show", { message: "JSON de grupos copiado!", level: "success" });
            }
        }
    }

    public onChange(target: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement): void {
        const key = target.dataset.cfg;
        if (!key) return;
        const val = target instanceof HTMLInputElement && target.type === "checkbox"
            ? target.checked
            : Number(target.value);
        Store.setToolConfig(this.id, { [key]: val });
    }
}
