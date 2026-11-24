import { GameData } from "../modules/game/GameData";

export class PlayerManager {

    public static getId(): number {
        return GameData.playerId;
    }

    public static getName(): string {
        return GameData.playerName;
    }

}