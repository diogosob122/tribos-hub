import { Component } from "./Component";

export class Window extends Component {

    private readonly header: Component;
    private readonly body: Component;

    constructor(title: string) {

        super("div");

        this.addClass("th-window");

        this.getElement().style.display = "none";

        this.header = new Component("div")
            .addClass("th-header")
            .setText(title);

        this.body = new Component("div")
            .addClass("th-body");

        this.append(this.header);
        this.append(this.body);

    }


    public setContent(content: string): this {

        this.body.setHTML(content);

        return this;

    }


    public show(): this {

        const element = this.getElement();

        element.style.display = "flex";
        element.style.overflow = "hidden";

        return this;

    }


    public hide(): this {

        this.getElement().style.display = "none";

        return this;

    }

}