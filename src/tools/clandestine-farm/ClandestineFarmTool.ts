import { HubTool, ToolRuntimeInfo, ToolSubTab } from "../../core/types";
import { Store } from "../../core/Store";
import { ActivityLog } from "../../core/ActivityLog";
import { ToolEngine } from "../../core/ToolEngine";
import { EventBus } from "../../core/EventBus";
import { ServerClock } from "../../core/ServerClock";
import { TroopReservationLedger } from "../../core/TroopReservationLedger";
import { HubDB, BarbRecord } from "../../storage/HubDB";
import { GameData } from "../../modules/game/GameData";
import { WorldConfig } from "../../game/WorldConfig";
import {
    FARM_UNIT_COLUMNS,
    SMART_C_UNITS,
    UnitId,
    calcCarryAndPop,
    calcDistance,
    renderUnitIcon
} from "../../game/UnitDatabase";
import { ReportParser } from "../../game/ReportParser";
import { PlaceDispatcher } from "../../game/PlaceDispatcher";
import {
    UnitCountMap,
    applyFakeLimitAdjustment,
    calculateSmartModelC,
    calculateSpeedAttack,
    hasEnoughHomeUnits
} from "./FarmCalculator";
import {
    DEFAULT_WALL_BREAKER_CONFIG,
    WallBreakerConfig,
    formatWallBreakerSummary,
    getWallBreakerUnits
} from "./WallBreaker";
import { ICONS } from "../../ui/icons";
import { escapeHtml } from "../../ui/escapeHtml";

interface ClandestineFarmConfig extends Record<string, unknown> {
    sendMode: "models" | "speed";
    modelA: UnitCountMap;
    modelB: UnitCountMap;
    speedCaps: UnitCountMap;
    speedMins: UnitCountMap;
    radiusFields: number;
    attacksPerTarget: number;
    skipEmptyEnabled: boolean;
    skipEmptyHours: number;
    modelCEnabled: boolean;
    modelCUnits: UnitId[];
    modelCMarginPct: number;
    readReportsEachRound: boolean;
    fullLootSendB: boolean;
    includeTotalLosses: boolean;
    wallBreaker: WallBreakerConfig;
    autoFakeLimit: boolean;
    roundIntervalMin: number;
    minDelayMs: number;
    maxDelayMs: number;
    maxAttacksPerRound: number;
}

const DEFAULTS: ClandestineFarmConfig = {
    sendMode: "models",
    modelA: { spear: 0, sword: 0, axe: 0, spy: 0, light: 2, heavy: 0, ram: 0, catapult: 0 },
    modelB: { spear: 5, sword: 5, axe: 0, spy: 0, light: 3, heavy: 0, ram: 0, catapult: 0 },
    speedCaps: { spear: 25, sword: 25, axe: 50, spy: 1, light: 20, heavy: 10, ram: 0, catapult: 0 },
    speedMins: { spear: 0, sword: 0, axe: 0, spy: 0, light: 2, heavy: 0, ram: 0, catapult: 0 },
    radiusFields: 15,
    attacksPerTarget: 1,
    skipEmptyEnabled: true,
    skipEmptyHours: 1,
    modelCEnabled: false,
    modelCUnits: ["light", "spear", "sword", "axe"],
    modelCMarginPct: 10,
    readReportsEachRound: true,
    fullLootSendB: true,
    includeTotalLosses: false,
    wallBreaker: DEFAULT_WALL_BREAKER_CONFIG,
    autoFakeLimit: true,
    roundIntervalMin: 10,
    minDelayMs: 360,
    maxDelayMs: 720,
    maxAttacksPerRound: 25
};

/**
 * FASE 4 — Assistente de Saque Clandestino (para mundos sem AS, ex.: Clássico PTC1).
 * Envia ataques normais via Praça de Reuniões, com modelos A/B/C, modo Speed,
 * derrubar muralha automático por nível, limite de fake e atalhos de teclado A/B/C.
 */
export class ClandestineFarmTool implements HubTool {
    public readonly id = "clandestine-farm";
    public readonly name = "Assistente de saque clandestino";
    public readonly shortDesc = "Farm completo via Praça de Reuniões para mundos sem Assistente de Saque (Clássico).";
    public readonly infoBanner =
        "O assistente de saque do jogo para mundos que não têm o dele (Clássico PTC1, por exemplo): modelos A, B e C, modo Speed, derrubar muralha e ajuste pelo limite de fake. Na aba Lista podes usar as teclas A, B e C para envio manual rápido.";
    public readonly category = "inicio" as const;
    public readonly screenLabel = "Toda tela (via Praça)";
    public readonly targetScreen = { screen: "place" };
    public readonly accent = "#e11d48";
    public readonly icon = ICONS.wheat;

    private running = false;
    private roundBusy = false;
    private nextRunAt: number | null = null;
    private lastRunAt: number | null = null;
    private lastRoundSent = 0;
    private totalSentSession = 0;
    private statusText = "Pronto";
    private barbsCache: BarbRecord[] = [];
    private selectedBarbCoord = "";
    private editingWalls = false;
    private importMsg = "";
    private loadedBarbs = false;

