import { HubTool, ToolRuntimeInfo, ToolSubTab } from "../core/types";
import { Store } from "../core/Store";
import { ActivityLog } from "../core/ActivityLog";
import { ToolEngine } from "../core/ToolEngine";
import { ServerClock } from "../core/ServerClock";
import { EventBus } from "../core/EventBus";
import { TroopReservationLedger } from "../core/TroopReservationLedger";
import { WorldConfig } from "../game/WorldConfig";
import { PlaceDispatcher } from "../game/PlaceDispatcher";
import { FARM_UNIT_COLUMNS, UNIT_SPECS, UnitId, calcDistance, renderUnitIcon } from "../game/UnitDatabase";
import { GameData } from "../modules/game/GameData";
import { ICONS } from "../ui/icons";
import { escapeHtml } from "../ui/escapeHtml";

export interface PlayerFarmTarget {
    coord: string;
    playerName: string;
    enabled: boolean;
    presetId: string;
    lastSentAt: number | null;
    wallLevel: number;
    hadLoss: boolean;
    totalSent: number;
}

export interface PlayerAttackPreset {
    id: string;
    name: string;
    units: Partial<Record<UnitId, number>>;
}

interface WallPresetRow {
    level: number;
    axe: number;
    ram: number;
    spy: number;
}

const DEFAULT_PRESETS: PlayerAttackPreset[] = [
    { id: "light", name: "Leve", units: { light: 15, spy: 1 } },
    { id: "medium", name: "Médio", units: { axe: 120, light: 60, spy: 2 } },
    { id: "scout", name: "Espiar", units: { spy: 5 } }
];

const DEFAULT_WALL_ROWS: WallPresetRow[] = [
    { level: 1, axe: 30, ram: 4, spy: 1 },
    { level: 2, axe: 50, ram: 6, spy: 1 },
    { level: 3, axe: 80, ram: 8, spy: 1 },
    { level: 4, axe: 120, ram: 12, spy: 1 },
    { level: 5, axe: 180, ram: 18, spy: 1 }
];

interface FarmPlayersConfig extends Record<string, unknown> {
    targets: PlayerFarmTarget[];
    presets: PlayerAttackPreset[];
    defaultPresetId: string;
    homeReserve: Partial<Record<UnitId, number>>;
    repeatMode: "after_return" | "interval";
    intervalMin: number;
    pauseBetweenSec: number;
    attacksPerRound: number;
    skipOnLosses: boolean;
    respectNightBonus: boolean;
    nbStartHour: number;
    nbEndHour: number;
    wallBreakerEnabled: boolean;
    wallStartLevel: number;
    wallRows: WallPresetRow[];
}

const DEFAULTS: FarmPlayersConfig = {
    targets: [],
    presets: DEFAULT_PRESETS,
    defaultPresetId: "light",
    homeReserve: {},
    repeatMode: "after_return",
    intervalMin: 60,
    pauseBetweenSec: 5,
    attacksPerRound: 5,
    skipOnLosses: true,
    respectNightBonus: true,
    nbStartHour: 0,
    nbEndHour: 8,
    wallBreakerEnabled: true,
    wallStartLevel: 1,
    wallRows: DEFAULT_WALL_ROWS
};

function landsInNightBonus(arrivalTs: number, startHour: number, endHour: number): boolean {
    const h = new Date(arrivalTs).getHours();
    if (startHour === endHour) return false;
    if (startHour < endHour) return h >= startHour && h < endHour;
    return h >= startHour || h < endHour;
}

/**
 * FASE 3 — Farmar Jogadores:
 * Farm automático e contínuo de jogadores inativos/limpos com proteção de Bónus Noturno,
 * presets Leve/Médio/Espiar, reserva em casa e derrubar muralha por nível.
 */
export class FarmPlayersTool implements HubTool {
    public readonly id = "farm-players";
    public readonly name = "Farmar Jogadores";
    public readonly shortDesc = "Farma jogadores limpos em ciclo automático com respeito ao Bónus Noturno e muralha.";
    public readonly infoBanner =
        "Adiciona aldeias de jogadores limpos, escolhe o modelo de tropas (Leve/Médio/Espiar) e ativa o respeito ao Bónus Noturno para nunca bater durante a proteção noturna.";
    public readonly category = "ataque" as const;
    public readonly screenLabel = "Toda tela (via Praça)";
    public readonly targetScreen = { screen: "place" };
    public readonly accent = "#f43f5e";
    public readonly icon = ICONS.target;

