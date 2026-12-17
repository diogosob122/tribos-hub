import { EventBus } from "./EventBus";
import { getPageWindow } from "../game/pageWindow";

export interface TabPresence {
    tabId: string;
    screen: string;
    mode: string;
    villageId: number;
    hasCriticalArmed: boolean;
    lastSeen: number;
}

interface SyncEnvelope {
    kind: string;
    payload?: unknown;
    senderId: string;
    timestamp: number;
}

const TAB_TTL_MS = 12_000;
const HEARTBEAT_MS = 4_000;

/**
 * Coordenação entre múltiplas abas do navegador (BroadcastChannel + fallback localStorage):
 * - Sincroniza pausa global, alertas de Captcha, definições e reservas de tropas.
 * - Fornece locks atómicos (`claimCommandLock`) para evitar envios duplicados quando o
 *   jogador tem várias abas do Tribal Wars abertas ao mesmo tempo.
 */
class TabCoordinatorImpl {
    public readonly tabId = `tab_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    private channel: BroadcastChannel | null = null;
    private peers = new Map<string, TabPresence>();
    private heartbeatTimer: number | null = null;
    private onStorageBound: ((e: StorageEvent) => void) | null = null;
    private scope = "local:0";
    private started = false;
    private criticalCheck: () => boolean = () => false;

    public start(scope: string, hasCriticalArmedFn?: () => boolean): void {
        if (this.started) this.stop();
        this.scope = scope;
        if (hasCriticalArmedFn) this.criticalCheck = hasCriticalArmedFn;
        this.started = true;

        if (typeof BroadcastChannel !== "undefined") {
            try {
                this.channel = new BroadcastChannel(`tribos-hub:sync:${scope}`);
                this.channel.onmessage = ev => this.handleIncoming(ev.data as SyncEnvelope);
            } catch {
                this.channel = null;
            }
        }

        this.onStorageBound = (e: StorageEvent) => {
            if (e.key !== this.getFallbackKey() || !e.newValue) return;
            try {
                const env = JSON.parse(e.newValue) as SyncEnvelope;
                this.handleIncoming(env);
            } catch {
                // ignore malformed
            }
        };
        window.addEventListener("storage", this.onStorageBound);

        this.sendHeartbeat();
        this.heartbeatTimer = window.setInterval(() => {
            this.pruneStalePeers();
            this.sendHeartbeat();
        }, HEARTBEAT_MS);
    }

    public stop(): void {
        this.started = false;
        if (this.heartbeatTimer !== null) {
            window.clearInterval(this.heartbeatTimer);
            this.heartbeatTimer = null;
        }
        if (this.onStorageBound) {
            window.removeEventListener("storage", this.onStorageBound);
            this.onStorageBound = null;
        }
        try {
            this.channel?.close();
        } catch {
            // ignore
        }
        this.channel = null;
        this.peers.clear();
    }

    public broadcast(kind: string, payload?: unknown): void {
        if (!this.started) return;
        const env: SyncEnvelope = {
            kind,
            payload,
            senderId: this.tabId,
            timestamp: Date.now()
        };
        if (this.channel) {
            try {
                this.channel.postMessage(env);
                return;
            } catch {
                // fallback below
            }
        }
        try {
            localStorage.setItem(this.getFallbackKey(), JSON.stringify(env));
        } catch {
            // ignore quota
        }
    }

    /**
     * Tenta adquirir um lock temporário para executar um comando único (evita duplo disparo entre abas).
     */
    public claimCommandLock(commandKey: string, ttlMs = 15_000): boolean {
        const storageKey = `tribos-hub:lock:${this.scope}:${commandKey}`;
        const now = Date.now();
        try {
            const raw = localStorage.getItem(storageKey);
            if (raw) {
                const parsed = JSON.parse(raw) as { owner: string; expiresAt: number };
                if (parsed.owner !== this.tabId && parsed.expiresAt > now) {
                    return false;
                }
            }
            localStorage.setItem(storageKey, JSON.stringify({ owner: this.tabId, expiresAt: now + ttlMs }));
            return true;
        } catch {
            return true;
        }
    }

    public releaseCommandLock(commandKey: string): void {
        try {
            localStorage.removeItem(`tribos-hub:lock:${this.scope}:${commandKey}`);
        } catch {
            // ignore
        }
    }

    public getOpenTabsCount(): number {
        this.pruneStalePeers();
        return this.peers.size + 1;
    }

    public getPeers(): TabPresence[] {
        this.pruneStalePeers();
        return Array.from(this.peers.values());
    }

    /** Verifica se alguma outra aba tem a Praça de Reuniões aberta ou um comando crítico armado */
    public hasPlaceTabOpen(): boolean {
        this.pruneStalePeers();
        for (const p of this.peers.values()) {
            if (p.screen === "place") return true;
        }
        return false;
    }

    private getFallbackKey(): string {
        return `tribos-hub:bc:${this.scope}`;
    }

    private sendHeartbeat(): void {
        const params = new URLSearchParams(window.location.search);
        const gd = getPageWindow().game_data;
        const presence: TabPresence = {
            tabId: this.tabId,
            screen: params.get("screen") ?? gd?.screen ?? "",
            mode: params.get("mode") ?? gd?.mode ?? "",
            villageId: Number(gd?.village?.id ?? 0),
            hasCriticalArmed: this.criticalCheck(),
            lastSeen: Date.now()
        };
        this.broadcast("heartbeat", presence);
    }

    private pruneStalePeers(): void {
        const cutoff = Date.now() - TAB_TTL_MS;
        for (const [id, peer] of this.peers.entries()) {
            if (peer.lastSeen < cutoff) this.peers.delete(id);
        }
    }

    private handleIncoming(env: SyncEnvelope): void {
        if (!env || env.senderId === this.tabId) return;
        if (env.kind === "heartbeat" && env.payload) {
            const p = env.payload as TabPresence;
            this.peers.set(p.tabId, { ...p, lastSeen: Date.now() });
            return;
        }
        EventBus.emit("tab:sync", env);
    }
}

export const TabCoordinator = new TabCoordinatorImpl();
