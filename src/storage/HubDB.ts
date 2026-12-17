export interface FarmEventRecord {
    id?: number;
    scope: string;
    timestamp: number;
    villageId: number;
    villageName: string;
    targetCoord: string;
    mode: "A" | "B" | "C" | "S" | "WALL";
    wood: number;
    stone: number;
    iron: number;
    haulStatus: "full" | "partial" | "empty" | "loss" | "sent";
    capacityUsed: number;
    capacityTotal: number;
    unitsLost: number;
}

export interface AccountSnapshotRecord {
    id?: number;
    scope: string;
    timestamp: number;
    points: number;
    villages: number;
    wood: number;
    stone: number;
    iron: number;
    prodTotalPerHour: number;
    pop: number;
    popMax: number;
    troopsHome: number;
    incomings: number;
}

export interface BarbRecord {
    key: string; // `${scope}:${coord}`
    scope: string;
    coord: string;
    x: number;
    y: number;
    name?: string;
    points?: number;
    wallLevel: number | null;
    lastWood: number;
    lastStone: number;
    lastIron: number;
    lastHaulStatus: "full" | "partial" | "empty" | "loss" | "unknown";
    lastReportAt: number | null;
    lastAttackAt: number | null;
    skipUntil: number | null;
    totalAttacks: number;
    totalLooted: number;
    totalLosses: number;
}

export interface ReportNoteRecord {
    key: string; // `${scope}:${reportId}`
    scope: string;
    reportId: string;
    text: string;
    updatedAt: number;
}

const DB_NAME = "tribos-hub-db-v3";
const DB_VERSION = 1;

/**
 * Camada IndexedDB leve (zero dependências) para histórico de Analytics,
 * relatórios/bárbaras do Assistente Clandestino e notas — com fallback seguro em memória.
 */
class HubDBImpl {
    private dbPromise: Promise<IDBDatabase | null> | null = null;
    private memFarm: FarmEventRecord[] = [];
    private memSnapshots: AccountSnapshotRecord[] = [];
    private memBarbs = new Map<string, BarbRecord>();
    private memNotes = new Map<string, ReportNoteRecord>();

    private open(): Promise<IDBDatabase | null> {
        if (this.dbPromise) return this.dbPromise;
        if (typeof indexedDB === "undefined") {
            this.dbPromise = Promise.resolve(null);
            return this.dbPromise;
        }
        this.dbPromise = new Promise(resolve => {
            try {
                const req = indexedDB.open(DB_NAME, DB_VERSION);
                req.onupgradeneeded = () => {
                    const db = req.result;
                    if (!db.objectStoreNames.contains("farm_events")) {
                        const s = db.createObjectStore("farm_events", { keyPath: "id", autoIncrement: true });
                        s.createIndex("scope_ts", ["scope", "timestamp"]);
                    }
                    if (!db.objectStoreNames.contains("account_snapshots")) {
                        const s = db.createObjectStore("account_snapshots", { keyPath: "id", autoIncrement: true });
                        s.createIndex("scope_ts", ["scope", "timestamp"]);
                    }
                    if (!db.objectStoreNames.contains("barbs")) {
                        const s = db.createObjectStore("barbs", { keyPath: "key" });
                        s.createIndex("scope", "scope");
                    }
                    if (!db.objectStoreNames.contains("report_notes")) {
                        const s = db.createObjectStore("report_notes", { keyPath: "key" });
                        s.createIndex("scope", "scope");
                    }
                };
                req.onsuccess = () => resolve(req.result);
                req.onerror = () => resolve(null);
            } catch {
                resolve(null);
            }
        });
        return this.dbPromise;
    }

    public async addFarmEvent(ev: FarmEventRecord): Promise<void> {
        this.memFarm.push(ev);
        if (this.memFarm.length > 1500) this.memFarm.splice(0, this.memFarm.length - 1500);
        const db = await this.open();
        if (!db) return;
        await new Promise<void>(resolve => {
            try {
                const tx = db.transaction("farm_events", "readwrite");
                tx.objectStore("farm_events").add(ev);
                tx.oncomplete = () => resolve();
                tx.onerror = () => resolve();
            } catch {
                resolve();
            }
        });
    }

    public async getFarmEvents(scope: string, sinceTs = 0): Promise<FarmEventRecord[]> {
        const db = await this.open();
        if (!db) {
            return this.memFarm.filter(e => e.scope === scope && e.timestamp >= sinceTs);
        }
        return new Promise(resolve => {
            try {
                const tx = db.transaction("farm_events", "readonly");
                const idx = tx.objectStore("farm_events").index("scope_ts");
                const range = IDBKeyRange.bound([scope, sinceTs], [scope, Number.MAX_SAFE_INTEGER]);
                const req = idx.getAll(range);
                req.onsuccess = () => resolve((req.result as FarmEventRecord[]) ?? []);
                req.onerror = () => resolve(this.memFarm.filter(e => e.scope === scope && e.timestamp >= sinceTs));
            } catch {
                resolve(this.memFarm.filter(e => e.scope === scope && e.timestamp >= sinceTs));
            }
        });
    }