    private getConfig(): ClandestineFarmConfig {
        const raw = Store.getToolConfig<ClandestineFarmConfig>(this.id, DEFAULTS);
        return {
            ...DEFAULTS,
            ...raw,
            modelA: { ...DEFAULTS.modelA, ...(raw.modelA ?? {}) },
            modelB: { ...DEFAULTS.modelB, ...(raw.modelB ?? {}) },
            speedCaps: { ...DEFAULTS.speedCaps, ...(raw.speedCaps ?? {}) },
            speedMins: { ...DEFAULTS.speedMins, ...(raw.speedMins ?? {}) },
            modelCUnits: Array.isArray(raw.modelCUnits) ? raw.modelCUnits : DEFAULTS.modelCUnits,
            wallBreaker: {
                ...DEFAULT_WALL_BREAKER_CONFIG,
                ...(raw.wallBreaker ?? {}),
                presets: Array.isArray(raw.wallBreaker?.presets)
                    ? raw.wallBreaker.presets
                    : DEFAULT_WALL_BREAKER_CONFIG.presets
            }
        };
    }

    private async ensureBarbsLoaded(): Promise<void> {
        if (this.loadedBarbs) return;
        this.loadedBarbs = true;
        this.barbsCache = await HubDB.getBarbs(Store.getScope());
        this.sortBarbsByDistance();
        ToolEngine.notifyUpdate();
    }

    private sortBarbsByDistance(): void {
        const origin = GameData.villageCoord;
        if (!origin) return;
        this.barbsCache.sort((a, b) => calcDistance(origin, a.coord) - calcDistance(origin, b.coord));
    }

    public matchesScreen(): boolean {
        return true;
    }

    public getSubTabs(): ToolSubTab[] {
        const logCount = ActivityLog.getAll(this.id).length;
        return [
            { id: "como-enviar", label: "Como enviar", icon: ICONS.send },
            { id: "rodada", label: "Rodada", icon: ICONS.clock },
            { id: "lista", label: "Lista", icon: ICONS.list, badge: this.barbsCache.length || undefined },
            { id: "atividade", label: "Atividade", icon: ICONS.activity, badge: logCount || undefined }
        ];
    }

    public onEnable(): void {
        this.running = true;
        void this.ensureBarbsLoaded();
        const cfg = this.getConfig();
        this.nextRunAt = ServerClock.now() + Math.max(1, cfg.roundIntervalMin) * 60_000;
        this.statusText = "Esperando a próxima rodada";
    }

    public onDisable(): void {
        this.running = false;
        this.nextRunAt = null;
        this.statusText = "Desligado";
    }

    public onTick(now: number): void {
        if (!this.running || this.roundBusy) return;
        if (this.nextRunAt !== null && now >= this.nextRunAt) {
            void this.runRound();
        }
    }

    public async executeNow(): Promise<void> {
        await this.runRound();
    }

    private getEligibleBarbs(cfg: ClandestineFarmConfig): BarbRecord[] {
        const origin = GameData.villageCoord;
        const now = Date.now();
        return this.barbsCache.filter(b => {
            if (origin && calcDistance(origin, b.coord) > cfg.radiusFields) return false;
            if (cfg.skipEmptyEnabled && b.skipUntil && b.skipUntil > now) return false;
            if (!cfg.includeTotalLosses && b.lastHaulStatus === "loss") return false;
            return true;
        });
    }

    private async runRound(): Promise<void> {
        if (this.roundBusy) return;
        this.roundBusy = true;
        const cfg = this.getConfig();
        this.statusText = "A executar rodada...";
        ToolEngine.notifyUpdate();

        try {
            await this.ensureBarbsLoaded();

            if (cfg.readReportsEachRound) {
                const parsed = await ReportParser.scanRecentAttackReports(12, cfg.skipEmptyEnabled ? cfg.skipEmptyHours : 0);
                if (parsed.length > 0) {
                    this.barbsCache = await HubDB.getBarbs(Store.getScope());
                    this.sortBarbsByDistance();
                    ActivityLog.add(this.id, this.name, `${parsed.length} relatório(s) lido(s) antes da rodada.`, "info");
                }
            }

            const rawHomeUnits = await PlaceDispatcher.fetchHomeUnits();
            const homeUnits: UnitCountMap =
                Store.load().respectTroopReservations && GameData.villageId
                    ? (TroopReservationLedger.getAvailableAfterReservations(
                          GameData.villageId,
                          rawHomeUnits as Record<string, number>
                      ) as UnitCountMap)
                    : rawHomeUnits;
            const eligible = this.getEligibleBarbs(cfg);

            if (eligible.length === 0) {
                this.statusText = "Sem bárbaras elegíveis no raio";
                ActivityLog.add(this.id, this.name, "Rodada sem alvos elegíveis (adiciona bárbaras na aba Lista).", "warn");
                this.finishRound(cfg, 0);
                return;
            }

            let sentThisRound = 0;
            const maxSent = Math.max(1, Number(cfg.maxAttacksPerRound) || 25);

            for (const barb of eligible) {
                if (sentThisRound >= maxSent || ToolEngine.isCaptchaDetected()) break;

                for (let wave = 0; wave < Math.max(1, cfg.attacksPerTarget); wave++) {
                    if (sentThisRound >= maxSent) break;
                    const plan = this.chooseUnitsForBarb(barb, cfg, homeUnits);
                    if (!plan) continue;

                    const res = await this.dispatchOne(barb, plan.units, plan.mode, cfg);
                    if (res) {
                        sentThisRound++;
                        // Deduzir tropas do snapshot local
                        for (const [u, qty] of Object.entries(plan.units)) {
                            const uid = u as UnitId;
                            homeUnits[uid] = Math.max(0, (homeUnits[uid] ?? 0) - (qty ?? 0));
                        }
                    } else {
                        break;
                    }
                }
            }

            this.finishRound(cfg, sentThisRound);
        } finally {
            this.roundBusy = false;
            ToolEngine.notifyUpdate();
        }
    }

