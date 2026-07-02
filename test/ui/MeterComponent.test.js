import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ElementFactory } from "../../src/ui/components/ElementFactory.js";
import { MeterComponent } from "../../src/ui/components/MeterComponent.js";
import { installFakeDocument } from "../helpers/fakeDom.js";

describe("MeterComponent", () => {
	let restoreDocument;

	beforeEach(() => {
		restoreDocument = installFakeDocument();
	});

	afterEach(() => {
		restoreDocument?.();
	});

	it("renders the meter bucket and readable status copy", () => {
		const html = new ElementFactory();
		const component = new MeterComponent({ html });

		const meter = component.render({
			label: "67%",
			statusText: "흐린 값이 줄었어요",
			bucket: 50,
		});

		expect(meter.className).toBe("result-meter");
		expect(meter.getAttribute("aria-label")).toBe("67%");
		expect(meter.getAttribute("data-meter")).toBe("50");
		expect(meter.children[1].children[0].textContent).toBe(
			"흐린 값이 줄었어요",
		);
	});
});
