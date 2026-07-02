import { afterEach, describe, expect, it } from "vitest";
import { ScenarioRepository } from "../../src/data/ScenarioRepository.js";
import { FeedbackReporter } from "../../src/domain/FeedbackReporter.js";
import { LessonEngine } from "../../src/domain/LessonEngine.js";
import { LiteralDetector } from "../../src/domain/LiteralDetector.js";
import { InteractionController } from "../../src/ui/InteractionController.js";
import { Renderer } from "../../src/ui/Renderer.js";
import { createFakeElement, installFakeDocument } from "../helpers/fakeDom.js";

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

async function createHarness() {
	const saves = [];
	const engine = new LessonEngine({
		repository: new ScenarioRepository(),
		detector: new LiteralDetector(),
		reporter: new FeedbackReporter(),
		store: {
			save: async (snapshot) => saves.push(snapshot),
		},
	});
	const mount = createFakeElement("div");
	const renderer = new Renderer({
		mount,
		layout: { getBreakpoint: () => "desktop" },
		connectorLayerFactory: () => ({ renderConnections: () => {} }),
	});
	const controller = new InteractionController({
		engine,
		renderer,
		store: { reset: async () => saves.push({ reset: true }) },
	});

	await engine.init();
	await renderer.init();
	await controller.init();
	controller.bind(mount);
	renderer.render(engine.getState());

	return { controller, engine, mount, saves };
}

function findAction(root, action, datasetKey, datasetValue) {
	return root.querySelectorAll("[data-action]").find((element) => {
		if (element.dataset.action !== action) {
			return false;
		}
		if (!datasetKey) {
			return true;
		}
		return element.dataset[datasetKey] === datasetValue;
	});
}

async function clickAction(root, action, datasetKey, datasetValue) {
	const target = findAction(root, action, datasetKey, datasetValue);
	expect(target).toBeTruthy();
	root.dispatchEvent({ type: "click", target });
	await flush();
}

describe("integrated interaction flow", () => {
	let restoreDocument;

	afterEach(() => {
		restoreDocument?.();
		restoreDocument = undefined;
	});

	it("stores a meaningful label through rendered token and label controls", async () => {
		restoreDocument = installFakeDocument();
		const { controller, engine, mount, saves } = await createHarness();

		// @MX:NOTE This covers the controller-renderer-engine contract, not a mock-only click.
		await clickAction(mount, "token", "tokenId", "pay-price");
		await clickAction(mount, "label", "labelId", "label-monthly-price");

		const state = engine.getState();
		expect(state.savedLabels.map((label) => label.id)).toContain(
			"label-monthly-price",
		);
		expect(
			state.currentScenario.tokens.find((token) => token.id === "pay-price")
				.status,
		).toBe("named");
		expect(saves.at(-1).appliedLabels["pay-price"]).toBe("label-monthly-price");

		controller.destroy();
	});

	it("keeps identical raw numbers separate across a mission interface", async () => {
		restoreDocument = installFakeDocument();
		const { controller, engine, mount } = await createHarness();

		await clickAction(mount, "mission", "missionId", "notification-rhythm");
		await clickAction(mount, "token", "tokenId", "noti-retention");
		await clickAction(mount, "label", "labelId", "label-snooze-minutes");

		const wrongState = engine.getState();
		expect(wrongState.selectedToken.status).toBe("wrong");
		expect(wrongState.savedLabels).toEqual([]);
		expect(wrongState.feedback.tone).toBe("warn");

		await clickAction(mount, "label", "labelId", "label-history-days");
		const correctedState = engine.getState();
		expect(correctedState.selectedToken.status).toBe("named");
		expect(correctedState.savedLabels.map((label) => label.id)).toContain(
			"label-history-days",
		);

		controller.destroy();
	});
});
