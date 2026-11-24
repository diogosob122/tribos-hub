import { GameContext } from "./GameContext";

export class GameDetector {

    public detect(): GameContext {

        const host = window.location.hostname;
        const url = window.location.href;

        const params = new URLSearchParams(window.location.search);

        const screen = params.get("screen") ?? "";

        const world = host.split(".")[0];

        const hasGameData = typeof game_data !== "undefined" && Boolean(game_data?.player && game_data?.village);
        const playerName = hasGameData ? game_data.player.name : undefined;
        const villageId = hasGameData ? String(game_data.village.id) : undefined;
        const villageName = hasGameData ? game_data.village.display_name : undefined;

        return {
            host,
            url,
            isTribalWars: /(^|\.)tribalwars\./i.test(host),

            world,
            screen,

            playerName,
            villageId,
            villageName
        };

    }

}
