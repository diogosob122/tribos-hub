import { HubTool, ToolRuntimeInfo, ToolSubTab } from "../../core/types";
import { Store } from "../../core/Store";
import { ActivityLog } from "../../core/ActivityLog";
import { GameSelectors } from "../../core/GameSelectors";
import { RequestQueue } from "../../core/RequestQueue";
import { EventBus } from "../../core/EventBus";
import { ServerClock } from "../../core/ServerClock";
import { WorldConfig } from "../../game/WorldConfig";
import { INCOMING_SPEED_ORDER, UNIT_SPECS, UnitId, calcDistance, renderUnitIcon } from "../../game/UnitDatabase";
import {
    DEFAULT_ENEMY_TEMPLATES,
    EnemyAttackTemplates,
    MultiWaveHealthResult,
    TroopMap,
    evaluateVillageDefense
} from "../../game/BattleSimulator";
import { PlaceDispatcher } from "../../game/PlaceDispatcher";
import { GameData } from "../../modules/game/GameData";
import { ICONS } from "../../ui/icons";
import { escapeHtml } from "../../ui/escapeHtml";

export type ThreatLevel = "noble" | "ram" | "infantry" | "fast" | "safe";
export type AttackSizeClass = "large" | "medium" | "small" | "scout";
export type TagLang = "PT" | "BR" | "EN";
export type TrainingScenarioId = "nt_classic" | "multi_village" | "fakes_bt";

export interface DetectedIncoming {
    id: string;
    currentLabel: string;
    attackerName: string;
    originCoord: string;
    targetCoord: string;
    arrivalTs: number;
    arrivalHms: string;
    arrivalMs: number;
    remainingSec: number;
    distance: number;
    guessedUnit: UnitId;
    sizeClass: AttackSizeClass;
    threat: ThreatLevel;
    suggestedTag: string;
    ignored?: boolean;
}

export interface ReturningWave {
    id: string;
    targetCoord: string;
    label: string;
    arrivalTs: number;
    arrivalHms: string;
    arrivalMs: number;
}

export interface TagPreset {
    short: string;
    label: string;
    bg: string;
    fg: string;
    threat: ThreatLevel;
    append?: boolean;
}

const LANG_TAGS: Record<TagLang, TagPreset[]> = {
    PT: [
        { short: "NOB", label: "[NOBRE]", bg: "#f43f5e", fg: "#ffffff", threat: "noble" },
        { short: "ARI", label: "[ARÍETE/FULL]", bg: "#ea580c", fg: "#ffffff", threat: "ram" },
        { short: "FA",  label: "[FAKE]", bg: "#0284c7", fg: "#ffffff", threat: "fast" },
        { short: "D",   label: "[Desviar]", bg: "#f59e0b", fg: "#0b0e14", threat: "infantry" },
        { short: "D!",  label: "[Desviado]", bg: "#10b981", fg: "#ffffff", threat: "safe" },
        { short: "SC",  label: "[Snipe Cancel]", bg: "#8b5cf6", fg: "#ffffff", threat: "noble" },
        { short: "SA",  label: "[Snipe Apoio]", bg: "#14b8a6", fg: "#041514", threat: "noble" },
        { short: "M",   label: "[Morto]", bg: "#22c55e", fg: "#052e16", threat: "safe" },
        { short: "✓",   label: " | ✓", bg: "#15803d", fg: "#ffffff", threat: "safe", append: true }
    ],
    BR: [
        { short: "NOB", label: "[Nobre]", bg: "#f43f5e", fg: "#ffffff", threat: "noble" },
        { short: "FUL", label: "[Full]", bg: "#ea580c", fg: "#ffffff", threat: "ram" },
        { short: "FK",  label: "[Falso]", bg: "#0284c7", fg: "#ffffff", threat: "fast" },
        { short: "DES", label: "[Desviar]", bg: "#f59e0b", fg: "#0b0e14", threat: "infantry" },
        { short: "OK",  label: "[Desviado]", bg: "#10b981", fg: "#ffffff", threat: "safe" },
        { short: "SC",  label: "[Snipe Cancel]", bg: "#8b5cf6", fg: "#ffffff", threat: "noble" },
        { short: "SA",  label: "[Snipe Apoio]", bg: "#14b8a6", fg: "#041514", threat: "noble" },
        { short: "MRT", label: "[Morto]", bg: "#22c55e", fg: "#052e16", threat: "safe" }
    ],
    EN: [
        { short: "NOB", label: "[NOBLE]", bg: "#f43f5e", fg: "#ffffff", threat: "noble" },
        { short: "RAM", label: "[RAM/NUKE]", bg: "#ea580c", fg: "#ffffff", threat: "ram" },
        { short: "FK",  label: "[FAKE]", bg: "#0284c7", fg: "#ffffff", threat: "fast" },
        { short: "DDG", label: "[Dodge]", bg: "#f59e0b", fg: "#0b0e14", threat: "infantry" },
        { short: "DD✓", label: "[Dodged]", bg: "#10b981", fg: "#ffffff", threat: "safe" },
        { short: "CS",  label: "[Cancel Snipe]", bg: "#8b5cf6", fg: "#ffffff", threat: "noble" },
        { short: "SS",  label: "[Support Snipe]", bg: "#14b8a6", fg: "#041514", threat: "noble" },
        { short: "DED", label: "[Dead]", bg: "#22c55e", fg: "#052e16", threat: "safe" }
    ]
};

interface DefenseCenterConfig extends Record<string, unknown> {
    fontSize: number;
    lang: TagLang;
    preserveOriginalText: boolean;
    tags: TagPreset[];
    templates: EnemyAttackTemplates;
    defaultUnknownSize: "large" | "medium" | "small";
    defaultWall: number;
    nightBonus: boolean;
    defBonusPct: number;
    attBonusPct: number;
    moralePct: number;
    luckPct: number;
    safeExtraFulls: number;
    warnExtraFulls: number;
    decisionQueueEnabled: boolean;
    reopenOnNewNoble: boolean;
    reopenOnNewFull: boolean;
    autoTagDelaySec: number;
    autoRetagDodge: string;
    autoRetagSnipe: string;
    ignoreTagsCsv: string;
    checkedVillages: Record<string, { at: number; attackCount: number; nobleCount: number }>;
    ignoredIds: string[];
}

const DEFAULTS: DefenseCenterConfig = {
    fontSize: 10,
    lang: "PT",
    preserveOriginalText: false,
    tags: LANG_TAGS.PT,
    templates: DEFAULT_ENEMY_TEMPLATES,
    defaultUnknownSize: "large",
    defaultWall: 20,
    nightBonus: false,
    defBonusPct: 0,
    attBonusPct: 0,
    moralePct: 100,
    luckPct: 0,
    safeExtraFulls: 3,
    warnExtraFulls: 1,
    decisionQueueEnabled: true,
    reopenOnNewNoble: true,
    reopenOnNewFull: true,
    autoTagDelaySec: 2,
    autoRetagDodge: "[Desviar]",
    autoRetagSnipe: "[Snipe Cancel]",
    ignoreTagsCsv: "[Desviado], [Morto], [Fake], [Falso], [Snipado]",
    checkedVillages: {},
    ignoredIds: []
};

export function classifyUnitThreat(unit: UnitId): { threat: ThreatLevel; label: string; color: string } {
    if (unit === "snob") return { threat: "noble", label: "[NOBRE]", color: "#f43f5e" };
    if (unit === "ram" || unit === "catapult") return { threat: "ram", label: "[ARÍETE]", color: "#ea580c" };
    if (unit === "sword" || unit === "axe") return { threat: "infantry", label: `[${UNIT_SPECS[unit].short.toUpperCase()}]`, color: "#eab308" };
    return { threat: "fast", label: `[${UNIT_SPECS[unit].short.toUpperCase()}/FAKE]`, color: "#0ea5e9" };
}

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