    private finishRound(cfg: ClandestineFarmConfig, sentCount: number): void {
        this.lastRunAt = ServerClock.now();
        this.lastRoundSent = sentCount;
        this.totalSentSession += sentCount;
        this.nextRunAt = this.running
            ? ServerClock.now() + Math.max(1, Number(cfg.roundIntervalMin) || 10) * 60_000
            : null;
        this.statusText = this.running ? "Esperando a próxima rodada" : "Rodada concluída";
        ActivityLog.add(
            this.id,
            this.name,
            `Rodada terminada: ${sentCount} ataque(s) enviado(s).`,
            sentCount > 0 ? "success" : "info"
        );
        EventBus.emit("toast:show", {
            message: `Saque Clandestino: ${sentCount} ataque(s) enviado(s)`,
            level: sentCount > 0 ? "success" : "info"
        });
    }

    private chooseUnitsForBarb(
        barb: BarbRecord,
        cfg: ClandestineFarmConfig,
        homeUnits: UnitCountMap
    ): { mode: "A" | "B" | "C" | "S" | "WALL"; units: UnitCountMap } | null {
        // 1. Prioridade: Derrubar Muralha automático
        const wallUnits = getWallBreakerUnits(barb.wallLevel, cfg.wallBreaker);
        if (wallUnits && hasEnoughHomeUnits(homeUnits, wallUnits)) {
            return { mode: "WALL", units: wallUnits };
        }

        // 2. Modo Speed (tudo até ao teto respeitando mínimo)
        if (cfg.sendMode === "speed") {
            const speedUnits = calculateSpeedAttack(homeUnits, cfg.speedCaps, cfg.speedMins);
            if (!hasEnoughHomeUnits(homeUnits, speedUnits)) return null;
            return { mode: "S", units: this.maybeApplyFakeLimit(speedUnits, homeUnits, cfg) };
        }

        // 3. Modelo C inteligente (quando ativo e existem recursos espiados)
        if (cfg.modelCEnabled && barb.lastWood + barb.lastStone + barb.lastIron > 0) {
            const cUnits = calculateSmartModelC({
                scoutedWood: barb.lastWood,
                scoutedStone: barb.lastStone,
                scoutedIron: barb.lastIron,
                marginPct: cfg.modelCMarginPct,
                allowedUnits: cfg.modelCUnits,
                homeUnits
            });
            if (hasEnoughHomeUnits(homeUnits, cUnits)) {
                return { mode: "C", units: this.maybeApplyFakeLimit(cUnits, homeUnits, cfg) };
            }
        }

        // 4. Saque cheio -> Modelo B
        if (cfg.fullLootSendB && barb.lastHaulStatus === "full" && hasEnoughHomeUnits(homeUnits, cfg.modelB)) {
            return { mode: "B", units: this.maybeApplyFakeLimit(cfg.modelB, homeUnits, cfg) };
        }

        // 5. Padrão -> Modelo A (fallback para B se A vazio)
        if (hasEnoughHomeUnits(homeUnits, cfg.modelA)) {
            return { mode: "A", units: this.maybeApplyFakeLimit(cfg.modelA, homeUnits, cfg) };
        }
        if (hasEnoughHomeUnits(homeUnits, cfg.modelB)) {
            return { mode: "B", units: this.maybeApplyFakeLimit(cfg.modelB, homeUnits, cfg) };
        }

        return null;
    }

    private maybeApplyFakeLimit(units: UnitCountMap, home: UnitCountMap, cfg: ClandestineFarmConfig): UnitCountMap {
        if (!cfg.autoFakeLimit) return units;
        return applyFakeLimitAdjustment(units, home, GameData.villagePoints).units;
    }

    private async dispatchOne(
        barb: BarbRecord,
        units: UnitCountMap,
        mode: "A" | "B" | "C" | "S" | "WALL",
        cfg: ClandestineFarmConfig
    ): Promise<boolean> {
        const res = await PlaceDispatcher.sendAttack(barb.coord, units, {
            minDelayMs: cfg.minDelayMs,
            maxDelayMs: cfg.maxDelayMs
        });
        if (!res.ok) {
            ActivityLog.add(this.id, this.name, `Falha em ${barb.coord} (${mode}): ${res.error}`, "warn");
            return false;
        }

        barb.lastAttackAt = Date.now();
        barb.totalAttacks = (barb.totalAttacks ?? 0) + 1;
        await HubDB.putBarb(barb);

        const { carry } = calcCarryAndPop(units);
        await HubDB.addFarmEvent({
            scope: Store.getScope(),
            timestamp: Date.now(),
            villageId: GameData.villageId,
            villageName: GameData.villageName || "Aldeia",
            targetCoord: barb.coord,
            mode,
            wood: 0,
            stone: 0,
            iron: 0,
            haulStatus: "sent",
            capacityUsed: 0,
            capacityTotal: carry,
            unitsLost: 0
        });

        EventBus.emit("farm:sent", {
            toolId: this.id,
            targetCoord: barb.coord,
            mode,
            units: units as Record<string, number>,
            timestamp: Date.now()
        });
        ActivityLog.add(this.id, this.name, `Enviado [${mode}] para ${barb.coord} (carga ${carry}).`, "success");
        return true;
    }

