export class Component {

    protected readonly element: HTMLElement;

    constructor(tag: keyof HTMLElementTagNameMap = "div") {

        this.element = document.createElement(tag);

    }

    public getElement(): HTMLElement {

        return this.element;

    }

    public addClass(className: string): this {

        this.element.classList.add(className);

        return this;

    }

    public removeClass(className: string): this {

        this.element.classList.remove(className);

        return this;

    }

    public setText(text: string): this {

        this.element.textContent = text;

        return this;

    }

    public setHTML(html: string): this {

        this.element.innerHTML = html;

        return this;

    }

    public append(component: Component): this {

        this.element.appendChild(component.getElement());

        return this;

    }

    public appendElement(element: HTMLElement): this {

        this.element.appendChild(element);

        return this;

    }

    public appendTo(parent: HTMLElement): this {

        parent.appendChild(this.element);

        return this;

    }

}