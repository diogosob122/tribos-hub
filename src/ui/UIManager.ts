import { DockBar } from "./DockBar";
import { HubShell } from "./HubShell";
import { Store } from "../core/Store";
import { ToolEngine } from "../core/ToolEngine";
import { ActivityLog } from "../core/ActivityLog";

export class UIManager {
    private static root: HTMLDivElement | null = null;
    private static dock: DockBar | null = null;
    private static shell: HubShell | null = null;
    private static uiTimer: number | null = null;

    public static createRoot(): void {
        if (this.root) return;

        this.root = document.createElement("div");
        this.root.id = "tribos-hub-root";

        const accent = Store.load().accentColor;
        if (accent) {
            this.root.style.setProperty("--th-accent", accent);
        }

        this.shell = new HubShell();
        this.dock = new DockBar(
            () => this.shell?.toggle(),
            page => this.shell?.open(page)
        );

        this.root.appendChild(this.dock.getElement());
        this.root.appendChild(this.shell.getElement());
        document.body.appendChild(this.root);

        const refreshAll = () => {
            this.dock?.render();
            this.shell?.refreshIfOpen();
        };

        Store.subscribe(refreshAll);
        ToolEngine.subscribe(refreshAll);
        ActivityLog.subscribe(() => this.shell?.refreshIfOpen());

        if (this.uiTimer !== null) window.clearInterval(this.uiTimer);
        this.uiTimer = window.setInterval(refreshAll, 1500);
    }
}
