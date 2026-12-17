import { Store } from "../core/Store";
import { getPageWindow } from "./pageWindow";
import { UNIT_SPECS, UnitId } from "./UnitDatabase";

export interface WorldSettings extends Record<string, unknown> {
    worldSpeed: number;
    unitSpeed: number;
    fakeLimitPct: number;
    hasArchers: boolean;
    hasPaladin: boolean;
    cancelWindowMin: number;
    nightBonusStart: number;
    nightBonusEnd: number;
}

const DEFAULT_WORLD: WorldSettings = {
    worldSpeed: 1,
    unitSpeed: 1,
    fakeLimitPct: 1,
    hasArchers: false,
    hasPaladin: true,
    cancelWindowMin: 10,
    nightBonusStart: 0,
    nightBonusEnd: 8
};

const CONFIG_ID = "__world_config__";

class WorldConfigImpl {
    private loadedFromServer = false;

    public get(): WorldSettings {
        const cfg = Store.getToolConfig<WorldSettings>(CONFIG_ID, DEFAULT_WORLD);
        // Auto-detect archers from game_data.units if present
        const gd = getPageWindow().game_data;
        if (gd && Array.isArray(gd.units)) {
            cfg.hasArchers = gd.units.includes("archer");
            cfg.hasPaladin = gd.units.includes("knight");
        }
        return cfg;
    }

    public update(patch: Partial<WorldSettings>): void {
        Store.setToolConfig(CONFIG_ID, patch);
    }

    /** Tenta carregar interface.php?func=get_config (XML público do mundo TW) uma vez por sessão */
    public async fetchFromServer(): Promise<WorldSettings> {
        if (this.loadedFromServer) return this.get();
        this.loadedFromServer = true;
        try {
            const res = await fetch("/interface.php?func=get_config", { credentials: "same-origin" });
            if (!res.ok) return this.get();
            const xml = await res.text();
            const doc = new DOMParser().parseFromString(xml, "text/xml");
            const num = (tag: string): number | null => {
                const txt = doc.querySelector(tag)?.textContent?.trim();
                if (!txt) return null;
                const v = Number(txt);
                return Number.isFinite(v) ? v : null;
            };
            const patch: Partial<WorldSettings> = {};
            const speed = num("config > speed");
            const unitSpeed = num("config > unit_speed");
            const fakeLimit = num("config > game > fake_limit");
            const cancelSec = num("config > commands > command_cancel_time");
            const archers = num("config > game > archer");
            const nightStart = num("config > night > start_hour");
            const nightEnd = num("config > night > end_hour");

            if (speed !== null && speed > 0) patch.worldSpeed = speed;
            if (unitSpeed !== null && unitSpeed > 0) patch.unitSpeed = unitSpeed;
            if (fakeLimit !== null && fakeLimit >= 0) patch.fakeLimitPct = fakeLimit;
            if (cancelSec !== null && cancelSec > 0) patch.cancelWindowMin = Math.round(cancelSec / 60);
            if (archers !== null) patch.hasArchers = archers > 0;
            if (nightStart !== null) patch.nightBonusStart = nightStart;
            if (nightEnd !== null) patch.nightBonusEnd = nightEnd;

            if (Object.keys(patch).length > 0) {
                this.update(patch);
            }
        } catch {
            // Ambiente offline/sandbox local — usa definições atuais
        }
        return this.get();
    }

    /** Tempo de viagem em segundos de uma unidade para uma distância em campos */
    public travelSeconds(unit: UnitId, distanceFields: number): number {
        const cfg = this.get();
        const factor = Math.max(0.1, Number(cfg.worldSpeed) * Number(cfg.unitSpeed));
        const minPerField = UNIT_SPECS[unit].baseMinPerField / factor;
        return Math.round(distanceFields * minPerField * 60);
    }

    /** População mínima obrigatória pelo limite de fake para uma aldeia de N pontos */
    public minFakePopulation(villagePoints: number): number {
        const cfg = this.get();
        if (!cfg.fakeLimitPct || cfg.fakeLimitPct <= 0) return 0;
        return Math.ceil((Math.max(0, villagePoints) * cfg.fakeLimitPct) / 100);
    }

    public isNightBonusHour(date: Date = new Date()): boolean {
        const cfg = this.get();
        const h = date.getHours();
        if (cfg.nightBonusStart === cfg.nightBonusEnd) return false;
        if (cfg.nightBonusStart < cfg.nightBonusEnd) {
            return h >= cfg.nightBonusStart && h < cfg.nightBonusEnd;
        }
        return h >= cfg.nightBonusStart || h < cfg.nightBonusEnd;
    }
}

export const WorldConfig = new WorldConfigImpl();
