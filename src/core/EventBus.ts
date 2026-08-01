type EventCallback = (...args: unknown[]) => void;

export class EventBus {
    private readonly events = new Map<string, EventCallback[]>();

    public on(event: string, callback: EventCallback): void {
        const listeners = this.events.get(event) ?? [];
        listeners.push(callback);
        this.events.set(event, listeners);
    }

    public emit(event: string, ...args: unknown[]): void {
        const listeners = this.events.get(event);

        if (!listeners) {
            return;
        }

        for (const callback of listeners) {
            callback(...args);
        }
    }
}