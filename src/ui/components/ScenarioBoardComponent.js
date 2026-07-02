// @MX:NOTE Step104 source traceability marker for TRUST 5.
export class ScenarioBoardComponent {
	#html;
	#panelHeading;

	constructor({ html, panelHeading }) {
		this.#html = html;
		this.#panelHeading = panelHeading;
	}

	render(state, tokenElements) {
		const scenario = state.currentScenario;
		const section = this.#html.element("section", {
			className: "scenario-board",
			attributes: { "aria-labelledby": "scenario-title" },
		});

		const canvas = this.#html.element("div", {
			className: "scenario-board__canvas",
		});
		const mock = this.#html.element("div", {
			className: this.#html.classes(
				"app-mock",
				`app-mock--${scenario.appContext}`,
			),
		});
		mock.append(
			this.#html.element("div", { className: "app-mock__bar" }),
			this.#html.element("div", { className: "app-mock__surface" }),
		);

		const tokenList = this.#html.element("div", {
			className: "value-token-list",
		});
		for (const token of scenario.tokens) {
			const tokenButton = this.#renderToken(token);
			tokenElements.set(token.id, tokenButton);
			tokenList.append(tokenButton);
		}
		canvas.append(mock, tokenList);

		section.append(
			this.#panelHeading.render({
				eyebrow: "앱 장면",
				title: scenario.displayTitle,
				titleId: "scenario-title",
				copy: scenario.sceneLead,
			}),
			canvas,
			this.#html.button({
				className: "button button--secondary",
				text: "값 밝히기",
				action: "scan",
				attributes: { "aria-label": "화면의 뜻이 흐린 값 밝히기" },
			}),
		);
		return section;
	}

	#renderToken(token) {
		const button = this.#html.button({
			className: this.#html.classes(
				"value-token",
				`value-token--${token.shape}`,
				`is-${token.status}`,
				token.isSelected && "is-selected",
			),
			action: "token",
			dataset: { tokenId: token.id },
			attributes: {
				"aria-pressed": String(token.isSelected),
				"aria-label": `${token.a11yLabel}, 현재 상태 ${this.#html.statusText(token.status)}`,
			},
		});
		button.append(
			this.#html.element("span", {
				className: "value-token__icon",
				text: this.#html.iconGlyph(token.shape),
			}),
			this.#html.element("span", {
				className: "value-token__value",
				text: token.displayValue,
			}),
			this.#html.element("span", {
				className: "value-token__name",
				text:
					token.appliedLabel?.displayLabel ??
					this.#html.statusText(token.status),
			}),
		);
		return button;
	}
}
