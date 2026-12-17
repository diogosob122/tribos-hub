import { EventBus } from "../core/EventBus";
import { HubDB } from "../storage/HubDB";
import { Store } from "../core/Store";
import { GameData } from "../modules/game/GameData";

export interface ParsedReport {
    reportId?: string;
    coord: string;
    dot: "green" | "yellow" | "red" | "blue" | "unknown";
    lootWood: number;
    lootStone: number;
    lootIron: number;
    lootTotal: number;
    lootCapacity: number;
    haulStatus: "full" | "partial" | "empty" | "loss";
    scoutWood: number;
    scoutStone: number;
    scoutIron: number;
    wallLevel: number | null;
    unitsLost: number;
    timestamp: number;
}

function parseIntSafe(text: string | null | undefined): number {
    if (!text) return 0;
    const digits = text.replace(/[^\d]/g, "");
    const n = Number(digits);
    return Number.isFinite(n) ? n : 0;
}

/**
 * Parser local para relatórios do Tribal Wars (PT / BR / EN).
 * Extrai coordenadas do alvo, saque, capacidade, recursos espiados, nível de muralha e perdas.
 */
export class ReportParser {
    public static parseDocument(doc: Document, reportId?: string): ParsedReport | null {
        const defenderLink = doc.querySelector<HTMLElement>(
            "#attack_info_def .village_anchor a, #attack_info_def td a[href*='screen=info_village']"
        );
        const defText = defenderLink?.textContent ?? doc.querySelector("#attack_info_def")?.textContent ?? "";
        const coordMatch = defText.match(/(\d{3})\|(\d{3})/);
        if (!coordMatch) return null;
        const coord = `${coordMatch[1]}|${coordMatch[2]}`;

        // Dot color (green/yellow/red/blue)
        const dotImg = doc.querySelector<HTMLImageElement>(
            "img[src*='dots/green'], img[src*='dots/yellow'], img[src*='dots/red'], img[src*='dots/blue']"
        );
        const dotSrc = dotImg?.getAttribute("src") ?? "";
        let dot: ParsedReport["dot"] = "unknown";
        if (dotSrc.includes("green")) dot = "green";
        else if (dotSrc.includes("yellow")) dot = "yellow";
        else if (dotSrc.includes("red")) dot = "red";
        else if (dotSrc.includes("blue")) dot = "blue";

        // Looted resources (#attack_results)
        const resultsRow = doc.querySelector("#attack_results");
        let lootWood = 0;
        let lootStone = 0;
        let lootIron = 0;
        let lootTotal = 0;
        let lootCapacity = 0;

        if (resultsRow) {
            const resSpans = resultsRow.querySelectorAll<HTMLElement>("span.res, td span.nowrap");
            resSpans.forEach(span => {
                const html = span.innerHTML;
                const val = parseIntSafe(span.textContent);
                if (html.includes("wood")) lootWood = val;
                else if (html.includes("stone") || html.includes("clay")) lootStone = val;
                else if (html.includes("iron")) lootIron = val;
            });

            const capMatch = (resultsRow.textContent ?? "").match(/([\d.]+)\s*\/\s*([\d.]+)/);
            if (capMatch) {
                lootTotal = parseIntSafe(capMatch[1]);
                lootCapacity = parseIntSafe(capMatch[2]);
            } else {
                lootTotal = lootWood + lootStone + lootIron;
            }
        }

        // Scouted resources (#attack_spy_resources)
        let scoutWood = 0;
        let scoutStone = 0;
        let scoutIron = 0;
        const spyRes = doc.querySelector("#attack_spy_resources");
        if (spyRes) {
            spyRes.querySelectorAll<HTMLElement>("span.nowrap, span.res").forEach(span => {
                const html = span.innerHTML;
                const val = parseIntSafe(span.textContent);
                if (html.includes("wood")) scoutWood = val;
                else if (html.includes("stone") || html.includes("clay")) scoutStone = val;
                else if (html.includes("iron")) scoutIron = val;
            });
        }

        // Wall level from #attack_spy_buildings_left / right / damage text
        let wallLevel: number | null = null;
        const spyTables = doc.querySelectorAll("#attack_spy_buildings_left tr, #attack_spy_buildings_right tr");
        spyTables.forEach(tr => {
            const txt = (tr.textContent ?? "").toLowerCase();
            if (txt.includes("muralha") || txt.includes("wall")) {
                const cells = tr.querySelectorAll("td");
                const lv = parseIntSafe(cells[cells.length - 1]?.textContent);
                wallLevel = lv;
            }
        });
        if (wallLevel === null) {
            const dmgText = doc.body?.textContent ?? "";
            const dmgMatch = dmgText.match(/(?:muralha|wall).*?(\d+)\s*(?:para|to|->)\s*(\d+)/i);
            if (dmgMatch) {
                wallLevel = Number(dmgMatch[2]);
            }
        }

        // Attacker losses (#attack_info_att_units)
        let unitsLost = 0;
        const lossRow = doc.querySelector("#attack_info_att_units tr:nth-child(3)");
        if (lossRow) {
            lossRow.querySelectorAll("td.unit-item").forEach(td => {
                unitsLost += parseIntSafe(td.textContent);
            });
        }

        let haulStatus: ParsedReport["haulStatus"] = "partial";
        if (dot === "red") {
            haulStatus = "loss";
        } else if (lootCapacity > 0 && lootTotal >= lootCapacity * 0.96) {
            haulStatus = "full";
        } else if (lootTotal === 0 && scoutWood + scoutStone + scoutIron === 0) {
            haulStatus = "empty";
        }

        return {
            reportId,
            coord,
            dot,
            lootWood,
            lootStone,
            lootIron,
            lootTotal,
            lootCapacity,
            haulStatus,
            scoutWood,
            scoutStone,
            scoutIron,
            wallLevel,
            unitsLost,
            timestamp: Date.now()
        };
    }

