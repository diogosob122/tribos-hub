import { PlayerManager } from "../../../../managers";
import { escapeHtml } from "../../../escapeHtml";

export class PlayerCard {

    public static render(): string {

        return `

            <div class="th-card">

                <h2>👤 Jogador</h2>

                <p>${escapeHtml(PlayerManager.getName())}</p>

                <small>ID: ${PlayerManager.getId()}</small>

            </div>

        `;

    }

}
