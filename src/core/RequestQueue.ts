import { CaptchaGuard } from "./CaptchaGuard";
import { EventBus } from "./EventBus";
import { RequestPriority } from "./types";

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

export interface PendingQueueSnapshot {
    id: string;
    label: string;
    priority: number;
    queuedAt: number;
}

interface QueuedTask<T> {
    id: string;
    label: string;
    minDelayMs: number;
    maxDelayMs: number;
    priority: number;
    bypassJitter: boolean;
    queuedAt: number;
    run: () => Promise<T> | T;
    resolve: (val: T) => void;
    reject: (err: unknown) => void;
}

/**
 * Fila global de execução com prioridades e preempção:
 * - Pedidos CRÍTICOS (Snipe, Desvio, Agendador ms) passam imediatamente à frente
 *   de tarefas de fundo (Farm, Construtor, Mercado, Etiquetador) e cancelam atrasos
 *   pendentes de fundo para nunca atrasar um comando ao milissegundo.
 * - Tarefas normais respeitam throttling (~2.9 req/s max) e jitter Gaussiano natural.
 * - Pausa e abortamento imediato em caso de deteção de Captcha.
 */
class RequestQueueImpl {
    private queue: Array<QueuedTask<unknown>> = [];
    private processing = false;
    private executingNow = false;
    private activeLabel: string | null = null;
    private scheduledPriority = -1;
    private paused = false;
    private lastRunAt = 0;
    private minGapMs = 340;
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
        this.scheduledPriority = -1;
        this.emitUpdate();
    }

    public resume(): void {
        if (CaptchaGuard.isDetected()) return;
        this.paused = false;
        this.pump();
        this.emitUpdate();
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
        this.scheduledPriority = -1;
        this.emitUpdate();
    }

    public getPendingCount(): number {
        return this.queue.length;
    }

    public getCriticalPendingCount(): number {
        return this.queue.filter(t => t.priority >= RequestPriority.CRITICAL).length;
    }

    public getCompletedCount(): number {
        return this.completedCount;
    }

    public getActiveTaskLabel(): string | null {
        return this.activeLabel;
    }

    public getPendingItems(limit = 12): PendingQueueSnapshot[] {
        return this.queue.slice(0, limit).map(t => ({
            id: t.id,
            label: t.label,
            priority: t.priority,
            queuedAt: t.queuedAt
        }));
    }

    /**
     * Atalho para tarefas táticas críticas (Cancel-Snipe, Desvio, Agendador ms):
     * prioridade máxima + preempção imediata sobre a fila de fundo.
     */
    public enqueueCritical<T>(label: string, run: () => Promise<T> | T): Promise<T> {
        return this.enqueue(label, run, {
            priority: RequestPriority.CRITICAL,
            minDelayMs: 0,
            maxDelayMs: 0,
            bypassJitter: true
        });
    }

    public enqueue<T>(
        label: string,
        run: () => Promise<T> | T,
        opts: { minDelayMs?: number; maxDelayMs?: number; priority?: number; bypassJitter?: boolean } = {}
    ): Promise<T> {
        return new Promise<T>((resolve, reject) => {
            if (CaptchaGuard.check()) {
                reject(new Error("Captcha ativo — pedido bloqueado."));
                return;
            }
            const priority = opts.priority ?? RequestPriority.NORMAL;
            const task: QueuedTask<T> = {
                id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                label,
                minDelayMs: opts.minDelayMs ?? this.minGapMs,
                maxDelayMs: opts.maxDelayMs ?? Math.round(this.minGapMs * 1.6),
                priority,
                bypassJitter: opts.bypassJitter ?? priority >= RequestPriority.CRITICAL,
                queuedAt: Date.now(),
                run,
                resolve,
                reject
            };
            this.queue.push(task as QueuedTask<unknown>);
            this.queue.sort((a, b) => b.priority - a.priority || a.queuedAt - b.queuedAt);

            // Preempção: se uma tarefa de maior prioridade chega enquanto um timer de fundo espera,
            // cancelamos o timer de espera e re-agendamos imediatamente a tarefa prioritária!
            if (this.processing && !this.executingNow && this.timerId !== null && priority > this.scheduledPriority) {
                window.clearTimeout(this.timerId);
                this.timerId = null;
                this.processing = false;
                this.scheduledPriority = -1;
            }

            this.emitUpdate();
            this.pump();
        });
    }

    private emitUpdate(): void {
        EventBus.emit("queue:updated", {
            pending: this.queue.length,
            criticalPending: this.getCriticalPendingCount(),
            runningLabel: this.activeLabel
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
        let waitMs = 0;

        if (next.bypassJitter) {
            // Tarefas críticas: disparo imediato (respeita apenas 40ms de proteção mínima se acabou de disparar)
            const elapsed = Date.now() - this.lastRunAt;
            waitMs = Math.max(0, 40 - elapsed);
        } else {
            const desiredDelay = Math.max(this.minGapMs, gaussianDelay(next.minDelayMs, next.maxDelayMs));
            const elapsed = Date.now() - this.lastRunAt;
            waitMs = Math.max(0, desiredDelay - elapsed);
        }

        this.processing = true;
        this.scheduledPriority = next.priority;
        this.timerId = window.setTimeout(async () => {
            this.timerId = null;
            this.scheduledPriority = -1;
            if (this.paused || CaptchaGuard.check()) {
                this.processing = false;
                return;
            }
            const item = this.queue.shift();
            if (!item) {
                this.processing = false;
                return;
            }
            this.executingNow = true;
            this.activeLabel = item.label;
            this.emitUpdate();
            try {
                this.lastRunAt = Date.now();
                const res = await item.run();
                this.completedCount++;
                item.resolve(res);
            } catch (err) {
                item.reject(err);
            } finally {
                this.executingNow = false;
                this.activeLabel = null;
                this.processing = false;
                this.emitUpdate();
                if (!this.paused && this.queue.length > 0) {
                    this.pump();
                }
            }
        }, waitMs);
    }
}

export const RequestQueue = new RequestQueueImpl();
