import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ElementFactory } from "../../src/ui/components/ElementFactory.js";
import { PanelHeading } from "../../src/ui/components/PanelHeading.js";
import { installFakeDocument } from "../helpers/fakeDom.js";

describe("PanelHeading", () => {
	let restoreDocument;

	beforeEach(() => {
		restoreDocument = installFakeDocument();
	});

	afterEach(() => {
		restoreDocument?.();
	});

	it("renders eyebrow, title id, and optional copy", () => {
		const html = new ElementFactory();
		const component = new PanelHeading({ html });

		const heading = component.render({
			eyebrow: "현재 과제",
			title: "이 값은 무엇을 뜻하나요?",
			titleId: "task-title",
			copy: "값을 먼저 고른 다음 이름표를 선택하세요.",
		});

		expect(heading.className).toBe("panel-heading");
		expect(heading.querySelector(".eyebrow").textContent).toBe("현재 과제");
		expect(heading.children[1].id).toBe("task-title");
		expect(heading.children[1].textContent).toBe("이 값은 무엇을 뜻하나요?");
		expect(heading.querySelector(".panel-copy").textContent).toContain(
			"값을 먼저",
		);
	});

	it("omits the copy paragraph when it is not supplied", () => {
		const html = new ElementFactory();
		const component = new PanelHeading({ html });

		const heading = component.render({
			eyebrow: "앱 장면",
			title: "의미 잃은 값들",
			titleId: "scenario-title",
		});

		expect(heading.querySelector(".panel-copy")).toBe(null);
	});
});
