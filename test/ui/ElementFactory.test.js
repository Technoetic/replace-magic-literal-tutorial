import { afterEach, describe, expect, it } from "vitest";
import { ElementFactory } from "../../src/ui/components/ElementFactory.js";
import { createFakeElement, installFakeDocument } from "../helpers/fakeDom.js";

describe("ElementFactory", () => {
	let restoreDocument;

	afterEach(() => {
		restoreDocument?.();
		restoreDocument = undefined;
	});

	it("builds buttons with action data, dataset values, and fallback glyphs", () => {
		restoreDocument = installFakeDocument();
		const factory = new ElementFactory();

		const button = factory.button({
			className: factory.classes("token", "", "is-selected"),
			text: "알림 미루기",
			action: "token",
			dataset: { tokenId: "noti-snooze" },
		});
		const icon = factory.element("span", {
			text: factory.iconGlyph("missing"),
		});

		expect(button.tagName).toBe("BUTTON");
		expect(button.getAttribute("type")).toBe("button");
		expect(button.getAttribute("data-action")).toBe("token");
		expect(button.dataset.tokenId).toBe("noti-snooze");
		expect(button.className).toBe("token is-selected");
		expect(button.textContent).toBe("알림 미루기");
		expect(icon.textContent).toBe("•");
		expect(factory.statusText("selected")).toBe("선택됨");
		expect(factory.statusText("unexpected")).toBe("뜻이 흐림");

		expect(createFakeElement("div").tagName).toBe("DIV");
	});
});
