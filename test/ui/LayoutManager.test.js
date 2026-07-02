import { afterEach, describe, expect, it } from "vitest";
import { LayoutManager } from "../../src/ui/LayoutManager.js";

describe("LayoutManager", () => {
	let originalMatchMedia;

	afterEach(() => {
		if (originalMatchMedia === undefined) {
			delete globalThis.matchMedia;
		} else {
			globalThis.matchMedia = originalMatchMedia;
		}
		originalMatchMedia = undefined;
	});

	it("tracks breakpoint changes, notifies observers, and detaches listeners", async () => {
		const queries = new Map();
		const createQuery = (matches) => {
			const listeners = new Set();
			return {
				matches,
				listeners,
				addEventListener: (type, listener) => {
					if (type === "change") {
						listeners.add(listener);
					}
				},
				removeEventListener: (type, listener) => {
					if (type === "change") {
						listeners.delete(listener);
					}
				},
				emitChange: () => {
					for (const listener of listeners) {
						listener({ type: "change" });
					}
				},
			};
		};

		queries.set("(max-width: 767px)", createQuery(true));
		queries.set(
			"(min-width: 768px) and (max-width: 1199px)",
			createQuery(false),
		);
		queries.set("(max-width: 1199px)", createQuery(true));
		originalMatchMedia = globalThis.matchMedia;
		globalThis.matchMedia = (query) => queries.get(query);

		const layout = new LayoutManager();
		const observed = [];
		const stopObserving = layout.observe((breakpoint) =>
			observed.push(breakpoint),
		);

		await layout.init();
		expect(layout.getBreakpoint()).toBe("mobile");

		queries.get("(max-width: 767px)").matches = false;
		queries.get("(min-width: 768px) and (max-width: 1199px)").matches = true;
		queries.get("(max-width: 767px)").emitChange();
		expect(layout.getBreakpoint()).toBe("tablet");
		expect(observed).toEqual(["tablet"]);

		stopObserving();
		layout.destroy();
		expect(queries.get("(max-width: 767px)").listeners.size).toBe(0);
		expect(
			queries.get("(min-width: 768px) and (max-width: 1199px)").listeners.size,
		).toBe(0);
	});
});
