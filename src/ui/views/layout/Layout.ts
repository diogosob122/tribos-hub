import { Dashboard } from "../Dashboard";

export class Layout {

    public static render(): string {

        return `

            <div class="th-layout">

                <aside class="th-sidebar">

                    <h2>TRIBOS HUB</h2>

                    <ul class="th-menu">

                        <li data-page="dashboard">🏠 Dashboard</li>

                        <li data-page="builder">⚒ Builder</li>

                        <li data-page="quick-scripts">🧰 Scripts de Barra</li>

                        <li data-page="recruit">⚔ Recruit</li>

                        <li data-page="market">📦 Market</li>

                        <li data-page="farm">🌾 Farm</li>

                        <li data-page="reports">📊 Reports</li>

                        <li data-page="settings">⚙ Settings</li>

                    </ul>

                </aside>

                <main
                    id="th-content"
                    class="th-content">

                    ${Dashboard.render()}

                </main>

            </div>

        `;

    }

}
