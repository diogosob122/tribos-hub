import { GameData } from "../modules/game/GameData";

export interface HubSettings {
    dockPosition: "top" | "bottom";
    dockCollapsed: boolean;
    sidebarCollapsed: boolean;
    compactMode: boolean;
    accentColor: string;
    favorites: string[];
    pinnedDock: string[];
    enabledTools: Record<string, boolean>;
    toolConfigs: Record<string, Record<string, unknown>>;
    globalPaused: boolean;
}

const DEFAULT_SETTINGS: HubSettings = {
    dockPosition: "top",
    dockCollapsed: false,
    sidebarCollapsed: false,
    compactMode: false,
    accentColor: "#3b82f6",
    favorites: ["auto-farm", "builder", "attack-tagger", "snipe-cancel"],
    pinnedDock: [
        "security-alerts",
        "auto-farm",
        "builder",
        "snipe-cancel",
        "arrival-timer",
        "attack-tagger",
        "recruit",
        "mint-coins"
    ],
    enabledTools: {
        "security-alerts": true,
        "report-notes": true
    },
    toolConfigs: {},
    globalPaused: false
};

class StoreImpl {
    private cache: HubSettings | null = null;
    private listeners = new Set<() => void>();

    private getStorageKey(): string {
        const host = window.location.hostname || "local";
        const player = GameData.playerId || 0;
        return `tribos-hub:v2:settings:${host}:${player}`;
    }

    public load(): HubSettings {
        if (this.cache) return this.cache;
        try {
            const raw = localStorage.getItem(this.getStorageKey());
            if (!raw) {
                this.cache = structuredClone(DEFAULT_SETTINGS);
                return this.cache;
            }
            const parsed = JSON.parse(raw) as Partial<HubSettings>;
            this.cache = {
                ...structuredClone(DEFAULT_SETTINGS),
                ...parsed,
                enabledTools: {
                    ...DEFAULT_SETTINGS.enabledTools,
                    ...(parsed.enabledTools ?? {})
                },
                toolConfigs: {
                    ...(parsed.toolConfigs ?? {})
                }
            };
            return this.cache;
        } catch {
            this.cache = structuredClone(DEFAULT_SETTINGS);
            return this.cache;
        }
    }

    public save(): void {
        if (!this.cache) return;
        try {
            localStorage.setItem(this.getStorageKey(), JSON.stringify(this.cache));
        } catch (err) {
            console.error("[TRIBOS HUB] Failed to persist settings:", err);
        }
        this.emit();
    }

    public update(patch: Partial<HubSettings>): void {
        const current = this.load();
        Object.assign(current, patch);
        this.save();
    }

    public isToolEnabled(toolId: string): boolean {
        return Boolean(this.load().enabledTools[toolId]);
    }

    public setToolEnabled(toolId: string, enabled: boolean): void {
        const current = this.load();
        current.enabledTools[toolId] = enabled;
        this.save();
    }

    public isFavorite(toolId: string): boolean {
        return this.load().favorites.includes(toolId);
    }

    public toggleFavorite(toolId: string): boolean {
        const current = this.load();
        const idx = current.favorites.indexOf(toolId);
        if (idx >= 0) {
            current.favorites.splice(idx, 1);
            this.save();
            return false;
        }
        current.favorites.push(toolId);
        this.save();
        return true;
    }

    public isPinned(toolId: string): boolean {
        return this.load().pinnedDock.includes(toolId);
    }

    public togglePinned(toolId: string): boolean {
        const current = this.load();
        const idx = current.pinnedDock.indexOf(toolId);
        if (idx >= 0) {
            current.pinnedDock.splice(idx, 1);
            this.save();
            return false;
        }
        current.pinnedDock.push(toolId);
        this.save();
        return true;
    }

    public getToolConfig<T extends Record<string, unknown>>(toolId: string, defaults: T): T {
        const current = this.load();
        const saved = (current.toolConfigs[toolId] ?? {}) as Partial<T>;
        return { ...defaults, ...saved };
    }

    public setToolConfig<T extends Record<string, unknown>>(toolId: string, patch: Partial<T>): void {
        const current = this.load();
        current.toolConfigs[toolId] = {
            ...(current.toolConfigs[toolId] ?? {}),
            ...patch
        };
        this.save();
    }

    public exportJson(): string {
        return JSON.stringify(this.load(), null, 2);
    }

    public importJson(json: string): { ok: boolean; error?: string } {
        try {
            const parsed = JSON.parse(json) as Partial<HubSettings>;
            if (!parsed || typeof parsed !== "object") {
                return { ok: false, error: "JSON inválido." };
            }
            this.cache = {
                ...structuredClone(DEFAULT_SETTINGS),
                ...parsed,
                enabledTools: {
                    ...DEFAULT_SETTINGS.enabledTools,
                    ...(parsed.enabledTools ?? {})
                },
                toolConfigs: {
                    ...(parsed.toolConfigs ?? {})
                }
            };
            this.save();
            return { ok: true };
        } catch {
            return { ok: false, error: "Não foi possível ler o JSON fornecido." };
        }
    }

    public reset(): void {
        this.cache = structuredClone(DEFAULT_SETTINGS);
        this.save();
    }

    public subscribe(listener: () => void): () => void {
        this.listeners.add(listener);
        return () => this.listeners.delete(listener);
    }

    private emit(): void {
        this.listeners.forEach(fn => {
            try {
                fn();
            } catch (err) {
                console.error("[TRIBOS HUB] Store listener error:", err);
            }
        });
    }
}

export const Store = new StoreImpl();
