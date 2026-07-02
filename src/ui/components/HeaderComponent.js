// @MX:NOTE Step104 source traceability marker for TRUST 5.
export class HeaderComponent {
	#html;
	#progressRail;

	constructor({ html, progressRail }) {
		this.#html = html;
		this.#progressRail = progressRail;
	}

	render(state) {
		const header = this.#html.element("header", {
			className: "mission-header",
		});
		const intro = this.#html.element("div", {
			className: "mission-header__intro",
		});
		intro.append(
			this.#html.element("p", {
				className: "eyebrow",
				text: "Replace Magic Literal",
			}),
			this.#html.element("h1", { text: "의미 잃은 값에 이름을" }),
			this.#html.element("p", {
				className: "lede",
				text: "뜻이 숨어 혼란을 부르는 값에 이름표를 붙이는 작은 앱 튜토리얼입니다.",
			}),
		);

		const nav = this.#html.element("nav", {
			className: "mission-tabs",
			attributes: { "aria-label": "미션 선택" },
		});

		for (const mission of state.missions) {
			nav.append(
				this.#html.button({
					className: this.#html.classes(
						"mission-tab",
						mission.isCurrent && "is-selected",
						mission.isComplete && "is-applied",
					),
					text: mission.shortTitle,
					action: "mission",
					dataset: { missionId: mission.id },
					attributes: {
						"aria-pressed": String(mission.isCurrent),
						"aria-label": `${mission.displayTitle} 미션으로 이동`,
					},
				}),
			);
		}

		header.append(
			intro,
			nav,
			this.#progressRail.render(state),
			this.#html.button({
				className: "button button--ghost mission-header__reset",
				text: "처음부터",
				action: "reset",
				attributes: { "aria-label": "처음 상태로 돌아가기" },
			}),
		);
		return header;
	}
}
