import { HubTool, ToolRuntimeInfo } from "../core/types";
import { ActivityLog } from "../core/ActivityLog";
import { Store } from "../core/Store";
import { ToolEngine, buildGameUrl } from "../core/ToolEngine";
import { HubDB, ReportNoteRecord } from "../storage/HubDB";
import { ICONS } from "../ui/icons";
import { escapeHtml } from "../ui/escapeHtml";

const NOTE_LIMIT = 5000;

export class ReportNotesTool implements HubTool {
    public readonly id = "report-notes";
    public readonly name = "Notas de Relatórios";
    public readonly shortDesc = "Guarda notas locais por relatório em IndexedDB com pesquisa e histórico.";
    public readonly category = "utilidades" as const;
    public readonly screenLabel = "Relatórios";
    public readonly targetScreen = { screen: "report" };
    public readonly accent = "#8b5cf6";
    public readonly icon = ICONS.note;

    private statusMsg = "";
    private notesCache: ReportNoteRecord[] = [];
    private loaded = false;

    private async ensureLoaded(): Promise<void> {
        if (this.loaded) return;
        this.loaded = true;
        this.notesCache = (await HubDB.getReportNotes(Store.getScope())).sort((a, b) => b.updatedAt - a.updatedAt);
        ToolEngine.notifyUpdate();
    }

    private getCurrentReportId(): string | null {
        const params = new URLSearchParams(window.location.search);
        const id = params.get("view");
        if (params.get("screen") !== "report" || !id || !/^\d+$/.test(id)) return null;
        return id;
    }

    public matchesScreen(screen: string): boolean {
        return screen === "report";
    }

    public getRuntimeInfo(): ToolRuntimeInfo {
        return {
            running: Boolean(this.getCurrentReportId()),
            statusText: `${this.notesCache.length} nota(s) guardada(s)`,
            badge: this.notesCache.length > 0 ? this.notesCache.length : undefined
        };
    }

    public renderTab(): string {
        void this.ensureLoaded();
        const reportId = this.getCurrentReportId();
        const current = reportId ? this.notesCache.find(n => n.reportId === reportId)?.text ?? "" : "";

        const savedHtml = this.notesCache.length
            ? this.notesCache.slice(0, 15).map(n => `
                <div class="th-note-row">
                    <div>
                        <a class="th-link" href="${escapeHtml(buildGameUrl("report", undefined, { view: n.reportId }))}">Relatório #${escapeHtml(n.reportId)}</a>
                        <p class="th-muted" style="margin:4px 0 0">${escapeHtml(n.text.slice(0, 140))}${n.text.length > 140 ? "…" : ""}</p>
                    </div>
                    <button class="th-btn th-btn-ghost th-btn-xs" type="button" data-tool-action="delete-note" data-report-id="${escapeHtml(n.reportId)}">Apagar</button>
                </div>
            `).join("")
            : `<p class="th-muted">Ainda não tens notas guardadas neste mundo.</p>`;

        return `
            <div class="th-panel">
                <div class="th-panel-title">${reportId ? `Nota do Relatório #${escapeHtml(reportId)}` : "Editor de Nota"}</div>
                ${reportId ? `
                    <textarea class="th-textarea" rows="5" maxlength="${NOTE_LIMIT}" data-report-note-input placeholder="Escreve notas sobre tropas inimigas, muralha, igreja, etc...">${escapeHtml(current)}</textarea>
                    <div class="th-btn-row">
                        <button class="th-btn th-btn-primary" type="button" data-tool-action="save-note">Guardar nota</button>
                    </div>
                ` : `<p class="th-muted">Abre um relatório específico no jogo para criar ou editar a respetiva nota.</p>`}
                ${this.statusMsg ? `<p class="th-status-msg">${escapeHtml(this.statusMsg)}</p>` : ""}
            </div>

            <div class="th-panel">
                <div class="th-panel-title">Notas Guardadas (${this.notesCache.length})</div>
                ${savedHtml}
            </div>
        `;
    }

    public async onAction(action: string, target: HTMLElement, container: HTMLElement): Promise<void> {
        const scope = Store.getScope();
        if (action === "save-note") {
            const reportId = this.getCurrentReportId();
            if (!reportId) return;
            const text = container.querySelector<HTMLTextAreaElement>("[data-report-note-input]")?.value ?? "";
            const rec: ReportNoteRecord = {
                key: `${scope}:${reportId}`,
                scope,
                reportId,
                text,
                updatedAt: Date.now()
            };
            await HubDB.putReportNote(rec);
            this.notesCache = [rec, ...this.notesCache.filter(n => n.reportId !== reportId)];
            this.statusMsg = `Nota do relatório #${reportId} guardada em IndexedDB.`;
            ActivityLog.add(this.id, this.name, this.statusMsg, "success");
        } else if (action === "delete-note") {
            const id = target.dataset.reportId;
            if (!id) return;
            await HubDB.deleteReportNote(`${scope}:${id}`);
            this.notesCache = this.notesCache.filter(n => n.reportId !== id);
            this.statusMsg = `Nota #${id} removida.`;
        }
    }
}
