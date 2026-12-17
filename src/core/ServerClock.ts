import { EventBus } from "./EventBus";
import { getPageWindow } from "../game/pageWindow";

export interface ClockSyncState {
    offsetMs: number;
    rttMs: number;
    source: "timing-api" | "rtt-header" | "dom-clock" | "local";
    lastSyncedAt: number;
}

function pad2(n: number): string {
    return String(Math.floor(Math.abs(n))).padStart(2, "0");
}

function pad3(n: number): string {
    return String(Math.floor(Math.abs(n))).padStart(3, "0");
}

/**
 * Relógio sincronizado com o servidor do Tribal Wars ao milissegundo.
 * Usa `window.Timing.getCurrentServerTime()` (nativo do TW) quando disponível,
 * combinado com interpolação monotónica (`performance.now()`) e calibração opcional via RTT.
 */
class ServerClockImpl {
    private baseServerMs = Date.now();
    private basePerfMs = performance.now();
    private offsetMs = 0;
    private rttMs = 0;
    private source: ClockSyncState["source"] = "local";
    private lastSyncedAt = 0;
    private lastDomSecond = "";

    public init(): void {
        this.syncFromGame();
    }

    public syncFromGame(): ClockSyncState {
        const nowLocal = Date.now();
        const nowPerf = performance.now();

        try {
            const twTiming = getPageWindow().Timing;
            if (twTiming && typeof twTiming.getCurrentServerTime === "function") {
                const srv = Number(twTiming.getCurrentServerTime());
                if (Number.isFinite(srv) && srv > 1_000_000_000_000) {
                    this.baseServerMs = srv;
                    this.basePerfMs = nowPerf;
                    this.offsetMs = Math.round(srv - nowLocal);
                    this.source = "timing-api";
                    this.lastSyncedAt = nowLocal;
                    return this.getState();
                }
            }
        } catch {
            // fallback to DOM clock
        }

        const domClock = document.getElementById("serverTime")?.textContent?.trim();
        if (domClock && /^\d{2}:\d{2}:\d{2}$/.test(domClock) && domClock !== this.lastDomSecond) {
            this.lastDomSecond = domClock;
            const [h, m, s] = domClock.split(":").map(Number);
            const d = new Date(nowLocal);
            const candidate = new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, m, s, 0).getTime();
            let diff = candidate - nowLocal;
            if (diff > 43_200_000) diff -= 86_400_000;
            if (diff < -43_200_000) diff += 86_400_000;
            this.baseServerMs = nowLocal + diff;
            this.basePerfMs = nowPerf;
            this.offsetMs = Math.round(diff);
            this.source = "dom-clock";
            this.lastSyncedAt = nowLocal;
            return this.getState();
        }

