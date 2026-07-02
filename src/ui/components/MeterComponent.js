// @MX:NOTE Step104 source traceability marker for TRUST 5.
export class MeterComponent {
	#html;

	constructor({ html }) {
		this.#html = html;
	}

	render(meter) {
		const meterElement = this.#html.element("div", {
			className: "result-meter",
			attributes: {
				"aria-label": meter.label,
				"data-meter": String(meter.bucket),
			},
		});
		meterElement.append(
			this.#html.element("div", { className: "result-meter__track" }, [
				this.#html.element("span", { className: "result-meter__fill" }),
			]),
			this.#html.element("div", { className: "result-meter__copy" }, [
				this.#html.element("strong", { text: meter.statusText }),
				this.#html.element("span", { text: meter.label }),
			]),
		);
		return meterElement;
	}
}