    private running = false;
    private busy = false;
    private nextRunAt: number | null = null;
    private lastRunAt: number | null = null;
    private sentSession = 0;
    private statusText = "Pronto";

    private getConfig(): FarmPlayersConfig {
        const raw = Store.getToolConfig<FarmPlayersConfig>(this.id, DEFAULTS);
        return {
            ...DEFAULTS,
            ...raw,
            targets: Array.isArray(raw.targets) ? raw.targets : [],
            presets: Array.isArray(raw.presets) && raw.presets.length > 0 ? raw.presets : DEFAULT_PRESETS,
            homeReserve: { ...(raw.homeReserve ?? {}) },
            wallRows: Array.isArray(raw.wallRows) && raw.wallRows.length > 0 ? raw.wallRows : DEFAULT_WALL_ROWS
        };
    }

    public matchesScreen(): boolean {
        return true;
    }

    public getSubTabs(): ToolSubTab[] {
        const cfg = this.getConfig();
        return [
            { id: "alvos", label: "Alvos", icon: ICONS.target, badge: cfg.targets.length || undefined },
            { id: "config", label: "Configuração", icon: ICONS.sliders },
            { id: "tropas", label: "Tropas de Ataque", icon: ICONS.swords },
            { id: "relatorios", label: "Registo", icon: ICONS.list, badge: this.sentSession || undefined }
        ];
    }

    public onEnable(): void {
        this.running = true;
        this.nextRunAt = ServerClock.now() + 30_000;
        this.statusText = "A aguardar rodada";
    }

    public onDisable(): void {
        this.running = false;
        this.nextRunAt = null;
        this.statusText = "Desligado";
    }

    public onTick(now: number): void {
        if (!this.running || this.busy) return;
        if (this.nextRunAt !== null && now >= this.nextRunAt) {
            void this.runRound();
        }
    }

    public async executeNow(): Promise<void> {
        await this.runRound();
    }

    private findSlowestUnit(units: Partial<Record<UnitId, number>>): UnitId {
        let slowest: UnitId = "light";
        let maxBase = 0;
        for (const [u, qty] of Object.entries(units)) {
            const spec = UNIT_SPECS[u as UnitId];
            if ((qty ?? 0) > 0 && spec && spec.baseMinPerField > maxBase) {
                maxBase = spec.baseMinPerField;
                slowest = u as UnitId;
            }
        }
        return slowest;
    }

    private async dispatchTarget(target: PlayerFarmTarget, cfg: FarmPlayersConfig): Promise<boolean> {
        const rawHome = await PlaceDispatcher.fetchHomeUnits();
        const afterLedger =
            Store.load().respectTroopReservations && GameData.villageId
                ? (TroopReservationLedger.getAvailableAfterReservations(
                      GameData.villageId,
                      rawHome as Record<string, number>
                  ) as Partial<Record<UnitId, number>>)
                : rawHome;

        // Aplicar reserva em casa do módulo
        const avail: Partial<Record<UnitId, number>> = {};
        for (const u of FARM_UNIT_COLUMNS) {
            const homeQty = afterLedger[u] ?? 0;
            const res = Math.max(0, Math.floor(cfg.homeReserve[u] ?? 0));
            avail[u] = Math.max(0, homeQty - res);
        }

        // Escolher tropas: Derrubar Muralha ou Preset
        let units: Partial<Record<UnitId, number>> = {};
        if (cfg.wallBreakerEnabled && target.wallLevel >= cfg.wallStartLevel) {
            const row = cfg.wallRows.find(r => r.level === target.wallLevel) ?? cfg.wallRows[cfg.wallRows.length - 1];
            units = { axe: row.axe, ram: row.ram, spy: row.spy };
        } else {
            const preset = cfg.presets.find(p => p.id === target.presetId) ?? cfg.presets[0];
            units = { ...(preset?.units ?? {}) };
        }

        for (const [u, needed] of Object.entries(units)) {
            if ((needed ?? 0) > (avail[u as UnitId] ?? 0)) {
                ActivityLog.add(this.id, this.name, `Tropas insuficientes para ${target.coord} (respeitando reserva).`, "info");
                return false;
            }
        }

        const origin = GameData.villageCoord;
        const dist = origin ? calcDistance(origin, target.coord) : 0;
        const travelSec = dist > 0 ? WorldConfig.travelSeconds(this.findSlowestUnit(units), dist) : 0;
        const arrivalTs = ServerClock.now() + travelSec * 1000;

        if (cfg.respectNightBonus && landsInNightBonus(arrivalTs, cfg.nbStartHour, cfg.nbEndHour)) {
            ActivityLog.add(
                this.id,
                this.name,
                `Alvo ${target.coord} ignorado: chegada (${ServerClock.formatHm(arrivalTs)}) cairia no Bónus Noturno (${cfg.nbStartHour}h–${cfg.nbEndHour}h).`,
                "warn"
            );
            return false;
        }

        const res = await PlaceDispatcher.sendAttack(target.coord, units, {
            minDelayMs: Math.max(400, cfg.pauseBetweenSec * 1000),
            maxDelayMs: Math.max(600, cfg.pauseBetweenSec * 1000 + 800)
        });

        if (!res.ok) {
            ActivityLog.add(this.id, this.name, `Falha em ${target.coord}: ${res.error}`, "warn");
            return false;
        }

        const updatedTargets = cfg.targets.map(t =>
            t.coord === target.coord ? { ...t, lastSentAt: ServerClock.now(), totalSent: t.totalSent + 1 } : t
        );
        Store.setToolConfig(this.id, { targets: updatedTargets });
        this.sentSession++;
        ActivityLog.add(this.id, this.name, `Ataque enviado ao jogador ${target.playerName || target.coord} (${target.coord}).`, "success");
        return true;
    }

