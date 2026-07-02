import { describe, expect, it } from "vitest";
import { ProgressStore } from "../../src/storage/ProgressStore.js";

function createStorage() {
	const data = new Map();
	return {
		data,
		getItem: (key) => data.get(key) ?? null,
		setItem: (key, value) => {
			data.set(key, value);
		},
		removeItem: (key) => {
			data.delete(key);
		},
	};
}

describe("ProgressStore", () => {
	it("saves, loads, and resets snapshots through storage", async () => {
		const storage = createStorage();
		const store = new ProgressStore({ storageKey: "progress", storage });
		const snapshot = { missionId: "payment-pass", solved: 2 };

		await store.save(snapshot);

		expect(storage.data.get("progress")).toBe(JSON.stringify(snapshot));
		await expect(store.load()).resolves.toEqual(snapshot);

		await store.reset();

		expect(storage.data.has("progress")).toBe(false);
		await expect(store.load()).resolves.toBeNull();
	});

	it("returns null when storage or JSON parsing fails", async () => {
		const store = new ProgressStore({
			storageKey: "progress",
			storage: {
				getItem: () => "{broken-json",
				setItem: () => {
					throw new Error("blocked");
				},
				removeItem: () => {
					throw new Error("blocked");
				},
			},
		});

		await expect(store.load()).resolves.toBeNull();
		await expect(store.save({ solved: 1 })).resolves.toBeUndefined();
		await expect(store.reset()).resolves.toBeUndefined();
	});
});
