import { GameData } from "../modules/game/GameData";

export type ResourceForecast = {
    amount: number;
    productionPerHour: number | null;
    storageMax: number | null;
    minutesUntilFull: number | null;
    fillPercent: number | null;
};

export class ResourcesManager {

    private static readDisplayedAmount(id: "wood" | "stone" | "iron"): number | null {
        const text = document.getElementById(id)?.textContent?.trim();
        if (!text) return null;
        const digits = text.replace(/\D/g, "");
        if (!digits) return null;
        const value = Number(digits);
        return Number.isFinite(value) ? value : null;
    }

    public static getWood(): number {
        return this.readDisplayedAmount("wood") ?? GameData.wood;
    }

    public static getStone(): number {
        return this.readDisplayedAmount("stone") ?? GameData.stone;
    }

    public static getIron(): number {
        return this.readDisplayedAmount("iron") ?? GameData.iron;
    }

    public static getAll() {
        return {
            wood: this.getWood(),
            stone: this.getStone(),
            iron: this.getIron()
        };
    }

    public static getForecasts(): Record<"wood" | "stone" | "iron", ResourceForecast> {
        const amounts = this.getAll();
        const production = GameData.production;
        const storageMax = GameData.storageMax;
        const forecast = (amount: number, productionPerHour: number | null): ResourceForecast => ({
            amount,
            productionPerHour,
            storageMax,
            minutesUntilFull: storageMax === null || productionPerHour === null || productionPerHour <= 0
                ? null
                : Math.max(0, (storageMax - amount) / productionPerHour * 60),
            fillPercent: storageMax === null ? null : Math.min(100, amount / storageMax * 100)
        });

        return {
            wood: forecast(amounts.wood, production.wood),
            stone: forecast(amounts.stone, production.stone),
            iron: forecast(amounts.iron, production.iron)
        };
    }

}