    private async runRound(): Promise<void> {
        if (this.busy) return;
        this.busy = true;
        this.statusText = "A farmar jogadores...";
        ToolEngine.notifyUpdate();

        try {
            const cfg = this.getConfig();
            const now = ServerClock.now();
            const origin = GameData.villageCoord;
            let sent = 0;

            for (const target of cfg.targets) {
                if (sent >= Math.max(1, cfg.attacksPerRound) || ToolEngine.isCaptchaDetected()) break;
                if (!target.enabled) continue;
                if (cfg.skipOnLosses && target.hadLoss) continue;

                // Verificar cooldown (Depois de voltar vs. Intervalo fixo)
                if (target.lastSentAt) {
                    const preset = cfg.presets.find(p => p.id === target.presetId) ?? cfg.presets[0];
                    const dist = origin ? calcDistance(origin, target.coord) : 0;
                    const roundTripMs = dist > 0
                        ? WorldConfig.travelSeconds(this.findSlowestUnit(preset?.units ?? {}), dist) * 2 * 1000
                        : cfg.intervalMin * 60_000;
                    const cooldownMs = cfg.repeatMode === "after_return" ? roundTripMs : cfg.intervalMin * 60_000;
                    if (now - target.lastSentAt < cooldownMs) continue;
                }

                const ok = await this.dispatchTarget(target, this.getConfig());
                if (ok) sent++;
            }

            this.lastRunAt = ServerClock.now();
            this.nextRunAt = this.running ? ServerClock.now() + Math.max(5, cfg.intervalMin) * 60_000 : null;
            this.statusText = this.running ? `Última rodada: ${sent} enviado(s)` : "Concluído";
            EventBus.emit("toast:show", { message: `Farmar Jogadores: ${sent} ataque(s) enviado(s).`, level: sent > 0 ? "success" : "info" });
        } finally {
            this.busy = false;
            ToolEngine.notifyUpdate();
        }
    }

    public getRuntimeInfo(): ToolRuntimeInfo {
        const cfg = this.getConfig();
        const cd = this.running && this.nextRunAt ? Math.max(0, Math.round((this.nextRunAt - ServerClock.now()) / 1000)) : null;
        return {
            running: this.running,
            statusText: this.running ? this.statusText : "Desligado",
            badge: this.sentSession || undefined,
            countdownSec: cd,
            intervalSec: Math.max(5, cfg.intervalMin) * 60,
            lastRunAt: this.lastRunAt,
            canExecuteNow: true
        };
    }

    public renderTab(activeSubTab = "alvos"): string {
        if (activeSubTab === "config") return this.renderConfigTab();
        if (activeSubTab === "tropas") return this.renderPresetsTab();
        if (activeSubTab === "relatorios") return this.renderLogTab();
        return this.renderTargetsTab();
    }

