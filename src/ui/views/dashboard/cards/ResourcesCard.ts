import { ResourcesManager, type ResourceForecast } from "../../../../managers";

function resourceRow(icon: string, label: string, resource: ResourceForecast): string {
    const amount = resource.amount.toLocaleString("pt-PT");
    const production = resource.productionPerHour === null
        ? "Produção indisponível"
        : `+${resource.productionPerHour.toLocaleString("pt-PT")}/h`;
    const forecast = resource.minutesUntilFull === null
        ? "Sem previsão de armazenamento"
        : resource.minutesUntilFull === 0
            ? "Armazém cheio"
            : `Armazém cheio em ${formatDuration(resource.minutesUntilFull)}`;
    const fill = resource.fillPercent === null ? "" : `
        <div class="th-resource-track" aria-label="${Math.round(resource.fillPercent)}% do armazém">
            <div class="th-resource-fill" style="width:${resource.fillPercent.toFixed(1)}%"></div>
        </div>`;

    return `<section class="th-resource-row">
        <div class="th-resource-heading"><strong>${icon} ${label}</strong><span>${amount}</span></div>
        <div class="th-resource-meta"><span>${production}</span><span>${forecast}</span></div>
        ${fill}
    </section>`;
}

function formatDuration(totalMinutes: number): string {
    const minutes = Math.floor(totalMinutes);
    const days = Math.floor(minutes / 1440);
    const hours = Math.floor((minutes % 1440) / 60);
    const remainder = minutes % 60;
    if (days > 0) return `${days}d ${hours}h`;
    if (hours > 0) return `${hours}h ${remainder}m`;
    return `${remainder}m`;
}

export class ResourcesCard {

    public static render(): string {
        const forecast = ResourcesManager.getForecasts();

        return `

            <div class="th-card">

                <h2>🌲 Recursos</h2>

                ${resourceRow("🌲", "Madeira", forecast.wood)}
                ${resourceRow("🪨", "Argila", forecast.stone)}
                ${resourceRow("⚔", "Ferro", forecast.iron)}

            </div>

        `;

    }

}
