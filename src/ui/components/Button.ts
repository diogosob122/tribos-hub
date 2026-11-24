import { Component } from "./Component";

export class Button extends Component {

    constructor(text: string) {

        super("button");

        this.addClass("th-button");

        this.setText(text);

    }

    public onClick(callback: () => void): this {

        this.getElement().addEventListener("click", callback);

        return this;

    }

}