    private renderTargetsTab(): string {
        const cfg = this.getConfig();
        const origin = GameData.villageCoord;
        const rows = cfg.targets.map(t => {
            const dist = origin ? calcDistance(origin, t.coord) : null;
            const preset = cfg.presets.find(p => p.id === t.presetId) ?? cfg.presets[0];
            const travelSec = dist ? WorldConfig.travelSeconds(this.findSlowestUnit(preset?.units ?? {}), dist) : 0;
            const arrivalTs = ServerClock.now() + travelSec * 1000;
            const hitsNb = cfg.respectNightBonus && landsInNightBonus(arrivalTs, cfg.nbStartHour, cfg.nbEndHour);

            return `
                <tr>
                    <td><input type="checkbox" data-toggle-target="${escapeHtml(t.coord)}" ${t.enabled ? "checked" : ""}></td>
                    <td class="th-mono"><strong>${escapeHtml(t.coord)}</strong></td>
                    <td>${escapeHtml(t.playerName || "—")}</td>
                    <td class="th-num th-mono">${dist !== null ? `${dist.toFixed(1)}c` : "—"}</td>
                    <td>
                        <select class="th-input" style="padding:3px 6px;font-size:11px" data-target-preset="${escapeHtml(t.coord)}">
                            ${cfg.presets.map(p => `<option value="${escapeHtml(p.id)}" ${t.presetId === p.id ? "selected" : ""}>${escapeHtml(p.name)}</option>`).join("")}
                        </select>
                    </td>
                    <td>${hitsNb ? `<span class="th-badge th-badge-amber">Chega em NB</span>` : `<span class="th-badge th-badge-green">Livre (${ServerClock.formatHm(arrivalTs)})</span>`}</td>
                    <td class="th-num th-mono">${t.totalSent}</td>
                    <td class="th-num">
                        <div class="th-row-actions">
                            <button type="button" class="th-btn th-btn-primary th-btn-xs" data-tool-action="send-one" data-coord="${escapeHtml(t.coord)}">Atacar</button>
                            <button type="button" class="th-icon-btn" style="width:24px;height:24px" data-tool-action="del-target" data-coord="${escapeHtml(t.coord)}">${ICONS.close}</button>
                        </div>
                    </td>
                </tr>
            `;
        }).join("");

        return `
            <div class="th-panel">
                <div class="th-panel-title">Adicionar Alvos (Jogadores Limpos)</div>
                <div class="th-form-grid">
                    <label class="th-field">
                        <span>Coordenadas (ex.: 505|482 507|484)</span>
                        <input class="th-input th-mono" type="text" data-fp-coords placeholder="505|482 507|484">
                    </label>
                    <label class="th-field">
                        <span>Nome do jogador (opcional)</span>
                        <input class="th-input" type="text" data-fp-name placeholder="Ex.: Inimigo123">
                    </label>
                </div>
                <div class="th-btn-row">
                    <button type="button" class="th-btn th-btn-primary" data-tool-action="add-targets">+ Adicionar alvos</button>
                    <button type="button" class="th-btn th-btn-ghost" data-tool-action="run-now">Executar rodada agora</button>
                </div>
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Alvos Configurados (${cfg.targets.length})</div>
                ${cfg.targets.length === 0
                    ? `<p class="th-muted">Nenhum jogador adicionado ainda. Cola as coordenadas acima.</p>`
                    : `<div class="th-table-wrap"><table class="th-table">
                        <thead><tr><th></th><th>Coord</th><th>Jogador</th><th class="th-num">Dist.</th><th>Modelo</th><th>Bónus Noturno</th><th class="th-num">Envios</th><th></th></tr></thead>
                        <tbody>${rows}</tbody>
                       </table></div>`}
            </div>
        `;
    }

