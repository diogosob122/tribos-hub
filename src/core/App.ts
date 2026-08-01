import { Bootstrap } from "./Bootstrap";

export class App {
    private readonly bootstrap: Bootstrap;

    constructor() {
        this.bootstrap = new Bootstrap();
    }

    public async start(): Promise<void> {
        await this.bootstrap.start();
    }
}