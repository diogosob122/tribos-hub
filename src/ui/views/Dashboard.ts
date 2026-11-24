import { PlayerCard } from "./dashboard/cards/PlayerCard";
import { VillageCard } from "./dashboard/cards/VillageCard";
import { ResourcesCard } from "./dashboard/cards/ResourcesCard";
import { ProductionCard } from "./dashboard/cards/ProductionCard";
import { BuildingCard } from "./dashboard/cards/BuildingCard";
import { ArmyCard } from "./dashboard/cards/ArmyCard";


export class Dashboard {


    public static render(): string {


        return `

            ${PlayerCard.render()}

            ${VillageCard.render()}

            ${ResourcesCard.render()}

            ${ProductionCard.render()}

            ${BuildingCard.render()}

            ${ArmyCard.render()}

        `;


    }


}