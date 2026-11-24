export type ToolCategory =
    | "inicio"
    | "defesa"
    | "ataque"
    | "recursos"
    | "utilidades";

export type HubPageId =
    | "overview"
    | "execution"
    | "logs"
    | "village"
    | "appearance"
    | "backup"
    | "help"
    | `tool:${string}`;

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

export interface ToolRuntimeInfo {
    running: boolean;
    statusText: string;
    badge?: string | number;
    countdownSec?: number | null;
    alert?: boolean;
}

export interface HubTool {
    readonly id: string;
    readonly name: string;
    readonly shortDesc: string;
    readonly category: ToolCategory;
    readonly screenLabel: string;
    readonly targetScreen?: { screen: string; mode?: string };
    readonly accent: string;
    readonly icon: string;
    readonly defaultEnabled?: boolean;
    readonly pinnedByDefault?: boolean;

    /** Returns true if this tool can execute on the current Tribal Wars screen */
    matchesScreen(screen: string, mode: string): boolean;

    /** Called when tool is enabled (or on hub boot if already enabled) */
    onEnable?(): void;

    /** Called when tool is disabled or hub pauses all tools */
    onDisable?(): void;

    /** Periodic tick called by the central runtime (every 1s) when enabled & not paused */
    onTick?(now: number): void;

    /** Returns live status for Overview, Dock Bar, and Execution view */
    getRuntimeInfo(): ToolRuntimeInfo;

    /** Renders the tool's own dedicated tab content */
    renderTab(): string;

    /** Handles click actions (`data-tool-action="..."`) inside the tool's dedicated tab */
    onAction?(action: string, target: HTMLElement, container: HTMLElement): void | Promise<void>;

    /** Handles input/change events inside the tool's dedicated tab */
    onChange?(target: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement, container: HTMLElement): void;
}
