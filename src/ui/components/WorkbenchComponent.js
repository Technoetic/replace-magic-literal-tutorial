// @MX:NOTE Step104 source traceability marker for TRUST 5.
export class WorkbenchComponent {
	#html;
	#panelHeading;

	constructor({ html, panelHeading }) {
		this.#html = html;
		this.#panelHeading = panelHeading;
	}

	render(state) {
		const scenario = state.currentScenario;
		const section = this.#html.element("section", {
			className: "label-workbench",
			attributes: { "aria-labelledby": "workbench-title" },
		});
		const labelTray = this.#html.element("div", { className: "label-tray" });
		for (const label of scenario.labels) {
			labelTray.append(this.#renderLabel(label));
		}

		const exceptions = this.#html.element("div", {
			className: "exception-toggle",
		});
		if (scenario.exceptionReasons.length === 0) {
			exceptions.append(
				this.#html.element("p", {
					className: "empty-state",
					text: "이 장면에서는 모든 흐린 값에 이름표가 필요합니다.",
				}),
			);
		} else {
			for (const reason of scenario.exceptionReasons) {
				exceptions.append(
					this.#html.button({
						className: "button button--warning",
						text: reason.displayLabel,
						action: "exception",
						dataset: { reasonId: reason.id },
						attributes: { "aria-label": reason.description },
					}),
				);
			}
		}

		section.append(
			this.#panelHeading.render({
				eyebrow: "이름표 작업대",
				title: "어울리는 이름을 붙이세요",
				titleId: "workbench-title",
				copy: "값을 먼저 고른 다음 이름표를 선택하면 의미가 저장함에 쌓입니다.",
			}),
			this.#html.element("div", { className: "workbench-group" }, [
				this.#html.element("h3", { text: "이름표 후보" }),
				labelTray,
			]),
			this.#html.element("div", { className: "workbench-group" }, [
				this.#html.element("h3", { text: "그대로 두기" }),
				exceptions,
			]),
			this.#renderSavedLabels(state.savedLabels),
		);
		return section;
	}

	#renderLabel(label) {
		const button = this.#html.button({
			className: "label-chip",
			action: "label",
			dataset: { labelId: label.id },
			attributes: {
				"aria-label": `${label.displayLabel}: ${label.description}`,
			},
		});
		button.append(
			this.#html.element("span", {
				className: "label-chip__icon",
				text: this.#html.iconGlyph(label.iconName),
			}),
			this.#html.element("span", {
				className: "label-chip__text",
				text: label.displayLabel,
			}),
		);
		return button;
	}

	#renderSavedLabels(savedLabels) {
		const section = this.#html.element("div", {
			className: "saved-label-list",
		});
		section.append(this.#html.element("h3", { text: "저장된 의미" }));

		if (savedLabels.length === 0) {
			section.append(
				this.#html.element("p", {
					className: "empty-state",
					text: "아직 저장된 이름표가 없습니다.",
				}),
			);
			return section;
		}

		const list = this.#html.element("ul");
		for (const label of savedLabels) {
			list.append(
				this.#html.element("li", {}, [
					this.#html.element("span", {
						className: "saved-label-list__dot",
						text: this.#html.iconGlyph(label.iconName),
					}),
					this.#html.element("span", { text: label.displayLabel }),
				]),
			);
		}
		section.append(list);
		return section;
	}
}
