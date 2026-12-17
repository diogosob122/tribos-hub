export type UnitId =
    | "spear"
    | "sword"
    | "axe"
    | "archer"
    | "spy"
    | "light"
    | "marcher"
    | "heavy"
    | "ram"
    | "catapult"
    | "knight"
    | "snob";

export interface UnitSpec {
    id: UnitId;
    name: string;
    short: string;
    /** Velocidade base (minutos por campo num mundo 1x / 1x) */
    baseMinPerField: number;
    /** Capacidade de saque (recursos) */
    carry: number;
    /** Custo de população na Quinta */
    pop: number;
    /** Se pode participar em farm/coleta */
    farmable: boolean;
    /** URL oficial do ícone da unidade no Tribal Wars */
    iconUrl: string;
}

const TW_CDN = "https://dspt.innogamescdn.com/asset/d89e00c7/graphic/unit";

export const UNIT_SPECS: Record<UnitId, UnitSpec> = {
    spear:    { id: "spear",    name: "Lanceiro",        short: "Lan", baseMinPerField: 18, carry: 25, pop: 1, farmable: true,  iconUrl: `${TW_CDN}/unit_spear.png` },
    sword:    { id: "sword",    name: "Espadachim",      short: "Esp", baseMinPerField: 22, carry: 15, pop: 1, farmable: true,  iconUrl: `${TW_CDN}/unit_sword.png` },
    axe:      { id: "axe",      name: "Bárbaro",         short: "Bár", baseMinPerField: 18, carry: 10, pop: 1, farmable: true,  iconUrl: `${TW_CDN}/unit_axe.png` },
    archer:   { id: "archer",   name: "Arqueiro",        short: "Arq", baseMinPerField: 18, carry: 10, pop: 1, farmable: true,  iconUrl: `${TW_CDN}/unit_archer.png` },
    spy:      { id: "spy",      name: "Batedor",         short: "Bat", baseMinPerField: 9,  carry: 0,  pop: 2, farmable: false, iconUrl: `${TW_CDN}/unit_spy.png` },
    light:    { id: "light",    name: "Cav. Leve",       short: "CL",  baseMinPerField: 10, carry: 80, pop: 4, farmable: true,  iconUrl: `${TW_CDN}/unit_light.png` },
    marcher:  { id: "marcher",  name: "Arq. a Cavalo",   short: "AC",  baseMinPerField: 10, carry: 50, pop: 5, farmable: true,  iconUrl: `${TW_CDN}/unit_marcher.png` },
    heavy:    { id: "heavy",    name: "Cav. Pesada",     short: "CP",  baseMinPerField: 11, carry: 50, pop: 6, farmable: true,  iconUrl: `${TW_CDN}/unit_heavy.png` },
    ram:      { id: "ram",      name: "Aríete",          short: "Arí", baseMinPerField: 30, carry: 0,  pop: 5, farmable: false, iconUrl: `${TW_CDN}/unit_ram.png` },
    catapult: { id: "catapult", name: "Catapulta",       short: "Cat", baseMinPerField: 30, carry: 0,  pop: 8, farmable: false, iconUrl: `${TW_CDN}/unit_catapult.png` },
    knight:   { id: "knight",   name: "Paladino",        short: "Pal", baseMinPerField: 10, carry: 100, pop: 10, farmable: true, iconUrl: `${TW_CDN}/unit_knight.png` },
    snob:     { id: "snob",     name: "Nobre",           short: "Nob", baseMinPerField: 35, carry: 0,  pop: 100, farmable: false, iconUrl: `${TW_CDN}/unit_snob.png` }
};

/** Ordem padrão de colunas para tabelas de farm (como no Assistente Clandestino) */
export const FARM_UNIT_COLUMNS: UnitId[] = [
    "spear",
    "sword",
    "axe",
    "spy",
    "light",
    "heavy",
    "ram",
    "catapult"
];

/** Unidades de saque elegíveis para o Modelo C inteligente */
export const SMART_C_UNITS: UnitId[] = ["light", "heavy", "spear", "sword", "axe", "marcher", "archer"];

/** Unidades usadas na identificação da unidade mais lenta de ataques recebidos (ordenadas da mais rápida para a mais lenta) */
export const INCOMING_SPEED_ORDER: UnitId[] = [
    "spy",
    "light",
    "heavy",
    "axe",
    "sword",
    "ram",
    "snob"
];

export function calcCarryAndPop(units: Partial<Record<UnitId, number>>): { carry: number; pop: number } {
    let carry = 0;
    let pop = 0;
    for (const [k, qty] of Object.entries(units)) {
        const spec = UNIT_SPECS[k as UnitId];
        const n = Math.max(0, Math.floor(Number(qty) || 0));
        if (!spec || n <= 0) continue;
        carry += spec.carry * n;
        pop += spec.pop * n;
    }
    return { carry, pop };
}

export function calcDistance(coordA: string, coordB: string): number {
    const a = coordA.split("|").map(Number);
    const b = coordB.split("|").map(Number);
    if (a.length !== 2 || b.length !== 2 || a.some(Number.isNaN) || b.some(Number.isNaN)) {
        return Infinity;
    }
    return Math.hypot(a[0] - b[0], a[1] - b[1]);
}

export function renderUnitIcon(unit: UnitId, size = 16): string {
    const spec = UNIT_SPECS[unit];
    return `<img src="${spec.iconUrl}" alt="${spec.name}" title="${spec.name}" width="${size}" height="${size}" class="th-unit-img" loading="lazy">`;
}
