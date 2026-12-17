export interface HubEventMap {
    "captcha:detected": { reason: string; timestamp: number };
    "captcha:cleared": { timestamp: number };
    "farm:sent": {
        toolId: string;
        targetCoord: string;
        mode: "A" | "B" | "C" | "S" | "WALL";
        units: Record<string, number>;
        timestamp: number;
    };
    "report:parsed": {
        coord: string;
        wood: number;
        stone: number;
        iron: number;
        haulStatus: "full" | "partial" | "empty" | "loss";
        wallLevel: number | null;
        timestamp: number;
    };
    "attack:incoming": { count: number; delta: number; timestamp: number };
    "tool:toggled": { toolId: string; enabled: boolean };
    "clock:calibrated": { offsetMs: number; rttMs: number };
    "toast:show": { message: string; level?: "info" | "success" | "warn" | "error"; durationMs?: number };
    "state:saved": { timestamp: number };
    "troops:reserved": { reservationId: string; villageId: number; source: string; units: Record<string, number> };
    "troops:released": { reservationId: string; villageId: number };
    "queue:updated": { pending: number; criticalPending: number; runningLabel: string | null };
    "tab:sync": { kind: string; payload?: unknown; senderId: string; timestamp: number };
    "defense:handoff": {
        action: "dodge" | "cancel-snipe" | "support-snipe";
        targetVillageCoord: string;
        originCoord: string;
        arrivalTs: number;
        arrivalHms: string;
        arrivalMs: number;
        label: string;
        commandId?: string;
    };
    "defense:tagged": { commandId: string; tag: string };
}

type EventKey = keyof HubEventMap;
type Listener<K extends EventKey> = (payload: HubEventMap[K]) => void;

class EventBusImpl {
    private listeners = new Map<EventKey, Set<Listener<EventKey>>>();

    public on<K extends EventKey>(event: K, fn: Listener<K>): () => void {
        let set = this.listeners.get(event);
        if (!set) {
            set = new Set();
            this.listeners.set(event, set);
        }
        set.add(fn as Listener<EventKey>);
        return () => {
            set?.delete(fn as Listener<EventKey>);
        };
    }

    public emit<K extends EventKey>(event: K, payload: HubEventMap[K]): void {
        const set = this.listeners.get(event);
        if (!set) return;
        for (const fn of set) {
            try {
                fn(payload);
            } catch (err) {
                console.error(`[TRIBOS HUB] EventBus listener error (${event}):`, err);
            }
        }
    }

    public clear(): void {
        this.listeners.clear();
    }
}

export const EventBus = new EventBusImpl();
