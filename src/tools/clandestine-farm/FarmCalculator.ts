import { UnitId, UNIT_SPECS, calcCarryAndPop } from "../../game/UnitDatabase";
import { WorldConfig } from "../../game/WorldConfig";

export type UnitCountMap = Partial<Record<UnitId, number>>;

/** Verifica se existem tropas suficientes em casa para enviar `needed` */
export function hasEnoughHomeUnits(home: UnitCountMap, needed: UnitCountMap): boolean {
    let any = false;
    for (const [u, qty] of Object.entries(needed)) {
        const n = Math.max(0, Math.floor(Number(qty) || 0));
        if (n <= 0) continue;
        any = true;
        if ((home[u as UnitId] ?? 0) < n) return false;
    }
    return any;
}

/**
 * Calcula o Modelo C inteligente com base nos recursos espiados no último relatório,
 * nas unidades permitidas pelo utilizador e na "Folga do C (%)".
 */
export function calculateSmartModelC(params: {
    scoutedWood: number;
    scoutedStone: number;
    scoutedIron: number;
    marginPct: number;
    allowedUnits: UnitId[];
    homeUnits: UnitCountMap;
}): UnitCountMap {
    const totalRes = Math.max(0, params.scoutedWood + params.scoutedStone + params.scoutedIron);
    const targetCarry = Math.ceil(totalRes * (1 + Math.max(0, params.marginPct) / 100));
    if (targetCarry <= 0) return {};

    // Prioriza unidades com maior capacidade e velocidade (CL -> Pesada -> Lan -> Esp -> Bár)
    const priorityOrder: UnitId[] = ["light", "marcher", "heavy", "spear", "sword", "axe", "archer"];
    const ordered = priorityOrder.filter(u => params.allowedUnits.includes(u));

    let remaining = targetCarry;
    const plan: UnitCountMap = {};

    for (const unit of ordered) {
        if (remaining <= 0) break;
        const spec = UNIT_SPECS[unit];
        const avail = Math.max(0, Math.floor(params.homeUnits[unit] ?? 0));
        if (!spec || spec.carry <= 0 || avail <= 0) continue;
        const needed = Math.ceil(remaining / spec.carry);
        const take = Math.min(avail, needed);
        if (take > 0) {
            plan[unit] = take;
            remaining -= take * spec.carry;
        }
    }

    return plan;
}

/**
 * Modo Speed (tudo): envia tudo o que está em casa até ao teto definido por unidade,
 * respeitando um mínimo opcional (se houver menos que o mínimo, não envia essa unidade).
 */
export function calculateSpeedAttack(
    homeUnits: UnitCountMap,
    caps: UnitCountMap,
    mins: UnitCountMap = {}
): UnitCountMap {
    const plan: UnitCountMap = {};
    for (const [u, cap] of Object.entries(caps)) {
        const uid = u as UnitId;
        const limit = Math.max(0, Math.floor(Number(cap) || 0));
        const minReq = Math.max(0, Math.floor(Number(mins[uid]) || 0));
        const avail = Math.max(0, Math.floor(homeUnits[uid] ?? 0));
        if (avail < minReq) continue;
        const take = limit > 0 ? Math.min(avail, limit) : 0;
        if (take > 0 && take >= minReq) plan[uid] = take;
    }
    return plan;
}

/**
 * Ajusta automaticamente o ataque para cumprir o limite mínimo de população (limite de fake)
 * do mundo, acrescentando tropas disponíveis em casa (CL/Lanceiros/Espadachins/Bárbaros/Batedores).
 */
export function applyFakeLimitAdjustment(
    planned: UnitCountMap,
    homeUnits: UnitCountMap,
    villagePoints: number,
    fakeLimitOverridePct?: number
): { units: UnitCountMap; adjusted: boolean; requiredPop: number; finalPop: number } {
    const requiredPop =
        fakeLimitOverridePct !== undefined
            ? Math.ceil((Math.max(0, villagePoints) * Math.max(0, fakeLimitOverridePct)) / 100)
            : WorldConfig.minFakePopulation(villagePoints);

    const units: UnitCountMap = { ...planned };
    let { pop } = calcCarryAndPop(units);

    if (requiredPop <= 0 || pop >= requiredPop) {
        return { units, adjusted: false, requiredPop, finalPop: pop };
    }

    const fillOrder: UnitId[] = ["light", "spear", "axe", "sword", "heavy", "spy"];
    let adjusted = false;

    for (const uid of fillOrder) {
        if (pop >= requiredPop) break;
        const spec = UNIT_SPECS[uid];
        const current = Math.max(0, Math.floor(units[uid] ?? 0));
        const extraAvail = Math.max(0, Math.floor(homeUnits[uid] ?? 0) - current);
        if (extraAvail <= 0 || spec.pop <= 0) continue;

        const neededUnits = Math.ceil((requiredPop - pop) / spec.pop);
        const add = Math.min(extraAvail, neededUnits);
        if (add > 0) {
            units[uid] = current + add;
            pop += add * spec.pop;
            adjusted = true;
        }
    }

    return { units, adjusted, requiredPop, finalPop: pop };
}
