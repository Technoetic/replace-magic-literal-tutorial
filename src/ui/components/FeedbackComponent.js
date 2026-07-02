// @MX:NOTE Step104 source traceability marker for TRUST 5.
export class FeedbackComponent {
	#html;

	constructor({ html }) {
		this.#html = html;
	}

	render(feedback) {
		return this.#html.element(
			"aside",
			{
				className: this.#html.classes(
					"feedback-bar",
					`feedback-bar--${feedback.tone}`,
				),
				attributes: {
					"aria-live": "polite",
					"data-feedback": "",
				},
			},
			[
				this.#html.element("strong", { text: feedback.title }),
				this.#html.element("span", {
					text: feedback.message,
					attributes: { "data-feedback-message": "" },
				}),
			],
		);
	}
}