    public onKeyDown(e: KeyboardEvent, activeSubTab: string): boolean {
        if (activeSubTab !== "lista") return false;
        const key = e.key.toUpperCase();
        if (key !== "A" && key !== "B" && key !== "C") return false;
        const cfg = this.getConfig();
        const eligible = this.getEligibleBarbs(cfg);
        const target = eligible.find(b => b.coord === this.selectedBarbCoord) ?? eligible[0];
        if (!target) return false;
        e.preventDefault();
        void this.manualSend(target.coord, key);
        return true;
    }

    private async manualSend(coord: string, mode: "A" | "B" | "C" | "WALL"): Promise<void> {
        const barb = this.barbsCache.find(b => b.coord === coord);
        if (!barb) return;
        const cfg = this.getConfig();
        const homeUnits = await PlaceDispatcher.fetchHomeUnits();
        let units: UnitCountMap | null = null;

        if (mode === "A") units = cfg.modelA;
        else if (mode === "B") units = cfg.modelB;
        else if (mode === "C") {
            units = calculateSmartModelC({
                scoutedWood: barb.lastWood,
                scoutedStone: barb.lastStone,
                scoutedIron: barb.lastIron,
                marginPct: cfg.modelCMarginPct,
                allowedUnits: cfg.modelCUnits,
                homeUnits
            });
        } else if (mode === "WALL") {
            units = getWallBreakerUnits(barb.wallLevel ?? 1, { ...cfg.wallBreaker, enabled: true });
        }

        if (!units || Object.values(units).every(v => !v)) {
            EventBus.emit("toast:show", { message: `Sem tropas configuradas/espiadas para [${mode}] em ${coord}.`, level: "warn" });
            return;
        }
        units = this.maybeApplyFakeLimit(units, homeUnits, cfg);
        const ok = await this.dispatchOne(barb, units, mode, cfg);
        if (ok) {
            EventBus.emit("toast:show", { message: `Ataque [${mode}] enviado para ${coord}!`, level: "success" });
        }
        ToolEngine.notifyUpdate();
    }

    public getRuntimeInfo(): ToolRuntimeInfo {
        const countdownSec =
            this.running && this.nextRunAt !== null
                ? Math.max(0, Math.round((this.nextRunAt - ServerClock.now()) / 1000))
                : null;
        const cfg = this.getConfig();
        return {
            running: this.running,
            statusText: this.running ? this.statusText : "Desligado",
            badge: this.totalSentSession > 0 ? this.totalSentSession : undefined,
            countdownSec,
            intervalSec: Math.max(1, cfg.roundIntervalMin) * 60,
            nextRunAt: this.nextRunAt,
            lastRunAt: this.lastRunAt,
            lastSummary: this.lastRunAt ? `${this.lastRoundSent} enviados na última rodada` : undefined,
            canExecuteNow: true
        };
    }

    public renderTab(activeSubTab = "como-enviar"): string {
        void this.ensureBarbsLoaded();
        if (activeSubTab === "rodada") return this.renderRoundTab();
        if (activeSubTab === "lista") return this.renderListTab();
        if (activeSubTab === "atividade") return this.renderActivityTab();
        return this.renderHowToSendTab();
    }

