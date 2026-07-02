// @MX:NOTE Step104 source traceability marker for TRUST 5.
export class ProgressRailComponent {
	#html;

	constructor({ html }) {
		this.#html = html;
	}

	render(state) {
		const progress = this.#html.element("ol", {
			className: "progress-rail",
			attributes: { "aria-label": "현재 미션 진행" },
		});
		const completedCount = state.currentScenario.tokens.filter(
			(token) => token.status === "named" || token.status === "exception",
		).length;
		const hasSelection = Boolean(state.selectedToken);
		const steps = [
			{ label: "살피기", isComplete: hasSelection || completedCount > 0 },
			{
				label: "고르기",
				isComplete: completedCount > 0,
				isActive: hasSelection,
			},
			{
				label: "이름",
				isComplete: completedCount >= 2,
				isActive: completedCount === 1,
			},
			{
				label: "저장",
				isComplete: state.isCurrentComplete,
				isActive: completedCount >= 2 && !state.isCurrentComplete,
			},
			{
				label: "확인",
				isComplete: state.allComplete,
				isActive: state.isCurrentComplete && !state.allComplete,
			},
		];
		const firstOpenStep = steps.find((step) => !step.isComplete);

		for (const step of steps) {
			const isCurrent = step.isActive || step === firstOpenStep;
			progress.append(
				this.#html.element(
					"li",
					{
						className: this.#html.classes(
							"progress-rail__step",
							step.isComplete && "is-complete",
							isCurrent && "is-current",
						),
						attributes: {
							"aria-current": isCurrent ? "step" : "false",
						},
					},
					[
						this.#html.element("span", { className: "progress-rail__dot" }),
						this.#html.element("span", {
							className: "progress-rail__label",
							text: step.label,
						}),
					],
				),
			);
		}
		return progress;
	}
}
