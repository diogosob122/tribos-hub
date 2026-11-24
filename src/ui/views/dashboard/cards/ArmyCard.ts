import { ArmyManager } from "../../../../managers";
import { escapeHtml } from "../../../escapeHtml";


export class ArmyCard {


    public static render(): string {


        return `

            <div class="th-card">

                <h2>⚔ Exército</h2>


                <p>
                    🗡 Lanceiros:
                    ${escapeHtml(ArmyManager.getSpear())}
                </p>


                <p>
                    ⚔ Espadachins:
                    ${escapeHtml(ArmyManager.getSword())}
                </p>


                <p>
                    🪓 Vikings:
                    ${escapeHtml(ArmyManager.getAxe())}
                </p>


                <p>
                    🐎 Cavalaria leve:
                    ${escapeHtml(ArmyManager.getLight())}
                </p>


                <p>
                    🛡 Cavalaria pesada:
                    ${escapeHtml(ArmyManager.getHeavy())}
                </p>


            </div>

        `;


    }


}
