import { afterEach, describe, expect, it, vi } from "vitest";
import { InteractionController } from "../../src/ui/InteractionController.js";
import { createFakeElement, installFakeDocument } from "../helpers/fakeDom.js";

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

describe("InteractionController", () => {
	let restoreDocument;

	afterEach(() => {
		restoreDocument?.();
		restoreDocument = undefined;
	});

	it("handles click and keyboard actions through the engine and renderer", async () => {
		restoreDocument = installFakeDocument();
		const calls = [];
		const nextState = { connections: [] };
		const engine = {
			selectToken: (tokenId) => {
				calls.push(["selectToken", tokenId]);
				return nextState;
			},
		};
		const renderer = {
			render: vi.fn(),
		};
		const store = {};
		const controller = new InteractionController({ engine, renderer, store });
		const root = createFakeElement("div");
		const button = createFakeElement("button");
		button.setAttribute("data-action", "token");
		button.dataset.tokenId = "pay-price";
		root.append(button);

		await controller.init();
		controller.bind(root);
		root.dispatchEvent({ type: "click", target: button });
		await flush();

		const keyEvent = {
			type: "keydown",
			key: "Enter",
			target: button,
			preventDefault: vi.fn(),
		};
		root.dispatchEvent(keyEvent);
		await flush();

		expect(calls).toEqual([
			["selectToken", "pay-price"],
			["selectToken", "pay-price"],
		]);
		expect(renderer.render).toHaveBeenCalledTimes(2);
		expect(keyEvent.preventDefault).toHaveBeenCalledTimes(1);
	});

	it("resets the store before requesting a fresh state", async () => {
		restoreDocument = installFakeDocument();
		const calls = [];
		const engine = {
			reset: async () => {
				calls.push("engine.reset");
				return { connections: [] };
			},
		};
		const renderer = {
			render: vi.fn(),
		};
		const store = {
			reset: async () => {
				calls.push("store.reset");
			},
		};
		const controller = new InteractionController({ engine, renderer, store });
		const root = createFakeElement("div");
		const button = createFakeElement("button");
		button.setAttribute("data-action", "reset");
		root.append(button);

		await controller.init();
		controller.bind(root);
		root.dispatchEvent({ type: "click", target: button });
		await flush();

		expect(calls).toEqual(["store.reset", "engine.reset"]);
		expect(renderer.render).toHaveBeenCalledTimes(1);
	});
});
