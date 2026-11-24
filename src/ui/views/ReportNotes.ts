import { GameData } from "../../modules/game/GameData";
import { escapeHtml } from "../escapeHtml";

const NOTE_LIMIT = 5000;

export class ReportNotes {
    private static status = "";

    private static getPlayerScope(): string | null {
        const playerId = GameData.playerId;
        if (!Number.isInteger(playerId) || playerId <= 0) return null;
        return `${window.location.hostname}:${playerId}`;
    }

    private static getReportId(): string | null {
        const params = new URLSearchParams(window.location.search);
        const reportId = params.get("view");
        if (params.get("screen") !== "report" || !reportId || !/^\d+$/.test(reportId)) return null;
        return reportId;
    }

    private static getEnabledKey(scope: string): string {
        return `tribos-hub:script:report-notes:enabled:${scope}`;
    }

    private static getNoteKey(scope: string, reportId: string): string {
        return `tribos-hub:script:report-notes:${scope}:${reportId}`;
    }

    private static storageFailure(error: unknown): void {
        console.error("TRIBOS HUB: não foi possível aceder às notas locais.", error);
        this.status = "Não foi possível aceder ao armazenamento local do navegador.";
    }

    public static isEnabled(): boolean {
        const scope = this.getPlayerScope();
        if (!scope) return false;

        try {
            return localStorage.getItem(this.getEnabledKey(scope)) === "true";
        } catch (error) {
            this.storageFailure(error);
            return false;
        }
    }

    public static setEnabled(enabled: boolean): void {
        const scope = this.getPlayerScope();
        if (!scope) {
            this.status = "Os dados do jogador ainda não estão disponíveis.";
            return;
        }

        try {
            localStorage.setItem(this.getEnabledKey(scope), String(enabled));
            this.status = enabled ? "Notas locais ativadas." : "Notas locais desativadas.";
        } catch (error) {
            this.storageFailure(error);
        }
    }

    public static save(note: string): void {
        if (!this.isEnabled()) {
            this.status = "Ativa as notas locais antes de guardar.";
            return;
        }

        const scope = this.getPlayerScope();
        const reportId = this.getReportId();
        if (!scope || !reportId) {
            this.status = "Abre um relatório específico do jogo para guardar uma nota.";
            return;
        }
        if (note.length > NOTE_LIMIT) {
            this.status = `A nota excede o limite de ${NOTE_LIMIT} caracteres.`;
            return;
        }

        try {
            localStorage.setItem(this.getNoteKey(scope, reportId), note);
            this.status = "Nota guardada apenas neste navegador.";
        } catch (error) {
            this.storageFailure(error);
        }
    }

    public static render(): string {
        const enabled = this.isEnabled();
        const scope = this.getPlayerScope();
        const reportId = this.getReportId();
        let note = "";

        if (enabled && scope && reportId) {
            try {
                note = localStorage.getItem(this.getNoteKey(scope, reportId)) ?? "";
            } catch (error) {
                this.storageFailure(error);
            }
        }

        const reportContent = !enabled
            ? `<p>Desativado por predefinição. Ativa para usar notas locais.</p>`
            : !scope
                ? `<p>Os dados do jogador ainda não estão disponíveis.</p>`
                : !reportId
                    ? `<p>Abre um relatório específico no jogo para consultar ou guardar a respetiva nota.</p>`
                    : `
                        <p>Nota do relatório <strong>#${escapeHtml(reportId)}</strong>. Guardada apenas neste navegador.</p>
                        <textarea class="th-note-input" data-report-note-input maxlength="${NOTE_LIMIT}"
                            aria-label="Nota local do relatório">${escapeHtml(note)}</textarea>
                        <p><button class="th-button" type="button" data-script-action="save-report-note">Guardar nota</button></p>
                    `;

        return `
            <div class="th-card">
                <h2>Notas locais de relatório</h2>
                <p>Versão local e sem dependências remotas da ideia do script “Criar Nota Relatorio”. Não altera nem envia dados para o jogo.</p>
                <label class="th-feature-toggle">
                    <input type="checkbox" data-script-toggle="report-notes" ${enabled ? "checked" : ""} ${scope ? "" : "disabled"}>
                    <span>Ativar notas locais de relatórios</span>
                </label>
                ${this.status ? `<p role="status">${escapeHtml(this.status)}</p>` : ""}
                ${reportContent}
            </div>
        `;
    }
}
