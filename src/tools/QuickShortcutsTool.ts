import { HubTool, ToolRuntimeInfo } from "../core/types";
import { GameData } from "../modules/game/GameData";
import { buildGameUrl } from "../core/ToolEngine";
import { ICONS } from "../ui/icons";
import { escapeHtml } from "../ui/escapeHtml";

export class QuickShortcutsTool implements HubTool {
    public readonly id = "quick-shortcuts";
    public readonly name = "Atalhos & Coordenadas";
    public readonly shortDesc = "Navegação rápida entre ecrãs do jogo e cópia de coordenadas / BB-code.";
    public readonly category = "utilidades" as const;
    public readonly screenLabel = "Toda tela";
    public readonly accent = "#a855f7";
    public readonly icon = ICONS.zap;

    private statusMsg = "";

    public matchesScreen(): boolean {
        return true;
    }

    public getRuntimeInfo(): ToolRuntimeInfo {
        return {
            running: false,
            statusText: GameData.villageCoord ?? "Pronto"
        };
    }

    public renderTab(): string {
        const coord = GameData.villageCoord ?? "indisponível";
        const [x, y] = GameData.villageCoord?.split("|") ?? [];
        const mapUrl = buildGameUrl("map", undefined, x && y ? { x, y } : {});

        const shortcuts: Array<[string, string]> = [
            ["Edifício Principal", buildGameUrl("main")],
            ["Assistente de Farm", buildGameUrl("am_farm")],
            ["Praça de Reunião", buildGameUrl("place")],
            ["Coleta", buildGameUrl("place", "scavenge")],
            ["Recrutamento", buildGameUrl("train")],
            ["Academia", buildGameUrl("snob")],
            ["Mercado", buildGameUrl("market")],
            ["Troca Premium", buildGameUrl("market", "exchange")],
            ["Ataques a Chegar", buildGameUrl("overview_villages", "incomings")],
            ["Visão de Tropas", buildGameUrl("overview_villages", "units")],
            ["Relatórios", buildGameUrl("report")],
            ["Mapa", mapUrl]
        ];

        const grid = shortcuts.map(([label, href]) =>
            `<a class="th-shortcut-chip" href="${escapeHtml(href)}">${escapeHtml(label)}</a>`
        ).join("");

        return `
            <div class="th-panel">
                <div class="th-panel-title">Aldeia Atual</div>
                <p><strong>${escapeHtml(GameData.villageDisplayName || GameData.villageName || "Não identificada")}</strong> · <code>${escapeHtml(coord)}</code></p>
                <div class="th-btn-row">
                    <button class="th-btn th-btn-primary" type="button" data-tool-action="copy-coord">Copiar Coordenadas</button>
                    <button class="th-btn th-btn-ghost" type="button" data-tool-action="copy-bb">Copiar BB-Code [coord]</button>
                </div>
                ${this.statusMsg ? `<p class="th-status-msg">${escapeHtml(this.statusMsg)}</p>` : ""}
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Atalhos Rápidos</div>
                <div class="th-shortcut-grid">${grid}</div>
            </div>
        `;
    }

    public async onAction(action: string): Promise<void> {
        const coord = GameData.villageCoord;
        if (!coord) {
            this.statusMsg = "Coordenadas indisponíveis nesta página.";
            return;
        }
        const text = action === "copy-bb" ? `[coord]${coord}[/coord]` : coord;
        try {
            await navigator.clipboard.writeText(text);
            this.statusMsg = `Copiado: ${text}`;
        } catch {
            this.statusMsg = `Texto: ${text}`;
        }
    }
}
