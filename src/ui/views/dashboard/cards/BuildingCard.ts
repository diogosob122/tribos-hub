import { BuildingManager } from "../../../../managers";
import { escapeHtml } from "../../../escapeHtml";


export class BuildingCard {


    public static render(): string {


        return `

            <div class="th-card">

                <h2>🏗 Construção</h2>

                <p>
                    🏢 Edifício:
                    ${escapeHtml(BuildingManager.getCurrentBuilding())}
                </p>


                <p>
                    ⏱ Tempo restante:
                    ${escapeHtml(BuildingManager.getRemainingTime())}
                </p>


            </div>

        `;


    }


}
