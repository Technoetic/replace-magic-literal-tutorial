import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ElementFactory } from "../../src/ui/components/ElementFactory.js";
import { HeaderComponent } from "../../src/ui/components/HeaderComponent.js";
import { installFakeDocument } from "../helpers/fakeDom.js";

describe("HeaderComponent", () => {
	let restoreDocument;

	beforeEach(() => {
		restoreDocument = installFakeDocument();
	});

	afterEach(() => {
		restoreDocument?.();
	});

	it("renders mission tabs, progress rail, and reset action", () => {
		const html = new ElementFactory();
		let renderedState = null;
		const progressRail = {
			render: (state) => {
				renderedState = state;
				const rail = html.element("ol", { className: "progress-rail" });
				rail.setAttribute("data-rail", String(state.missions.length));
				return rail;
			},
		};
		const component = new HeaderComponent({ html, progressRail });
		const state = {
			missions: [
				{
					id: "alpha",
					shortTitle: "A",
					displayTitle: "첫 번째 미션",
					isCurrent: true,
					isComplete: false,
				},
				{
					id: "beta",
					shortTitle: "B",
					displayTitle: "두 번째 미션",
					isCurrent: false,
					isComplete: true,
				},
			],
		};

		const header = component.render(state);
		const tabs = header.querySelector(".mission-tabs");
		const firstTab = tabs.children[0];
		const secondTab = tabs.children[1];
		const resetButton = header.querySelector(".mission-header__reset");

		expect(header.className).toBe("mission-header");
		expect(renderedState).toBe(state);
		expect(firstTab.className).toContain("is-selected");
		expect(firstTab.getAttribute("aria-pressed")).toBe("true");
		expect(secondTab.className).toContain("is-applied");
		expect(secondTab.getAttribute("aria-pressed")).toBe("false");
		expect(resetButton.getAttribute("data-action")).toBe("reset");
		expect(
			header.querySelector(".progress-rail").getAttribute("data-rail"),
		).toBe("2");
	});
});
