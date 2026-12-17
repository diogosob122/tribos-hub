import { CategoryMeta, HubTool, ToolCategory } from "./types";
import { Store } from "./Store";
import { ActivityLog } from "./ActivityLog";
import { CaptchaGuard } from "./CaptchaGuard";
import { RequestQueue } from "./RequestQueue";
import { EventBus } from "./EventBus";
import { ServerClock } from "./ServerClock";
import { TabCoordinator } from "./TabCoordinator";
import { TroopReservationLedger } from "./TroopReservationLedger";
import { getPageWindow } from "../game/pageWindow";
import { ICONS } from "../ui/icons";

export const CATEGORIES: CategoryMeta[] = [
    { id: "inicio", label: "Início & Farm", color: "#10b981", icon: ICONS.sprout },
    { id: "defesa", label: "Defesa", color: "#2dd4bf", icon: ICONS.shield },
    { id: "ataque", label: "Ataque & Tática", color: "#f43f5e", icon: ICONS.swords },
    { id: "recursos", label: "Recursos & Gestão", color: "#e5a93b", icon: ICONS.coins },
    { id: "utilidades", label: "Utilidades", color: "#38bdf8", icon: ICONS.wrench }
];

export function getCurrentScreenInfo(): { screen: string; mode: string } {
    const params = new URLSearchParams(window.location.search);
    const gd = getPageWindow().game_data;
    const screen = params.get("screen") ?? gd?.screen ?? "";
    const mode = params.get("mode") ?? gd?.mode ?? "";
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
    private mountedWidgets = new Set<string>();
    private tickTimer: number | null = null;
    private listeners = new Set<() => void>();
    private unsubCaptcha: (() => void) | null = null;
    private unsubTabSync: (() => void) | null = null;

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

    /** Ferramentas dedicadas ao ecrã atual (exclui ferramentas "toda a tela" se `specificOnly`) */
    public getToolsForCurrentScreen(specificOnly = false): HubTool[] {
        const { screen, mode } = getCurrentScreenInfo();
        return this.tools.filter(t => {
            if (!t.matchesScreen(screen, mode)) return false;
            if (specificOnly && !t.targetScreen) return false;
            return true;
        });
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

    /** Indica se existe alguma ferramenta crítica armada (Snipe / Desvio / Agendador) que impede reloads automáticos */
    public hasCriticalArmedTool(): boolean {
        for (const tool of this.tools) {
            const info = tool.getRuntimeInfo();
            if (info.priority === "critical" && info.running) return true;
        }
        for (const id of ["cancel-snipe", "precision-scheduler", "troop-dodge"]) {
            const t = this.toolMap.get(id);
            if (t && t.getRuntimeInfo().running) return true;
        }
        return false;
    }

    public setGlobalPaused(paused: boolean): void {
        Store.update({ globalPaused: paused });
        TabCoordinator.broadcast("hub:pause", { paused });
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
        TabCoordinator.start(Store.getScope(), () => this.hasCriticalArmedTool());

        this.unsubCaptcha?.();
        this.unsubCaptcha = EventBus.on("captcha:detected", ({ reason }) => {
            TabCoordinator.broadcast("hub:captcha", { reason });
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

        this.unsubTabSync?.();
        this.unsubTabSync = EventBus.on("tab:sync", ({ kind, payload }) => {
            if (kind === "hub:captcha") {
                RequestQueue.pause();
                this.disableAllRunning();
                EventBus.emit("toast:show", {
                    message: "CAPTCHA detetado noutra aba — execução pausada!",
                    level: "error",
                    durationMs: 5500
                });
                this.emit();
            } else if (kind === "hub:pause") {
                const paused = Boolean((payload as { paused?: boolean } | undefined)?.paused);
                if (paused) {
                    RequestQueue.pause();
                    this.disableAllRunning();
                } else if (!CaptchaGuard.isDetected()) {
                    RequestQueue.resume();
                    this.syncEnabledTools();
                }
                this.emit();
            }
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
        this.unsubTabSync?.();
        this.unsubTabSync = null;
        TabCoordinator.stop();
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
        if (tool.inPageMount && !this.mountedWidgets.has(tool.id)) {
            this.mountedWidgets.add(tool.id);
            try {
                tool.inPageMount();
            } catch (err) {
                ActivityLog.add(tool.id, tool.name, `Erro ao montar widget: ${String(err)}`, "error");
            }
        }
    }

    private deactivateTool(tool: HubTool): void {
        if (!this.activeMap.has(tool.id)) return;
        this.activeMap.delete(tool.id);
        if (this.mountedWidgets.has(tool.id)) {
            this.mountedWidgets.delete(tool.id);
            try {
                tool.inPageUnmount?.();
            } catch {
                // ignore
            }
        }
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
        TroopReservationLedger.pruneExpired();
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
