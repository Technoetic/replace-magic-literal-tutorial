import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ElementFactory } from "../../src/ui/components/ElementFactory.js";
import { ScenarioBoardComponent } from "../../src/ui/components/ScenarioBoardComponent.js";
import { createFakeElement, installFakeDocument } from "../helpers/fakeDom.js";

describe("ScenarioBoardComponent", () => {
	let restoreDocument;

	beforeEach(() => {
		restoreDocument = installFakeDocument();
	});

	afterEach(() => {
		restoreDocument?.();
	});

	it("renders the scenario canvas, heading, and token map", () => {
		const html = new ElementFactory();
		const panelHeading = {
			render: (heading) => {
				const element = createFakeElement("div");
				element.setAttribute("data-heading", heading.titleId);
				element.append(
					html.element("h2", {
						id: heading.titleId,
						text: heading.title,
					}),
				);
				return element;
			},
		};
		const component = new ScenarioBoardComponent({ html, panelHeading });
		const tokenElements = new Map();
		let headingTitleId = null;
		const state = {
			currentScenario: {
				appContext: "mobile",
				displayTitle: "의미를 찾는 화면",
				sceneLead: "가려진 값들을 읽어 내는 장면입니다.",
				tokens: [
					{
						id: "token-1",
						shape: "circle",
						status: "named",
						isSelected: true,
						a11yLabel: "첫 번째 값",
						displayValue: "30",
						appliedLabel: { displayLabel: "월 멤버십 가격" },
					},
					{
						id: "token-2",
						shape: "tag",
						status: "unknown",
						isSelected: false,
						a11yLabel: "두 번째 값",
						displayValue: "7",
					},
				],
			},
		};

		const section = component.render(state, tokenElements);

		headingTitleId = section.children[0].children[0].id;

		expect(section.className).toBe("scenario-board");
		expect(section.getAttribute("aria-labelledby")).toBe("scenario-title");
		expect(tokenElements.size).toBe(2);
		expect(tokenElements.get("token-1")).toBe(
			section.querySelector(".value-token-list").children[0],
		);
		expect(tokenElements.get("token-1").getAttribute("aria-pressed")).toBe(
			"true",
		);
		expect(tokenElements.get("token-1").className).toContain("is-named");
		expect(
			tokenElements.get("token-2").querySelector(".value-token__name")
				.textContent,
		).toBe("뜻이 흐림");
		expect(tokenElements.get("token-2").getAttribute("aria-label")).toContain(
			"뜻이 흐림",
		);
		expect(headingTitleId).toBe("scenario-title");
		expect(section.children[0].children[0].textContent).toBe(
			"의미를 찾는 화면",
		);
	});
});