    /** Faz fetch aos últimos N relatórios de ataque e atualiza a base IndexedDB de bárbaras */
    public static async scanRecentAttackReports(maxReports = 10, skipEmptyHours = 1): Promise<ParsedReport[]> {
        const parsed: ParsedReport[] = [];
        try {
            const listRes = await fetch("/game.php?screen=report&mode=attack", { credentials: "same-origin" });
            if (!listRes.ok) return parsed;
            const listHtml = await listRes.text();
            const listDoc = new DOMParser().parseFromString(listHtml, "text/html");
            const links = Array.from(
                listDoc.querySelectorAll<HTMLAnchorElement>("#report_list a.report-link, #report_list a[href*='view=']")
            ).slice(0, maxReports);

            const scope = Store.getScope();
            const existingBarbs = new Map((await HubDB.getBarbs(scope)).map(b => [b.coord, b]));

            for (const link of links) {
                const href = link.getAttribute("href");
                if (!href) continue;
                const viewMatch = href.match(/view=(\d+)/);
                const reportId = viewMatch?.[1];

                const repRes = await fetch(href, { credentials: "same-origin" });
                if (!repRes.ok) continue;
                const repHtml = await repRes.text();
                const repDoc = new DOMParser().parseFromString(repHtml, "text/html");
                const rep = this.parseDocument(repDoc, reportId);
                if (!rep) continue;

                parsed.push(rep);
                await this.applyReportToBarb(rep, existingBarbs, scope, skipEmptyHours);
            }
        } catch {
            // Ambiente local/offline — ignora silenciosamente
        }
        return parsed;
    }

    public static async applyReportToBarb(
        rep: ParsedReport,
        existingMap: Map<string, import("../storage/HubDB").BarbRecord>,
        scope: string,
        skipEmptyHours: number
    ): Promise<void> {
        const [x, y] = rep.coord.split("|").map(Number);
        const key = `${scope}:${rep.coord}`;
        const prev = existingMap.get(rep.coord);
        const skipUntil =
            rep.haulStatus === "empty" && skipEmptyHours > 0
                ? Date.now() + skipEmptyHours * 3_600_000
                : prev?.skipUntil ?? null;

        const updated = {
            key,
            scope,
            coord: rep.coord,
            x,
            y,
            name: prev?.name ?? `Bárbara (${rep.coord})`,
            points: prev?.points,
            wallLevel: rep.wallLevel !== null ? rep.wallLevel : (prev?.wallLevel ?? null),
            lastWood: rep.scoutWood || rep.lootWood,
            lastStone: rep.scoutStone || rep.lootStone,
            lastIron: rep.scoutIron || rep.lootIron,
            lastHaulStatus: rep.haulStatus,
            lastReportAt: rep.timestamp,
            lastAttackAt: prev?.lastAttackAt ?? rep.timestamp,
            skipUntil,
            totalAttacks: (prev?.totalAttacks ?? 0) + 1,
            totalLooted: (prev?.totalLooted ?? 0) + rep.lootTotal,
            totalLosses: (prev?.totalLosses ?? 0) + rep.unitsLost
        };
        existingMap.set(rep.coord, updated);
        await HubDB.putBarb(updated);

        await HubDB.addFarmEvent({
            scope,
            timestamp: rep.timestamp,
            villageId: GameData.villageId,
            villageName: GameData.villageName || "Aldeia",
            targetCoord: rep.coord,
            mode: "A",
            wood: rep.lootWood,
            stone: rep.lootStone,
            iron: rep.lootIron,
            haulStatus: rep.haulStatus,
            capacityUsed: rep.lootTotal,
            capacityTotal: rep.lootCapacity,
            unitsLost: rep.unitsLost
        });

        EventBus.emit("report:parsed", {
            coord: rep.coord,
            wood: rep.scoutWood || rep.lootWood,
            stone: rep.scoutStone || rep.lootStone,
            iron: rep.scoutIron || rep.lootIron,
            haulStatus: rep.haulStatus,
            wallLevel: rep.wallLevel,
            timestamp: rep.timestamp
        });
    }
}
