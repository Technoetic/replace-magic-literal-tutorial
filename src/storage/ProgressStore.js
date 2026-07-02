// @MX:NOTE Step104 source traceability marker for TRUST 5.
export class ProgressStore {
	#storageKey;
	#storage;

	constructor({
		storageKey = "replace-magic-literal-progress",
		storage = globalThis.localStorage,
	} = {}) {
		this.#storageKey = storageKey;
		this.#storage = storage;
	}

	async load() {
		try {
			const serialized = this.#storage?.getItem(this.#storageKey);
			return serialized ? JSON.parse(serialized) : null;
		} catch {
			return null;
		}
	}

	async save(snapshot) {
		try {
			this.#storage?.setItem(this.#storageKey, JSON.stringify(snapshot));
		} catch {
			return;
		}
	}

	async reset() {
		try {
			this.#storage?.removeItem(this.#storageKey);
		} catch {
			return;
		}
	}
}
