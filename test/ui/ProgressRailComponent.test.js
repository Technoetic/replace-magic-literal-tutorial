import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ElementFactory } from "../../src/ui/components/ElementFactory.js";
import { ProgressRailComponent } from "../../src/ui/components/ProgressRailComponent.js";
import { installFakeDocument } from "../helpers/fakeDom.js";

describe("ProgressRailComponent", () => {
	let restoreDocument;

	beforeEach(() => {
		restoreDocument = installFakeDocument();
	});

	afterEach(() => {
		restoreDocument?.();
	});

	it("marks the current step from selection and completed tokens", () => {
		const html = new ElementFactory();
		const component = new ProgressRailComponent({ html });

		const rail = component.render({
			selectedToken: { id: "token-1" },
			currentScenario: {
				tokens: [
					{ status: "named" },
					{ status: "unknown" },
					{ status: "unknown" },
				],
			},
			isCurrentComplete: false,
			allComplete: false,
		});

		const steps = rail.children;

		expect(rail.className).toBe("progress-rail");
		expect(rail.getAttribute("aria-label")).toBe("현재 미션 진행");
		expect(steps.length).toBe(5);
		expect(steps[0].className).toBe("progress-rail__step is-complete");
		expect(steps[1].className).toContain("is-complete");
		expect(steps[2].className).toContain("is-current");
		expect(steps[2].children[1].textContent).toBe("이름");
		expect(steps[3].getAttribute("aria-current")).toBe("false");
	});
});
