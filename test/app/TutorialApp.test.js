import { describe, expect, it } from "vitest";
import { TutorialApp } from "../../src/app/TutorialApp.js";

function createAppHarness() {
	const calls = {
		repositoryLoadSignals: [],
		layoutInit: 0,
		rendererInit: 0,
		storeLoad: 0,
		engineInit: [],
		interactionsInitSignals: [],
		observeHandlers: [],
		renderArgs: [],
		bindRoots: [],
		interactionDestroy: 0,
		layoutDestroy: 0,
		layoutUnsubscribes: 0,
	};

	const currentState = { phase: "ready" };
	const repository = {
		loadScenarios: async (signal) => {
			calls.repositoryLoadSignals.push(signal);
			return [{ id: "scenario-a" }];
		},
	};
	const layout = {
		init: async () => {
			calls.layoutInit += 1;
		},
		observe: (handler) => {
			calls.observeHandlers.push(handler);
			return () => {
				calls.layoutUnsubscribes += 1;
			};
		},
		destroy: () => {
			calls.layoutDestroy += 1;
		},
	};
	const renderer = {
		root: { id: "root-node" },
		init: async () => {
			calls.rendererInit += 1;
		},
		render: (state) => {
			calls.renderArgs.push(state);
		},
	};
	const engine = {
		init: async (savedProgress, scenarios) => {
			calls.engineInit.push({ savedProgress, scenarios });
		},
		getState: () => currentState,
	};
	const interactions = {
		init: async (signal) => {
			calls.interactionsInitSignals.push(signal);
		},
		bind: (root) => {
			calls.bindRoots.push(root);
		},
		destroy: () => {
			calls.interactionDestroy += 1;
		},
	};
	const store = {
		load: async () => {
			calls.storeLoad += 1;
			return { solved: 1 };
		},
	};

	return {
		app: new TutorialApp({
			repository,
			engine,
			renderer,
			interactions,
			layout,
			store,
		}),
		calls,
	};
}

describe("TutorialApp", () => {
	it("initializes collaborators, wires layout updates, and drives start/destroy", async () => {
		const { app, calls } = createAppHarness();

		await app.init();

		expect(calls.layoutInit).toBe(1);
		expect(calls.rendererInit).toBe(1);
		expect(calls.storeLoad).toBe(1);
		expect(calls.repositoryLoadSignals).toHaveLength(1);
		expect(calls.interactionsInitSignals).toHaveLength(1);
		expect(calls.engineInit).toEqual([
			{
				savedProgress: { solved: 1 },
				scenarios: [{ id: "scenario-a" }],
			},
		]);
		expect(calls.observeHandlers).toHaveLength(1);

		calls.observeHandlers[0]();
		expect(calls.renderArgs).toEqual([{ phase: "ready" }]);

		await app.start();
		expect(calls.renderArgs).toEqual([{ phase: "ready" }, { phase: "ready" }]);
		expect(calls.bindRoots).toEqual([{ id: "root-node" }]);

		await app.destroy();
		expect(calls.interactionDestroy).toBe(1);
		expect(calls.layoutDestroy).toBe(1);
		expect(calls.layoutUnsubscribes).toBe(1);
		expect(calls.repositoryLoadSignals[0].aborted).toBe(true);
		expect(calls.interactionsInitSignals[0].aborted).toBe(true);
	});
});