    private renderHowToSendTab(): string {
        const cfg = this.getConfig();
        const statsA = calcCarryAndPop(cfg.modelA);
        const statsB = calcCarryAndPop(cfg.modelB);
        const statsS = calcCarryAndPop(cfg.speedCaps);
        const statsSMin = calcCarryAndPop(cfg.speedMins);
        const fakeMinPop = WorldConfig.minFakePopulation(GameData.villagePoints);
        const eligibleCount = this.getEligibleBarbs(cfg).length;
        const estimatedNext = Math.min(cfg.maxAttacksPerRound, eligibleCount * Math.max(1, cfg.attacksPerTarget));
        const homeSnap = PlaceDispatcher.readHomeUnitsFromDom(document);
        const homeTotal = Object.values(homeSnap).reduce((s, n) => s + (n ?? 0), 0);

        const unitHeaders = FARM_UNIT_COLUMNS.map(u => `<th class="th-center">${renderUnitIcon(u, 18)}</th>`).join("");

        const renderModelRow = (
            badge: string,
            badgeCls: string,
            mapKey: "modelA" | "modelB" | "speedCaps" | "speedMins",
            counts: UnitCountMap,
            stats: { carry: number; pop: number }
        ) => `
            <tr>
                <td><span class="th-model-pill ${badgeCls}">${badge}</span></td>
                ${FARM_UNIT_COLUMNS.map(u => `
                    <td class="th-center">
                        <input class="th-unit-input" type="number" min="0" max="99999"
                            data-cf-unit="${mapKey}:${u}" value="${counts[u] ?? 0}">
                    </td>
                `).join("")}
                <td class="th-num"><strong>${stats.carry}</strong></td>
                <td class="th-num"><strong>${stats.pop}</strong></td>
            </tr>
        `;

        const cUnitBtns = SMART_C_UNITS.filter(u => u !== "archer" && u !== "marcher" || WorldConfig.get().hasArchers).map(u => {
            const active = cfg.modelCUnits.includes(u);
            return `
                <button type="button" class="th-unit-toggle ${active ? "is-active" : ""}"
                    data-tool-action="toggle-c-unit" data-unit="${u}" title="${u}">
                    ${renderUnitIcon(u, 16)}
                </button>
            `;
        }).join("");

        const wallPresetsHtml = this.editingWalls ? `
            <div class="th-wall-editor">
                <table class="th-table">
                    <thead>
                        <tr>
                            <th>Muralha</th>
                            <th>${renderUnitIcon("axe", 16)} Bárbaro</th>
                            <th>${renderUnitIcon("ram", 16)} Aríete</th>
                            <th>${renderUnitIcon("light", 16)} CL</th>
                            <th>${renderUnitIcon("spy", 16)} Batedor</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${cfg.wallBreaker.presets.map((p, idx) => `
                            <tr>
                                <td><strong>Nível ${p.level}</strong></td>
                                <td><input class="th-unit-input" type="number" min="0" data-wall-preset="${idx}:axe" value="${p.axe}"></td>
                                <td><input class="th-unit-input" type="number" min="0" data-wall-preset="${idx}:ram" value="${p.ram}"></td>
                                <td><input class="th-unit-input" type="number" min="0" data-wall-preset="${idx}:light" value="${p.light}"></td>
                                <td><input class="th-unit-input" type="number" min="0" data-wall-preset="${idx}:spy" value="${p.spy}"></td>
                            </tr>
                        `).join("")}
                    </tbody>
                </table>
            </div>
        ` : "";

        return `
            <div class="th-kpi-row">
                <div class="th-mini-stat"><span class="th-mini-label">Enviados (sessão)</span><strong class="th-mini-val th-mono">${this.totalSentSession}</strong></div>
                <div class="th-mini-stat"><span class="th-mini-label">Bárbaras elegíveis</span><strong class="th-mini-val th-mono">${eligibleCount} / ${this.barbsCache.length}</strong></div>
                <div class="th-mini-stat"><span class="th-mini-label">Próx. rodada estimada</span><strong class="th-mini-val th-mono" style="color:var(--th-accent-soft)">${estimatedNext} ataques</strong></div>
                <div class="th-mini-stat"><span class="th-mini-label">Tropas em casa (lidas)</span><strong class="th-mini-val th-mono">${homeTotal}</strong></div>
            </div>

            <div class="th-mode-grid">
                <button type="button" class="th-mode-card ${cfg.sendMode === "models" ? "is-selected" : ""}"
                    data-tool-action="set-mode" data-mode="models">
                    <div class="th-mode-badges">
                        <span class="th-model-pill is-a">A</span>
                        <span class="th-model-pill is-b">B</span>
                        <span class="th-model-pill is-c">C</span>
                    </div>
                    <div class="th-mode-text">
                        <strong>Modelos A, B e C</strong>
                        <span>Tropas fixas por ataque, como no assistente do jogo.</span>
                    </div>
                    ${cfg.sendMode === "models" ? `<span class="th-in-use">em uso</span>` : ""}
                </button>

                <button type="button" class="th-mode-card ${cfg.sendMode === "speed" ? "is-selected" : ""}"
                    data-tool-action="set-mode" data-mode="speed">
                    <div class="th-mode-badges">
                        <span class="th-model-pill is-s">S</span>
                    </div>
                    <div class="th-mode-text">
                        <strong>Speed (tudo)</strong>
                        <span>Cada ataque leva tudo o que está em casa, até ao teto de cada unidade.</span>
                    </div>
                    ${cfg.sendMode === "speed" ? `<span class="th-in-use">em uso</span>` : ""}
                </button>
            </div>

            <div class="th-panel">
                <div class="th-panel-title">${cfg.sendMode === "models" ? "Tropas dos modelos" : "Teto máximo por unidade (Modo Speed)"}</div>
                <div class="th-table-wrap">
                    <table class="th-table th-troops-table">
                        <thead>
                            <tr>
                                <th style="width:42px"></th>
                                ${unitHeaders}
                                <th class="th-num">Carga</th>
                                <th class="th-num">Pop.</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${cfg.sendMode === "models"
                                ? renderModelRow("A", "is-a", "modelA", cfg.modelA, statsA) +
                                  renderModelRow("B", "is-b", "modelB", cfg.modelB, statsB)
                                : renderModelRow("T", "is-s", "speedCaps", cfg.speedCaps, statsS) +
                                  renderModelRow("M", "is-b", "speedMins", cfg.speedMins, statsSMin)}
                        </tbody>
                    </table>
                </div>
                <p class="th-help" style="margin:10px 0 0">As tropas de cada ataque. O B é o maior: vai quando o último saque voltou cheio.</p>

                <div class="th-divider"></div>
                <div class="th-panel-title">Complementos</div>

                <div class="th-comp-grid">
                    <div class="th-comp-col">
                        <div class="th-inline-controls">
                            <label class="th-inline-field">
                                <span>Raio</span>
                                <input class="th-unit-input" type="number" min="1" max="100" data-cfg="radiusFields" value="${cfg.radiusFields}">
                                <span class="th-muted">campos</span>
                            </label>
                            <label class="th-inline-field">
                                <span>Ataques por alvo</span>
                                <input class="th-unit-input" type="number" min="1" max="10" data-cfg="attacksPerTarget" value="${cfg.attacksPerTarget}">
                            </label>
                        </div>

                        <div class="th-inline-toggle">
                            <label class="th-switch">
                                <input type="checkbox" data-cfg="skipEmptyEnabled" ${cfg.skipEmptyEnabled ? "checked" : ""}>
                                <span class="th-slider"></span>
                            </label>
                            <span>Pular aldeia vazia por</span>
                            <input class="th-unit-input" type="number" min="1" max="48" data-cfg="skipEmptyHours" value="${cfg.skipEmptyHours}">
                            <span class="th-muted">h</span>
                        </div>

                        <div class="th-inline-toggle">
                            <label class="th-switch">
                                <input type="checkbox" data-cfg="modelCEnabled" ${cfg.modelCEnabled ? "checked" : ""}>
                                <span class="th-slider"></span>
                            </label>
                            <span>Botão C com</span>
                            <span class="th-model-pill is-c">C</span>
                        </div>

                        <div class="th-c-bar">
                            <div class="th-unit-toggles">${cUnitBtns}</div>
                            <label class="th-inline-field">
                                <span class="th-muted">Folga do C</span>
                                <input class="th-unit-input" type="number" min="0" max="100" data-cfg="modelCMarginPct" value="${cfg.modelCMarginPct}">
                                <span class="th-muted">%</span>
                            </label>
                        </div>
                    </div>

                    <div class="th-comp-col">
                        <label class="th-inline-toggle">
                            <span class="th-switch">
                                <input type="checkbox" data-cfg="readReportsEachRound" ${cfg.readReportsEachRound ? "checked" : ""}>
                                <span class="th-slider"></span>
                            </span>
                            <span>Ler os relatórios a cada rodada</span>
                        </label>
                        <label class="th-inline-toggle">
                            <span class="th-switch">
                                <input type="checkbox" data-cfg="fullLootSendB" ${cfg.fullLootSendB ? "checked" : ""}>
                                <span class="th-slider"></span>
                            </span>
                            <span>Saque cheio: mandar o B</span>
                        </label>
                        <label class="th-inline-toggle">
                            <span class="th-switch">
                                <input type="checkbox" data-cfg="includeTotalLosses" ${cfg.includeTotalLosses ? "checked" : ""}>
                                <span class="th-slider"></span>
                            </span>
                            <span>Incluir perdas totais (relatórios vermelhos)</span>
                        </label>
                    </div>
                </div>
            </div>

            <div class="th-panel th-feature-row-panel">
                <div class="th-feature-head">
                    <div class="th-feature-icon">${ICONS.hammer}</div>
                    <div class="th-feature-body">
                        <div class="th-feature-title">
                            <strong>Derrubar muralha</strong>
                            <span class="th-muted">${cfg.wallBreaker.enabled ? "ligado" : "desligado"}</span>
                        </div>
                        <p class="th-help" style="margin:3px 0 2px">A bárbara com muralha no último relatório recebe as tropas do nível em vez de saque. Com a muralha no chão, o saque volta sozinho.</p>
                        <div class="th-help" style="margin:0;color:#cbd5e1">${escapeHtml(formatWallBreakerSummary(cfg.wallBreaker))}</div>
                    </div>
                    <div class="th-feature-actions">
                        <button type="button" class="th-btn th-btn-ghost th-btn-xs" data-tool-action="toggle-wall-editor">
                            ${this.editingWalls ? "Fechar níveis" : "Editar tropas por nível"}
                        </button>
                        <label class="th-switch">
                            <input type="checkbox" data-wall-cfg="enabled" ${cfg.wallBreaker.enabled ? "checked" : ""}>
                            <span class="th-slider"></span>
                        </label>
                    </div>
                </div>
                ${wallPresetsHtml}
            </div>

            <div class="th-panel th-feature-row-panel">
                <div class="th-feature-head">
                    <div class="th-feature-icon">${ICONS.shield}</div>
                    <div class="th-feature-body">
                        <div class="th-feature-title">
                            <strong>Ajuste automático de tropas (Limite de Fake)</strong>
                            <span class="th-muted">${cfg.autoFakeLimit ? "ligado" : "desligado"}</span>
                        </div>
                        <p class="th-help" style="margin:3px 0 0">
                            Se o modelo ficar abaixo do limite mínimo de população do mundo (${WorldConfig.get().fakeLimitPct}% · mín. ${fakeMinPop} pop. nesta aldeia), completa automaticamente com tropas disponíveis em casa.
                        </p>
                    </div>
                    <div class="th-feature-actions">
                        <label class="th-switch">
                            <input type="checkbox" data-cfg="autoFakeLimit" ${cfg.autoFakeLimit ? "checked" : ""}>
                            <span class="th-slider"></span>
                        </label>
                    </div>
                </div>
            </div>
        `;
    }

