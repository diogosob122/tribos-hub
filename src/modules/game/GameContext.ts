export interface GameContext {
    host: string;
    url: string;
    isTribalWars: boolean;

    world?: string;
    screen?: string;
    villageId?: string;

    playerName?: string;
    villageName?: string;
    coordinates?: string;
}