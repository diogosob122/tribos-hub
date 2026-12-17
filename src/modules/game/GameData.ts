export class GameData {
    public static get available(): boolean {
        return typeof game_data !== "undefined" && Boolean(game_data?.player && game_data?.village);
    }

    public static get world(): string {
        if (this.available && game_data.world) return game_data.world;
        const host = window.location.hostname;
        return host ? host.split(".")[0] : "local";
    }

    public static get csrf(): string {
        return this.available ? game_data.csrf ?? "" : "";
    }

    public static get playerName(): string {
        return this.available ? game_data.player.name ?? "" : "";
    }

    public static get playerId(): number {
        return this.available ? game_data.player.id ?? 0 : 0;
    }

    public static get playerPoints(): number {
        if (!this.available) return 0;
        const n = Number(String(game_data.player.points ?? "0").replace(/\D/g, ""));
        return Number.isFinite(n) ? n : 0;
    }

    public static get playerVillages(): number {
        if (!this.available) return 0;
        const n = Number(game_data.player.villages ?? 1);
        return Number.isFinite(n) && n > 0 ? n : 1;
    }

    public static get incomings(): number {
        if (!this.available) return 0;
        const n = Number(game_data.player.incomings);
        if (Number.isFinite(n) && n >= 0) return n;
        const dom = document.getElementById("incomings_amount")?.textContent?.trim();
        const parsed = Number(dom);
        return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
    }

    public static get villageId(): number {
        return this.available ? game_data.village.id ?? 0 : 0;
    }

    public static get villageName(): string {
        return this.available ? game_data.village.name ?? "" : "";
    }

    public static get villageDisplayName(): string {
        return this.available ? game_data.village.display_name ?? "" : "";
    }

    public static get villagePoints(): number {
        if (!this.available) return 0;
        const n = Number(game_data.village.points ?? 0);
        return Number.isFinite(n) && n > 0 ? n : 0;
    }

    public static get villageCoord(): string | null {
        if (this.available && game_data.village.coord) return game_data.village.coord;
        if (this.available && Number.isFinite(game_data.village.x) && Number.isFinite(game_data.village.y)) {
            return `${game_data.village.x}|${game_data.village.y}`;
        }
        const src = `${this.villageDisplayName} ${this.villageName}`;
        const m = src.match(/(?:^|\D)(\d{3})\|(\d{3})(?:\D|$)/);
        return m ? `${m[1]}|${m[2]}` : null;
    }

    public static get hasFarmAssistant(): boolean {
        return Boolean(this.available && game_data.features?.FarmAssistent?.active);
    }

    public static get wood(): number {
        return this.available ? game_data.village.wood ?? 0 : 0;
    }

    public static get stone(): number {
        return this.available ? game_data.village.stone ?? 0 : 0;
    }

    public static get iron(): number {
        return this.available ? game_data.village.iron ?? 0 : 0;
    }

    public static get pop(): number {
        return this.available ? Number(game_data.village.pop ?? 0) : 0;
    }

    public static get popMax(): number {
        return this.available ? Number(game_data.village.pop_max ?? 0) : 0;
    }

    public static get storageMax(): number | null {
        if (!this.available) return null;
        const value = Number(game_data.village.storage_max);
        return Number.isFinite(value) && value > 0 ? value : null;
    }

    public static get buildings(): Record<string, number> {
        if (!this.available || !game_data.village.buildings) return {};
        return Object.fromEntries(
            Object.entries(game_data.village.buildings)
                .map(([name, level]) => [name, Number(level)])
                .filter(([, level]) => Number.isFinite(level))
        );
    }

    public static get production(): { wood: number | null; stone: number | null; iron: number | null } {
        if (!this.available) return { wood: null, stone: null, iron: null };
        const valuePerSecond = (n: number | string | undefined) => {
            if (n === undefined || n === "") return null;
            const parsed = Number(n);
            return Number.isFinite(parsed) && parsed >= 0 ? Math.round(parsed * 3600) : null;
        };
        return {
            wood: valuePerSecond(game_data.village.wood_prod),
            stone: valuePerSecond(game_data.village.stone_prod),
            iron: valuePerSecond(game_data.village.iron_prod)
        };
    }
}
