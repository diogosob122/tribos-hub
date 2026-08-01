export class Registry {
    private readonly services = new Map<string, unknown>();

    public register<T>(name: string, instance: T): void {
        this.services.set(name, instance);
    }

    public get<T>(name: string): T | undefined {
        return this.services.get(name) as T | undefined;
    }

    public has(name: string): boolean {
        return this.services.has(name);
    }
}