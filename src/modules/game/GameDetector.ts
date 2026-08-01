import { GameContext } from "./GameContext";

export class GameDetector {

    public detect(): GameContext {

        const host = window.location.hostname;
        const url = window.location.href;

        return {
            host,
            url,
            isTribalWars:
                host.includes("tribalwars") ||
                host.includes("tribalwars.com") ||
                host.includes("tribalwars.com.pt")
        };

    }

}