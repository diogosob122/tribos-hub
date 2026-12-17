import { CategoryMeta, HubTool, ToolCategory } from "./types";
import { Store } from "./Store";
import { ActivityLog } from "./ActivityLog";
import { CaptchaGuard } from "./CaptchaGuard";
import { RequestQueue } from "./RequestQueue";
import { EventBus } from "./EventBus";
import { ServerClock } from "./ServerClock";
import { ICONS } from "../ui/icons";

export const CATEGORIES: CategoryMeta[] = [
    { id: "inicio", label: "Início & Farm", color: "#22c55e", icon: ICONS.sprout },
    { id: "defesa", label: "Defesa", color: "#3b82f6", icon: ICONS.shield },
    { id: "ataque", label: "Ataque & Tática", color: "#ef4444", icon: ICONS.swords },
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
    private listeners = new Set<() => void>();
    private unsubCaptcha: (() => void) | null = null;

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
        return CaptchaGuard.isDetected();
    }

    public isGlobalPaused(): boolean {
        return Store.load().globalPaused;
    }

    /** Indica se existe alguma ferramenta crítica armada (Snipe / Agendador) que impede reloads automáticos */
    public hasCriticalArmedTool(): boolean {
        for (const id of ["cancel-snipe", "precision-scheduler"]) {
            const t = this.toolMap.get(id);
            if (t && t.getRuntimeInfo().running) return true;
        }
        return false;
    }

    public setGlobalPaused(paused: boolean): void {
        Store.update({ globalPaused: paused });
        if (paused) {
            RequestQueue.pause();
            this.disableAllRunning();
            ActivityLog.add("hub", "Tribos Hub", "Execução global pausada pelo utilizador.", "warn");
            EventBus.emit("toast:show", { message: "Execução global pausada", level: "warn" });
        } else {
            CaptchaGuard.reset();
            RequestQueue.resume();
            this.syncEnabledTools();
            ActivityLog.add("hub", "Tribos Hub", "Execução global retomada.", "success");
            EventBus.emit("toast:show", { message: "Execução global retomada", level: "success" });
        }
        this.emit();
    }

    public toggleTool(toolId: string, forceState?: boolean): boolean {
        const tool = this.toolMap.get(toolId);
        if (!tool) return false;
        const next = forceState !== undefined ? forceState : !Store.isToolEnabled(toolId);
        Store.setToolEnabled(toolId, next);

        const { screen, mode } = getCurrentScreenInfo();
        if (next && !this.isGlobalPaused() && !CaptchaGuard.isDetected() && tool.matchesScreen(screen, mode)) {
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
        EventBus.emit("tool:toggled", { toolId: tool.id, enabled: next });
        EventBus.emit("toast:show", {
            message: `${tool.name}: ${next ? "ligada" : "desligada"}`,
            level: next ? "success" : "info"
        });
        this.emit();
        return next;
    }

    public start(): void {
        ServerClock.init();
        CaptchaGuard.start();
        this.unsubCaptcha?.();
        this.unsubCaptcha = EventBus.on("captcha:detected", ({ reason }) => {
            this.disableAllRunning();
            ActivityLog.add(
                "security-alerts",
                "Segurança",
                `Captcha/Anti-Bot detetado (${reason})! Todas as ferramentas foram pausadas.`,
                "error"
            );
            EventBus.emit("toast:show", {
                message: "CAPTCHA detetado! Todas as ações pausadas.",
                level: "error",
                durationMs: 6000
            });
            this.emit();
        });

        this.syncEnabledTools();
        if (this.tickTimer !== null) window.clearInterval(this.tickTimer);
        this.tickTimer = window.setInterval(() => this.tick(), 1000);
    }

    public destroy(): void {
        if (this.tickTimer !== null) {
            window.clearInterval(this.tickTimer);
            this.tickTimer = null;
        }
        this.unsubCaptcha?.();
        this.unsubCaptcha = null;
        CaptchaGuard.stop();
        RequestQueue.clear("Hub desligado.");
        this.disableAllRunning();
        this.listeners.clear();
    }

    private syncEnabledTools(): void {
        const { screen, mode } = getCurrentScreenInfo();
        const paused = this.isGlobalPaused() || CaptchaGuard.isDetected();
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

    private tick(): void {
        ServerClock.syncFromGame();
        if (CaptchaGuard.check()) return;
        if (this.isGlobalPaused()) return;

        const now = ServerClock.now();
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
                if (!this.isGlobalPaused() && !CaptchaGuard.isDetected() && tool.matchesScreen(screen, mode)) {
                    const info = tool.getRuntimeInfo();
                    if (info.running) {
                        runningHereCount++;
                        runningNames.push(tool.name);
                    }
                }
            }
        }

        let activeActionText = "Nenhuma ação em curso nesta tela";
        if (CaptchaGuard.isDetected()) {
            activeActionText = `CAPTCHA detetado (${CaptchaGuard.getReason()}) — execução pausada`;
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
        this.listeners.forEach(fn => {
            try {
                fn();
            } catch (err) {
                console.error("[TRIBOS HUB] ToolEngine listener error:", err);
            }
        });
    }
}

export const ToolEngine = new ToolEngineImpl();
