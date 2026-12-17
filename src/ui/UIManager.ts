import { DockBar } from "./DockBar";
import { HubShell } from "./HubShell";
import { ToastHost } from "./Toast";
import { CommandPalette } from "./CommandPalette";
import { ContextBanner } from "./ContextBanner";
import { Store } from "../core/Store";
import { ToolEngine } from "../core/ToolEngine";
import { ActivityLog } from "../core/ActivityLog";
import { TroopReservationLedger } from "../core/TroopReservationLedger";
import { EventBus } from "../core/EventBus";

export class UIManager {
    private static root: HTMLDivElement | null = null;
    private static dock: DockBar | null = null;
    private static shell: HubShell | null = null;
    private static palette: CommandPalette | null = null;
    private static contextBanner: ContextBanner | null = null;
    private static toasts: ToastHost | null = null;
    private static clockTimer: number | null = null;
    private static dockTimer: number | null = null;
    private static onGlobalKeyDown: ((e: KeyboardEvent) => void) | null = null;
    private static unsubs: Array<() => void> = [];

    public static createRoot(): void {
        if (this.root) return;

        this.root = document.createElement("div");
        this.root.id = "tribos-hub-root";

        const settings = Store.load();
        this.root.setAttribute("data-theme", settings.themeMode);
        if (settings.accentColor) {
            this.root.style.setProperty("--th-accent", settings.accentColor);
        }

        const openPage = (page: Parameters<HubShell["open"]>[0]) => {
            if (page) this.dock?.setActivePage(page);
            this.shell?.open(page);
        };

        this.palette = new CommandPalette(
            page => openPage(page),
            () => this.shell?.togglePeek()
        );

        this.contextBanner = new ContextBanner(page => openPage(page));

        this.shell = new HubShell(
            page => this.dock?.setActivePage(page),
            open => this.contextBanner?.setHubOpen(open),
            () => this.palette?.open()
        );

        this.dock = new DockBar(
            () => this.shell?.toggle(),
            page => openPage(page),
            () => this.palette?.toggle()
        );

        this.toasts = new ToastHost();

        this.root.appendChild(this.contextBanner.getElement());
        this.root.appendChild(this.dock.getElement());
        this.root.appendChild(this.shell.getElement());
        this.root.appendChild(this.palette.getElement());
        this.root.appendChild(this.toasts.getElement());
        document.body.appendChild(this.root);

        this.onGlobalKeyDown = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
                e.preventDefault();
                this.palette?.toggle();
            }
        };
        document.addEventListener("keydown", this.onGlobalKeyDown);

        const refreshAll = () => {
            this.dock?.render();
            this.contextBanner?.render();
            this.shell?.refreshIfOpen();
        };

        this.unsubs.push(
            Store.subscribe(refreshAll),
            ToolEngine.subscribe(refreshAll),
            TroopReservationLedger.subscribe(() => this.shell?.refreshIfOpen()),
            ActivityLog.subscribe(() => this.shell?.refreshIfOpen()),
            EventBus.on("queue:updated", () => this.shell?.refreshIfOpen()),
            EventBus.on("defense:handoff", payload => {
                const targetTool =
                    payload.action === "dodge"
                        ? "troop-dodge"
                        : payload.action === "cancel-snipe"
                            ? "cancel-snipe"
                            : "support-snipe";
                if (!Store.isToolEnabled(targetTool)) {
                    ToolEngine.toggleTool(targetTool, true);
                }
                openPage(`tool:${targetTool}`);
            })
        );

        // Relógio ao milissegundo e contadores atualizados incrementalmente sem re-render destrutivo
        if (this.clockTimer !== null) window.clearInterval(this.clockTimer);
        this.clockTimer = window.setInterval(() => {
            this.shell?.updateLiveChrome();
        }, 75);

        // Anéis de progresso SVG e timers da Dock atualizados suavemente a cada 1s
        if (this.dockTimer !== null) window.clearInterval(this.dockTimer);
        this.dockTimer = window.setInterval(() => {
            this.dock?.updateLiveTimers();
        }, 1000);
    }

    public static destroy(): void {
        if (this.clockTimer !== null) {
            window.clearInterval(this.clockTimer);
            this.clockTimer = null;
        }
        if (this.dockTimer !== null) {
            window.clearInterval(this.dockTimer);
            this.dockTimer = null;
        }
        if (this.onGlobalKeyDown) {
            document.removeEventListener("keydown", this.onGlobalKeyDown);
            this.onGlobalKeyDown = null;
        }
        this.unsubs.forEach(fn => fn());
        this.unsubs = [];
        this.shell?.destroy();
        this.toasts?.destroy();
        this.root?.remove();
        this.shell = null;
        this.dock = null;
        this.palette = null;
        this.contextBanner = null;
        this.toasts = null;
        this.root = null;
    }
}