    public async addSnapshot(snap: AccountSnapshotRecord): Promise<void> {
        this.memSnapshots.push(snap);
        if (this.memSnapshots.length > 500) this.memSnapshots.splice(0, this.memSnapshots.length - 500);
        const db = await this.open();
        if (!db) return;
        await new Promise<void>(resolve => {
            try {
                const tx = db.transaction("account_snapshots", "readwrite");
                tx.objectStore("account_snapshots").add(snap);
                tx.oncomplete = () => resolve();
                tx.onerror = () => resolve();
            } catch {
                resolve();
            }
        });
    }

    public async getSnapshots(scope: string, sinceTs = 0): Promise<AccountSnapshotRecord[]> {
        const db = await this.open();
        if (!db) {
            return this.memSnapshots.filter(s => s.scope === scope && s.timestamp >= sinceTs);
        }
        return new Promise(resolve => {
            try {
                const tx = db.transaction("account_snapshots", "readonly");
                const idx = tx.objectStore("account_snapshots").index("scope_ts");
                const range = IDBKeyRange.bound([scope, sinceTs], [scope, Number.MAX_SAFE_INTEGER]);
                const req = idx.getAll(range);
                req.onsuccess = () => resolve((req.result as AccountSnapshotRecord[]) ?? []);
                req.onerror = () => resolve(this.memSnapshots.filter(s => s.scope === scope && s.timestamp >= sinceTs));
            } catch {
                resolve(this.memSnapshots.filter(s => s.scope === scope && s.timestamp >= sinceTs));
            }
        });
    }

    public async putBarb(barb: BarbRecord): Promise<void> {
        this.memBarbs.set(barb.key, barb);
        const db = await this.open();
        if (!db) return;
        await new Promise<void>(resolve => {
            try {
                const tx = db.transaction("barbs", "readwrite");
                tx.objectStore("barbs").put(barb);
                tx.oncomplete = () => resolve();
                tx.onerror = () => resolve();
            } catch {
                resolve();
            }
        });
    }

    public async deleteBarb(key: string): Promise<void> {
        this.memBarbs.delete(key);
        const db = await this.open();
        if (!db) return;
        await new Promise<void>(resolve => {
            try {
                const tx = db.transaction("barbs", "readwrite");
                tx.objectStore("barbs").delete(key);
                tx.oncomplete = () => resolve();
                tx.onerror = () => resolve();
            } catch {
                resolve();
            }
        });
    }

    public async getBarbs(scope: string): Promise<BarbRecord[]> {
        const db = await this.open();
        if (!db) {
            return Array.from(this.memBarbs.values()).filter(b => b.scope === scope);
        }
        return new Promise(resolve => {
            try {
                const tx = db.transaction("barbs", "readonly");
                const idx = tx.objectStore("barbs").index("scope");
                const req = idx.getAll(scope);
                req.onsuccess = () => {
                    const list = (req.result as BarbRecord[]) ?? [];
                    list.forEach(b => this.memBarbs.set(b.key, b));
                    resolve(list);
                };
                req.onerror = () => resolve(Array.from(this.memBarbs.values()).filter(b => b.scope === scope));
            } catch {
                resolve(Array.from(this.memBarbs.values()).filter(b => b.scope === scope));
            }
        });
    }

    public async putReportNote(note: ReportNoteRecord): Promise<void> {
        this.memNotes.set(note.key, note);
        const db = await this.open();
        if (!db) return;
        await new Promise<void>(resolve => {
            try {
                const tx = db.transaction("report_notes", "readwrite");
                tx.objectStore("report_notes").put(note);
                tx.oncomplete = () => resolve();
                tx.onerror = () => resolve();
            } catch {
                resolve();
            }
        });
    }

    public async deleteReportNote(key: string): Promise<void> {
        this.memNotes.delete(key);
        const db = await this.open();
        if (!db) return;
        await new Promise<void>(resolve => {
            try {
                const tx = db.transaction("report_notes", "readwrite");
                tx.objectStore("report_notes").delete(key);
                tx.oncomplete = () => resolve();
                tx.onerror = () => resolve();
            } catch {
                resolve();
            }
        });
    }

    public async getReportNotes(scope: string): Promise<ReportNoteRecord[]> {
        const db = await this.open();
        if (!db) {
            return Array.from(this.memNotes.values()).filter(n => n.scope === scope);
        }
        return new Promise(resolve => {
            try {
                const tx = db.transaction("report_notes", "readonly");
                const idx = tx.objectStore("report_notes").index("scope");
                const req = idx.getAll(scope);
                req.onsuccess = () => resolve((req.result as ReportNoteRecord[]) ?? []);
                req.onerror = () => resolve(Array.from(this.memNotes.values()).filter(n => n.scope === scope));
            } catch {
                resolve(Array.from(this.memNotes.values()).filter(n => n.scope === scope));
            }
        });
    }
}

export const HubDB = new HubDBImpl();
