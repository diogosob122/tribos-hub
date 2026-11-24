import { Dashboard } from "./views/Dashboard";
import { Builder } from "./views/Builder";
import { QuickScripts } from "./views/QuickScripts";
import { ReportNotes } from "./views/ReportNotes";

export class Router {

    private static content: HTMLElement | null = null;
    private static initialized = false;
    private static currentPage = "dashboard";
    private static refreshTimer: number | null = null;

    public static init(): void {

        this.content = document.getElementById("th-content");

        if (!this.content) {
            return;
        }

        if (this.initialized) return;
        this.initialized = true;

        document.querySelector(".th-menu")?.addEventListener("click", event => {
            const target = event.target;
            if (!(target instanceof Element)) return;
            const item = target.closest<HTMLElement>("li[data-page]");
            if (!item) return;
            this.navigate(item.dataset.page ?? "");
        });

        this.content.addEventListener("change", event => {
            const target = event.target;
            if (!(target instanceof HTMLInputElement)) return;
            if (target.dataset.scriptToggle === "report-notes") {
                ReportNotes.setEnabled(target.checked);
                this.renderCurrentPage();
                return;
            }
            const building = target.dataset.buildingTarget;
            if (!building) return;
            Builder.setBuildTarget(building, target.value);
            this.renderCurrentPage();
        });

        this.content.addEventListener("click", event => {
            const target = event.target;
            if (!(target instanceof Element)) return;
            const action = target.closest<HTMLElement>("[data-script-action]")?.dataset.scriptAction;
            if (action) {
                const note = action === "save-report-note"
                    ? this.content?.querySelector<HTMLTextAreaElement>("[data-report-note-input]")?.value ?? ""
                    : "";
                void QuickScripts.run(action, note).then(() => this.renderCurrentPage());
                return;
            }
            if (!target.closest("[data-import-build-plan]")) return;
            const input = this.content?.querySelector<HTMLTextAreaElement>("[data-build-plan-input]");
            if (!input) return;
            Builder.importBuildPlan(input.value);
            this.renderCurrentPage();
        });

    }

    public static navigate(page: string): void {

        if (!this.content) {
            return;
        }

        this.currentPage = page;
        this.renderCurrentPage();
    }

    public static startAutoRefresh(): void {
        this.stopAutoRefresh();
        this.renderCurrentPage();
        this.refreshTimer = window.setInterval(() => this.renderCurrentPage(), 3000);
    }

    public static stopAutoRefresh(): void {
        if (this.refreshTimer !== null) {
            window.clearInterval(this.refreshTimer);
            this.refreshTimer = null;
        }
    }

    private static renderCurrentPage(): void {
        if (!this.content) return;
        if ((document.activeElement instanceof HTMLTextAreaElement
            || (document.activeElement instanceof HTMLInputElement && document.activeElement.type !== "checkbox"))
            && this.content.contains(document.activeElement)) return;

        let markup: string;
        switch (this.currentPage) {

            case "dashboard":
                markup = Dashboard.render();
                break;

            case "builder":
                markup = Builder.render();
                break;

            case "quick-scripts":
                markup = QuickScripts.render();
                break;

            case "recruit":
                markup = `

                    <div class="th-card">

                        <h2>⚔ Recruit</h2>

                        <p>Em desenvolvimento...</p>

                    </div>

                `;

                break;

            case "market":

                markup = `

                    <div class="th-card">

                        <h2>📦 Market</h2>

                        <p>Em desenvolvimento...</p>

                    </div>

                `;

                break;

            case "farm":

                markup = `

                    <div class="th-card">

                        <h2>🌾 Farm</h2>

                        <p>Em desenvolvimento...</p>

                    </div>

                `;

                break;

            case "reports":

                markup = `

                    <div class="th-card">

                        <h2>📊 Reports</h2>

                        <p>Em desenvolvimento...</p>

                    </div>

                `;

                break;

            case "settings":

                markup = `

                    <div class="th-card">

                        <h2>⚙ Settings</h2>

                        <p>Em desenvolvimento...</p>

                    </div>

                `;

                break;

            default:
                markup = `<div class="th-card"><p>Página não encontrada.</p></div>`;
                break;

        }

        if (this.content.innerHTML !== markup) {
            this.content.innerHTML = markup;
        }

    }

}
