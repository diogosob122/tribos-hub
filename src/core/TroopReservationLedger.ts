import { EventBus } from "./EventBus";
import { TabCoordinator } from "./TabCoordinator";
import { GameData } from "../modules/game/GameData";

export type ReservationSource = "snipe" | "dodge" | "scheduler" | "op" | "manual";

export interface TroopReservation {
    id: string;
    villageId: number;
    source: ReservationSource;
    label: string;
    units: Record<string, number>;
    createdAt: number;
    /** Timestamp (ms) de expiração automática (ex.: após disparo previsto) */
    expiresAt: number;
}

/**
 * Livro partilhado de reservas de tropas entre todos os módulos e abas:
 * Quando um Cancel-Snipe, Desvio, Agendador ou OP reserva tropas numa aldeia,
 * o AutoFarm, Farm Clandestino, Coleta e Desvio respeitam essa reserva e nunca
 * desviam ou gastam tropas comprometidas num comando tático.
 */
class TroopReservationLedgerImpl {
    private cache: TroopReservation[] | null = null;
    private listeners = new Set<() => void>();

    constructor() {
        EventBus.on("tab:sync", ({ kind }) => {
            if (kind === "reservations:changed") {
                this.cache = null;
                this.emit();
            }
        });
    }

    private getStorageKey(): string {
        const host = window.location.hostname || "local";
        const player = GameData.playerId || 0;
        return `tribos-hub:v3:reservations:${host}:${player}`;
    }

    private load(): TroopReservation[] {
        if (this.cache) return this.cache;
        try {
            const raw = localStorage.getItem(this.getStorageKey());
            const parsed = raw ? (JSON.parse(raw) as TroopReservation[]) : [];
            this.cache = Array.isArray(parsed) ? parsed : [];
        } catch {
            this.cache = [];
        }
        return this.cache;
    }

    private persist(): void {
        if (!this.cache) return;
        try {
            localStorage.setItem(this.getStorageKey(), JSON.stringify(this.cache));
        } catch {
            // ignore storage quota
        }
        TabCoordinator.broadcast("reservations:changed");
        this.emit();
    }

    public pruneExpired(): number {
        const list = this.load();
        const now = Date.now();
        const before = list.length;
        const active = list.filter(r => !r.expiresAt || r.expiresAt > now);
        if (active.length !== before) {
            this.cache = active;
            this.persist();
        }
        return before - active.length;
    }

    public reserve(entry: {
        id?: string;
        villageId: number;
        source: ReservationSource;
        label: string;
        units: Record<string, number>;
        expiresAt?: number;
    }): string {
        this.pruneExpired();
        const list = this.load();
        const id = entry.id ?? `res_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
        const cleanUnits: Record<string, number> = {};
        for (const [k, v] of Object.entries(entry.units)) {
            const n = Math.max(0, Math.floor(Number(v) || 0));
            if (n > 0) cleanUnits[k] = n;
        }
        const record: TroopReservation = {
            id,
            villageId: entry.villageId,
            source: entry.source,
            label: entry.label,
            units: cleanUnits,
            createdAt: Date.now(),
            expiresAt: entry.expiresAt ?? Date.now() + 2 * 60 * 60 * 1000
        };
        const idx = list.findIndex(r => r.id === id);
        if (idx >= 0) list[idx] = record;
        else list.push(record);

        this.persist();
        EventBus.emit("troops:reserved", {
            reservationId: id,
            villageId: record.villageId,
            source: record.source,
            units: record.units
        });
        return id;
    }

    public release(id: string): void {
        const list = this.load();
        const idx = list.findIndex(r => r.id === id);
        if (idx < 0) return;
        const [removed] = list.splice(idx, 1);
        this.persist();
        EventBus.emit("troops:released", { reservationId: id, villageId: removed.villageId });
    }

    public releaseBySource(source: ReservationSource): void {
        const list = this.load();
        const remaining = list.filter(r => r.source !== source);
        if (remaining.length === list.length) return;
        this.cache = remaining;
        this.persist();
    }

    public getAllActive(): TroopReservation[] {
        this.pruneExpired();
        return [...this.load()];
    }

    public getReservedForVillage(villageId: number): Record<string, number> {
        this.pruneExpired();
        const totals: Record<string, number> = {};
        for (const r of this.load()) {
            if (r.villageId !== villageId) continue;
            for (const [unit, qty] of Object.entries(r.units)) {
                totals[unit] = (totals[unit] ?? 0) + qty;
            }
        }
        return totals;
    }

    /**
     * Subtrai todas as tropas reservadas nesta aldeia às tropas em casa,
     * garantindo que nenhum módulo de fundo gasta tropas de Snipe/Desvio/OP.
     */
    public getAvailableAfterReservations(
        villageId: number,
        troopsAtHome: Record<string, number>
    ): Record<string, number> {
        const reserved = this.getReservedForVillage(villageId);
        const result: Record<string, number> = {};
        for (const [unit, qty] of Object.entries(troopsAtHome)) {
            result[unit] = Math.max(0, Math.floor(qty) - (reserved[unit] ?? 0));
        }
        return result;
    }

    public subscribe(fn: () => void): () => void {
        this.listeners.add(fn);
        return () => this.listeners.delete(fn);
    }

    private emit(): void {
        this.listeners.forEach(fn => {
            try {
                fn();
            } catch {
                // ignore
            }
        });
    }
}

export const TroopReservationLedger = new TroopReservationLedgerImpl();
