// @MX:NOTE Step104 source traceability marker for TRUST 5.
export class FooterComponent {
	#html;
	#meter;
	#feedback;

	constructor({ html, meter, feedback }) {
		this.#html = html;
		this.#meter = meter;
		this.#feedback = feedback;
	}

	render(state) {
		const footer = this.#html.element("footer", {
			className: "mission-footer",
		});
		footer.append(
			this.#html.button({
				className: "button button--secondary",
				text: "되돌리기",
				action: "undo",
			}),
			this.#html.button({
				className: "button button--secondary",
				text: "힌트",
				action: "hint",
			}),
			this.#html.element("div", { className: "mission-footer__meter" }, [
				this.#meter.render(state.resultMeter),
			]),
			this.#feedback.render(state.feedback),
			this.#html.button({
				className: "button button--primary",
				text: state.allComplete ? "마무리 보기" : "다음",
				action: "next",
				attributes: {
					"aria-disabled": String(!state.isCurrentComplete),
				},
			}),
		);
		return footer;
	}
}
