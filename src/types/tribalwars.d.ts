declare const unsafeWindow: Window | undefined;

declare const game_data: {
    world?: string;
    screen?: string;
    mode?: string | null;
    csrf?: string;
    locale?: string;
    majorVersion?: string;
    units?: string[];
    player: {
        id: number;
        name: string;
        incomings?: string | number;
        points?: string | number;
        rank?: string | number;
        villages?: string | number;
        sitter?: string | number;
    };
    village: {
        id: number;
        name: string;
        display_name: string;
        coord?: string;
        x?: number;
        y?: number;
        points?: number;
        wood: number;
        stone: number;
        iron: number;
        pop?: number;
        pop_max?: number;
        storage_max?: number;
        wood_prod?: number | string;
        stone_prod?: number | string;
        iron_prod?: number | string;
        buildings?: Record<string, number | string>;
    };
    features?: {
        Premium?: { active: boolean };
        AccountManager?: { active: boolean };
        FarmAssistent?: { active: boolean };
    };
};

declare const Timing: {
    offset_to_server?: number;
    offset_from_server?: number;
    getCurrentServerTime?: () => number;
    getElapsedTimeSinceLoad?: () => number;
} | undefined;

declare const Accountmanager: {
    farm?: {
        templates?: Record<string, Record<string, number>>;
        current_units?: Record<string, number>;
        init?: () => void;
    };
} | undefined;

declare const TribalWars: {
    buildURL?: (method: string, screen: string, params?: Record<string, string | number>) => string;
    post?: (
        screen: string,
        params: Record<string, unknown>,
        data: Record<string, unknown>,
        onSuccess?: (res: unknown) => void,
        onError?: (err: unknown) => void
    ) => void;
} | undefined;

interface Window {
    __TRIBOS_HUB_V3__?: {
        version: string;
        destroy: () => void;
    };
    Timing?: typeof Timing;
    game_data?: typeof game_data;
    Accountmanager?: typeof Accountmanager;
    TribalWars?: typeof TribalWars;
}
