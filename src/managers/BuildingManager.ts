export class BuildingManager {

    public static getQueue(): Array<{ name: string; remainingTime: string }> {
        return Array.from(document.querySelectorAll("#overview_buildqueue tr.queueRow"))
            .map(row => {
                const cells = row.querySelectorAll("td");
                return {
                    name: cells[1]?.textContent?.split("\n")[0]?.trim() ?? "Edifício",
                    remainingTime: row.querySelector(".small")?.textContent?.trim() ?? "-"
                };
            })
            .filter(item => item.name !== "Edifício" || item.remainingTime !== "-");
    }


    public static getCurrentBuilding(): string {


        const row = document.querySelector(
            "#overview_buildqueue tr.queueRow"
        );


        if (!row) {

            return "Nenhuma";

        }


        const cells = row.querySelectorAll("td");


        if (cells.length < 2) {

            return "Nenhuma";

        }


        return cells[1]
            .textContent
            ?.split("\n")[0]
            ?.trim()
            ?? "Nenhuma";


    }



    public static getRemainingTime(): string {


        const row = document.querySelector(
            "#overview_buildqueue tr.queueRow"
        );


        if (!row) {

            return "-";

        }


        const time = row.querySelector(
            ".small"
        );


        return time
            ?.textContent
            ?.trim()
            ?? "-";


    }



}
