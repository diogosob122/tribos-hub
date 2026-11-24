import { LogEntry } from "./types";

const MAX_LOGS = 150;

class ActivityLogImpl {
    private entries: LogEntry[] = [];
    private listeners = new Set<() => void>();

    public add(
        toolId: string,
        toolName: string,
        message: string,
        level: LogEntry["level"] = "info"
    ): void {
        const entry: LogEntry = {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            timestamp: Date.now(),
            toolId,
            toolName,
            level,
            message
        };
        this.entries.unshift(entry);
        if (this.entries.length > MAX_LOGS) {
            this.entries.length = MAX_LOGS;
        }
        this.listeners.forEach(fn => fn());
    }

    public getAll(filterToolId?: string): LogEntry[] {
        if (!filterToolId || filterToolId === "all") return this.entries;
        return this.entries.filter(e => e.toolId === filterToolId);
    }

    public clear(): void {
        this.entries = [];
        this.listeners.forEach(fn => fn());
    }

    public subscribe(fn: () => void): () => void {
        this.listeners.add(fn);
        return () => this.listeners.delete(fn);
    }
}

export const ActivityLog = new ActivityLogImpl();
