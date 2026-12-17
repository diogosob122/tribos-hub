import { UnitCountMap } from "./FarmCalculator";

export interface WallLevelPreset {
    level: number;
    axe: number;
    ram: number;
    light: number;
    spy: number;
}

export interface WallBreakerConfig {
    enabled: boolean;
    minLevel: number;
    includeScout: boolean;
    presets: WallLevelPreset[];
}

export const DEFAULT_WALL_PRESETS: WallLevelPreset[] = [
    { level: 1, axe: 25,  ram: 2,  light: 0, spy: 1 },
    { level: 2, axe: 50,  ram: 4,  light: 0, spy: 1 },
    { level: 3, axe: 80,  ram: 7,  light: 0, spy: 1 },
    { level: 4, axe: 120, ram: 10, light: 0, spy: 1 },
    { level: 5, axe: 180, ram: 15, light: 0, spy: 1 },
    { level: 6, axe: 250, ram: 22, light: 0, spy: 1 },
    { level: 7, axe: 320, ram: 30, light: 0, spy: 1 },
    { level: 8, axe: 400, ram: 40, light: 0, spy: 1 }
];

export const DEFAULT_WALL_BREAKER_CONFIG: WallBreakerConfig = {
    enabled: false,
    minLevel: 1,
    includeScout: true,
    presets: DEFAULT_WALL_PRESETS
};

export function getWallBreakerUnits(
    wallLevel: number | null,
    cfg: WallBreakerConfig
): UnitCountMap | null {
    if (!cfg.enabled || wallLevel === null || wallLevel < cfg.minLevel || wallLevel <= 0) {
        return null;
    }

    const sorted = [...cfg.presets].sort((a, b) => a.level - b.level);
    let chosen = sorted.find(p => p.level === wallLevel);
    if (!chosen) {
        chosen = sorted[sorted.length - 1];
    }
    if (!chosen) return null;

    const units: UnitCountMap = {};
    if (chosen.axe > 0) units.axe = chosen.axe;
    if (chosen.ram > 0) units.ram = chosen.ram;
    if (chosen.light > 0) units.light = chosen.light;
    if (cfg.includeScout && chosen.spy > 0) units.spy = chosen.spy;
    return units;
}

export function formatWallBreakerSummary(cfg: WallBreakerConfig): string {
    const lv3 = cfg.presets.find(p => p.level === 3) ?? cfg.presets[0];
    if (!lv3) return `a partir do nível ${cfg.minLevel}`;
    const parts: string[] = [];
    if (lv3.axe > 0) parts.push(`${lv3.axe} Bárbaro`);
    if (lv3.ram > 0) parts.push(`${lv3.ram} Aríete`);
    if (lv3.light > 0) parts.push(`${lv3.light} CL`);
    const scoutPart = cfg.includeScout && lv3.spy > 0 ? ` · ${lv3.spy} explorador junto` : "";
    return `a partir do nível ${cfg.minLevel} · nível ${lv3.level} leva ${parts.join(", ")}${scoutPart}`;
}
