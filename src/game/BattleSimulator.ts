import { UnitId } from "./UnitDatabase";

export type TroopMap = Partial<Record<UnitId, number>>;

export interface CombatUnitStats {
    off: number;
    defInf: number;
    defCav: number;
    defArch: number;
    kind: "inf" | "cav" | "arch" | "spy";
}

/** Estatísticas oficiais de combate base do Tribal Wars */
export const COMBAT_STATS: Record<UnitId, CombatUnitStats> = {
    spear:    { off: 10,  defInf: 15,  defCav: 45,  defArch: 20,  kind: "inf" },
    sword:    { off: 25,  defInf: 50,  defCav: 15,  defArch: 40,  kind: "inf" },
    axe:      { off: 40,  defInf: 10,  defCav: 5,   defArch: 10,  kind: "inf" },
    archer:   { off: 15,  defInf: 50,  defCav: 40,  defArch: 5,   kind: "arch" },
    spy:      { off: 0,   defInf: 2,   defCav: 1,   defArch: 2,   kind: "spy" },
    light:    { off: 130, defInf: 30,  defCav: 40,  defArch: 30,  kind: "cav" },
    marcher:  { off: 120, defInf: 40,  defCav: 30,  defArch: 50,  kind: "arch" },
    heavy:    { off: 150, defInf: 200, defCav: 80,  defArch: 180, kind: "cav" },
    ram:      { off: 2,   defInf: 20,  defCav: 50,  defArch: 20,  kind: "inf" },
    catapult: { off: 100, defInf: 100, defCav: 50,  defArch: 100, kind: "inf" },
    knight:   { off: 150, defInf: 250, defCav: 400, defArch: 150, kind: "cav" },
    snob:     { off: 30,  defInf: 100, defCav: 50,  defArch: 100, kind: "inf" }
};

export interface EnemyAttackTemplates {
    large: TroopMap;
    medium: TroopMap;
    small: TroopMap;
}

export const DEFAULT_ENEMY_TEMPLATES: EnemyAttackTemplates = {
    large:  { axe: 6000, light: 3000, ram: 350, catapult: 50, spy: 50 },
    medium: { axe: 3000, light: 1500, ram: 180, spy: 20 },
    small:  { axe: 600,  light: 250,  ram: 30,  spy: 10 }
};

export interface SimModifiers {
    wallLevel: number;
    nightBonus: boolean;
    defBonusPct: number;
    attBonusPct: number;
    moralePct: number;
    luckPct: number;
}

export interface WaveSimResult {
    winner: "defender" | "attacker";
    survivingDefenders: TroopMap;
    survivingAttackers: TroopMap;
    wallBefore: number;
    wallAfter: number;
    defLossPct: number;
    attLossPct: number;
}

export interface MultiWaveHealthResult {
    health: "safe" | "warning" | "critical";
    survivesAll: boolean;
    extraFullsSurvived: number;
    wallAfter: number;
    survivingDefenders: TroopMap;
    wavesSimulated: number;
    firstFailWaveIndex: number | null;
}

function totalUnits(map: TroopMap): number {
    let s = 0;
    for (const v of Object.values(map)) s += Math.max(0, Math.floor(v ?? 0));
    return s;
}

function scaleMap(map: TroopMap, surviveRatio: number): TroopMap {
    const out: TroopMap = {};
    for (const [k, v] of Object.entries(map)) {
        const qty = Math.max(0, Math.floor((v ?? 0) * surviveRatio));
        if (qty > 0) out[k as UnitId] = qty;
    }
    return out;
}

/**
 * Simula uma onda de combate Tribal Wars com aproximação fiel da fórmula oficial:
 * - Força atacante por classe (inf / cav / arch)
 * - Defesa ponderada pela proporção de cada classe atacante
 * - Muralha (base + 1.037^wall), redução preliminar por aríetes, bónus noturno, moral e sorte
 * - Expoente clássico de perdas `(menor / maior)^1.5`
 */