    private renderConfigTab(): string {
        const cfg = this.getConfig();
        return `
            <div class="th-panel">
                <div class="th-panel-title">Cadência, Bónus Noturno &amp; Reserva em Casa</div>
                <div class="th-form-grid th-grid-3">
                    <label class="th-field">
                        <span>Repetir quando</span>
                        <select class="th-input" data-cfg="repeatMode">
                            <option value="after_return" ${cfg.repeatMode === "after_return" ? "selected" : ""}>Depois das tropas voltarem</option>
                            <option value="interval" ${cfg.repeatMode === "interval" ? "selected" : ""}>Intervalo fixo (minutos)</option>
                        </select>
                    </label>
                    <label class="th-field"><span>Minutos padrão</span><input class="th-input th-mono" type="number" min="5" max="720" data-cfg="intervalMin" value="${cfg.intervalMin}"></label>
                    <label class="th-field"><span>Ataques por rodada</span><input class="th-input th-mono" type="number" min="1" max="50" data-cfg="attacksPerRound" value="${cfg.attacksPerRound}"></label>
                    <label class="th-field"><span>Pausa entre envios (s)</span><input class="th-input th-mono" type="number" min="1" max="60" data-cfg="pauseBetweenSec" value="${cfg.pauseBetweenSec}"></label>
                    <label class="th-field"><span>Bónus Noturno — Início (0–23h)</span><input class="th-input th-mono" type="number" min="0" max="23" data-cfg="nbStartHour" value="${cfg.nbStartHour}"></label>
                    <label class="th-field"><span>Bónus Noturno — Fim (0–23h)</span><input class="th-input th-mono" type="number" min="0" max="23" data-cfg="nbEndHour" value="${cfg.nbEndHour}"></label>
                </div>
                <div class="th-check-row">
                    <label class="th-check"><input type="checkbox" data-cfg="respectNightBonus" ${cfg.respectNightBonus ? "checked" : ""}><span>Respeitar o Bónus Noturno (nunca atacar se a chegada cair dentro da janela NB)</span></label>
                    <label class="th-check"><input type="checkbox" data-cfg="skipOnLosses" ${cfg.skipOnLosses ? "checked" : ""}><span>Pular alvo automaticamente quando houver perdas</span></label>
                    <label class="th-check"><input type="checkbox" data-cfg="wallBreakerEnabled" ${cfg.wallBreakerEnabled ? "checked" : ""}><span>Derrubar muralha automaticamente quando detetada</span></label>
                </div>

                <div class="th-divider"></div>
                <div class="th-panel-title">O que fica sempre em casa (Reserva por Unidade)</div>
                <div class="th-table-wrap">
                    <table class="th-table">
                        <thead><tr>${FARM_UNIT_COLUMNS.map(u => `<th class="th-center">${renderUnitIcon(u, 18)}</th>`).join("")}</tr></thead>
                        <tbody><tr>${FARM_UNIT_COLUMNS.map(u => `<td class="th-center"><input class="th-unit-input" type="number" min="0" data-fp-reserve="${u}" value="${cfg.homeReserve[u] ?? 0}"></td>`).join("")}</tr></tbody>
                    </table>
                </div>
            </div>
        `;
    }

    private renderPresetsTab(): string {
        const cfg = this.getConfig();
        return `
            <div class="th-panel">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
                    <div class="th-panel-title" style="margin:0">Modelos de Tropas de Ataque (${cfg.presets.length})</div>
                    <div style="display:flex;gap:6px">
                        <button type="button" class="th-btn th-btn-primary th-btn-xs" data-tool-action="add-preset">+ Criar modelo</button>
                        <button type="button" class="th-btn th-btn-ghost th-btn-xs" data-tool-action="reset-presets">Restaurar Leve, Médio e Espiar</button>
                    </div>
                </div>
                ${cfg.presets.map((p, idx) => `
                    <div class="th-panel" style="margin-bottom:10px;background:rgba(5,7,12,0.45)">
                        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
                            <strong>${escapeHtml(p.name)}</strong>
                            ${cfg.presets.length > 1 ? `<button type="button" class="th-btn th-btn-ghost th-btn-xs" data-tool-action="del-preset" data-idx="${idx}">Excluir</button>` : ""}
                        </div>
                        <div class="th-table-wrap">
                            <table class="th-table">
                                <thead><tr>${FARM_UNIT_COLUMNS.map(u => `<th class="th-center">${renderUnitIcon(u, 16)}</th>`).join("")}</tr></thead>
                                <tbody><tr>${FARM_UNIT_COLUMNS.map(u => `<td class="th-center"><input class="th-unit-input" type="number" min="0" data-preset-unit="${idx}:${u}" value="${p.units[u] ?? 0}"></td>`).join("")}</tr></tbody>
                            </table>
                        </div>
                    </div>
                `).join("")}
            </div>
        `;
    }

