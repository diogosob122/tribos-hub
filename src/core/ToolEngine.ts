import { CategoryMeta, HubTool, ToolCategory } from "./types";
import { Store } from "./Store";
import { ActivityLog } from "./ActivityLog";
import { ICONS } from "../ui/icons";

export const CATEGORIES: CategoryMeta[] = [
    { id: "inicio", label: "Início do mundo", color: "#10b981", icon: ICONS.sprout },
    { id: "defesa", label: "Defesa", color: "#3b82f6", icon: ICONS.shield },
    { id: "ataque", label: "Ataque", color: "#ef4444", icon: ICONS.swords },
    { id: "recursos", label: "Recursos & Gestão", color: "#f59e0b", icon: ICONS.coins },
    { id: "utilidades", label: "Utilidades", color: "#8b5cf6", icon: ICONS.wrench }
];

export function getCurrentScreenInfo(): { screen: string; mode: string } {
    const params = new URLSearchParams(window.location.search);
    const screen = params.get("screen") ?? (typeof game_data !== "undefined" ? game_data.screen ?? "" : "");
    const mode = params.get("mode") ?? (typeof game_data !== "undefined" ? game_data.mode ?? "" : "");
    return { screen, mode };
}

export function buildGameUrl(screen: string, mode?: string, extra: Record<string, string> = {}): string {
    const url = new URL(window.location.href);
    url.searchParams.set("screen", screen);
    url.searchParams.delete("mode");
    if (mode) url.searchParams.set("mode", mode);
    for (const [k, v] of Object.entries(extra)) {
        url.searchParams.set(k, v);
    }
    return url.toString();
}

class ToolEngineImpl {
    private tools: HubTool[] = [];
    private toolMap = new Map<string, HubTool>();
    private activeMap = new Set<string>();
    private tickTimer: number | null = null;
    private captchaDetected = false;
    private listeners = new Set<() => void>();

    public register(tool: HubTool): void {
        if (this.toolMap.has(tool.id)) return;
        this.tools.push(tool);
        this.toolMap.set(tool.id, tool);
    }

    public getAll(): HubTool[] {
        return this.tools;
    }

    public getById(id: string): HubTool | undefined {
        return this.toolMap.get(id);
    }

    public getByCategory(category: ToolCategory): HubTool[] {
        return this.tools.filter(t => t.category === category);
    }

    public isEnabled(toolId: string): boolean {
        return Store.isToolEnabled(toolId);
    }

    public isCaptchaDetected(): boolean {
        return this.captchaDetected;
    }

    public isGlobalPaused(): boolean {
        return Store.load().globalPaused;
    }

    public setGlobalPaused(paused: boolean): void {
        Store.update({ globalPaused: paused });
        if (paused) {
            this.disableAllRunning();
            ActivityLog.add("hub", "Tribos Hub", "Execução global pausada pelo utilizador.", "warn");
        } else {
            this.captchaDetected = false;
            this.syncEnabledTools();
            ActivityLog.add("hub", "Tribos Hub", "Execução global retomada.", "success");
        }
        this.emit();
    }

    public toggleTool(toolId: string, forceState?: boolean): boolean {
        const tool = this.toolMap.get(toolId);
        if (!tool) return false;
        const next = forceState !== undefined ? forceState : !Store.isToolEnabled(toolId);
        Store.setToolEnabled(toolId, next);

        const { screen, mode } = getCurrentScreenInfo();
        if (next && !this.isGlobalPaused() && !this.captchaDetected && tool.matchesScreen(screen, mode)) {
            this.activateTool(tool);
        } else if (!next) {
            this.deactivateTool(tool);
        }
        ActivityLog.add(
            tool.id,
            tool.name,
            next ? "Ferramenta ativada." : "Ferramenta desativada.",
            next ? "success" : "info"
        );
        this.emit();
        return next;
    }

    public start(): void {
        this.syncEnabledTools();
        if (this.tickTimer !== null) window.clearInterval(this.tickTimer);
        this.tickTimer = window.setInterval(() => this.tick(), 1000);
    }

