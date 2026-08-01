/**
 * ==========================================================
 * Logger
 * ==========================================================
 */

export class Logger {

    public info(message: string): void {
        console.info(`[TRIBOS HUB] ${message}`);
    }

    public warn(message: string): void {
        console.warn(`[TRIBOS HUB] ${message}`);
    }

    public error(message: string): void {
        console.error(`[TRIBOS HUB] ${message}`);
    }

}