export function simulateSingleWave(
    attackers: TroopMap,
    defenders: TroopMap,
    mods: Partial<SimModifiers> = {}
): WaveSimResult {
    const wallBefore = Math.max(0, Math.min(20, Math.round(mods.wallLevel ?? 20)));
    const nightMult = mods.nightBonus ? 2.0 : 1.0;
    const defBonus = 1 + (mods.defBonusPct ?? 0) / 100;
    const attBonus = 1 + (mods.attBonusPct ?? 0) / 100;
    const morale = Math.max(0.3, Math.min(1.0, (mods.moralePct ?? 100) / 100));
    const luck = 1 + Math.max(-25, Math.min(25, mods.luckPct ?? 0)) / 100;

    // 1. Força ofensiva por classe
    let offInf = 0;
    let offCav = 0;
    let offArch = 0;
    for (const [u, qty] of Object.entries(attackers)) {
        const n = Math.max(0, Math.floor(qty ?? 0));
        if (n <= 0) continue;
        const st = COMBAT_STATS[u as UnitId];
        if (!st || st.kind === "spy") continue;
        const p = n * st.off;
        if (st.kind === "inf") offInf += p;
        else if (st.kind === "cav") offCav += p;
        else if (st.kind === "arch") offArch += p;
    }

    const totalOffRaw = offInf + offCav + offArch;
    if (totalOffRaw <= 0) {
        return {
            winner: "defender",
            survivingDefenders: { ...defenders },
            survivingAttackers: { ...attackers },
            wallBefore,
            wallAfter: wallBefore,
            defLossPct: 0,
            attLossPct: 0
        };
    }

    // 2. Redução efetiva da muralha antes do combate (aproximação TW para aríetes)
    const rams = Math.max(0, Math.floor(attackers.ram ?? 0));
    const maxRamDrop = Math.floor(wallBefore / 2);
    const effectiveWall = rams > 0
        ? Math.max(wallBefore - maxRamDrop, Math.round(wallBefore - rams / (4 * Math.pow(1.09, wallBefore))))
        : wallBefore;

    const wallMult = Math.pow(1.037, Math.max(0, effectiveWall));
    const wallBaseDef = 20 + effectiveWall * 50;

    // 3. Força defensiva ponderada pela composição atacante
    let defInf = 0;
    let defCav = 0;
    let defArch = 0;
    for (const [u, qty] of Object.entries(defenders)) {
        const n = Math.max(0, Math.floor(qty ?? 0));
        if (n <= 0) continue;
        const st = COMBAT_STATS[u as UnitId];
        if (!st) continue;
        defInf += n * st.defInf;
        defCav += n * st.defCav;
        defArch += n * st.defArch;
    }

    const wInf = offInf / totalOffRaw;
    const wCav = offCav / totalOffRaw;
    const wArch = offArch / totalOffRaw;

    const totalOff = totalOffRaw * attBonus * morale * luck;
    const weightedDef = defInf * wInf + defCav * wCav + defArch * wArch;
    const totalDef = (weightedDef + wallBaseDef) * wallMult * nightMult * defBonus;

    let winner: "defender" | "attacker";
    let defLossRatio = 0;
    let attLossRatio = 0;

    if (totalOff >= totalDef) {
        winner = "attacker";
        defLossRatio = 1;
        attLossRatio = totalOff > 0 ? Math.min(1, Math.pow(totalDef / totalOff, 1.5)) : 1;
    } else {
        winner = "defender";
        attLossRatio = 1;
        defLossRatio = totalDef > 0 ? Math.min(1, Math.pow(totalOff / totalDef, 1.5)) : 1;
    }

    // 4. Dano final na muralha pelos aríetes sobreviventes / proporção de combate
    let wallAfter = wallBefore;
    if (rams > 0 && wallBefore > 0) {
        const ramPower = winner === "attacker"
            ? rams * (1 - attLossRatio * 0.5)
            : rams * Math.min(0.65, defLossRatio);
        const drop = Math.floor(ramPower / (2.4 * Math.pow(1.09, wallBefore)));
        wallAfter = Math.max(0, wallBefore - drop);
    }

    const survivingDefenders = scaleMap(defenders, 1 - defLossRatio);
    const survivingAttackers = scaleMap(attackers, 1 - attLossRatio);

    return {
        winner,
        survivingDefenders,
        survivingAttackers,
        wallBefore,
        wallAfter,
        defLossPct: Math.round(defLossRatio * 100),
        attLossPct: Math.round(attLossRatio * 100)
    };
}

/**
 * Simula uma sequência completa de ondas contra uma aldeia e avalia a "Saúde da Defesa"
 * (Segura / Atenção / Crítica) calculando quantos Fulls extra a aldeia ainda aguentaria.
 */
export function evaluateVillageDefense(
    waves: TroopMap[],
    initialDefenders: TroopMap,
    mods: Partial<SimModifiers>,
    extraFullTemplate: TroopMap,
    thresholds: { safeExtra: number; warnExtra: number } = { safeExtra: 3, warnExtra: 1 }
): MultiWaveHealthResult {
    let curDef: TroopMap = { ...initialDefenders };
    let curWall = Math.max(0, Math.min(20, Math.round(mods.wallLevel ?? 20)));
    let firstFailWaveIndex: number | null = null;

    for (let i = 0; i < waves.length; i++) {
        const res = simulateSingleWave(waves[i], curDef, { ...mods, wallLevel: curWall });
        curDef = res.survivingDefenders;
        curWall = res.wallAfter;
        if (res.winner === "attacker" && firstFailWaveIndex === null) {
            firstFailWaveIndex = i;
        }
    }

    const survivesAll = firstFailWaveIndex === null && totalUnits(curDef) > 0;
    let extraFullsSurvived = 0;

    if (survivesAll) {
        let probeDef = { ...curDef };
        let probeWall = curWall;
        for (let k = 0; k < 12; k++) {
            const probe = simulateSingleWave(extraFullTemplate, probeDef, { ...mods, wallLevel: probeWall });
            if (probe.winner === "attacker") break;
            extraFullsSurvived++;
            probeDef = probe.survivingDefenders;
            probeWall = probe.wallAfter;
        }
    }

    let health: "safe" | "warning" | "critical";
    if (!survivesAll) health = "critical";
    else if (extraFullsSurvived >= thresholds.safeExtra) health = "safe";
    else if (extraFullsSurvived >= thresholds.warnExtra) health = "warning";
    else health = "warning";

    return {
        health,
        survivesAll,
        extraFullsSurvived,
        wallAfter: curWall,
        survivingDefenders: curDef,
        wavesSimulated: waves.length,
        firstFailWaveIndex
    };
}
