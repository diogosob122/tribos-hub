import { GameData } from "../../modules/game/GameData";
import { escapeHtml } from "../escapeHtml";
import { ReportNotes } from "./ReportNotes";

export class QuickScripts {
    private static message = "";

    private static getCoordinates(): string | null {
        const source = `${GameData.villageDisplayName} ${GameData.villageName}`;
        const match = source.match(/(?:^|\D)(\d{3})\|(\d{3})(?:\D|$)/);
        return match ? `${match[1]}|${match[2]}` : null;
    }

    private static gameUrl(screen: string, mode?: string, extra: Record<string, string> = {}): string {
        const url = new URL(window.location.href);
        url.searchParams.set("screen", screen);
        url.searchParams.delete("mode");
        if (mode) url.searchParams.set("mode", mode);
        for (const [key, value] of Object.entries(extra)) url.searchParams.set(key, value);
        return url.toString();
    }

    public static async run(action: string, value = ""): Promise<void> {
        if (action === "save-report-note") {
            ReportNotes.save(value);
            return;
        }
        if (action !== "copy-coordinates") return;
        const coordinates = this.getCoordinates();
        if (!coordinates) {
            this.message = "Não consegui detetar as coordenadas da aldeia nesta página.";
            return;
        }
        try {
            await navigator.clipboard.writeText(coordinates);
            this.message = `Coordenadas copiadas: ${coordinates}`;
        } catch {
            this.message = `Coordenadas desta aldeia: ${coordinates}. Seleciona e copia o texto.`;
        }
    }

    public static render(): string {
        const coordinates = this.getCoordinates();
        const coordText = coordinates ?? "indisponíveis nesta página";
        const [x, y] = coordinates?.split("|") ?? [];
        const mapUrl = this.gameUrl("map", undefined, x && y ? { x, y } : {});
        const villageShortcuts: Array<[string, string, string?]> = [
            ["🏛️ Edifício principal", "main"],
            ["🏕️ Estátua", "statue"],
            ["📯 Praça de reuniões", "place"],
            ["⚔️ Recrutamento", "train"],
            ["⚒️ Ferreiro", "smith"],
            ["👑 Academia", "snob"],
            ["⛪ Igreja", "church"],
            ["📦 Mercado", "market"],
            ["🪓 Bosque", "wood"],
            ["🧱 Poço de argila", "stone"],
            ["⛏️ Mina de ferro", "iron"],
            ["🌾 Fazenda", "farm"]
        ];
        const villageLinks = villageShortcuts.map(([label, screen]) =>
            `<a class="th-script-link" href="${escapeHtml(this.gameUrl(screen))}">${escapeHtml(label)}</a>`
        ).join("");
        return `
            <div class="th-card">
                <h2>🧰 Scripts de Barra</h2>
                <p>Ferramentas locais do Hub e atalhos para páginas do jogo. As ações de navegação abrem o ecrã indicado; não enviam comandos de jogo.</p>
            </div>
            <div class="th-card">
                <h2>Utilitários locais</h2>
                <p><strong>Aldeia atual:</strong> ${escapeHtml(GameData.villageDisplayName || GameData.villageName || "não identificada")}</p>
                <p><strong>Coordenadas:</strong> ${escapeHtml(coordText)}</p>
                <button class="th-button" type="button" data-script-action="copy-coordinates">Copiar coordenadas</button>
                ${this.message ? `<p role="status">${escapeHtml(this.message)}</p>` : ""}
            </div>
            ${ReportNotes.render()}
            <div class="th-card">
                <h2>Atalhos da aldeia</h2>
                <div class="th-script-grid">${villageLinks}</div>
            </div>
            <div class="th-card">
                <h2>Atalhos para o jogo</h2>
                <div class="th-script-grid">
                    <a class="th-script-link" href="${escapeHtml(this.gameUrl("overview_villages", "incomings"))}">🚨 Ataques recebidos</a>
                    <a class="th-script-link" href="${escapeHtml(mapUrl)}">🗺️ Mapa</a>
                    <a class="th-script-link" href="${escapeHtml(this.gameUrl("report"))}">📜 Relatórios</a>
                    <a class="th-script-link" href="${escapeHtml(this.gameUrl("ranking", "ally"))}">🏳️ Ranking da tribo</a>
                    <a class="th-script-link" href="${escapeHtml(this.gameUrl("overview_villages", "units"))}">⚔️ Visão geral de tropas</a>
                    <a class="th-script-link" href="${escapeHtml(this.gameUrl("overview_villages", "buildings"))}">🏗️ Visão geral de edifícios</a>
                </div>
            </div>
            <div class="th-card">
                <h2>Seleção feita</h2>
                <p>Os ficheiros fornecidos foram revistos antes de qualquer integração. Scripts com código remoto, ofuscação ou ações automáticas no jogo não são executados pelo Hub.</p>
            </div>
        `;
    }
}