function detectSizeClass(label: string, unit: UnitId, fallback: "large" | "medium" | "small"): AttackSizeClass {
    const lower = label.toLowerCase();
    if (unit === "spy" || /explorador|batedor|spy|scout/.test(lower)) return "scout";
    if (/fake|falso|pequen|small/.test(lower)) return "small";
    if (/m[eé]di|medium/.test(lower)) return "medium";
    if (/full|grande|nuke|limpeza|ar[ií]ete/.test(lower)) return "large";
    if (unit === "snob") return "small";
    return fallback;
}

function pad2(n: number): string {
    return String(Math.floor(Math.abs(n))).padStart(2, "0");
}

function pad3(n: number): string {
    return String(Math.floor(Math.abs(n))).padStart(3, "0");
}

function formatTsParts(ts: number): { hms: string; ms: number } {
    const d = new Date(ts);
    return {
        hms: `${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`,
        ms: d.getMilliseconds()
    };
}

/**
 * FASE 2 — Centro de Defesa Especializada & Etiquetador:
 * - Dashboard Resumo (6 KPIs, tabela de urgência por aldeia, gráficos de tipos/atacantes/horários)
 * - Vista tática Ataques (filtros multi-faceta, retornos intercalados, ações rápidas Desviar/Snipe/Apoio)
 * - Simulador de Combate multi-onda com Saúde da Defesa (Segura / Atenção / Crítica)
 * - Fila de Decisões com reabertura automática em novo nobre/full
 * - Modo Treino offline com cenários de NT para praticar sem risco
 */
export class AttackRenamerTool implements HubTool {
    public readonly id = "attack-renamer";
    public readonly name = "Defesa Especializada";
    public readonly shortDesc = "Centro tático de ataques, simulador multi-onda, etiquetas com cores, fila de decisões e modo treino.";
    public readonly infoBanner =
        "Analisa ataques a chegar, simula resistência de cada aldeia, intercala retornos na linha temporal e envia coordenadas/milissegundos diretamente para Desviar Tropas ou Cancel-Snipe.";
    public readonly category = "defesa" as const;
    public readonly screenLabel = "Ataques chegando";
    public readonly targetScreen = { screen: "overview_villages", mode: "incomings" };
    public readonly accent = "#2dd4bf";
    public readonly icon = ICONS.shield;

    private running = false;
    private detected: DetectedIncoming[] = [];
    private returning: ReturningWave[] = [];
    private simByVillage = new Map<string, MultiWaveHealthResult>();
    private threatFilter: ThreatLevel | "all" = "all";
    private windowFilter: "all" | "10m" | "30m" | "1h" | "4h" | "24h" = "all";
    private onlyNobles = false;
    private showReturning = true;
    private hideChecked = false;
    private searchText = "";
    private trainingActive = false;
    private trainingScenario: TrainingScenarioId = "nt_classic";
    private lastRunAt: number | null = null;
    private lastRenamedCount = 0;

