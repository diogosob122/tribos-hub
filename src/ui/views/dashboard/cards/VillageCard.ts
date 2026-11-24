import { VillageManager } from "../../../../managers";
import { escapeHtml } from "../../../escapeHtml";

export class VillageCard {

    public static render(): string {

        return `

            <div class="th-card">

                <h2>🏠 Aldeia</h2>

                <p>${escapeHtml(VillageManager.getDisplayName())}</p>

                <small>ID: ${VillageManager.getId()}</small>

            </div>

        `;

    }

}
