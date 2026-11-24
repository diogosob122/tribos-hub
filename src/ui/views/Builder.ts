import { BuildingManager, ResourcesManager } from "../../managers";
import { GameData } from "../../modules/game/GameData";
import { escapeHtml } from "../escapeHtml";

const BUILDING_LABELS: Record<string, string> = {
    main: "Edifício principal",
    wood: "Bosque",
    stone: "Poço de argila",
    iron: "Mina de ferro",
    farm: "Quinta",
    storage: "Armazém",
    barracks: "Quartel",
    stable: "Estábulo",
    garage: "Oficina",
    smith: "Ferreiro",
    market: "Mercado",
    wall: "Muralha",
    place: "Praça de reunião",
    snob: "Academia",
    statue: "Estátua",
    hide: "Esconderijo",
    church: "Igreja",
    watchtower: "Torre de vigia"
};

function modelStorageKey(): string {
    return `tribos-hub:build-model:${window.location.hostname}:${GameData.playerId}:${GameData.villageId}`;
}

function legacyModelStorageKey(): string {
    return `tribos-hub:build-model:${window.location.hostname}:${GameData.playerId}`;
}

function planStorageKey(): string {
    return `tribos-hub:build-plan:${window.location.hostname}:${GameData.playerId}:${GameData.villageId}`;
}

interface BuildOrder {
    building: string;
    targetLevel: number;
    increment: number;
}

const BUILDING_ALIASES: Record<string, string> = {
    'edificio principal': 'main',
    'praca de reunioes': 'place',
    'praca de reuniao': 'place',
    'armazem': 'storage',
    'mercado': 'market',
    'estatua': 'statue',
    'bosque': 'wood',
    'poco de argila': 'stone',
    'mina de ferro': 'iron',
    'fazenda': 'farm',
    'quinta': 'farm',
    'quartel': 'barracks',
    'ferreiro': 'smith',
    'estabulo': 'stable',
    'oficina': 'garage',
    'academia': 'snob',
    'muralha': 'wall',
    'esconderijo': 'hide',
    'igreja': 'church',
    'torre de vigia': 'watchtower'
};

function normalizeName(value: string): string {
    return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-PT').trim();
}

function parseBuildPlan(text: string): BuildOrder[] {
    const orders: BuildOrder[] = [];
    for (const line of text.split(/\r?\n/)) {
        const match = line.trim().match(/^(.+?)\s+\+(\d+)\s*\(N[ií]vel\s+(\d+)\)/i);
        if (!match) continue;
        const building = BUILDING_ALIASES[normalizeName(match[1])];
        const increment = Number(match[2]);
        const targetLevel = Number(match[3]);
        if (!building || !Number.isInteger(increment) || increment < 1 || !Number.isInteger(targetLevel) || targetLevel < 1 || targetLevel > 99) continue;
        orders.push({ building, targetLevel, increment });
    }
    return orders;
}

function getImportedPlan(): BuildOrder[] {
    try {
        const parsed: unknown = JSON.parse(localStorage.getItem(planStorageKey()) ?? '[]');
        if (!Array.isArray(parsed)) return [];
        return parsed.filter((item): item is BuildOrder =>
            Boolean(item && typeof item === 'object' &&
                typeof item.building === 'string' && item.building in BUILDING_LABELS &&
                Number.isInteger(item.targetLevel) && item.targetLevel > 0 && item.targetLevel <= 99 &&
                Number.isInteger(item.increment) && item.increment > 0)
        );
    } catch {
        return [];
    }
}

function getBuildTargets(): Record<string, number> {
    try {
        const parsed: unknown = JSON.parse(localStorage.getItem(modelStorageKey()) ?? localStorage.getItem(legacyModelStorageKey()) ?? "{}");
        if (!parsed || typeof parsed !== "object") return {};
        const normalized: Array<[string, number]> = Object.entries(parsed as Record<string, unknown>)
            .map(([key, value]) => [key, Number(value)]);
        return Object.fromEntries(normalized
            .filter(([, value]) => Number.isInteger(value) && value >= 0 && value <= 99));
    } catch {
        return {};
    }
}

function formatDuration(totalMinutes: number): string {
    const minutes = Math.floor(totalMinutes);
    const days = Math.floor(minutes / 1440);
    const hours = Math.floor((minutes % 1440) / 60);
    const remainingMinutes = minutes % 60;
    if (days) return `${days}d ${hours}h`;
    if (hours) return `${hours}h ${remainingMinutes}m`;
    return `${remainingMinutes}m`;
}

export class Builder {
    private static importMessage = '';

    public static importBuildPlan(text: string): void {
        const orders = parseBuildPlan(text);
        if (!orders.length) {
            this.importMessage = 'Não encontrei ordens reconhecidas. Cola a fila em texto, com linhas no formato “Edifício +1 (Nível 1)”.';
            return;
        }

        const targets: Record<string, number> = {};
        for (const order of orders) targets[order.building] = Math.max(targets[order.building] ?? 0, order.targetLevel);
        localStorage.setItem(modelStorageKey(), JSON.stringify(targets));
        localStorage.setItem(planStorageKey(), JSON.stringify(orders));
        this.importMessage = `Plano importado: ${orders.length} ordens e ${Object.keys(targets).length} edifícios com metas. Guardado para esta aldeia.`;
    }

    public static setBuildTarget(building: string, target: string): void {
        if (!(building in BUILDING_LABELS)) return;
        const level = Number(target);
        if (!Number.isInteger(level) || level < 0 || level > 99) return;
        const targets = getBuildTargets();
        if (level === 0) delete targets[building];
        else targets[building] = level;
        localStorage.setItem(modelStorageKey(), JSON.stringify(targets));
    }

