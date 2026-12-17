import { DockBar } from "./DockBar";
import { HubShell } from "./HubShell";
import { ToastHost } from "./Toast";
import { Store } from "../core/Store";
import { ToolEngine } from "../core/ToolEngine";
import { ActivityLog } from "../core/ActivityLog";

export class UIManager {
    private static root: HTMLDivElement | null = null;
    private static dock: DockBar | null = null;
    private static shell: HubShell | null = null;
    private static toasts: ToastHost | null = null;
    private static clockTimer: number | null = null;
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

        this.shell = new HubShell(page => this.dock?.setActivePage(page));
        this.dock = new DockBar(
            () => this.shell?.toggle(),
            page => {
                this.dock?.setActivePage(page);
                this.shell?.open(page);
            }
        );
        this.toasts = new ToastHost();

        this.root.appendChild(this.dock.getElement());
        this.root.appendChild(this.shell.getElement());
        this.root.appendChild(this.toasts.getElement());
        document.body.appendChild(this.root);

        const refreshDockAndOpen = () => {
            this.dock?.render();
            this.shell?.refreshIfOpen();
        };

        this.unsubs.push(
            Store.subscribe(refreshDockAndOpen),
            ToolEngine.subscribe(refreshDockAndOpen),
            ActivityLog.subscribe(() => this.shell?.refreshIfOpen())
        );

        // Relógio ao milissegundo e contadores atualizados incrementalmente sem re-render destrutivo!
        if (this.clockTimer !== null) window.clearInterval(this.clockTimer);
        this.clockTimer = window.setInterval(() => {
            this.shell?.updateLiveChrome();
        }, 75);
    }

    public static destroy(): void {
        if (this.clockTimer !== null) {
            window.clearInterval(this.clockTimer);
            this.clockTimer = null;
        }
        this.unsubs.forEach(fn => fn());
        this.unsubs = [];
        this.shell?.destroy();
        this.toasts?.destroy();
        this.root?.remove();
        this.shell = null;
        this.dock = null;
        this.toasts = null;
        this.root = null;
    }
}
