import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ElementFactory } from "../../src/ui/components/ElementFactory.js";
import { TaskPanelComponent } from "../../src/ui/components/TaskPanelComponent.js";
import { installFakeDocument } from "../helpers/fakeDom.js";

describe("TaskPanelComponent", () => {
	let restoreDocument;

	beforeEach(() => {
		restoreDocument = installFakeDocument();
	});

	afterEach(() => {
		restoreDocument?.();
	});

	it("shows selected token facts when a value is active", () => {
		const html = new ElementFactory();
		const panelHeading = {
			render: () => html.element("div", { id: "task-title" }),
		};
		const meter = {
			render: (resultMeter) => html.element("div", { text: resultMeter.label }),
		};
		const feedback = {
			render: (message) => html.element("aside", { text: message.title }),
		};
		const component = new TaskPanelComponent({
			html,
			panelHeading,
			meter,
			feedback,
		});

		const section = component.render({
			currentScenario: {
				userGoal: "값의 뜻을 먼저 읽어 보세요.",
			},
			selectedToken: {
				displayValue: "30",
				context: "알림 미루기",
				status: "named",
			},
			resultMeter: { label: "67%", bucket: 50 },
			feedback: { title: "좋아요", message: "이름이 잘 맞습니다." },
		});

		const facts = section.querySelector(".selected-facts");

		expect(section.getAttribute("aria-labelledby")).toBe("task-title");
		expect(facts.children[0].textContent).toBe("선택한 값");
		expect(facts.children[1].textContent).toBe("30");
		expect(facts.children[2].textContent).toBe("놓인 자리");
		expect(facts.children[3].textContent).toBe("알림 미루기");
		expect(facts.children[4].textContent).toBe("현재 상태");
		expect(facts.children[5].textContent).toBe("이름을 얻음");
	});

	it("shows the waiting copy when nothing is selected yet", () => {
		const html = new ElementFactory();
		const panelHeading = {
			render: () => html.element("div", { id: "task-title" }),
		};
		const component = new TaskPanelComponent({
			html,
			panelHeading,
			meter: { render: () => html.element("div") },
			feedback: { render: () => html.element("aside") },
		});

		const section = component.render({
			currentScenario: {
				userGoal: "값의 뜻을 먼저 읽어 보세요.",
			},
			selectedToken: null,
			resultMeter: { label: "0%", bucket: 0 },
			feedback: { title: "대기", message: "선택해 주세요" },
		});

		expect(
			section.querySelector(".selected-facts").children[1].textContent,
		).toContain("값을 하나 누르면");
	});
});
