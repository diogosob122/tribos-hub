export class DOMManager {

    public static query<T extends Element = Element>(selector: string): T | null {
        return document.querySelector<T>(selector);
    }

    public static queryAll<T extends Element = Element>(selector: string): NodeListOf<T> {
        return document.querySelectorAll<T>(selector);
    }

    public static exists(selector: string): boolean {
        return this.query(selector) !== null;
    }

    public static text(selector: string): string {

        const element = this.query(selector);

        return element?.textContent?.trim() ?? "";

    }

    public static html(selector: string): string {

        const element = this.query(selector);

        return element?.innerHTML ?? "";

    }

    public static click(selector: string): boolean {

        const element = this.query<HTMLElement>(selector);

        if (!element) {
            return false;
        }

        element.click();

        return true;

    }

}