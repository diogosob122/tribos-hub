import { GameData } from "../modules/game/GameData";

export class VillageManager {

    public static getId(): number {
        return GameData.villageId;
    }

    public static getName(): string {
        return GameData.villageName;
    }

    public static getDisplayName(): string {
        return GameData.villageDisplayName;
    }

}