        if (this.lastSyncedAt === 0) {
            this.baseServerMs = nowLocal;
            this.basePerfMs = nowPerf;
            this.offsetMs = 0;
            this.source = "local";
            this.lastSyncedAt = nowLocal;
        }
        return this.getState();
    }

    /** Mede RTT real contra a origem atual (3 amostras) para compensação de ping */
    public async calibrateRtt(samples = 3): Promise<ClockSyncState> {
        const rtts: number[] = [];
        let lastDateHeader: string | null = null;
        let lastEndPerf = performance.now();

        for (let i = 0; i < samples; i++) {
            const t0 = performance.now();
            try {
                const res = await fetch(window.location.pathname || "/", {
                    method: "HEAD",
                    cache: "no-store",
                    credentials: "same-origin"
                });
                const t1 = performance.now();
                rtts.push(t1 - t0);
                lastDateHeader = res.headers.get("Date");
                lastEndPerf = t1;
            } catch {
                break;
            }
        }

        if (rtts.length > 0) {
            rtts.sort((a, b) => a - b);
            this.rttMs = Math.round(rtts[Math.floor(rtts.length / 2)]);
        }

        // Prefer Timing API for exact server ms; otherwise refine with HTTP Date + RTT/2
        const twTiming = getPageWindow().Timing;
        if (twTiming && typeof twTiming.getCurrentServerTime === "function") {
            this.syncFromGame();
        } else if (lastDateHeader) {
            const parsed = Date.parse(lastDateHeader);
            if (Number.isFinite(parsed)) {
                const estServer = parsed + Math.round(this.rttMs / 2) + 500;
                this.baseServerMs = estServer;
                this.basePerfMs = lastEndPerf;
                this.offsetMs = Math.round(estServer - Date.now());
                this.source = "rtt-header";
                this.lastSyncedAt = Date.now();
            }
        }

        EventBus.emit("clock:calibrated", { offsetMs: this.offsetMs, rttMs: this.rttMs });
        return this.getState();
    }

    /** Timestamp atual do servidor em milissegundos */
    public now(): number {
        try {
            const twTiming = getPageWindow().Timing;
            if (twTiming && typeof twTiming.getCurrentServerTime === "function") {
                const srv = Number(twTiming.getCurrentServerTime());
                if (Number.isFinite(srv) && srv > 1_000_000_000_000) {
                    return srv;
                }
            }
        } catch {
            // fallback to monotonic interpolation
        }
        return Math.round(this.baseServerMs + (performance.now() - this.basePerfMs));
    }

    public getState(): ClockSyncState {
        return {
            offsetMs: this.offsetMs,
            rttMs: this.rttMs,
            source: this.source,
            lastSyncedAt: this.lastSyncedAt
        };
    }

    /** Formata um timestamp (ms) para HH:MM:SS:mmm */
    public formatMs(ts: number = this.now()): string {
        const d = new Date(ts);
        return `${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}:${pad3(d.getMilliseconds())}`;
    }

    /** Formata HH:MM */
    public formatHm(ts: number): string {
        const d = new Date(ts);
        return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
    }

    /** Formata uma duração em segundos como "6m 41s" ou "1h 12m" */
    public formatCountdown(sec: number): string {
        const clamped = Math.max(0, Math.floor(sec));
        const h = Math.floor(clamped / 3600);
        const m = Math.floor((clamped % 3600) / 60);
        const s = clamped % 60;
        if (h > 0) return `${h}h ${pad2(m)}m`;
        if (m > 0) return `${m}m ${pad2(s)}s`;
        return `${s}s`;
    }

    /**
     * Converte uma hora "HH:MM:SS" + ms (0..999) + offset (pode ser negativo!) num timestamp exato
     * do servidor, lidando corretamente com offsets negativos que recuam para o segundo anterior
     * e com a viragem da meia-noite.
     */
    public resolveTargetTimestamp(clockHms: string, targetMs = 0, offsetMs = 0, nowMs: number = this.now()): number | null {
        const match = clockHms.trim().match(/^(\d{1,2}):(\d{2}):(\d{2})$/);
        if (!match) return null;
        const h = Number(match[1]);
        const m = Number(match[2]);
        const s = Number(match[3]);
        if (h > 23 || m > 59 || s > 59) return null;

        const base = new Date(nowMs);
        let ts = new Date(
            base.getFullYear(),
            base.getMonth(),
            base.getDate(),
            h,
            m,
            s,
            Math.max(0, Math.min(999, Math.round(targetMs)))
        ).getTime();

        // Se a hora já passou há mais de 5 segundos, assume o dia seguinte (viragem de meia-noite)
        if (ts < nowMs - 5000) {
            ts += 86_400_000;
        }
        return ts + Math.round(offsetMs);
    }

    /**
     * Agenda uma callback com precisão ao milissegundo usando espera grossa + janela fina rAF/timeout.
     * Devolve função de cancelamento limpa (zero memory leaks).
     */
    public scheduleAt(targetServerTs: number, callback: () => void): () => void {
        let cancelled = false;
        let timerId: number | null = null;
        let rafId: number | null = null;

        const cleanup = () => {
            cancelled = true;
            if (timerId !== null) window.clearTimeout(timerId);
            if (rafId !== null) window.cancelAnimationFrame(rafId);
            timerId = null;
            rafId = null;
        };

        const tick = () => {
            if (cancelled) return;
            const remaining = targetServerTs - this.now();
            if (remaining <= 2) {
                cleanup();
                callback();
                return;
            }
            if (remaining > 120) {
                timerId = window.setTimeout(tick, Math.min(remaining - 60, 500));
            } else if (remaining > 20) {
                timerId = window.setTimeout(tick, 4);
            } else {
                rafId = window.requestAnimationFrame(tick);
            }
        };

        tick();
        return cleanup;
    }
}

export const ServerClock = new ServerClockImpl();
