export type ToolCategory =
    | "inicio"
    | "defesa"
    | "ataque"
    | "recursos"
    | "utilidades";

export type HubPageId =
    | "overview"
    | "analytics"
    | "execution"
    | "logs"
    | "village"
    | "appearance"
    | "backup"
    | "help"
    | `tool:${string}`;

export type ThemePreset = "aegis" | "carbon" | "crimson";
export type DockPosition = "bottom" | "top" | "left" | "right";
export type DockSize = "sm" | "md" | "lg";

export const RequestPriority = {
    BACKGROUND: 0,
    NORMAL: 10,
    HIGH: 50,
    CRITICAL: 100
} as const;

export type RequestPriorityLevel = (typeof RequestPriority)[keyof typeof RequestPriority];

export interface CategoryMeta {
    id: ToolCategory;
    label: string;
    color: string;
    icon: string;
}

export interface LogEntry {
    id: string;
    timestamp: number;
    toolId: string;
    toolName: string;
    level: "info" | "success" | "warn" | "error";
    message: string;
}

export interface ToolSubTab {
    id: string;
    label: string;
    icon: string;
    badge?: number | string;
}

export interface ToolRuntimeInfo {
    running: boolean;
    statusText: string;
    badge?: string | number;
    countdownSec?: number | null;
    intervalSec?: number | null;
    /** Progresso 0..100 para anel circular SVG na Dock */
    progressPct?: number | null;
    nextRunAt?: number | null;
    lastRunAt?: number | null;
    lastSummary?: string;
    alert?: boolean;
    canExecuteNow?: boolean;
    priority?: "critical" | "normal" | "background";
}

export interface HubTool {
    readonly id: string;
    readonly name: string;
    readonly shortDesc: string;
    readonly infoBanner?: string;
    readonly category: ToolCategory;
    readonly screenLabel: string;
    readonly targetScreen?: { screen: string; mode?: string };
    readonly accent: string;
    readonly icon: string;
    readonly defaultEnabled?: boolean;
    readonly pinnedByDefault?: boolean;

    /** Returns true if this tool can execute on the current Tribal Wars screen */
    matchesScreen(screen: string, mode: string): boolean;

    /** Optional sub-tabs rendered inside the dedicated module view */
    getSubTabs?(): ToolSubTab[];

    /** Called when tool is enabled (or on hub boot if already enabled) */
    onEnable?(): void;

    /** Called when tool is disabled or hub pauses all tools */
    onDisable?(): void;

    /** Optional in-page DOM widget mount hook (Praça, Edifício Principal, Chegando, etc.) */
    inPageMount?(): void;

    /** Optional in-page DOM widget cleanup hook */
    inPageUnmount?(): void;

    /** Periodic tick called by ToolEngine (every 1s) when enabled & not paused */
    onTick?(now: number): void;

    /** Triggered by the header "Executar agora" button */
    executeNow?(): void | Promise<void>;

    /** Optional keyboard handler while the tool's tab is active */
    onKeyDown?(e: KeyboardEvent, activeSubTab: string): boolean;

    /** Live status for Header Bar, Overview, Dock Bar, and Execution view */
    getRuntimeInfo(): ToolRuntimeInfo;

    /** Renders the tool's own dedicated tab content (for the active sub-tab) */
    renderTab(activeSubTab?: string): string;

    /** Handles click actions (`data-tool-action="..."`) inside the tool's tab */
    onAction?(action: string, target: HTMLElement, container: HTMLElement, activeSubTab: string): void | Promise<void>;

    /** Handles input/change events inside the tool's tab */
    onChange?(
        target: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement,
        container: HTMLElement,
        activeSubTab: string
    ): void;
}
