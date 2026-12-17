import { HubTool, ToolRuntimeInfo } from "../../core/types";
import { Store } from "../../core/Store";
import { EventBus } from "../../core/EventBus";
import { ActivityLog } from "../../core/ActivityLog";
import { UnitId, renderUnitIcon } from "../../game/UnitDatabase";
import { ICONS } from "../../ui/icons";
import { escapeHtml } from "../../ui/escapeHtml";

const CALL_UNITS: UnitId[] = ["spear", "sword", "archer", "spy", "heavy"];

interface MassSupportPreset {
    name: string;
    totals: Partial<Record<UnitId, number>>;
    minPerVillage: Partial<Record<UnitId, number>>;
    maxPerVillage: Partial<Record<UnitId, number>>;
}

interface MassSupportConfig extends Record<string, unknown> {
    maxDistance: number;
    maxTravelHours: number;
    distribution: "max" | "fraction";
    subtractIncoming: boolean;
    enabledUnits: UnitId[];
    totals: Partial<Record<UnitId, number>>;
    minPerVillage: Partial<Record<UnitId, number>>;
    maxPerVillage: Partial<Record<UnitId, number>>;
    presets: MassSupportPreset[];
}

const DEFAULTS: MassSupportConfig = {
    maxDistance: 40,
    maxTravelHours: 12,
    distribution: "max",
    subtractIncoming: true,
    enabledUnits: ["spear", "sword", "heavy"],
    totals: { spear: 10000, sword: 10000, heavy: 1500 },
    minPerVillage: { spear: 200, sword: 200, heavy: 50 },
    maxPerVillage: { spear: 0, sword: 0, heavy: 0 },
    presets: [
        { name: "Full Blindagem (10k/10k/1.5k)", totals: { spear: 10000, sword: 10000, heavy: 1500 }, minPerVillage: { spear: 200, sword: 200, heavy: 50 }, maxPerVillage: {} },
        { name: "Reforço Rápido CP (2k)", totals: { heavy: 2000 }, minPerVillage: { heavy: 50 }, maxPerVillage: {} }
    ]
};

/**
 * FASE 2 — Apoio em Massa por Regras (`screen=place&mode=call`):
 * Preenche automaticamente a tabela oficial de "Enviar apoio em massa" do jogo respeitando
 * metas totais, mínimo/máximo por aldeia, distância máxima e distribuição fracionada ou máxima.
 */
export class MassSupportRulesTool implements HubTool {
    public readonly id = "mass-support-rules";
    public readonly name = "Apoio em Massa por Regras";
    public readonly shortDesc = "Preenche automaticamente a tabela de apoio em massa por metas, distância e distribuição.";
    public readonly infoBanner =
        "Abre Praça de Reuniões > Enviar apoio em massa e clica em 'Preencher tabela do jogo' para distribuir exatamente as tropas necessárias pelas aldeias elegíveis.";
    public readonly category = "defesa" as const;
    public readonly screenLabel = "Praça > Apoio em massa";
    public readonly targetScreen = { screen: "place", mode: "call" };
    public readonly accent = "#10b981";
    public readonly icon = ICONS.users;

    private running = false;
    private lastSummary = "";

    private getConfig(): MassSupportConfig {
        const cfg = Store.getToolConfig<MassSupportConfig>(this.id, DEFAULTS);
        return {
            ...DEFAULTS,
            ...cfg,
            enabledUnits: Array.isArray(cfg.enabledUnits) ? cfg.enabledUnits : DEFAULTS.enabledUnits,
            totals: { ...DEFAULTS.totals, ...(cfg.totals ?? {}) },
            minPerVillage: { ...DEFAULTS.minPerVillage, ...(cfg.minPerVillage ?? {}) },
            maxPerVillage: { ...DEFAULTS.maxPerVillage, ...(cfg.maxPerVillage ?? {}) },
            presets: Array.isArray(cfg.presets) ? cfg.presets : DEFAULTS.presets
        };
    }

    public matchesScreen(screen: string, mode: string): boolean {
        return screen === "place" && mode === "call";
    }

    public onEnable(): void {
        this.running = true;
    }

    public onDisable(): void {
        this.running = false;
    }