    public static render(): string {
        const queue = BuildingManager.getQueue();
        const resources = ResourcesManager.getAll();
        const forecasts = ResourcesManager.getForecasts();
        const buildings = GameData.buildings;
        const targets = getBuildTargets();
        const importedPlan = getImportedPlan();
        const modelEntries = Object.entries(BUILDING_LABELS)
            .filter(([key]) => buildings[key] !== undefined)
            .map(([key, label]) => ({
                key,
                label,
                current: buildings[key],
                target: targets[key] ?? 0
            }));
        const nextGoal = modelEntries.find(item => item.target > item.current);
        const modelRows = modelEntries.map(item => `
            <tr>
                <td>${escapeHtml(item.label)}</td>
                <td>${item.current}</td>
                <td><input class="th-level-input" type="number" min="0" max="99"
                    aria-label="Nível alvo de ${escapeHtml(item.label)}"
                    data-building-target="${escapeHtml(item.key)}" value="${item.target || ""}" placeholder="—"></td>
                <td>${item.target === 0 ? "Sem meta" : item.current >= item.target ? "Concluído" : `${item.current}/${item.target}`}</td>
            </tr>
        `).join("");
        const buildingRows = Object.entries(BUILDING_LABELS)
            .filter(([key]) => buildings[key] !== undefined)
            .map(([key, label]) => `<tr><td>${escapeHtml(label)}</td><td>${buildings[key]}</td></tr>`)
            .join("");
        const nearCapacity = Object.entries(forecasts)
            .filter(([, forecast]) => forecast.minutesUntilFull !== null && forecast.minutesUntilFull <= 720)
            .sort((a, b) => a[1].minutesUntilFull! - b[1].minutesUntilFull!);
        const capacityNotice = nearCapacity.length
            ? `<p class="th-alert">Atenção: ${nearCapacity.map(([key, forecast]) =>
                `${escapeHtml(({ wood: "Madeira", stone: "Argila", iron: "Ferro" })[key as "wood" | "stone" | "iron"])} em ${formatDuration(forecast.minutesUntilFull!)}`
            ).join(" · ")} até o armazém encher.</p>`
            : `<p>Sem recursos previstos para atingir a capacidade nas próximas 12 horas.</p>`;
        const queueContent = queue.length
            ? queue.map((item, index) => `
                <tr>
                    <td>${index + 1}</td>
                    <td>${escapeHtml(item.name)}</td>
                    <td>${escapeHtml(item.remainingTime)}</td>
                </tr>
            `).join("")
            : `<tr><td colspan="3">A fila não está visível nesta página.</td></tr>`;
        const planRows = importedPlan.map((order, index) => `
            <tr><td>${index + 1}</td><td>${escapeHtml(BUILDING_LABELS[order.building])}</td><td>+${order.increment}</td><td>${order.targetLevel}</td></tr>
        `).join('');

        return `
            <div class="th-card">
                <h2>⚒ Builder</h2>
                <p>Resumo da fila de construção e dos recursos desta aldeia.</p>
            </div>
            <div class="th-card">
                <h2>Fila de construção</h2>
                <table class="th-table">
                    <thead><tr><th>#</th><th>Edifício</th><th>Tempo restante</th></tr></thead>
                    <tbody>${queueContent}</tbody>
                </table>
            </div>
            <div class="th-card">
                <h2>Recursos disponíveis</h2>
                <p>🌲 Madeira: ${resources.wood.toLocaleString()}</p>
                <p>🪨 Argila: ${resources.stone.toLocaleString()}</p>
                <p>⚔ Ferro: ${resources.iron.toLocaleString()}</p>
                ${capacityNotice}
            </div>
            <div class="th-card">
                <h2>Níveis dos edifícios</h2>
                ${buildingRows
                    ? `<table class="th-table"><thead><tr><th>Edifício</th><th>Nível</th></tr></thead><tbody>${buildingRows}</tbody></table>`
                    : `<p>Os níveis dos edifícios não estão disponíveis nesta página.</p>`}
            </div>
            <div class="th-card">
                <h2>Importar plano de construção</h2>
                <p>Cola a fila de construção copiada como texto. O Builder aplica os níveis finais ao modelo e guarda também a ordem das ordens para esta aldeia.</p>
                <textarea data-build-plan-input rows="8" style="width:100%;box-sizing:border-box" placeholder="Edifício principal +1 (Nível 1)"></textarea>
                <p><button class="th-button" type="button" data-import-build-plan>Importar fila</button></p>
                ${this.importMessage ? `<p role="status">${escapeHtml(this.importMessage)}</p>` : ''}
            </div>
            ${planRows ? `<div class="th-card"><h2>Plano importado (${importedPlan.length} ordens)</h2>
                <table class="th-table"><thead><tr><th>#</th><th>Edifício</th><th>Etapas</th><th>Nível final</th></tr></thead><tbody>${planRows}</tbody></table></div>` : ''}
            <div class="th-card">
                <h2>Modelo de construção</h2>
                <p>Define níveis-alvo. As metas ficam guardadas neste navegador para este mundo, jogador e aldeia.</p>
                ${modelRows
                    ? `<table class="th-table"><thead><tr><th>Edifício</th><th>Atual</th><th>Alvo</th><th>Progresso</th></tr></thead><tbody>${modelRows}</tbody></table>`
                    : `<p>Abre uma página do jogo com os dados da aldeia para configurar o modelo.</p>`}
                <p class="th-model-next">${nextGoal
                    ? `Próximo no modelo: <strong>${escapeHtml(nextGoal.label)}</strong>, nível ${nextGoal.current} → ${nextGoal.target}.`
                    : "Define os níveis-alvo para montar o teu modelo."}</p>
                <small>O Builder acompanha e ordena as metas; a evolução é feita por ti no jogo.</small>
            </div>
        `;
    }
}