    private renderLogTab(): string {
        const logs = ActivityLog.getAll(this.id);
        return `
            <div class="th-panel">
                <div class="th-panel-title">Atividade de Farmar Jogadores (${logs.length})</div>
                ${logs.length === 0
                    ? `<p class="th-muted">Sem atividade registada ainda.</p>`
                    : logs.slice(0, 50).map(l => `
                        <div class="th-log-row">
                            <span class="th-log-time">${ServerClock.formatMs(l.timestamp).slice(0, 8)}</span>
                            <span>${escapeHtml(l.message)}</span>
                        </div>
                    `).join("")}
            </div>
        `;
    }

    public async onAction(action: string, target: HTMLElement, container: HTMLElement): Promise<void> {
        const cfg = this.getConfig();
        if (action === "add-targets") {
            const rawCoords = container.querySelector<HTMLInputElement>("[data-fp-coords]")?.value ?? "";
            const name = container.querySelector<HTMLInputElement>("[data-fp-name]")?.value.trim() ?? "";
            const coords = Array.from(new Set(rawCoords.match(/\b\d{3}\|\d{3}\b/g) ?? []));
            if (!coords.length) {
                EventBus.emit("toast:show", { message: "Indica pelo menos uma coordenada XXX|YYY.", level: "warn" });
                return;
            }
            const existing = new Set(cfg.targets.map(t => t.coord));
            const added: PlayerFarmTarget[] = coords
                .filter(c => !existing.has(c))
                .map(c => ({
                    coord: c,
                    playerName: name,
                    enabled: true,
                    presetId: cfg.defaultPresetId,
                    lastSentAt: null,
                    wallLevel: 0,
                    hadLoss: false,
                    totalSent: 0
                }));
            Store.setToolConfig(this.id, { targets: [...cfg.targets, ...added] });
            EventBus.emit("toast:show", { message: `${added.length} alvo(s) adicionado(s)!`, level: "success" });
        } else if (action === "del-target" && target.dataset.coord) {
            Store.setToolConfig(this.id, { targets: cfg.targets.filter(t => t.coord !== target.dataset.coord) });
        } else if (action === "send-one" && target.dataset.coord) {
            const t = cfg.targets.find(x => x.coord === target.dataset.coord);
            if (t) await this.dispatchTarget(t, cfg);
        } else if (action === "run-now") {
            await this.runRound();
        } else if (action === "add-preset") {
            const next: PlayerAttackPreset = {
                id: `pr_${Date.now().toString(36)}`,
                name: `Modelo ${cfg.presets.length + 1}`,
                units: { light: 25, spy: 1 }
            };
            Store.setToolConfig(this.id, { presets: [...cfg.presets, next] });
        } else if (action === "del-preset") {
            const idx = Number(target.dataset.idx);
            if (Number.isInteger(idx) && cfg.presets.length > 1) {
                Store.setToolConfig(this.id, { presets: cfg.presets.filter((_, i) => i !== idx) });
            }
        } else if (action === "reset-presets") {
            Store.setToolConfig(this.id, { presets: DEFAULT_PRESETS });
        }
    }

    public onChange(target: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement): void {
        const cfg = this.getConfig();
        if (target.dataset.toggleTarget && target instanceof HTMLInputElement) {
            const coord = target.dataset.toggleTarget;
            Store.setToolConfig(this.id, {
                targets: cfg.targets.map(t => (t.coord === coord ? { ...t, enabled: target.checked } : t))
            });
            return;
        }
        if (target.dataset.targetPreset) {
            const coord = target.dataset.targetPreset;
            Store.setToolConfig(this.id, {
                targets: cfg.targets.map(t => (t.coord === coord ? { ...t, presetId: target.value } : t))
            });
            return;
        }
        if (target.dataset.fpReserve) {
            const u = target.dataset.fpReserve as UnitId;
            Store.setToolConfig(this.id, {
                homeReserve: { ...cfg.homeReserve, [u]: Math.max(0, Math.floor(Number(target.value) || 0)) }
            });
            return;
        }
        if (target.dataset.presetUnit) {
            const [idxStr, u] = target.dataset.presetUnit.split(":");
            const idx = Number(idxStr);
            const qty = Math.max(0, Math.floor(Number(target.value) || 0));
            const presets = cfg.presets.map((p, i) =>
                i === idx ? { ...p, units: { ...p.units, [u]: qty } } : p
            );
            Store.setToolConfig(this.id, { presets });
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
