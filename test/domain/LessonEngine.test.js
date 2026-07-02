import { describe, expect, it } from "vitest";
import { ScenarioRepository } from "../../src/data/ScenarioRepository.js";
import { FeedbackReporter } from "../../src/domain/FeedbackReporter.js";
import { LessonEngine } from "../../src/domain/LessonEngine.js";
import { LiteralDetector } from "../../src/domain/LiteralDetector.js";

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

function createDeferred() {
	let resolve;
	const promise = new Promise((nextResolve) => {
		resolve = nextResolve;
	});
	return { promise, resolve };
}

function createEngine({ store } = {}) {
	const repository = new ScenarioRepository();
	const detector = new LiteralDetector();
	const reporter = new FeedbackReporter();
	const saved = [];
	const progressStore = store ?? {
		save: async (snapshot) => saved.push(snapshot),
	};
	const engine = new LessonEngine({
		repository,
		detector,
		reporter,
		store: progressStore,
	});
	return { engine, saved };
}

describe("LessonEngine", () => {
	it("applies the right label and saves meaning", async () => {
		const { engine, saved } = createEngine();
		await engine.init();

		engine.selectToken("pay-price");
		const state = engine.applyLabel("label-monthly-price");

		expect(state.selectedToken.appliedLabel.displayLabel).toBe(
			"월 멤버십 가격",
		);
		expect(state.savedLabels.map((label) => label.displayLabel)).toContain(
			"월 멤버십 가격",
		);
		expect(saved.length).toBeGreaterThan(0);
	});

	it("rejects a label that belongs to a different meaning", async () => {
		const { engine } = createEngine();
		await engine.init();

		engine.selectToken("pay-price");
		const state = engine.applyLabel("label-local-tax");

		expect(state.selectedToken.status).toBe("wrong");
		expect(state.feedback.tone).toBe("warn");
	});

	it("lets visible short copy stay as-is when an exception reason matches", async () => {
		const { engine } = createEngine();
		await engine.init();

		engine.selectToken("pay-free");
		const state = engine.markException("visible-copy");

		expect(state.selectedToken.status).toBe("exception");
		expect(state.feedback.message).toContain("그대로");
	});

	it("does not treat the same raw number as one shared meaning", async () => {
		const { engine } = createEngine();
		await engine.init();
		engine.selectMission("notification-rhythm");

		engine.selectToken("noti-snooze");
		engine.applyLabel("label-snooze-minutes");
		engine.selectToken("noti-retention");
		const state = engine.applyLabel("label-snooze-minutes");

		expect(state.selectedToken.status).toBe("wrong");
		expect(state.isCurrentComplete).toBe(false);
	});

	it("keeps cached mission lookup scoped and falls back for invalid mission ids", async () => {
		const { engine } = createEngine();
		await engine.init({ currentMissionId: "missing-mission" });

		const fallbackState = engine.getState();
		expect(fallbackState.currentScenario.id).toBe("payment-pass");
		expect(fallbackState.currentMissionIndex).toBe(0);

		const unchangedState = engine.selectMission("missing-mission");
		expect(unchangedState.currentScenario.id).toBe("payment-pass");
	});

	it("filters unknown saved labels and refreshes saved labels after undo", async () => {
		const { engine } = createEngine();
		await engine.init({
			savedLabelIds: ["label-monthly-price", "missing-label"],
		});

		expect(engine.getState().savedLabels.map((label) => label.id)).toEqual([
			"label-monthly-price",
		]);

		engine.selectToken("pay-price");
		const labeledState = engine.applyLabel("label-monthly-price");
		expect(labeledState.savedLabels.map((label) => label.id)).toEqual([
			"label-monthly-price",
		]);

		const undoneState = engine.undo();
		expect(undoneState.savedLabels.map((label) => label.id)).toEqual([
			"label-monthly-price",
		]);
		expect(undoneState.selectedToken.status).toBe("selected");
	});

	it("keeps completion derived from the latest snapshot through next and reset", async () => {
		const { engine } = createEngine();
		await engine.init();

		engine.selectToken("pay-price");
		engine.applyLabel("label-monthly-price");
		engine.selectToken("pay-tax");
		engine.applyLabel("label-local-tax");
		engine.selectToken("pay-free");
		const completeState = engine.markException("visible-copy");

		expect(completeState.isCurrentComplete).toBe(true);

		const nextState = engine.goNext();
		expect(nextState.currentScenario.id).toBe("notification-rhythm");
		expect(nextState.missions.at(0).isComplete).toBe(true);

		const resetState = engine.reset();
		expect(resetState.currentScenario.id).toBe("payment-pass");
		expect(resetState.isCurrentComplete).toBe(false);
		expect(resetState.allComplete).toBe(false);
		expect(resetState.savedLabels).toEqual([]);
	});

	it("prevents token and label indexes from leaking across missions", async () => {
		const { engine } = createEngine();
		await engine.init();
		engine.selectMission("notification-rhythm");

		engine.selectToken("noti-snooze");
		const state = engine.applyLabel("label-monthly-price");

		expect(state.currentScenario.id).toBe("notification-rhythm");
		expect(state.selectedToken.id).toBe("noti-snooze");
		expect(state.selectedToken.status).toBe("selected");
		expect(state.savedLabels).toEqual([]);
		expect(state.feedback.tone).toBe("warn");
	});

	it("does not mutate public state during repeated reads from cached indexes", async () => {
		const { engine } = createEngine();
		await engine.init();
		engine.selectToken("pay-price");

		expect(engine.getState()).toEqual(engine.getState());

		const labeledState = engine.applyLabel("label-monthly-price");
		expect(labeledState.selectedToken.status).toBe("named");
		expect(engine.getState().selectedToken.status).toBe("named");
	});

	it("serializes persistence so reset writes after earlier pending snapshots", async () => {
		const saves = [];
		const store = {
			save: (snapshot) => {
				const deferred = createDeferred();
				saves.push({ snapshot, deferred });
				return deferred.promise;
			},
		};
		const { engine } = createEngine({ store });
		await engine.init();

		engine.selectToken("pay-price");
		expect(saves).toHaveLength(1);
		expect(saves[0].snapshot.selectedTokenId).toBe("pay-price");

		engine.reset();
		expect(saves).toHaveLength(1);

		saves[0].deferred.resolve();
		await flush();

		expect(saves).toHaveLength(2);
		expect(saves[1].snapshot.selectedTokenId).toBeNull();
		expect(saves[1].snapshot.currentMissionId).toBe("payment-pass");
		saves[1].deferred.resolve();
	});
});
