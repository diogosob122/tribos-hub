import { ProductionManager } from "../../../../managers";

export class ProductionCard {

    public static render(): string {

        return `

            <div class="th-card">

                <h2>📈 Produção por hora</h2>

                <p>🌲 Madeira: ${ProductionManager.getWood()}</p>

                <p>🪨 Argila: ${ProductionManager.getStone()}</p>

                <p>⚔ Ferro: ${ProductionManager.getIron()}</p>

            </div>

        `;

    }

}