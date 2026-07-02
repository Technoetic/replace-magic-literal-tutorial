// @MX:NOTE Step104 source traceability marker for TRUST 5.
export class LayoutManager {
	#breakpoint = "desktop";
	#callbacks = new Set();
	#mediaQueries = [];
	#handleChange = () => {
		const next = this.#resolveBreakpoint();
		if (next === this.#breakpoint) {
			return;
		}
		this.#breakpoint = next;
		for (const callback of this.#callbacks) {
			callback(next);
		}
	};

	async init() {
		this.#mediaQueries = [
			globalThis.matchMedia?.("(max-width: 767px)"),
			globalThis.matchMedia?.("(min-width: 768px) and (max-width: 1199px)"),
		].filter(Boolean);
		this.#breakpoint = this.#resolveBreakpoint();

		for (const query of this.#mediaQueries) {
			query.addEventListener("change", this.#handleChange);
		}
	}

	getBreakpoint() {
		return this.#breakpoint;
	}

	observe(callback) {
		this.#callbacks.add(callback);
		return () => {
			this.#callbacks.delete(callback);
		};
	}

	destroy() {
		for (const query of this.#mediaQueries) {
			query.removeEventListener("change", this.#handleChange);
		}
		this.#callbacks.clear();
	}

	#resolveBreakpoint() {
		if (globalThis.matchMedia?.("(max-width: 767px)").matches) {
			return "mobile";
		}
		if (globalThis.matchMedia?.("(max-width: 1199px)").matches) {
			return "tablet";
		}
		return "desktop";
	}
}