    private renderRoundTab(): string {
        const cfg = this.getConfig();
        return `
            <div class="th-panel">
                <div class="th-panel-title">Controlo de Rodadas & Cadência Humana</div>
                <div class="th-form-grid">
                    <label class="th-field">
                        <span>Intervalo entre rodadas (minutos)</span>
                        <input class="th-input" type="number" min="1" max="240" data-cfg="roundIntervalMin" value="${cfg.roundIntervalMin}">
                    </label>
                    <label class="th-field">
                        <span>Máximo de ataques por rodada</span>
                        <input class="th-input" type="number" min="1" max="200" data-cfg="maxAttacksPerRound" value="${cfg.maxAttacksPerRound}">
                    </label>
                    <label class="th-field">
                        <span>Delay humano mínimo (ms — Gaussiano)</span>
                        <input class="th-input" type="number" min="300" max="5000" step="20" data-cfg="minDelayMs" value="${cfg.minDelayMs}">
                    </label>
                    <label class="th-field">
                        <span>Delay humano máximo (ms — Gaussiano)</span>
                        <input class="th-input" type="number" min="350" max="10000" step="20" data-cfg="maxDelayMs" value="${cfg.maxDelayMs}">
                    </label>
                </div>
                <div class="th-btn-row">
                    <button type="button" class="th-btn th-btn-primary" data-tool-action="run-now">Executar rodada agora</button>
                    <button type="button" class="th-btn th-btn-ghost" data-tool-action="scan-reports">Ler relatórios agora</button>
                </div>
            </div>
        `;
    }

