export class ArmyManager {

    private static getUnit(unit: string): string {

        const element = document.querySelector(
            `[data-count="${unit}"]`
        );

        return element?.textContent?.trim() || "—";
    }

    public static getSpear(): string {

        return this.getUnit("spear");

    }

    public static getSword(): string {

        return this.getUnit("sword");

    }

    public static getAxe(): string {

        return this.getUnit("axe");

    }

    public static getLight(): string {

        return this.getUnit("light");

    }

    public static getHeavy(): string {

        return this.getUnit("heavy");

    }

}
