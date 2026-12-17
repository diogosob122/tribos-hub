import { CaptchaGuard } from "./CaptchaGuard";
import { EventBus } from "./EventBus";

/**
 * Gera um atraso humano usando distribuição Gaussiana (Box-Muller) truncada entre [minMs, maxMs].
 */
export function gaussianDelay(minMs: number, maxMs: number): number {
    const lo = Math.max(50, Math.min(minMs, maxMs));
    const hi = Math.max(lo, maxMs);
    if (lo === hi) return lo;

    let u = 0;
    let v = 0;
    while (u === 0) u = Math.random();
    while (v === 0) v = Math.random();
    const z = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
    const normalized = Math.min(1, Math.max(0, 0.5 + z * 0.18));
    return Math.round(lo + normalized * (hi - lo));
}

interface QueuedTask<T> {
    id: string;
    label: string;
    minDelayMs: number;
    maxDelayMs: number;
    priority: number;
    run: () => Promise<T> | T;
    resolve: (val: T) => void;
    reject: (err: unknown) => void;
}

/**
 * Fila global de execução com throttling seguro (máx. ~3 req/s), variação gaussiana
 * e pausa/abortamento imediato quando surge Captcha ou pausa global.
 */
class RequestQueueImpl {
    private queue: Array<QueuedTask<unknown>> = [];
    private processing = false;
    private paused = false;
    private lastRunAt = 0;
    private minGapMs = 340; // ~2.9 req/s max para nunca bater no rate-limit do servidor TW
    private timerId: number | null = null;
    private completedCount = 0;

    constructor() {
        EventBus.on("captcha:detected", () => {
            this.pause();
            this.clear("Execução cancelada por deteção de Captcha.");
        });
    }

    public setMinGapMs(ms: number): void {
        this.minGapMs = Math.max(250, Math.min(5000, ms));
    }

    public pause(): void {
        this.paused = true;
        if (this.timerId !== null) {
            window.clearTimeout(this.timerId);
            this.timerId = null;
        }
        this.processing = false;
    }

    public resume(): void {
        if (CaptchaGuard.isDetected()) return;
        this.paused = false;
        this.pump();
    }

    public clear(reason = "Fila limpa"): void {
        const pending = this.queue.splice(0, this.queue.length);
        for (const item of pending) {
            item.reject(new Error(reason));
        }
        if (this.timerId !== null) {
            window.clearTimeout(this.timerId);
            this.timerId = null;
        }
        this.processing = false;
    }

    public getPendingCount(): number {
        return this.queue.length;
    }

    public getCompletedCount(): number {
        return this.completedCount;
    }

    public enqueue<T>(
        label: string,
        run: () => Promise<T> | T,
        opts: { minDelayMs?: number; maxDelayMs?: number; priority?: number } = {}
    ): Promise<T> {
        return new Promise<T>((resolve, reject) => {
            if (CaptchaGuard.check()) {
                reject(new Error("Captcha ativo — pedido bloqueado."));
                return;
            }
            const task: QueuedTask<T> = {
                id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                label,
                minDelayMs: opts.minDelayMs ?? this.minGapMs,
                maxDelayMs: opts.maxDelayMs ?? Math.round(this.minGapMs * 1.6),
                priority: opts.priority ?? 0,
                run,
                resolve,
                reject
            };
            this.queue.push(task as QueuedTask<unknown>);
            this.queue.sort((a, b) => b.priority - a.priority);
            this.pump();
        });
    }

    private pump(): void {
        if (this.processing || this.paused || this.queue.length === 0) return;
        if (CaptchaGuard.check()) {
            this.pause();
            this.clear("Captcha detetado.");
            return;
        }

        const next = this.queue[0];
        const desiredDelay = Math.max(this.minGapMs, gaussianDelay(next.minDelayMs, next.maxDelayMs));
        const elapsed = Date.now() - this.lastRunAt;
        const waitMs = Math.max(0, desiredDelay - elapsed);

        this.processing = true;
        this.timerId = window.setTimeout(async () => {
            this.timerId = null;
            if (this.paused || CaptchaGuard.check()) {
                this.processing = false;
                return;
            }
            const item = this.queue.shift();
            if (!item) {
                this.processing = false;
                return;
            }
            try {
                this.lastRunAt = Date.now();
                const res = await item.run();
                this.completedCount++;
                item.resolve(res);
            } catch (err) {
                item.reject(err);
            } finally {
                this.processing = false;
                if (!this.paused && this.queue.length > 0) {
                    this.pump();
                }
            }
        }, waitMs);
    }
}

export const RequestQueue = new RequestQueueImpl();
