import { Theme } from "./ui/styles/theme";
import { ToolEngine } from "./core/ToolEngine";
import { ActivityLog } from "./core/ActivityLog";
import { ServerClock } from "./core/ServerClock";
import { WorldConfig } from "./game/WorldConfig";
import { MetricsCollector } from "./analytics/MetricsCollector";
import { registerAllTools } from "./tools";
import { UIManager } from "./ui/UIManager";
import { GameData } from "./modules/game/GameData";

function destroyHub(): void {
    MetricsCollector.stop();
    ToolEngine.destroy();
    UIManager.destroy();
}

function bootHub(): void {
    // Guarda contra dupla injeção (ex.: atualização ao vivo ou recarregamento do loader)
    if (window.__TRIBOS_HUB_V3__) {
        try {
            window.__TRIBOS_HUB_V3__.destroy();
        } catch {
            // ignore
        }
    }

    Theme.load();
    ServerClock.init();
    registerAllTools();
    ToolEngine.start();
    MetricsCollector.start();
    UIManager.createRoot();

    void WorldConfig.fetchFromServer();

    window.__TRIBOS_HUB_V3__ = {
        version: "3.5.1",
        destroy: destroyHub
    };

    ActivityLog.add(
        "hub",
        "Tribos Hub",
        `Tribos Hub iniciado (${GameData.playerName || "local"} · ${GameData.world}).`,
        "success"
    );
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootHub, { once: true });
} else {
    bootHub();
}
