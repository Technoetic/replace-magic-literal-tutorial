import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ElementFactory } from "../../src/ui/components/ElementFactory.js";
import { FeedbackComponent } from "../../src/ui/components/FeedbackComponent.js";
import { installFakeDocument } from "../helpers/fakeDom.js";

describe("FeedbackComponent", () => {
	let restoreDocument;

	beforeEach(() => {
		restoreDocument = installFakeDocument();
	});

	afterEach(() => {
		restoreDocument?.();
	});

	it("renders a polite live region with the feedback message marker", () => {
		const html = new ElementFactory();
		const component = new FeedbackComponent({ html });

		const aside = component.render({
			tone: "success",
			title: "잘 찾았어요",
			message: "이름표가 잘 맞았습니다.",
		});

		expect(aside.className).toBe("feedback-bar feedback-bar--success");
		expect(aside.getAttribute("aria-live")).toBe("polite");
		expect(aside.getAttribute("data-feedback")).toBe("");
		expect(aside.querySelector("[data-feedback-message]").textContent).toBe(
			"이름표가 잘 맞았습니다.",
		);
	});
});
