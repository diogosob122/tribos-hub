import { GameData } from "../modules/game/GameData";
import { EventBus } from "./EventBus";
import { TabCoordinator } from "./TabCoordinator";
import { DockPosition, DockSize, ThemePreset } from "./types";

export interface HubSettings {
    dockPosition: DockPosition;
    dockSize: DockSize;
    dockCollapsed: boolean;
    sidebarCollapsed: boolean;
    themeMode: ThemePreset;
    accentColor: string;
    showContextBanner: boolean;
    respectTroopReservations: boolean;
    favorites: string[];
    pinnedDock: string[];
    enabledTools: Record<string, boolean>;
    toolConfigs: Record<string, Record<string, unknown>>;
    globalPaused: boolean;
    lastSavedAt: number;
}

const DEFAULT_SETTINGS: HubSettings = {
    dockPosition: "bottom",
    dockSize: "md",
    dockCollapsed: false,
    sidebarCollapsed: false,
    themeMode: "aegis",
    accentColor: "#e5a93b",
    showContextBanner: true,
    respectTroopReservations: true,
    favorites: ["clandestine-farm", "auto-farm", "builder", "attack-renamer", "cancel-snipe"],
    pinnedDock: [
        "clandestine-farm",
        "builder",
        "recruit",
        "scavenge",
        "attack-renamer",
        "cancel-snipe",
        "precision-scheduler",
        "security-alerts",
        "mint-coins",
        "market-tools"
    ],
    enabledTools: {
        "security-alerts": true,
        "report-notes": true
    },
    toolConfigs: {},
    globalPaused: false,
    lastSavedAt: Date.now()
};

function cloneDefaults(): HubSettings {
    return JSON.parse(JSON.stringify(DEFAULT_SETTINGS)) as HubSettings;
}

function migrateTheme(raw: unknown): ThemePreset {
    if (raw === "aegis" || raw === "carbon" || raw === "crimson") return raw;
    if (raw === "obsidian") return "carbon";
    return "aegis";
}

function migrateDockPos(raw: unknown): DockPosition {
    if (raw === "bottom" || raw === "top" || raw === "left" || raw === "right") return raw;
    return "bottom";
}

function migrateDockSize(raw: unknown): DockSize {
    if (raw === "sm" || raw === "md" || raw === "lg") return raw;
    return "md";
}

class StoreImpl {
    private cache: HubSettings | null = null;
    private listeners = new Set<() => void>();

    constructor() {
        EventBus.on("tab:sync", ({ kind }) => {
            if (kind === "store:updated") {
                this.cache = null;
                this.emit();
            }
        });
    }

    public getScope(): string {
        const host = window.location.hostname || "local";
        const player = GameData.playerId || 0;
        return `${host}:${player}`;
    }

    private getStorageKey(): string {
        return `tribos-hub:v3:settings:${this.getScope()}`;
    }

    private getLegacyV2Key(): string {
        return `tribos-hub:v2:settings:${this.getScope()}`;
    }

    public load(): HubSettings {
        if (this.cache) return this.cache;
        try {
            const raw = localStorage.getItem(this.getStorageKey()) ?? localStorage.getItem(this.getLegacyV2Key());
            if (!raw) {
                this.cache = cloneDefaults();
                return this.cache;
            }
            const parsed = JSON.parse(raw) as Record<string, unknown>;
            const migratedTheme = migrateTheme(parsed.themeMode);
            // Se tinha o azul legado padrão v3.0 (#2563eb) junto do tema midnight, promove ao Ouro Aegis
            const legacyDefaultAccent =
                parsed.themeMode === "midnight" && parsed.accentColor === "#2563eb"
                    ? DEFAULT_SETTINGS.accentColor
                    : typeof parsed.accentColor === "string" && parsed.accentColor
                        ? parsed.accentColor
                        : DEFAULT_SETTINGS.accentColor;

            this.cache = {
                ...cloneDefaults(),
                ...(parsed as Partial<HubSettings>),
                themeMode: migratedTheme,
                accentColor: legacyDefaultAccent,
                dockPosition: migrateDockPos(parsed.dockPosition),
                dockSize: migrateDockSize(parsed.dockSize),
                enabledTools: {
                    ...DEFAULT_SETTINGS.enabledTools,
                    ...((parsed.enabledTools as Record<string, boolean> | undefined) ?? {})
                },
                toolConfigs: {
                    ...((parsed.toolConfigs as Record<string, Record<string, unknown>> | undefined) ?? {})
                }
            };
            return this.cache;
        } catch {
            this.cache = cloneDefaults();
            return this.cache;
        }
    }

    public save(): void {
        if (!this.cache) return;
        this.cache.lastSavedAt = Date.now();
        try {
            localStorage.setItem(this.getStorageKey(), JSON.stringify(this.cache));
        } catch (err) {
            console.error("[TRIBOS HUB] Falha ao gravar definições:", err);
        }
        EventBus.emit("state:saved", { timestamp: this.cache.lastSavedAt });
        TabCoordinator.broadcast("store:updated");
        this.emit();
    }

    public getLastSavedAt(): number {
        return this.load().lastSavedAt;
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
                ...cloneDefaults(),
                ...parsed,
                themeMode: migrateTheme(parsed.themeMode),
                dockPosition: migrateDockPos(parsed.dockPosition),
                dockSize: migrateDockSize(parsed.dockSize),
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
        this.cache = cloneDefaults();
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