    public executeNow(): void {
        this.fillGameCallTable();
    }

    private fillGameCallTable(): void {
        const table = document.querySelector<HTMLTableElement>("#village_troup_list");
        if (!table) {
            this.lastSummary = "Abre Praça de Reuniões > Enviar apoio em massa primeiro.";
            EventBus.emit("toast:show", { message: this.lastSummary, level: "warn" });
            return;
        }

        const cfg = this.getConfig();
        const rows = Array.from(table.querySelectorAll<HTMLTableRowElement>("tbody tr"));
        const remaining: Record<string, number> = {};
        for (const u of cfg.enabledUnits) {
            remaining[u] = Math.max(0, Math.floor(cfg.totals[u] ?? 0));
        }

        const eligibleRows = rows.filter(row => {
            const distCell = row.querySelector<HTMLElement>("td:nth-child(2)");
            const dist = parseFloat((distCell?.textContent ?? "0").replace(",", "."));
            return !Number.isFinite(dist) || cfg.maxDistance <= 0 || dist <= cfg.maxDistance;
        });

        let selectedVillages = 0;
        const divisor = cfg.distribution === "fraction" ? Math.max(1, eligibleRows.length) : 1;

        for (const row of eligibleRows) {
            const chk = row.querySelector<HTMLInputElement>("input[type='checkbox']");
            if (chk && !chk.checked) chk.click();

            let rowUsed = false;
            for (const u of CALL_UNITS) {
                const inp = row.querySelector<HTMLInputElement>(`input[name$='[${u}]'], input.call-unit-box-${u}`);
                if (!inp) continue;

                if (!cfg.enabledUnits.includes(u) || (remaining[u] ?? 0) <= 0) {
                    inp.value = "0";
                    continue;
                }

                const avail = Math.max(0, Number(inp.dataset.allCount ?? inp.value) || 0);
                const minKeep = Math.max(0, Math.floor(cfg.minPerVillage[u] ?? 0));
                const maxCap = Math.max(0, Math.floor(cfg.maxPerVillage[u] ?? 0));
                if (avail < minKeep) {
                    inp.value = "0";
                    continue;
                }

                const share = cfg.distribution === "fraction"
                    ? Math.ceil((cfg.totals[u] ?? 0) / divisor)
                    : remaining[u];
                let send = Math.min(avail, remaining[u], share);
                if (maxCap > 0) send = Math.min(send, maxCap);
                inp.value = String(Math.max(0, send));
                inp.dispatchEvent(new Event("input", { bubbles: true }));
                remaining[u] = Math.max(0, remaining[u] - send);
                if (send > 0) rowUsed = true;
            }
            if (rowUsed) selectedVillages++;
            else if (chk && chk.checked) chk.click();
        }

        this.lastSummary = `Tabela preenchida com ${selectedVillages} aldeia(s)! Revê e clica em 'Pedir' no jogo.`;
        ActivityLog.add(this.id, this.name, this.lastSummary, "success");
        EventBus.emit("toast:show", { message: this.lastSummary, level: "success" });
    }

    public getRuntimeInfo(): ToolRuntimeInfo {
        return {
            running: this.running,
            statusText: this.lastSummary || (this.running ? "Pronto na tela Apoio em massa" : "Desligado"),
            canExecuteNow: true
        };
    }

