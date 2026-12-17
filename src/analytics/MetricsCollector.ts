import { HubDB, AccountSnapshotRecord, BarbRecord, FarmEventRecord } from "../storage/HubDB";
import { Store } from "../core/Store";
import { GameData } from "../modules/game/GameData";
import { ResourcesManager } from "../managers";
import { PlaceDispatcher } from "../game/PlaceDispatcher";

export type TimeframeKey = "24h" | "7d" | "30d";

export interface AnalyticsSummary {
    timeframe: TimeframeKey;
    totalLooted: number;
    lootPerHour: number;
    totalAttacks: number;
    fullCount: number;
    partialCount: number;
    emptyCount: number;
    lossCount: number;
    totalUnitsLost: number;
    avgCapacityUsagePct: number;
    lootByBucket: Array<{ label: string; value: number }>;
    pointsSeries: Array<{ label: string; value: number }>;
    prodSeries: Array<{ label: string; value: number }>;
    villageEfficiency: Array<{ name: string; attacks: number; looted: number }>;
    topBarbs: BarbRecord[];
    latestSnapshot: AccountSnapshotRecord | null;
}

class MetricsCollectorImpl {
    private timerId: number | null = null;

    public start(): void {
        void this.captureSnapshot();
        if (this.timerId !== null) window.clearInterval(this.timerId);
        // Snapshot a cada 5 minutos
        this.timerId = window.setInterval(() => {
            void this.captureSnapshot();
        }, 5 * 60_000);
    }

    public stop(): void {
        if (this.timerId !== null) {
            window.clearInterval(this.timerId);
            this.timerId = null;
        }
    }

    public async captureSnapshot(): Promise<void> {
        const res = ResourcesManager.getAll();
        const prod = GameData.production;
        const prodTotal = (prod.wood ?? 0) + (prod.stone ?? 0) + (prod.iron ?? 0);
        const homeUnits = PlaceDispatcher.readHomeUnitsFromDom();
        const troopsHome = Object.values(homeUnits).reduce((a, b) => a + (b ?? 0), 0);

        await HubDB.addSnapshot({
            scope: Store.getScope(),
            timestamp: Date.now(),
            points: GameData.playerPoints || GameData.villagePoints,
            villages: GameData.playerVillages,
            wood: res.wood,
            stone: res.stone,
            iron: res.iron,
            prodTotalPerHour: prodTotal,
            pop: GameData.pop,
            popMax: GameData.popMax,
            troopsHome,
            incomings: GameData.incomings
        });
    }

    public async getSummary(timeframe: TimeframeKey): Promise<AnalyticsSummary> {
        const hours = timeframe === "24h" ? 24 : timeframe === "7d" ? 168 : 720;
        const sinceTs = Date.now() - hours * 3_600_000;
        const scope = Store.getScope();

        const [events, snapshots, barbs] = await Promise.all([
            HubDB.getFarmEvents(scope, sinceTs),
            HubDB.getSnapshots(scope, sinceTs),
            HubDB.getBarbs(scope)
        ]);

        let totalLooted = 0;
        let fullCount = 0;
        let partialCount = 0;
        let emptyCount = 0;
        let lossCount = 0;
        let totalUnitsLost = 0;
        let capUsedSum = 0;
        let capTotalSum = 0;

        const villageMap = new Map<string, { name: string; attacks: number; looted: number }>();

        for (const ev of events) {
            const loot = ev.wood + ev.stone + ev.iron;
            totalLooted += loot;
            totalUnitsLost += ev.unitsLost || 0;
            if (ev.haulStatus === "full") fullCount++;
            else if (ev.haulStatus === "partial") partialCount++;
            else if (ev.haulStatus === "empty") emptyCount++;
            else if (ev.haulStatus === "loss") lossCount++;

            if (ev.capacityTotal > 0) {
                capUsedSum += ev.capacityUsed;
                capTotalSum += ev.capacityTotal;
            }

            const vKey = String(ev.villageId || ev.villageName);
            const cur = villageMap.get(vKey) ?? { name: ev.villageName || "Aldeia", attacks: 0, looted: 0 };
            cur.attacks++;
            cur.looted += loot;
            villageMap.set(vKey, cur);
        }

        const bucketCount = timeframe === "24h" ? 8 : timeframe === "7d" ? 7 : 10;
        const bucketMs = (hours * 3_600_000) / bucketCount;
        const lootByBucket: Array<{ label: string; value: number }> = [];

        for (let i = 0; i < bucketCount; i++) {
            const start = sinceTs + i * bucketMs;
            const end = start + bucketMs;
            const sum = events
                .filter(e => e.timestamp >= start && e.timestamp < end)
                .reduce((acc, e) => acc + e.wood + e.stone + e.iron, 0);
            const d = new Date(start);
            const label = timeframe === "24h"
                ? `${String(d.getHours()).padStart(2, "0")}h`
                : `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`;
            lootByBucket.push({ label, value: sum });
        }

        const sampledSnaps = snapshots.length > 14
            ? snapshots.filter((_, idx) => idx % Math.ceil(snapshots.length / 14) === 0 || idx === snapshots.length - 1)
            : snapshots;

        const pointsSeries = sampledSnaps.map(s => {
            const d = new Date(s.timestamp);
            return {
                label: `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`,
                value: s.points
            };
        });

        const prodSeries = sampledSnaps.map(s => {
            const d = new Date(s.timestamp);
            return {
                label: `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`,
                value: s.prodTotalPerHour
            };
        });

        const villageEfficiency = Array.from(villageMap.values())
            .sort((a, b) => b.looted - a.looted || b.attacks - a.attacks)
            .slice(0, 6);

        const topBarbs = [...barbs]
            .sort((a, b) => b.totalLooted - a.totalLooted || b.totalAttacks - a.totalAttacks)
            .slice(0, 8);

        return {
            timeframe,
            totalLooted,
            lootPerHour: Math.round(totalLooted / Math.max(1, hours)),
            totalAttacks: events.length,
            fullCount,
            partialCount,
            emptyCount,
            lossCount,
            totalUnitsLost,
            avgCapacityUsagePct: capTotalSum > 0 ? Math.min(100, Math.round((capUsedSum / capTotalSum) * 100)) : 0,
            lootByBucket,
            pointsSeries,
            prodSeries,
            villageEfficiency,
            topBarbs,
            latestSnapshot: snapshots[snapshots.length - 1] ?? null
        };
    }

    public async getRecentEvents(limit = 30): Promise<FarmEventRecord[]> {
        const all = await HubDB.getFarmEvents(Store.getScope(), 0);
        return all.slice(-limit).reverse();
    }
}

export const MetricsCollector = new MetricsCollectorImpl();
