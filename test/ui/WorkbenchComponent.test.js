import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ElementFactory } from "../../src/ui/components/ElementFactory.js";
import { WorkbenchComponent } from "../../src/ui/components/WorkbenchComponent.js";
import { installFakeDocument } from "../helpers/fakeDom.js";

describe("WorkbenchComponent", () => {
	let restoreDocument;

	beforeEach(() => {
		restoreDocument = installFakeDocument();
	});

	afterEach(() => {
		restoreDocument?.();
	});

	it("renders empty states when there is nothing exceptional to keep", () => {
		const html = new ElementFactory();
		const panelHeading = {
			render: () => html.element("div", { id: "workbench-title" }),
		};
		const component = new WorkbenchComponent({ html, panelHeading });

		const section = component.render({
			currentScenario: {
				labels: [],
				exceptionReasons: [],
			},
			savedLabels: [],
		});

		const exceptionGroup = section.querySelector(".exception-toggle");
		const savedLabels = section.querySelector(".saved-label-list");

		expect(section.className).toBe("label-workbench");
		expect(section.getAttribute("aria-labelledby")).toBe("workbench-title");
		expect(exceptionGroup.querySelector(".empty-state").textContent).toContain(
			"모든 흐린 값",
		);
		expect(savedLabels.querySelector(".empty-state").textContent).toContain(
			"아직 저장된 이름표",
		);
	});

	it("renders label and exception buttons with the expected metadata", () => {
		const html = new ElementFactory();
		const panelHeading = {
			render: () => html.element("div", { id: "workbench-title" }),
		};
		const component = new WorkbenchComponent({ html, panelHeading });

		const section = component.render({
			currentScenario: {
				labels: [
					{
						id: "label-monthly-price",
						displayLabel: "월 멤버십 가격",
						description: "매달 내는 가격",
						iconName: "coin",
					},
				],
				exceptionReasons: [
					{
						id: "visible-copy",
						displayLabel: "그대로 두기",
						description: "의미가 드러난 표시는 이름표가 필요 없습니다.",
					},
				],
			},
			savedLabels: [
				{
					displayLabel: "월 멤버십 가격",
					iconName: "coin",
				},
			],
		});

		const labelButton = section.querySelector(".label-chip");
		const exceptionButton = section.querySelector(".button--warning");
		const savedItem =
			section.querySelector(".saved-label-list").children[1].children[0];

		expect(labelButton.getAttribute("aria-label")).toContain("매달 내는 가격");
		expect(labelButton.querySelector(".label-chip__icon").textContent).toBe(
			"₩",
		);
		expect(labelButton.querySelector(".label-chip__text").textContent).toBe(
			"월 멤버십 가격",
		);
		expect(exceptionButton.dataset.reasonId).toBe("visible-copy");
		expect(savedItem.querySelector(".saved-label-list__dot").textContent).toBe(
			"₩",
		);
	});
});
