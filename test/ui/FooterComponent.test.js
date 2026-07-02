import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ElementFactory } from "../../src/ui/components/ElementFactory.js";
import { FooterComponent } from "../../src/ui/components/FooterComponent.js";
import { installFakeDocument } from "../helpers/fakeDom.js";

describe("FooterComponent", () => {
	let restoreDocument;

	beforeEach(() => {
		restoreDocument = installFakeDocument();
	});

	afterEach(() => {
		restoreDocument?.();
	});

	it("renders the next action and forwards meter and feedback content", () => {
		const html = new ElementFactory();
		const meter = {
			render: (resultMeter) => html.element("div", { text: resultMeter.label }),
		};
		const feedback = {
			render: (message) => html.element("aside", { text: message.title }),
		};
		const component = new FooterComponent({ html, meter, feedback });

		const footer = component.render({
			allComplete: false,
			isCurrentComplete: false,
			resultMeter: { label: "0%", bucket: 0 },
			feedback: { title: "잠시 멈춤", message: "더 살펴보세요" },
		});

		const [undoButton, hintButton, meterWrap, feedbackNode, nextButton] =
			footer.children;

		expect(footer.className).toBe("mission-footer");
		expect(undoButton.getAttribute("data-action")).toBe("undo");
		expect(hintButton.getAttribute("data-action")).toBe("hint");
		expect(meterWrap.className).toBe("mission-footer__meter");
		expect(feedbackNode.textContent).toBe("잠시 멈춤");
		expect(nextButton.textContent).toBe("다음");
		expect(nextButton.getAttribute("aria-disabled")).toBe("true");
	});

	it("switches to the finish label when all missions are complete", () => {
		const html = new ElementFactory();
		const component = new FooterComponent({
			html,
			meter: { render: () => html.element("div") },
			feedback: { render: () => html.element("aside") },
		});

		const footer = component.render({
			allComplete: true,
			isCurrentComplete: true,
			resultMeter: { label: "완료", bucket: 100 },
			feedback: { title: "완료", message: "끝" },
		});

		expect(footer.children[4].textContent).toBe("마무리 보기");
		expect(footer.children[4].getAttribute("aria-disabled")).toBe("false");
	});
});
