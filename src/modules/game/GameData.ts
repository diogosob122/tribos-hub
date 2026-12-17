import { getPageWindow } from "../../game/pageWindow";

function gd(): typeof game_data | undefined {
    return getPageWindow().game_data;
}

export class GameData {
    public static get available(): boolean {
        const g = gd();
        return Boolean(g?.player && g?.village);
    }

    public static get world(): string {
        const g = gd();
        if (g?.world) return g.world;
        const host = window.location.hostname;
        return host ? host.split(".")[0] : "local";
    }

    public static get csrf(): string {
        return gd()?.csrf ?? "";
    }

    public static get playerName(): string {
        return this.available ? gd()!.player.name ?? "" : "";
    }

    public static get playerId(): number {
        return this.available ? gd()!.player.id ?? 0 : 0;
    }

    public static get playerPoints(): number {
        if (!this.available) return 0;
        const n = Number(String(gd()!.player.points ?? "0").replace(/\D/g, ""));
        return Number.isFinite(n) ? n : 0;
    }

    public static get playerVillages(): number {
        if (!this.available) return 0;
        const n = Number(gd()!.player.villages ?? 1);
        return Number.isFinite(n) && n > 0 ? n : 1;
    }

    public static get incomings(): number {
        const g = gd();
        if (g?.player) {
            const n = Number(g.player.incomings);
            if (Number.isFinite(n) && n >= 0) return n;
        }
        const dom = document.getElementById("incomings_amount")?.textContent?.trim();
        const parsed = Number(dom);
        return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
    }

    public static get villageId(): number {
        return this.available ? gd()!.village.id ?? 0 : 0;
    }

    public static get villageName(): string {
        return this.available ? gd()!.village.name ?? "" : "";
    }

    public static get villageDisplayName(): string {
        return this.available ? gd()!.village.display_name ?? "" : "";
    }

    public static get villagePoints(): number {
        if (!this.available) return 0;
        const n = Number(gd()!.village.points ?? 0);
        return Number.isFinite(n) && n > 0 ? n : 0;
    }

    public static get villageCoord(): string | null {
        const g = gd();
        if (g?.village?.coord) return g.village.coord;
        if (g?.village && Number.isFinite(g.village.x) && Number.isFinite(g.village.y)) {
            return `${g.village.x}|${g.village.y}`;
        }
        const src = `${this.villageDisplayName} ${this.villageName}`;
        const m = src.match(/(?:^|\D)(\d{3})\|(\d{3})(?:\D|$)/);
        return m ? `${m[1]}|${m[2]}` : null;
    }

    public static get hasFarmAssistant(): boolean {
        return Boolean(gd()?.features?.FarmAssistent?.active);
    }

    public static get wood(): number {
        return this.available ? gd()!.village.wood ?? 0 : 0;
    }

    public static get stone(): number {
        return this.available ? gd()!.village.stone ?? 0 : 0;
    }

    public static get iron(): number {
        return this.available ? gd()!.village.iron ?? 0 : 0;
    }

    public static get pop(): number {
        return this.available ? Number(gd()!.village.pop ?? 0) : 0;
    }

    public static get popMax(): number {
        return this.available ? Number(gd()!.village.pop_max ?? 0) : 0;
    }

    public static get storageMax(): number | null {
        if (!this.available) return null;
        const value = Number(gd()!.village.storage_max);
        return Number.isFinite(value) && value > 0 ? value : null;
    }

    public static get buildings(): Record<string, number> {
        const g = gd();
        if (!g?.village?.buildings) return {};
        return Object.fromEntries(
            Object.entries(g.village.buildings)
                .map(([name, level]) => [name, Number(level)])
                .filter(([, level]) => Number.isFinite(level))
        );
    }

    public static get production(): { wood: number | null; stone: number | null; iron: number | null } {
        const g = gd();
        if (!g?.village) return { wood: null, stone: null, iron: null };
        const valuePerSecond = (n: number | string | undefined) => {
            if (n === undefined || n === "") return null;
            const parsed = Number(n);
            return Number.isFinite(parsed) && parsed >= 0 ? Math.round(parsed * 3600) : null;
        };
        return {
            wood: valuePerSecond(g.village.wood_prod),
            stone: valuePerSecond(g.village.stone_prod),
            iron: valuePerSecond(g.village.iron_prod)
        };
    }
}
