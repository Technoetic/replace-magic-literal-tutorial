// @MX:NOTE Step104 source traceability marker for TRUST 5.
export class PanelHeading {
	#html;

	constructor({ html }) {
		this.#html = html;
	}

	render({ eyebrow, title, titleId, copy }) {
		const children = [
			this.#html.element("p", { className: "eyebrow", text: eyebrow }),
			this.#html.element("h2", { id: titleId, text: title }),
		];
		if (copy) {
			children.push(
				this.#html.element("p", { className: "panel-copy", text: copy }),
			);
		}
		return this.#html.element("div", { className: "panel-heading" }, children);
	}
}
