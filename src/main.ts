import { Theme } from "./ui/styles/theme";
import { Kernel } from "./core/kernel/Kernel";
import { ToolEngine } from "./core/ToolEngine";
import { ActivityLog } from "./core/ActivityLog";
import { registerAllTools } from "./tools";
import { UIManager } from "./ui/UIManager";
import { GameData } from "./modules/game/GameData";

function bootHub(): void {
    Theme.load();
    Kernel.boot();
    registerAllTools();
    ToolEngine.start();
    UIManager.createRoot();

    ActivityLog.add(
        "hub",
        "Tribos Hub",
        `Hub v2.0 iniciado (${GameData.playerName || "local"} · ${GameData.world}).`,
        "success"
    );
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootHub, { once: true });
} else {
    bootHub();
}
