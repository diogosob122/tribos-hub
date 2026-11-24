import { GameData } from "../modules/game/GameData";

export class ProductionManager {


    private static getProduction(resource: string): string {


        const rows = document.querySelectorAll("tr.nowrap");


        for (const row of rows) {


            const cells = row.querySelectorAll("td");


            if (cells.length < 2) {
                continue;
            }


            const name = cells[0].textContent?.trim().toLocaleLowerCase() ?? "";


            if (!name.includes(resource.toLocaleLowerCase())) {
                continue;
            }


            const value = cells[1]
                .querySelector("strong")
                ?.textContent
                ?.replace(/\s/g, "")
                .replace(/\.(?=\d{3}(?:\D|$))/g, "")
                .replace(/,(?=\d+$)/, ".");


            return value ?? "-";

        }


        return "-";

    }



    public static getWood(): string {
        const value = GameData.production.wood;
        return value === null ? this.getProduction("madeira") : String(value);

    }



    public static getStone(): string {

        const value = GameData.production.stone;
        return value === null ? this.getProduction("argila") : String(value);

    }



    public static getIron(): string {

        const value = GameData.production.iron;
        return value === null ? this.getProduction("ferro") : String(value);

    }


}