    private renderListTab(): string {
        const cfg = this.getConfig();
        const origin = GameData.villageCoord;
        const now = Date.now();

        const rows = this.barbsCache.map(b => {
            const dist = origin ? calcDistance(origin, b.coord) : null;
            const outOfRadius = dist !== null && dist > cfg.radiusFields;
            const isSkipped = Boolean(cfg.skipEmptyEnabled && b.skipUntil && b.skipUntil > now);
            const selected = this.selectedBarbCoord === b.coord;

            const haulBadge =
                b.lastHaulStatus === "full"
                    ? `<span class="th-badge th-badge-green">Cheio</span>`
                    : b.lastHaulStatus === "empty"
                        ? `<span class="th-badge th-badge-amber">Vazio</span>`
                        : b.lastHaulStatus === "loss"
                            ? `<span class="th-badge th-badge-red">Perda</span>`
                            : `<span class="th-badge th-badge-blue">Parcial</span>`;

            return `
                <tr class="${selected ? "is-selected" : ""} ${outOfRadius ? "th-row-dim" : ""}"
                    data-tool-action="select-barb" data-coord="${escapeHtml(b.coord)}">
                    <td><strong>${escapeHtml(b.coord)}</strong></td>
                    <td class="th-num">${dist !== null ? dist.toFixed(1) : "—"}</td>
                    <td class="th-center">${b.wallLevel !== null ? `<span class="th-badge ${b.wallLevel > 0 ? "th-badge-red" : "th-badge-green"}">Nv ${b.wallLevel}</span>` : "—"}</td>
                    <td>${haulBadge}</td>
                    <td class="th-muted">${isSkipped ? `Pula até ${ServerClock.formatHm(b.skipUntil!)}` : outOfRadius ? "Fora raio" : "Pronta"}</td>
                    <td>
                        <div class="th-quick-abc">
                            <button type="button" class="th-abc-btn is-a" data-tool-action="send-a" data-coord="${escapeHtml(b.coord)}" title="Atalho: tecla A">A</button>
                            <button type="button" class="th-abc-btn is-b" data-tool-action="send-b" data-coord="${escapeHtml(b.coord)}" title="Atalho: tecla B">B</button>
                            <button type="button" class="th-abc-btn is-c" data-tool-action="send-c" data-coord="${escapeHtml(b.coord)}" title="Atalho: tecla C">C</button>
                            <button type="button" class="th-abc-btn is-del" data-tool-action="del-barb" data-coord="${escapeHtml(b.coord)}" title="Remover">×</button>
                        </div>
                    </td>
                </tr>
            `;
        }).join("");

        return `
            <div class="th-panel">
                <div class="th-panel-title">Importar Aldeias Bárbaras (${this.barbsCache.length} guardadas)</div>
                <p class="th-help">Cola coordenadas (ex.: <code>510|485 512|490</code>) ou clica em <strong>Ler relatórios</strong> para preencher automaticamente.</p>
                <textarea class="th-textarea" rows="3" data-cf-import placeholder="Cola coordenadas de bárbaras aqui..."></textarea>
                <div class="th-btn-row">
                    <button type="button" class="th-btn th-btn-primary" data-tool-action="import-barbs">Adicionar coordenadas</button>
                    <button type="button" class="th-btn th-btn-ghost" data-tool-action="scan-reports">Importar dos relatórios</button>
                </div>
                ${this.importMsg ? `<p class="th-status-msg">${escapeHtml(this.importMsg)}</p>` : ""}
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Lista Interativa (Atalhos de teclado: A, B, C)</div>
                ${this.barbsCache.length === 0
                    ? `<p class="th-muted">Nenhuma bárbara na lista ainda. Adiciona coordenadas acima.</p>`
                    : `<div class="th-table-wrap">
                        <table class="th-table">
                            <thead>
                                <tr><th>Coord</th><th class="th-num">Dist.</th><th class="th-center">Muralha</th><th>Último saque</th><th>Estado</th><th>Enviar</th></tr>
                            </thead>
                            <tbody>${rows}</tbody>
                        </table>
                       </div>`}
            </div>
        `;
    }