    private getConfig(): DefenseCenterConfig {
        const cfg = Store.getToolConfig<DefenseCenterConfig>(this.id, DEFAULTS);
        return {
            ...DEFAULTS,
            ...cfg,
            tags: Array.isArray(cfg.tags) && cfg.tags.length > 0 ? (cfg.tags as TagPreset[]) : LANG_TAGS.PT,
            templates: {
                large: { ...DEFAULT_ENEMY_TEMPLATES.large, ...(cfg.templates?.large ?? {}) },
                medium: { ...DEFAULT_ENEMY_TEMPLATES.medium, ...(cfg.templates?.medium ?? {}) },
                small: { ...DEFAULT_ENEMY_TEMPLATES.small, ...(cfg.templates?.small ?? {}) }
            },
            checkedVillages: cfg.checkedVillages ?? {},
            ignoredIds: Array.isArray(cfg.ignoredIds) ? cfg.ignoredIds : []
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
        const list = this.getActiveIncomings();
        const nobles = list.filter(d => d.threat === "noble").length;
        return [
            { id: "resumo", label: "Resumo", icon: ICONS.chart },
            { id: "ataques", label: "Ataques", icon: ICONS.shield, badge: list.length || undefined },
            { id: "simulador", label: "Simulador & Saúde", icon: ICONS.sliders },
            { id: "etiquetas", label: "Etiquetas & Auto", icon: ICONS.tag },
            { id: "treino", label: "Modo Treino", icon: ICONS.sparkles, badge: this.trainingActive ? "ON" : nobles > 0 ? undefined : undefined }
        ];
    }

    public onEnable(): void {
        this.running = true;
        this.scanAndInject();
    }

    public onDisable(): void {
        this.running = false;
        document.querySelectorAll(".th-tagger-bar, .th-threat-chip, .th-scissors-btn").forEach(el => el.remove());
    }

    public onTick(): void {
        if (!this.running) return;
        this.scanAndInject();
    }

    public async executeNow(): Promise<void> {
        this.simulateAllVillages();
        await this.bulkRenameUntagged();
    }

    private getActiveIncomings(): DetectedIncoming[] {
        const cfg = this.getConfig();
        const ignored = new Set(cfg.ignoredIds);
        return this.detected.filter(d => !ignored.has(d.id));
    }

    private buildTrainingData(scenario: TrainingScenarioId): { incomings: DetectedIncoming[]; returning: ReturningWave[] } {
        const now = ServerClock.now();
        const myCoord = GameData.villageCoord || "498|485";
        const mk = (
            id: string,
            targetCoord: string,
            originCoord: string,
            attackerName: string,
            offsetMs: number,
            unit: UnitId,
            sizeClass: AttackSizeClass,
            label: string
        ): DetectedIncoming => {
            const ts = now + offsetMs;
            const { hms, ms } = formatTsParts(ts);
            const info = classifyUnitThreat(unit);
            return {
                id,
                currentLabel: label,
                attackerName,
                originCoord,
                targetCoord,
                arrivalTs: ts,
                arrivalHms: hms,
                arrivalMs: ms,
                remainingSec: Math.max(1, Math.round(offsetMs / 1000)),
                distance: calcDistance(originCoord, targetCoord),
                guessedUnit: unit,
                sizeClass,
                threat: info.threat,
                suggestedTag: `${info.label} (${originCoord})`
            };
        };

        const mkRet = (id: string, targetCoord: string, offsetMs: number, label: string): ReturningWave => {
            const ts = now + offsetMs;
            const { hms, ms } = formatTsParts(ts);
            return { id, targetCoord, label, arrivalTs: ts, arrivalHms: hms, arrivalMs: ms };
        };

        if (scenario === "nt_classic") {
            const base = 7 * 60_000 + 13_487;
            return {
                incomings: [
                    mk("tr-1", myCoord, "502|481", "Corvo Cinzento", base - 4200, "spy", "scout", "Exploradores"),
                    mk("tr-2", myCoord, "504|480", "Corvo Cinzento", base - 300, "ram", "large", "[ARÍETE/FULL]"),
                    mk("tr-3", myCoord, "504|480", "Corvo Cinzento", base + 0, "snob", "small", "[NOBRE] #1"),
                    mk("tr-4", myCoord, "504|480", "Corvo Cinzento", base + 100, "snob", "small", "[NOBRE] #2"),
                    mk("tr-5", myCoord, "504|480", "Corvo Cinzento", base + 200, "snob", "small", "[NOBRE] #3"),
                    mk("tr-6", myCoord, "504|480", "Corvo Cinzento", base + 300, "snob", "small", "[NOBRE] #4"),
                    mk("tr-7", myCoord, "511|492", "Lobo do Norte", base + 19 * 60_000, "axe", "small", "Ataque")
                ],
                returning: [
                    mkRet("ret-1", myCoord, base - 900, "Retorno de Aldeia Bárbara (496|484)"),
                    mkRet("ret-2", myCoord, base + 50, "Retorno de Aldeia Bárbara (500|486)")
                ]
            };
        }

        if (scenario === "multi_village") {
            const v2 = "495|488";
            const v3 = "501|489";
            const b1 = 12 * 60_000;
            return {
                incomings: [
                    mk("mv-1", myCoord, "510|475", "Corvo Cinzento", b1, "ram", "large", "[FULL] Onda 1"),
                    mk("mv-2", myCoord, "512|477", "Corvo Cinzento", b1 + 400, "ram", "large", "[FULL] Onda 2"),
                    mk("mv-3", myCoord, "512|477", "Corvo Cinzento", b1 + 600, "snob", "small", "[NOBRE] #1"),
                    mk("mv-4", myCoord, "512|477", "Corvo Cinzento", b1 + 700, "snob", "small", "[NOBRE] #2"),
                    mk("mv-5", v2, "489|495", "Falcão Negro", 28 * 60_000, "ram", "medium", "Ataque"),
                    mk("mv-6", v2, "488|496", "Falcão Negro", 28 * 60_000 + 250, "ram", "medium", "Ataque"),
                    mk("mv-7", v3, "520|499", "Lobo do Norte", 95 * 60_000, "light", "small", "[FAKE]"),
                    mk("mv-8", v3, "521|499", "Lobo do Norte", 96 * 60_000, "spy", "scout", "Exploradores")
                ],
                returning: [
                    mkRet("ret-mv-1", myCoord, b1 + 650, "Retorno de Coleta / Farm (497|484)")
                ]
            };
        }

        const b2 = 4 * 60_000 + 20_120;
        return {
            incomings: [
                mk("fb-1", myCoord, "499|483", "Sombra Rúnica", b2, "axe", "large", "[BACKTIME]"),
                mk("fb-2", myCoord, "508|490", "Sombra Rúnica", b2 + 12_000, "light", "small", "Ataque"),
                mk("fb-3", myCoord, "515|478", "Corvo Cinzento", b2 + 45 * 60_000, "ram", "medium", "Ataque")
            ],
            returning: [
                mkRet("ret-fb-1", myCoord, b2 - 120, "Retorno do teu Full (499|483)")
            ]
        };
    }

    private scanAndInject(): void {
        if (this.trainingActive) {
            const sim = this.buildTrainingData(this.trainingScenario);
            this.detected = sim.incomings;
            this.returning = sim.returning;
            return;
        }

        const cfg = this.getConfig();
        const rows = GameSelectors.getIncomingRows();
        const nextDetected: DetectedIncoming[] = [];
        const now = ServerClock.now();

        rows.forEach(row => {
            const cells = Array.from(row.querySelectorAll("td"));
            const labelEl = row.querySelector<HTMLElement>(".quickedit-label");
            const currentLabel = labelEl?.textContent?.trim() ?? "Ataque";
            const id =
                row.getAttribute("data-command-id") ||
                row.querySelector<HTMLInputElement>("input[id^='select_']")?.id.replace("select_", "") ||
                "";

            const coords = cells
                .map(c => c.textContent?.match(/\b\d{3}\|\d{3}\b/)?.[0] ?? null)
                .filter((c): c is string => Boolean(c));
            const targetCoord = coords[0] ?? (GameData.villageCoord || "");
            const originCoord = coords[1] ?? "";
            const playerLink = row.querySelector<HTMLAnchorElement>("a[href*='info_player']");
            const attackerName = playerLink?.textContent?.trim() || "Desconhecido";

            const remainingCell = cells.find(c => /\d+:\d{2}:\d{2}/.test(c.textContent ?? "") && !c.textContent?.includes("às"));
            const remainingSec = remainingCell ? parseHmsToSec(remainingCell.textContent ?? "") : 0;
            const arrivalCell = cells.find(c => /\d{2}:\d{2}:\d{2}/.test(c.textContent ?? "") && (c.textContent?.includes("às") || c.textContent?.includes(":")));
            const msMatch = arrivalCell?.textContent?.match(/:(\d{3})\b/) ?? arrivalCell?.querySelector(".small")?.textContent?.match(/(\d{3})/);
            const arrivalMs = msMatch ? Number(msMatch[1]) : 0;
            const arrivalTs = now + remainingSec * 1000;
            const { hms } = formatTsParts(arrivalTs);

            const distance = originCoord && targetCoord ? calcDistance(originCoord, targetCoord) : 0;
            const guessedUnit = estimateSlowestUnit(distance, remainingSec);
            const info = classifyUnitThreat(guessedUnit);
            const sizeClass = detectSizeClass(currentLabel, guessedUnit, cfg.defaultUnknownSize);

            const isSafe = /desviado|snipado|morto|✓/i.test(currentLabel);
            const threat: ThreatLevel = isSafe ? "safe" : info.threat;
            const suggestedTag = `${info.label} ${originCoord ? `(${originCoord})` : ""}`.trim();

            if (id) {
                nextDetected.push({
                    id,
                    currentLabel,
                    attackerName,
                    originCoord,
                    targetCoord,
                    arrivalTs,
                    arrivalHms: hms,
                    arrivalMs,
                    remainingSec,
                    distance,
                    guessedUnit,
                    sizeClass,
                    threat,
                    suggestedTag
                });
            }

            const container = row.querySelector<HTMLElement>(".quickedit-content");
            if (!container) return;

            row.style.borderLeft = `3px solid ${isSafe ? "#10b981" : info.color}`;

            if (!container.querySelector(".th-threat-chip") && distance > 0) {
                const chip = document.createElement("span");
                chip.className = "th-threat-chip";
                chip.textContent = info.label;
                chip.style.cssText = `
                    display:inline-block;margin-left:6px;padding:1px 6px;border-radius:999px;
                    font-size:10px;font-weight:700;background:${isSafe ? "#10b981" : info.color};color:#fff;
                `;
                container.appendChild(chip);
            }

            // Botão tesoura ✂️ para agendar Cancel-Snipe em 1 clique direto na tabela do jogo!
            if (!container.querySelector(".th-scissors-btn") && remainingSec > 0) {
                const scBtn = document.createElement("button");
                scBtn.type = "button";
                scBtn.className = "th-scissors-btn";
                scBtn.title = "Enviar hora deste ataque diretamente para Cancel-Snipe";
                scBtn.textContent = "✂";
                scBtn.style.cssText = `
                    border:1px solid rgba(45,212,191,0.45);background:#0c1622;color:#2dd4bf;
                    border-radius:5px;padding:1px 6px;margin-left:6px;cursor:pointer;font-size:11px;font-weight:700;
                `;
                scBtn.addEventListener("click", e => {
                    e.preventDefault();
                    e.stopPropagation();
                    EventBus.emit("defense:handoff", {
                        action: "cancel-snipe",
                        targetVillageCoord: targetCoord,
                        originCoord,
                        arrivalTs,
                        arrivalHms: hms,
                        arrivalMs,
                        label: currentLabel,
                        commandId: id
                    });
                    EventBus.emit("toast:show", {
                        message: `✂ Ataque (${hms}.${pad3(arrivalMs)}) enviado para Cancel-Snipe!`,
                        level: "success"
                    });
                });
                container.appendChild(scBtn);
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
        this.scanReturningCommandsFromDom();
        this.checkDecisionQueueReopen();
    }

    /** Lê comandos a regressar na tela atual (Visão da Aldeia / Praça) para intercalar na timeline */
    private scanReturningCommandsFromDom(): void {
        const ret: ReturningWave[] = [];
        const now = ServerClock.now();
        const targetCoord = GameData.villageCoord || "";
        document.querySelectorAll<HTMLElement>("#commands_outgoings tr.command-row, .commands-container tr.command-row").forEach((row, idx) => {
            const icon = row.querySelector("img[src*='return']");
            const label = row.querySelector(".quickedit-label")?.textContent?.trim() ?? "";
            if (!icon && !/retorno|return/i.test(label)) return;
            const cells = Array.from(row.querySelectorAll("td"));
            const remCell = cells.find(c => /\d+:\d{2}:\d{2}/.test(c.textContent ?? "") && !c.textContent?.includes("às"));
            const remSec = remCell ? parseHmsToSec(remCell.textContent ?? "") : 0;
            if (remSec <= 0) return;
            const arrivalTs = now + remSec * 1000;
            const { hms, ms } = formatTsParts(arrivalTs);
            ret.push({
                id: `ret-dom-${idx}`,
                targetCoord,
                label: label || "Retorno de tropas",
                arrivalTs,
                arrivalHms: hms,
                arrivalMs: ms
            });
        });
        this.returning = ret;
    }

    /** Fila de decisões: reabre automaticamente aldeias conferidas se entrar um Nobre ou Full novo */
    private checkDecisionQueueReopen(): void {
        const cfg = this.getConfig();
        if (!cfg.decisionQueueEnabled) return;
        const grouped = this.groupByVillage(this.getActiveIncomings());
        let mutated = false;
        const nextChecked = { ...cfg.checkedVillages };

        for (const [coord, list] of grouped.entries()) {
            const rec = nextChecked[coord];
            if (!rec) continue;
            const nobles = list.filter(a => a.threat === "noble").length;
            const reopenNoble = cfg.reopenOnNewNoble && nobles > rec.nobleCount;
            const reopenFull = cfg.reopenOnNewFull && list.length > rec.attackCount;
            if (reopenNoble || reopenFull) {
                delete nextChecked[coord];
                mutated = true;
                ActivityLog.add(
                    this.id,
                    this.name,
                    `Aldeia ${coord} reaberta na Fila de Decisões (${reopenNoble ? "novo nobre detetado" : "novo ataque detetado"}).`,
                    "warn"
                );
            }
        }
        if (mutated) Store.setToolConfig(this.id, { checkedVillages: nextChecked });
    }

    private groupByVillage(list: DetectedIncoming[]): Map<string, DetectedIncoming[]> {
        const map = new Map<string, DetectedIncoming[]>();
        for (const item of list) {
            const key = item.targetCoord || "Aldeia atual";
            const arr = map.get(key) ?? [];
            arr.push(item);
            map.set(key, arr);
        }
        for (const arr of map.values()) {
            arr.sort((a, b) => a.arrivalTs - b.arrivalTs);
        }
        return map;
    }

    private simulateAllVillages(): void {
        const cfg = this.getConfig();
        const ignoreTokens = cfg.ignoreTagsCsv
            .split(",")
            .map(s => s.trim().toLowerCase())
            .filter(Boolean);

        const homeUnits = PlaceDispatcher.readHomeUnitsFromDom(document);
        const defaultDef: TroopMap =
            Object.keys(homeUnits).length > 0
                ? homeUnits
                : { spear: 3500, sword: 3500, heavy: 600 };

        const grouped = this.groupByVillage(this.getActiveIncomings());
        this.simByVillage.clear();

        for (const [coord, attacks] of grouped.entries()) {
            const waves: TroopMap[] = [];
            for (const atk of attacks) {
                const lower = atk.currentLabel.toLowerCase();
                if (ignoreTokens.some(tok => lower.includes(tok))) continue;
                if (atk.sizeClass === "scout") continue;
                const tpl =
                    atk.sizeClass === "large"
                        ? cfg.templates.large
                        : atk.sizeClass === "medium"
                            ? cfg.templates.medium
                            : cfg.templates.small;
                waves.push(atk.threat === "noble" ? { ...tpl, snob: 1 } : { ...tpl });
            }

            const result = evaluateVillageDefense(
                waves,
                defaultDef,
                {
                    wallLevel: cfg.defaultWall,
                    nightBonus: cfg.nightBonus,
                    defBonusPct: cfg.defBonusPct,
                    attBonusPct: cfg.attBonusPct,
                    moralePct: cfg.moralePct,
                    luckPct: cfg.luckPct
                },
                cfg.templates.large,
                { safeExtra: cfg.safeExtraFulls, warnExtra: cfg.warnExtraFulls }
            );
            this.simByVillage.set(coord, result);
        }

        EventBus.emit("toast:show", {
            message: `Simulação concluída para ${grouped.size} aldeia(s)!`,
            level: "success"
        });
    }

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
        if (this.trainingActive) {
            this.detected = this.detected.map(d =>
                d.currentLabel === "Ataque" ? { ...d, currentLabel: d.suggestedTag } : d
            );
            EventBus.emit("toast:show", { message: "Treino: ataques não etiquetados renomeados!", level: "success" });
            return;
        }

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
        const list = this.getActiveIncomings();
        const nobles = list.filter(d => d.threat === "noble").length;
        return {
            running: this.running || this.trainingActive,
            statusText: this.trainingActive
                ? `Modo Treino (${list.length} ataques)`
                : this.running
                    ? `${list.length} ataque(s) · ${nobles} nobre(s)`
                    : "Desligado",
            badge: list.length || undefined,
            lastRunAt: this.lastRunAt,
            lastSummary: this.lastRunAt ? `${this.lastRenamedCount} etiquetados` : undefined,
            alert: nobles > 0 && !this.trainingActive,
            canExecuteNow: true
        };
    }

    public renderTab(activeSubTab = "resumo"): string {
        const trainingBanner = this.trainingActive
            ? `
                <div class="th-training-banner">
                    <div>
                        <strong>${ICONS.sparkles} Modo Treino Ativo</strong>
                        <span class="th-muted"> — Nenhuma ação vai para o servidor do jogo. Testa simulações, filtros e handoffs livremente!</span>
                    </div>
                    <div style="display:flex;gap:6px">
                        <button type="button" class="th-btn th-btn-ghost th-btn-xs" data-tool-action="training-restart">Recomeçar</button>
                        <button type="button" class="th-btn th-btn-danger th-btn-xs" data-tool-action="training-stop">Sair do Treino</button>
                    </div>
                </div>
            `
            : "";

        if (activeSubTab === "ataques") return trainingBanner + this.renderAttacksTab();
        if (activeSubTab === "simulador") return trainingBanner + this.renderSimulatorTab();
        if (activeSubTab === "etiquetas") return trainingBanner + this.renderTagsTab();
        if (activeSubTab === "treino") return trainingBanner + this.renderTrainingTab();
        return trainingBanner + this.renderResumoTab();
    }

    private renderResumoTab(): string {
        const list = this.getActiveIncomings();
        const grouped = this.groupByVillage(list);
        const cfg = this.getConfig();
        const nobles = list.filter(d => d.threat === "noble").length;
        const nextAtk = [...list].sort((a, b) => a.remainingSec - b.remainingSec)[0];
        let criticalCount = 0;
        let warningCount = 0;
        let unsimulatedCount = 0;

        for (const coord of grouped.keys()) {
            const sim = this.simByVillage.get(coord);
            if (!sim) unsimulatedCount++;
            else if (sim.health === "critical") criticalCount++;
            else if (sim.health === "warning") warningCount++;
        }

        // Breakdown: Tipos de ataque
        const typeCounts = [
            { label: "Com Nobre", count: nobles, color: "#f43f5e" },
            { label: "Grandes / Full", count: list.filter(d => d.sizeClass === "large" && d.threat !== "noble").length, color: "#ea580c" },
            { label: "Médios", count: list.filter(d => d.sizeClass === "medium").length, color: "#f59e0b" },
            { label: "Pequenos / Fake", count: list.filter(d => d.sizeClass === "small" && d.threat !== "noble").length, color: "#0ea5e9" },
            { label: "Exploradores", count: list.filter(d => d.sizeClass === "scout").length, color: "#2dd4bf" }
        ];

        // Breakdown: Quem ataca
        const attackerMap = new Map<string, number>();
        for (const a of list) attackerMap.set(a.attackerName, (attackerMap.get(a.attackerName) ?? 0) + 1);
        const attackers = Array.from(attackerMap.entries()).sort((a, b) => b[1] - a[1]).slice(0, 6);

        // Breakdown: Quando chegam
        const buckets = [
            { label: "Próxima 1 h", count: list.filter(a => a.remainingSec <= 3600).length },
            { label: "Até 2 h", count: list.filter(a => a.remainingSec <= 7200).length },
            { label: "Até 4 h", count: list.filter(a => a.remainingSec <= 14400).length },
            { label: "Até 12 h", count: list.filter(a => a.remainingSec <= 43200).length },
            { label: "Até 24 h", count: list.filter(a => a.remainingSec <= 86400).length }
        ];
        const maxTotal = Math.max(1, list.length);

        const villageRows = Array.from(grouped.entries())
            .sort((a, b) => {
                const rank = (c: string) => {
                    const s = this.simByVillage.get(c);
                    if (s?.health === "critical") return 0;
                    if (s?.health === "warning") return 1;
                    if (s?.health === "safe") return 3;
                    return 2;
                };
                return rank(a[0]) - rank(b[0]) || b[1].length - a[1].length;
            })
            .map(([coord, attacks]) => {
                const sim = this.simByVillage.get(coord);
                const vNobles = attacks.filter(a => a.threat === "noble").length;
                const checked = Boolean(cfg.checkedVillages[coord]);
                const healthBadge = checked
                    ? `<span class="th-badge th-badge-green">Conferida ✓</span>`
                    : !sim
                        ? `<span class="th-badge th-badge-blue">Sem simulação</span>`
                        : sim.health === "critical"
                            ? `<span class="th-badge th-badge-red">Crítica (cai onda #${(sim.firstFailWaveIndex ?? 0) + 1})</span>`
                            : sim.health === "warning"
                                ? `<span class="th-badge th-badge-amber">Atenção (+${sim.extraFullsSurvived} full)</span>`
                                : `<span class="th-badge th-badge-green">Segura (+${sim.extraFullsSurvived} fulls)</span>`;
                return `
                    <tr>
                        <td class="th-mono"><strong>${escapeHtml(coord)}</strong></td>
                        <td>${healthBadge}</td>
                        <td class="th-num th-mono">${attacks.length}</td>
                        <td class="th-num th-mono ${vNobles > 0 ? "th-text-red" : ""}">${vNobles}</td>
                        <td class="th-mono">${ServerClock.formatCountdown(attacks[0].remainingSec)} (${attacks[0].arrivalHms})</td>
                        <td class="th-num">
                            <button type="button" class="th-btn th-btn-ghost th-btn-xs" data-tool-action="toggle-check" data-coord="${escapeHtml(coord)}">
                                ${checked ? "Reabrir" : "Conferir"}
                            </button>
                        </td>
                    </tr>
                `;
            })
            .join("");

        return `
            <div class="th-kpi-row">
                <div class="th-mini-stat"><span class="th-mini-label">Ataques ativos</span><strong class="th-mini-val th-mono">${list.length}</strong></div>
                <div class="th-mini-stat"><span class="th-mini-label">Próximo impacto</span><strong class="th-mini-val th-mono" style="color:var(--th-accent-soft)">${nextAtk ? ServerClock.formatCountdown(nextAtk.remainingSec) : "—"}</strong></div>
                <div class="th-mini-stat"><span class="th-mini-label">Com nobre</span><strong class="th-mini-val th-mono ${nobles > 0 ? "th-text-red" : ""}">${nobles}</strong></div>
                <div class="th-mini-stat"><span class="th-mini-label">Críticas / Atenção</span><strong class="th-mini-val th-mono ${criticalCount > 0 ? "th-text-red" : "th-text-amber"}">${criticalCount} / ${warningCount}</strong></div>
                <div class="th-mini-stat"><span class="th-mini-label">Sem simulação</span><strong class="th-mini-val th-mono">${unsimulatedCount}</strong></div>
            </div>

            <div class="th-btn-row" style="margin-top:0;margin-bottom:12px">
                <button type="button" class="th-btn th-btn-primary" data-tool-action="simulate-all">${ICONS.play} Simular todas as aldeias</button>
                <button type="button" class="th-btn th-btn-ghost" data-tool-action="bulk-rename">Etiquetar não etiquetados</button>
                ${!this.trainingActive ? `<button type="button" class="th-btn th-btn-ghost" data-tool-action="training-start">${ICONS.sparkles} Testar no Modo Treino</button>` : ""}
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Aldeias Atacadas (${grouped.size}) — por ordem de urgência</div>
                ${grouped.size === 0
                    ? `<p class="th-muted">Nenhum ataque detetado nesta tela. Abre <strong>Visão Geral &gt; Chegando</strong> ou ativa o <strong>Modo Treino</strong> para testar agora mesmo!</p>`
                    : `<div class="th-table-wrap"><table class="th-table">
                        <thead><tr><th>Aldeia</th><th>Saúde da Defesa</th><th class="th-num">Ataques</th><th class="th-num">Nobres</th><th>Próximo</th><th></th></tr></thead>
                        <tbody>${villageRows}</tbody>
                       </table></div>`}
            </div>

            <div class="th-analytics-grid">
                <div class="th-panel">
                    <div class="th-panel-title">Tipos de Ataque</div>
                    ${typeCounts.map(t => `
                        <div class="th-bar-row">
                            <span>${escapeHtml(t.label)}</span>
                            <div class="th-bar-track"><div class="th-bar-fill" style="width:${Math.round((t.count / maxTotal) * 100)}%;background:${t.color}"></div></div>
                            <strong class="th-mono">${t.count}</strong>
                        </div>
                    `).join("")}
                </div>
                <div class="th-panel">
                    <div class="th-panel-title">Quem Está a Atacar &amp; Janelas</div>
                    ${attackers.length === 0
                        ? `<p class="th-muted">Sem atacantes registados.</p>`
                        : attackers.map(([name, cnt]) => `
                            <div class="th-bar-row">
                                <span>${escapeHtml(name)}</span>
                                <div class="th-bar-track"><div class="th-bar-fill" style="width:${Math.round((cnt / maxTotal) * 100)}%;background:var(--th-accent)"></div></div>
                                <strong class="th-mono">${cnt}</strong>
                            </div>
                        `).join("")}
                    <div class="th-divider"></div>
                    ${buckets.map(b => `
                        <div class="th-bar-row">
                            <span>${escapeHtml(b.label)}</span>
                            <div class="th-bar-track"><div class="th-bar-fill" style="width:${Math.round((b.count / maxTotal) * 100)}%;background:var(--th-accent-soft)"></div></div>
                            <strong class="th-mono">${b.count}</strong>
                        </div>
                    `).join("")}
                </div>
            </div>
        `;
    }

    private renderAttacksTab(): string {
        const cfg = this.getConfig();
        const maxSecMap: Record<typeof this.windowFilter, number> = {
            all: Infinity,
            "10m": 600,
            "30m": 1800,
            "1h": 3600,
            "4h": 14400,
            "24h": 86400
        };
        const q = this.searchText.trim().toLowerCase();

        const filtered = this.getActiveIncomings().filter(a => {
            if (this.threatFilter !== "all" && a.threat !== this.threatFilter) return false;
            if (this.onlyNobles && a.threat !== "noble") return false;
            if (a.remainingSec > maxSecMap[this.windowFilter]) return false;
            if (this.hideChecked && cfg.checkedVillages[a.targetCoord]) return false;
            if (q) {
                const hay = `${a.targetCoord} ${a.originCoord} ${a.attackerName} ${a.currentLabel}`.toLowerCase();
                if (!hay.includes(q)) return false;
            }
            return true;
        });

        const grouped = this.groupByVillage(filtered);

        const villageCards = Array.from(grouped.entries()).map(([coord, attacks]) => {
            const sim = this.simByVillage.get(coord);
            const checked = Boolean(cfg.checkedVillages[coord]);
            const nobles = attacks.filter(a => a.threat === "noble");
            const ntSpanMs = nobles.length >= 2 ? nobles[nobles.length - 1].arrivalTs - nobles[0].arrivalTs : null;
            const ntAlert = ntSpanMs !== null && ntSpanMs <= 2500
                ? `<div class="th-nt-alert">⚠ Atenção: ${nobles.length} nobres em ${ntSpanMs} ms (${nobles[0].arrivalHms}.${pad3(nobles[0].arrivalMs)} → ${nobles[nobles.length - 1].arrivalHms}.${pad3(nobles[nobles.length - 1].arrivalMs)})</div>`
                : "";

            // Intercalar retornos da aldeia na linha temporal!
            type TimelineRow =
                | { kind: "incoming"; ts: number; data: DetectedIncoming }
                | { kind: "return"; ts: number; data: ReturningWave };

            const timeline: TimelineRow[] = attacks.map(a => ({ kind: "incoming", ts: a.arrivalTs, data: a }));
            if (this.showReturning) {
                this.returning
                    .filter(r => !r.targetCoord || r.targetCoord === coord)
                    .forEach(r => timeline.push({ kind: "return", ts: r.arrivalTs, data: r }));
            }
            timeline.sort((a, b) => a.ts - b.ts);

            const rowsHtml = timeline.map((entry, idx) => {
                if (entry.kind === "return") {
                    const nextInc = timeline.slice(idx + 1).find(x => x.kind === "incoming");
                    const deltaMs = nextInc ? nextInc.ts - entry.ts : null;
                    const deltaLabel = deltaMs !== null
                        ? (deltaMs < 2000 ? `${deltaMs} ms antes do próximo` : `${(deltaMs / 1000).toFixed(1)} s antes do próximo`)
                        : "Após último ataque";
                    return `
                        <tr class="th-return-row">
                            <td colspan="2"><strong>↩ Retornando</strong> · ${escapeHtml(entry.data.label)}</td>
                            <td class="th-text-blue">${escapeHtml(deltaLabel)}</td>
                            <td class="th-mono">${entry.data.arrivalHms}.${pad3(entry.data.arrivalMs)}</td>
                            <td colspan="2" class="th-muted">Janela natural</td>
                        </tr>
                    `;
                }

                const d = entry.data;
                const c = classifyUnitThreat(d.guessedUnit);
                return `
                    <tr>
                        <td>
                            <div style="display:flex;align-items:center;gap:6px">
                                ${renderUnitIcon(d.guessedUnit, 16)}
                                <span class="th-badge" style="background:${d.threat === "safe" ? "#10b981" : c.color};color:#fff">${escapeHtml(d.currentLabel)}</span>
                            </div>
                        </td>
                        <td class="th-mono">${escapeHtml(d.originCoord || "—")} <span class="th-muted">(${d.distance ? `${d.distance.toFixed(1)}c` : "—"})</span></td>
                        <td>${escapeHtml(d.attackerName)}</td>
                        <td class="th-mono"><strong>${d.arrivalHms}.${pad3(d.arrivalMs)}</strong></td>
                        <td class="th-mono">${ServerClock.formatCountdown(d.remainingSec)}</td>
                        <td class="th-num">
                            <div class="th-row-actions">
                                <button type="button" class="th-btn th-btn-ghost th-btn-xs" data-tool-action="handoff-dodge" data-atk-id="${escapeHtml(d.id)}" title="Abrir em Desviar Tropas">Desviar</button>
                                <button type="button" class="th-btn th-btn-primary th-btn-xs" data-tool-action="handoff-snipe" data-atk-id="${escapeHtml(d.id)}" title="Abrir em Cancel-Snipe">✂ Snipe</button>
                                <button type="button" class="th-btn th-btn-ghost th-btn-xs" data-tool-action="handoff-support" data-atk-id="${escapeHtml(d.id)}" title="Abrir em Snipe por Apoio">Apoio</button>
                                <button type="button" class="th-icon-btn" style="width:22px;height:22px" data-tool-action="ignore-atk" data-atk-id="${escapeHtml(d.id)}" title="Ignorar ataque">${ICONS.close}</button>
                            </div>
                        </td>
                    </tr>
                `;
            }).join("");

            const simSummary = sim
                ? (sim.survivesAll
                    ? `Aguenta (+${sim.extraFullsSurvived} fulls) · Muralha → ${sim.wallAfter}`
                    : `Defesa cai na onda #${(sim.firstFailWaveIndex ?? 0) + 1} · Muralha → ${sim.wallAfter}`)
                : "Ainda não simulada";

            return `
                <div class="th-panel">
                    <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px">
                        <div style="display:flex;align-items:center;gap:8px">
                            <strong class="th-mono" style="font-size:14px">${escapeHtml(coord)}</strong>
                            <span class="th-badge th-badge-blue">${attacks.length} ataques</span>
                            <span class="th-muted" style="font-size:11.5px">${escapeHtml(simSummary)}</span>
                        </div>
                        <div style="display:flex;gap:6px">
                            <button type="button" class="th-btn th-btn-ghost th-btn-xs" data-tool-action="simulate-all">Simular</button>
                            <button type="button" class="th-btn th-btn-ghost th-btn-xs" data-tool-action="toggle-check" data-coord="${escapeHtml(coord)}">${checked ? "Conferida ✓" : "Marcar conferida"}</button>
                        </div>
                    </div>
                    ${ntAlert}
                    <div class="th-table-wrap">
                        <table class="th-table">
                            <thead><tr><th>Comando</th><th>Origem</th><th>Atacante</th><th>Chegada (.ms)</th><th>Restante</th><th class="th-num">Ação Tática</th></tr></thead>
                            <tbody>${rowsHtml}</tbody>
                        </table>
                    </div>
                </div>
            `;
        }).join("");

        return `
            <div class="th-panel">
                <div class="th-form-grid" style="margin-bottom:10px">
                    <input class="th-input" type="text" data-filter-search value="${escapeHtml(this.searchText)}" placeholder="Filtrar por aldeia, coordenada, jogador ou etiqueta...">
                    <div class="th-inline-controls">
                        <label class="th-check"><input type="checkbox" data-filter-flag="onlyNobles" ${this.onlyNobles ? "checked" : ""}><span>Só nobres</span></label>
                        <label class="th-check"><input type="checkbox" data-filter-flag="showReturning" ${this.showReturning ? "checked" : ""}><span>Intercalar retornos</span></label>
                        <label class="th-check"><input type="checkbox" data-filter-flag="hideChecked" ${this.hideChecked ? "checked" : ""}><span>Ocultar conferidas</span></label>
                    </div>
                </div>

                <div class="th-chips" style="margin-bottom:8px">
                    ${(["all", "10m", "30m", "1h", "4h", "24h"] as const).map(w => `
                        <button type="button" class="th-chip ${this.windowFilter === w ? "is-active" : ""}" data-tool-action="filter-window" data-window="${w}">
                            ${w === "all" ? "Qualquer hora" : `< ${w}`}
                        </button>
                    `).join("")}
                </div>

                <div class="th-chips" style="margin-bottom:0">
                    ${(["all", "noble", "ram", "infantry", "fast", "safe"] as const).map(f => `
                        <button type="button" class="th-chip ${this.threatFilter === f ? "is-active" : ""}" data-tool-action="filter-threat" data-threat="${f}">
                            ${({ all: "Todos", noble: "Nobre", ram: "Aríete/Full", infantry: "Infantaria", fast: "Fake/Rápido", safe: "Verificados" })[f]}
                        </button>
                    `).join("")}
                </div>
            </div>

            ${villageCards || `<div class="th-panel"><p class="th-muted">Sem ataques correspondentes aos filtros. Abre <strong>Visão Geral &gt; Chegando</strong> ou experimenta o <strong>Modo Treino</strong>.</p></div>`}
        `;
    }

    private renderSimulatorTab(): string {
        const cfg = this.getConfig();
        const units: UnitId[] = ["axe", "light", "ram", "catapult", "spy"];
        const renderTplRow = (key: "large" | "medium" | "small", label: string) => `
            <tr>
                <td><strong>${label}</strong></td>
                ${units.map(u => `
                    <td class="th-center">
                        <input class="th-unit-input" type="number" min="0" data-tpl-size="${key}" data-tpl-unit="${u}" value="${cfg.templates[key][u] ?? 0}">
                    </td>
                `).join("")}
            </tr>
        `;

        return `
            <div class="th-panel">
                <div class="th-panel-title">Modelos de Ataque Inimigo (usados na Simulação Multi-Onda)</div>
                <div class="th-table-wrap">
                    <table class="th-table">
                        <thead>
                            <tr>
                                <th>Tamanho</th>
                                ${units.map(u => `<th class="th-center">${renderUnitIcon(u, 18)}</th>`).join("")}
                            </tr>
                        </thead>
                        <tbody>
                            ${renderTplRow("large", "Grande (Full)")}
                            ${renderTplRow("medium", "Médio")}
                            ${renderTplRow("small", "Pequeno")}
                        </tbody>
                    </table>
                </div>
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Modificadores de Combate &amp; Saúde da Defesa</div>
                <div class="th-form-grid th-grid-3">
                    <label class="th-field"><span>Muralha padrão (0–20)</span><input class="th-input" type="number" min="0" max="20" data-cfg="defaultWall" value="${cfg.defaultWall}"></label>
                    <label class="th-field"><span>Bónus Defesa / Bandeira (%)</span><input class="th-input" type="number" min="0" max="100" data-cfg="defBonusPct" value="${cfg.defBonusPct}"></label>
                    <label class="th-field"><span>Bónus Ataque Inimigo (%)</span><input class="th-input" type="number" min="0" max="100" data-cfg="attBonusPct" value="${cfg.attBonusPct}"></label>
                    <label class="th-field"><span>Moral (%)</span><input class="th-input" type="number" min="30" max="100" data-cfg="moralePct" value="${cfg.moralePct}"></label>
                    <label class="th-field"><span>Segura (aguenta +N fulls)</span><input class="th-input" type="number" min="1" max="10" data-cfg="safeExtraFulls" value="${cfg.safeExtraFulls}"></label>
                    <label class="th-field"><span>Sem tamanho conta como</span>
                        <select class="th-input" data-cfg="defaultUnknownSize">
                            <option value="large" ${cfg.defaultUnknownSize === "large" ? "selected" : ""}>Grande (Full)</option>
                            <option value="medium" ${cfg.defaultUnknownSize === "medium" ? "selected" : ""}>Médio</option>
                            <option value="small" ${cfg.defaultUnknownSize === "small" ? "selected" : ""}>Pequeno</option>
                        </select>
                    </label>
                </div>
                <label class="th-field" style="margin-top:10px">
                    <span>Ignorar na simulação ataques que contenham estas etiquetas (separadas por vírgula)</span>
                    <input class="th-input" type="text" data-cfg="ignoreTagsCsv" value="${escapeHtml(cfg.ignoreTagsCsv)}">
                </label>
                <div class="th-check-row">
                    <label class="th-check"><input type="checkbox" data-cfg="nightBonus" ${cfg.nightBonus ? "checked" : ""}><span>Considerar Bónus Noturno (+100% defesa)</span></label>
                    <label class="th-check"><input type="checkbox" data-cfg="decisionQueueEnabled" ${cfg.decisionQueueEnabled ? "checked" : ""}><span>Ativar Fila de Decisões (marcar aldeias conferidas)</span></label>
                    <label class="th-check"><input type="checkbox" data-cfg="reopenOnNewNoble" ${cfg.reopenOnNewNoble ? "checked" : ""}><span>Reabrir automaticamente aldeia conferida se entrar um Nobre novo</span></label>
                    <label class="th-check"><input type="checkbox" data-cfg="reopenOnNewFull" ${cfg.reopenOnNewFull ? "checked" : ""}><span>Reabrir automaticamente se entrarem novos ataques</span></label>
                </div>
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
                <div class="th-panel-title">Idioma &amp; Etiquetas Rápidas (${cfg.tags.length})</div>
                <div class="th-chips" style="margin-bottom:10px">
                    ${(["PT", "BR", "EN"] as TagLang[]).map(lang => `
                        <button type="button" class="th-chip ${cfg.lang === lang ? "is-active" : ""}" data-tool-action="set-lang" data-lang="${lang}">Idioma ${lang}</button>
                    `).join("")}
                </div>
                <div class="th-tag-list">${chips}</div>
                <div class="th-form-grid" style="margin-top:14px">
                    <label class="th-field"><span>Tamanho dos botões na página (px)</span><input class="th-input" type="number" min="8" max="14" data-cfg="fontSize" value="${cfg.fontSize}"></label>
                    <label class="th-field"><span>Delay de etiquetagem automática (s)</span><input class="th-input" type="number" min="0" max="15" data-cfg="autoTagDelaySec" value="${cfg.autoTagDelaySec}"></label>
                    <label class="th-field"><span>Etiqueta auto ao Desviar</span><input class="th-input" type="text" data-cfg="autoRetagDodge" value="${escapeHtml(cfg.autoRetagDodge)}"></label>
                    <label class="th-field"><span>Etiqueta auto ao Snipar</span><input class="th-input" type="text" data-cfg="autoRetagSnipe" value="${escapeHtml(cfg.autoRetagSnipe)}"></label>
                </div>
                <div class="th-check-row">
                    <label class="th-check"><input type="checkbox" data-cfg="preserveOriginalText" ${cfg.preserveOriginalText ? "checked" : ""}><span>Preservar texto anterior ao aplicar nova etiqueta</span></label>
                </div>
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Criar Nova Etiqueta</div>
                <div class="th-form-grid th-grid-3">
                    <label class="th-field"><span>Sigla</span><input class="th-input" type="text" maxlength="6" data-new-tag-short placeholder="NT"></label>
                    <label class="th-field"><span>Texto da etiqueta</span><input class="th-input" type="text" maxlength="32" data-new-tag-label placeholder="[Noble Train]"></label>
                    <label class="th-field"><span>Cor</span><input class="th-input" type="color" data-new-tag-color value="#f43f5e"></label>
                </div>
                <div class="th-btn-row">
                    <button type="button" class="th-btn th-btn-primary" data-tool-action="add-tag">Adicionar</button>
                    <button type="button" class="th-btn th-btn-ghost" data-tool-action="reset-tags">Repor predefinições</button>
                </div>
            </div>
        `;
    }

    private renderTrainingTab(): string {
        const scenarios: Array<{ id: TrainingScenarioId; title: string; desc: string }> = [
            {
                id: "nt_classic",
                title: "Trem de Nobres Clássico (1 Full + 4 Nobres em 300ms)",
                desc: "Simula um NT apertado com limpeza 300ms antes e 2 retornos de farm intercalados para praticar Cancel-Snipe."
            },
            {
                id: "multi_village",
                title: "Operação Multi-Aldeia (3 aldeias, 8 ataques)",
                desc: "Pratica priorização de urgência, simulação multi-onda, Fila de Decisões e filtros."
            },
            {
                id: "fakes_bt",
                title: "Backtime + Fakes",
                desc: "Simula um Backtime de 120ms após o regresso do teu Full para testar Esquiva de BT e Desvio."
            }
        ];

        return `
            <div class="th-panel">
                <div class="th-panel-title">${ICONS.sparkles} Simulador de Treino Defensivo (100% Seguro / Offline)</div>
                <p class="th-help">Escolhe um cenário abaixo para gerar ataques virtuais no Centro de Defesa. Nada é enviado para o servidor do Tribal Wars.</p>
                <div style="display:flex;flex-direction:column;gap:8px">
                    ${scenarios.map(s => `
                        <button type="button" class="th-mode-card ${this.trainingActive && this.trainingScenario === s.id ? "is-selected" : ""}"
                            data-tool-action="training-select" data-scenario="${s.id}">
                            <div class="th-mode-text">
                                <strong>${escapeHtml(s.title)}</strong>
                                <span>${escapeHtml(s.desc)}</span>
                            </div>
                            ${this.trainingActive && this.trainingScenario === s.id ? `<span class="th-in-use">em curso</span>` : `<span class="th-badge th-badge-blue">Iniciar</span>`}
                        </button>
                    `).join("")}
                </div>
                ${this.trainingActive ? `
                    <div class="th-btn-row">
                        <button type="button" class="th-btn th-btn-danger" data-tool-action="training-stop">Desativar Modo Treino</button>
                    </div>
                ` : ""}
            </div>
        `;
    }

    public async onAction(action: string, target: HTMLElement, container: HTMLElement): Promise<void> {
        const cfg = this.getConfig();

        if (action === "simulate-all") {
            this.simulateAllVillages();
        } else if (action === "bulk-rename") {
            await this.bulkRenameUntagged();
        } else if (action === "filter-threat") {
            this.threatFilter = (target.dataset.threat as ThreatLevel | "all") ?? "all";
        } else if (action === "filter-window") {
            this.windowFilter = (target.dataset.window as typeof this.windowFilter) ?? "all";
        } else if (action === "toggle-check") {
            const coord = target.dataset.coord;
            if (!coord) return;
            const next = { ...cfg.checkedVillages };
            if (next[coord]) {
                delete next[coord];
            } else {
                const list = this.getActiveIncomings().filter(a => a.targetCoord === coord);
                next[coord] = {
                    at: Date.now(),
                    attackCount: list.length,
                    nobleCount: list.filter(a => a.threat === "noble").length
                };
            }
            Store.setToolConfig(this.id, { checkedVillages: next });
        } else if (action === "ignore-atk") {
            const id = target.dataset.atkId;
            if (id && !cfg.ignoredIds.includes(id)) {
                Store.setToolConfig(this.id, { ignoredIds: [...cfg.ignoredIds, id] });
            }
        } else if (action === "handoff-dodge" || action === "handoff-snipe" || action === "handoff-support") {
            const id = target.dataset.atkId;
            const atk = this.detected.find(d => d.id === id);
            if (!atk) return;
            const mapAction = action === "handoff-dodge" ? "dodge" : action === "handoff-snipe" ? "cancel-snipe" : "support-snipe";
            EventBus.emit("defense:handoff", {
                action: mapAction,
                targetVillageCoord: atk.targetCoord,
                originCoord: atk.originCoord,
                arrivalTs: atk.arrivalTs,
                arrivalHms: atk.arrivalHms,
                arrivalMs: atk.arrivalMs,
                label: atk.currentLabel,
                commandId: atk.id
            });
            EventBus.emit("toast:show", {
                message: `Ataque (${atk.arrivalHms}.${pad3(atk.arrivalMs)}) enviado para ${mapAction === "dodge" ? "Desviar Tropas" : mapAction === "cancel-snipe" ? "Cancel-Snipe" : "Snipe por Apoio"}!`,
                level: "success"
            });
        } else if (action === "training-start" || action === "training-restart") {
            this.trainingActive = true;
            this.scanAndInject();
            this.simulateAllVillages();
        } else if (action === "training-select") {
            this.trainingScenario = (target.dataset.scenario as TrainingScenarioId) ?? "nt_classic";
            this.trainingActive = true;
            this.scanAndInject();
            this.simulateAllVillages();
        } else if (action === "training-stop") {
            this.trainingActive = false;
            this.simByVillage.clear();
            this.scanAndInject();
        } else if (action === "set-lang") {
            const lang = (target.dataset.lang as TagLang) ?? "PT";
            Store.setToolConfig(this.id, { lang, tags: LANG_TAGS[lang] });
        } else if (action === "remove-tag") {
            const idx = Number(target.dataset.index);
            if (!Number.isInteger(idx)) return;
            Store.setToolConfig(this.id, { tags: cfg.tags.filter((_, i) => i !== idx) });
        } else if (action === "add-tag") {
            const short = container.querySelector<HTMLInputElement>("[data-new-tag-short]")?.value.trim() ?? "";
            const label = container.querySelector<HTMLInputElement>("[data-new-tag-label]")?.value.trim() ?? "";
            const bg = container.querySelector<HTMLInputElement>("[data-new-tag-color]")?.value ?? "#f43f5e";
            if (!short || !label) return;
            Store.setToolConfig(this.id, {
                tags: [...cfg.tags, { short, label, bg, fg: "#ffffff", threat: "noble" }]
            });
        } else if (action === "reset-tags") {
            Store.setToolConfig(this.id, { tags: LANG_TAGS[cfg.lang] });
        }

        if (this.running && !this.trainingActive) {
            document.querySelectorAll(".th-tagger-bar").forEach(el => el.remove());
            this.scanAndInject();
        }
    }

    public onChange(target: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement): void {
        if (target.dataset.filterSearch !== undefined) {
            this.searchText = target.value;
            return;
        }
        if (target.dataset.filterFlag && target instanceof HTMLInputElement) {
            const f = target.dataset.filterFlag;
            if (f === "onlyNobles") this.onlyNobles = target.checked;
            else if (f === "showReturning") this.showReturning = target.checked;
            else if (f === "hideChecked") this.hideChecked = target.checked;
            return;
        }
        if (target.dataset.tplSize && target.dataset.tplUnit) {
            const cfg = this.getConfig();
            const size = target.dataset.tplSize as "large" | "medium" | "small";
            const unit = target.dataset.tplUnit as UnitId;
            const qty = Math.max(0, Math.floor(Number(target.value) || 0));
            Store.setToolConfig(this.id, {
                templates: {
                    ...cfg.templates,
                    [size]: { ...cfg.templates[size], [unit]: qty }
                }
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
