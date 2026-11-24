import { HubTool, ToolRuntimeInfo } from "../core/types";
import { ActivityLog } from "../core/ActivityLog";
import { GameData } from "../modules/game/GameData";
import { buildGameUrl } from "../core/ToolEngine";
import { ICONS } from "../ui/icons";
import { escapeHtml } from "../ui/escapeHtml";

const NOTE_LIMIT = 5000;

export class ReportNotesTool implements HubTool {
    public readonly id = "report-notes";
    public readonly name = "Notas de Relatórios";
    public readonly shortDesc = "Guarda notas locais por relatório com pesquisa e histórico neste mundo.";
    public readonly category = "utilidades" as const;
    public readonly screenLabel = "Relatórios";
    public readonly targetScreen = { screen: "report" };
    public readonly accent = "#8b5cf6";
    public readonly icon = ICONS.note;

    private statusMsg = "";

    private getScope(): string {
        return `${window.location.hostname}:${GameData.playerId || 0}`;
    }

    private getCurrentReportId(): string | null {
        const params = new URLSearchParams(window.location.search);
        const id = params.get("view");
        if (params.get("screen") !== "report" || !id || !/^\d+$/.test(id)) return null;
        return id;
    }

    private getNoteKey(reportId: string): string {
        return `tribos-hub:script:report-notes:${this.getScope()}:${reportId}`;
    }

    private listSavedNotes(): Array<{ id: string; text: string }> {
        const prefix = `tribos-hub:script:report-notes:${this.getScope()}:`;
        const items: Array<{ id: string; text: string }> = [];
        try {
            for (let i = 0; i < localStorage.length; i++) {
                const k = localStorage.key(i);
                if (!k || !k.startsWith(prefix)) continue;
                const id = k.slice(prefix.length);
                if (!/^\d+$/.test(id)) continue;
                const text = localStorage.getItem(k) ?? "";
                if (text.trim()) items.push({ id, text });
            }
        } catch {
            // ignore
        }
        return items.sort((a, b) => Number(b.id) - Number(a.id));
    }

    public matchesScreen(screen: string): boolean {
        return screen === "report";
    }

    public getRuntimeInfo(): ToolRuntimeInfo {
        const count = this.listSavedNotes().length;
        return {
            running: Boolean(this.getCurrentReportId()),
            statusText: `${count} nota(s) guardada(s)`,
            badge: count > 0 ? count : undefined
        };
    }

    public renderTab(): string {
        const reportId = this.getCurrentReportId();
        const currentNote = reportId ? localStorage.getItem(this.getNoteKey(reportId)) ?? "" : "";
        const saved = this.listSavedNotes();

        const savedHtml = saved.length
            ? saved.slice(0, 12).map(n => `
                <div class="th-note-row">
                    <div>
                        <a class="th-link" href="${escapeHtml(buildGameUrl("report", undefined, { view: n.id }))}">Relatório #${escapeHtml(n.id)}</a>
                        <p class="th-muted" style="margin:4px 0 0">${escapeHtml(n.text.slice(0, 120))}${n.text.length > 120 ? "…" : ""}</p>
                    </div>
                    <button class="th-btn th-btn-ghost th-btn-xs" type="button" data-tool-action="delete-note" data-report-id="${escapeHtml(n.id)}">Apagar</button>
                </div>
            `).join("")
            : `<p class="th-muted">Ainda não tens notas guardadas neste mundo.</p>`;

        return `
            <div class="th-panel">
                <div class="th-panel-title">${reportId ? `Nota do Relatório #${escapeHtml(reportId)}` : "Editor de Nota"}</div>
                ${reportId ? `
                    <textarea class="th-textarea" rows="5" maxlength="${NOTE_LIMIT}" data-report-note-input placeholder="Escreve notas sobre tropas inimigas, muralha, igreja, etc...">${escapeHtml(currentNote)}</textarea>
                    <div class="th-btn-row">
                        <button class="th-btn th-btn-primary" type="button" data-tool-action="save-note">Guardar nota</button>
                    </div>
                ` : `<p class="th-muted">Abre um relatório específico no jogo para criar ou editar a respetiva nota.</p>`}
                ${this.statusMsg ? `<p class="th-status-msg">${escapeHtml(this.statusMsg)}</p>` : ""}
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Notas Guardadas (${saved.length})</div>
                ${savedHtml}
            </div>
        `;
    }

    public onAction(action: string, target: HTMLElement, container: HTMLElement): void {
        if (action === "save-note") {
            const reportId = this.getCurrentReportId();
            if (!reportId) return;
            const text = container.querySelector<HTMLTextAreaElement>("[data-report-note-input]")?.value ?? "";
            localStorage.setItem(this.getNoteKey(reportId), text);
            this.statusMsg = `Nota do relatório #${reportId} guardada.`;
            ActivityLog.add(this.id, this.name, this.statusMsg, "success");
        } else if (action === "delete-note") {
            const id = target.dataset.reportId;
            if (!id) return;
            localStorage.removeItem(this.getNoteKey(id));
            this.statusMsg = `Nota #${id} removida.`;
        }
    }
}
