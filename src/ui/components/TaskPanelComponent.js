// @MX:NOTE Step104 source traceability marker for TRUST 5.
export class TaskPanelComponent {
	#html;
	#panelHeading;
	#meter;
	#feedback;

	constructor({ html, panelHeading, meter, feedback }) {
		this.#html = html;
		this.#panelHeading = panelHeading;
		this.#meter = meter;
		this.#feedback = feedback;
	}

	render(state) {
		const scenario = state.currentScenario;
		const section = this.#html.element("section", {
			className: "active-task",
			attributes: { "aria-labelledby": "task-title" },
		});
		const selectedFacts = state.selectedToken
			? [
					["선택한 값", state.selectedToken.displayValue],
					["놓인 자리", state.selectedToken.context],
					["현재 상태", this.#html.statusText(state.selectedToken.status)],
				]
			: [["선택 대기", "값을 하나 누르면 이곳에 단서가 나타납니다."]];

		const facts = this.#html.element("dl", { className: "selected-facts" });
		for (const [term, detail] of selectedFacts) {
			facts.append(
				this.#html.element("dt", { text: term }),
				this.#html.element("dd", { text: detail }),
			);
		}

		section.append(
			this.#panelHeading.render({
				eyebrow: "현재 과제",
				title: "이 값은 무엇을 뜻하나요?",
				titleId: "task-title",
				copy: scenario.userGoal,
			}),
			facts,
			this.#meter.render(state.resultMeter),
			this.#feedback.render(state.feedback),
		);
		return section;
	}
}