    private renderActivityTab(): string {
        const logs = ActivityLog.getAll(this.id);
        return `
            <div class="th-panel">
                <div class="th-panel-title">Atividade do Assistente Clandestino (${logs.length})</div>
                ${logs.length === 0
                    ? `<p class="th-muted">Sem atividade registada ainda nesta sessão.</p>`
                    : logs.slice(0, 60).map(l => `
                        <div class="th-log-row">
                            <span class="th-log-time">${ServerClock.formatMs(l.timestamp).slice(0, 8)}</span>
                            <span class="th-badge th-badge-${l.level === "error" ? "red" : l.level === "warn" ? "amber" : l.level === "success" ? "green" : "blue"}">${escapeHtml(l.level)}</span>
                            <span>${escapeHtml(l.message)}</span>
                        </div>
                    `).join("")}
            </div>
        `;
    }

    public async onAction(action: string, target: HTMLElement, container: HTMLElement): Promise<void> {
        const cfg = this.getConfig();

        if (action === "set-mode") {
            const mode = target.dataset.mode === "speed" ? "speed" : "models";
            Store.setToolConfig(this.id, { sendMode: mode });
        } else if (action === "toggle-c-unit") {
            const u = target.dataset.unit as UnitId | undefined;
            if (!u) return;
            const list = cfg.modelCUnits.includes(u)
                ? cfg.modelCUnits.filter(x => x !== u)
                : [...cfg.modelCUnits, u];
            Store.setToolConfig(this.id, { modelCUnits: list });
        } else if (action === "toggle-wall-editor") {
            this.editingWalls = !this.editingWalls;
        } else if (action === "run-now") {
            await this.runRound();
        } else if (action === "scan-reports") {
            const parsed = await ReportParser.scanRecentAttackReports(15, cfg.skipEmptyEnabled ? cfg.skipEmptyHours : 0);
            this.barbsCache = await HubDB.getBarbs(Store.getScope());
            this.sortBarbsByDistance();
            this.importMsg = `Lidos ${parsed.length} relatório(s). Total de bárbaras: ${this.barbsCache.length}.`;
        } else if (action === "import-barbs") {
            const text = container.querySelector<HTMLTextAreaElement>("[data-cf-import]")?.value ?? "";
            const matches = Array.from(new Set(text.match(/\b\d{3}\|\d{3}\b/g) ?? []));
            if (!matches.length) {
                this.importMsg = "Nenhuma coordenada válida encontrada (formato XXX|YYY).";
                return;
            }
            const scope = Store.getScope();
            const existing = new Set(this.barbsCache.map(b => b.coord));
            let added = 0;
            for (const coord of matches) {
                if (existing.has(coord)) continue;
                const [x, y] = coord.split("|").map(Number);
                const rec: BarbRecord = {
                    key: `${scope}:${coord}`,
                    scope,
                    coord,
                    x,
                    y,
                    wallLevel: null,
                    lastWood: 0,
                    lastStone: 0,
                    lastIron: 0,
                    lastHaulStatus: "unknown",
                    lastReportAt: null,
                    lastAttackAt: null,
                    skipUntil: null,
                    totalAttacks: 0,
                    totalLooted: 0,
                    totalLosses: 0
                };
                await HubDB.putBarb(rec);
                this.barbsCache.push(rec);
                added++;
            }
            this.sortBarbsByDistance();
            this.importMsg = `${added} bárbara(s) nova(s) adicionada(s).`;
        } else if (action === "select-barb") {
            this.selectedBarbCoord = target.dataset.coord ?? "";
        } else if (action === "send-a" && target.dataset.coord) {
            await this.manualSend(target.dataset.coord, "A");
        } else if (action === "send-b" && target.dataset.coord) {
            await this.manualSend(target.dataset.coord, "B");
        } else if (action === "send-c" && target.dataset.coord) {
            await this.manualSend(target.dataset.coord, "C");
        } else if (action === "del-barb" && target.dataset.coord) {
            const coord = target.dataset.coord;
            await HubDB.deleteBarb(`${Store.getScope()}:${coord}`);
            this.barbsCache = this.barbsCache.filter(b => b.coord !== coord);
        }
    }

    public onChange(target: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement): void {
        const cfg = this.getConfig();

        if (target.dataset.cfUnit) {
            const [mapKey, unit] = target.dataset.cfUnit.split(":") as ["modelA" | "modelB" | "speedCaps" | "speedMins", UnitId];
            const updated = { ...cfg[mapKey], [unit]: Math.max(0, Math.floor(Number(target.value) || 0)) };
            Store.setToolConfig(this.id, { [mapKey]: updated });
            return;
        }

        if (target.dataset.wallCfg === "enabled" && target instanceof HTMLInputElement) {
            Store.setToolConfig(this.id, {
                wallBreaker: { ...cfg.wallBreaker, enabled: target.checked }
            });
            return;
        }

        if (target.dataset.wallPreset) {
            const [idxStr, field] = target.dataset.wallPreset.split(":");
            const idx = Number(idxStr);
            const presets = cfg.wallBreaker.presets.map((p, i) =>
                i === idx ? { ...p, [field]: Math.max(0, Math.floor(Number(target.value) || 0)) } : p
            );
            Store.setToolConfig(this.id, {
                wallBreaker: { ...cfg.wallBreaker, presets }
            });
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