    private syncEnabledTools(): void {
        const { screen, mode } = getCurrentScreenInfo();
        const paused = this.isGlobalPaused() || this.captchaDetected;
        for (const tool of this.tools) {
            const shouldRun = !paused && Store.isToolEnabled(tool.id) && tool.matchesScreen(screen, mode);
            if (shouldRun && !this.activeMap.has(tool.id)) {
                this.activateTool(tool);
            } else if (!shouldRun && this.activeMap.has(tool.id)) {
                this.deactivateTool(tool);
            }
        }
    }

    private activateTool(tool: HubTool): void {
        if (this.activeMap.has(tool.id)) return;
        this.activeMap.add(tool.id);
        try {
            tool.onEnable?.();
        } catch (err) {
            ActivityLog.add(tool.id, tool.name, `Erro ao iniciar: ${String(err)}`, "error");
        }
    }

    private deactivateTool(tool: HubTool): void {
        if (!this.activeMap.has(tool.id)) return;
        this.activeMap.delete(tool.id);
        try {
            tool.onDisable?.();
        } catch (err) {
            ActivityLog.add(tool.id, tool.name, `Erro ao parar: ${String(err)}`, "error");
        }
    }

    private disableAllRunning(): void {
        for (const tool of this.tools) {
            if (this.activeMap.has(tool.id)) {
                this.deactivateTool(tool);
            }
        }
    }

    public detectCaptcha(): boolean {
        const hasBotCheck = Boolean(
            document.getElementById("bot_check") ||
            document.querySelector('iframe[src*="captcha"]') ||
            document.querySelector(".botcheck-overlay") ||
            document.body?.dataset?.botProtect !== undefined
        );
        if (hasBotCheck && !this.captchaDetected) {
            this.captchaDetected = true;
            this.disableAllRunning();
            ActivityLog.add(
                "security-alerts",
                "Segurança",
                "Proteção anti-bot / Captcha detetado! Todas as ferramentas foram pausadas automaticamente.",
                "error"
            );
            this.emit();
        }
        return hasBotCheck;
    }

    private tick(): void {
        if (this.detectCaptcha()) return;
        if (this.isGlobalPaused()) return;

        const now = Date.now();
        const { screen, mode } = getCurrentScreenInfo();

        for (const tool of this.tools) {
            if (!Store.isToolEnabled(tool.id)) continue;
            if (!tool.matchesScreen(screen, mode)) continue;
            if (!this.activeMap.has(tool.id)) {
                this.activateTool(tool);
            }
            try {
                tool.onTick?.(now);
            } catch (err) {
                ActivityLog.add(tool.id, tool.name, `Erro no ciclo: ${String(err)}`, "error");
            }
        }
    }

    public getSummary(): {
        total: number;
        enabledCount: number;
        runningHereCount: number;
        activeActionText: string;
    } {
        const { screen, mode } = getCurrentScreenInfo();
        let enabledCount = 0;
        let runningHereCount = 0;
        const runningNames: string[] = [];

        for (const tool of this.tools) {
            if (Store.isToolEnabled(tool.id)) {
                enabledCount++;
                if (!this.isGlobalPaused() && !this.captchaDetected && tool.matchesScreen(screen, mode)) {
                    const info = tool.getRuntimeInfo();
                    if (info.running) {
                        runningHereCount++;
                        runningNames.push(tool.name);
                    }
                }
            }
        }

        let activeActionText = "Nenhuma ação em curso nesta tela";
        if (this.captchaDetected) {
            activeActionText = "CAPTCHA detetado — execução pausada por segurança";
        } else if (this.isGlobalPaused()) {
            activeActionText = "Hub em pausa global";
        } else if (runningNames.length > 0) {
            activeActionText = `Ativo nesta tela: ${runningNames.slice(0, 3).join(", ")}${runningNames.length > 3 ? ` +${runningNames.length - 3}` : ""}`;
        }

        return {
            total: this.tools.length,
            enabledCount,
            runningHereCount,
            activeActionText
        };
    }

    public subscribe(fn: () => void): () => void {
        this.listeners.add(fn);
        return () => this.listeners.delete(fn);
    }

    public notifyUpdate(): void {
        this.emit();
    }

    private emit(): void {
        this.listeners.forEach(fn => fn());
    }
}

export const ToolEngine = new ToolEngineImpl();