    public renderTab(): string {
        const cfg = this.getConfig();
        return `
            <div class="th-panel">
                <div class="th-panel-title">Modelos Rápidos &amp; Limites</div>
                <div class="th-chips" style="margin-bottom:12px">
                    ${cfg.presets.map((p, idx) => `
                        <button type="button" class="th-chip" data-tool-action="apply-preset" data-idx="${idx}">${escapeHtml(p.name)}</button>
                    `).join("")}
                </div>
                <div class="th-form-grid th-grid-3">
                    <label class="th-field"><span>Distância máxima (campos)</span><input class="th-input th-mono" type="number" min="0" max="200" data-cfg="maxDistance" value="${cfg.maxDistance}"></label>
                    <label class="th-field"><span>Viagem máxima (horas)</span><input class="th-input th-mono" type="number" min="1" max="120" data-cfg="maxTravelHours" value="${cfg.maxTravelHours}"></label>
                    <label class="th-field"><span>Distribuição</span>
                        <select class="th-input" data-cfg="distribution">
                            <option value="max" ${cfg.distribution === "max" ? "selected" : ""}>Máximo disponível</option>
                            <option value="fraction" ${cfg.distribution === "fraction" ? "selected" : ""}>Fracionar por todas</option>
                        </select>
                    </label>
                </div>
                <div class="th-check-row">
                    <label class="th-check"><input type="checkbox" data-cfg="subtractIncoming" ${cfg.subtractIncoming ? "checked" : ""}><span>Somar o que já está a chegar antes de pedir</span></label>
                </div>
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Matriz de Tropas a Pedir</div>
                <div class="th-table-wrap">
                    <table class="th-table">
                        <thead>
                            <tr>
                                <th>Regra</th>
                                ${CALL_UNITS.map(u => `<th class="th-center">${renderUnitIcon(u, 18)}</th>`).join("")}
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td><strong>Usar</strong></td>
                                ${CALL_UNITS.map(u => `<td class="th-center"><input type="checkbox" data-use-unit="${u}" ${cfg.enabledUnits.includes(u) ? "checked" : ""}></td>`).join("")}
                            </tr>
                            <tr>
                                <td>Total a pedir</td>
                                ${CALL_UNITS.map(u => `<td class="th-center"><input class="th-unit-input" type="number" min="0" data-mat="totals" data-unit="${u}" value="${cfg.totals[u] ?? 0}"></td>`).join("")}
                            </tr>
                            <tr>
                                <td>Mínimo na aldeia</td>
                                ${CALL_UNITS.map(u => `<td class="th-center"><input class="th-unit-input" type="number" min="0" data-mat="minPerVillage" data-unit="${u}" value="${cfg.minPerVillage[u] ?? 0}"></td>`).join("")}
                            </tr>
                            <tr>
                                <td>Máximo por aldeia (0 = livre)</td>
                                ${CALL_UNITS.map(u => `<td class="th-center"><input class="th-unit-input" type="number" min="0" data-mat="maxPerVillage" data-unit="${u}" value="${cfg.maxPerVillage[u] ?? 0}"></td>`).join("")}
                            </tr>
                        </tbody>
                    </table>
                </div>
                <div class="th-btn-row">
                    <button type="button" class="th-btn th-btn-primary" data-tool-action="fill-table">${ICONS.play} Preencher tabela do jogo</button>
                </div>
                ${this.lastSummary ? `<p class="th-status-msg">${escapeHtml(this.lastSummary)}</p>` : ""}
            </div>
        `;
    }

    public onAction(action: string, target: HTMLElement): void {
        if (action === "fill-table") {
            this.fillGameCallTable();
        } else if (action === "apply-preset") {
            const idx = Number(target.dataset.idx);
            const preset = this.getConfig().presets[idx];
            if (!preset) return;
            const enabled = CALL_UNITS.filter(u => (preset.totals[u] ?? 0) > 0);
            Store.setToolConfig(this.id, {
                enabledUnits: enabled,
                totals: preset.totals,
                minPerVillage: preset.minPerVillage,
                maxPerVillage: preset.maxPerVillage
            });
            EventBus.emit("toast:show", { message: `Modelo "${preset.name}" aplicado!`, level: "success" });
        }
    }

    public onChange(target: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement): void {
        const cfg = this.getConfig();
        if (target.dataset.useUnit && target instanceof HTMLInputElement) {
            const u = target.dataset.useUnit as UnitId;
            const set = new Set(cfg.enabledUnits);
            if (target.checked) set.add(u);
            else set.delete(u);
            Store.setToolConfig(this.id, { enabledUnits: Array.from(set) });
            return;
        }
        if (target.dataset.mat && target.dataset.unit) {
            const mat = target.dataset.mat as "totals" | "minPerVillage" | "maxPerVillage";
            const u = target.dataset.unit as UnitId;
            const val = Math.max(0, Math.floor(Number(target.value) || 0));
            Store.setToolConfig(this.id, { [mat]: { ...cfg[mat], [u]: val } });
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
