import { GameSelectors } from "../core/GameSelectors";

export class BuildingManager {
    public static getQueue(): Array<{ name: string; remainingTime: string }> {
        return GameSelectors.readBuildQueue();
    }

    public static getCurrentBuilding(): string {
        const q = this.getQueue();
        return q.length > 0 ? q[0].name : "Nenhuma";
    }

    public static getRemainingTime(): string {
        const q = this.getQueue();
        return q.length > 0 ? q[0].remainingTime : "-";
    }
}
