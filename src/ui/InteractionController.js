// @MX:NOTE Step104 source traceability marker for TRUST 5.
import { ERROR_SCOPES, reportError } from "../support/errorReporter.js";

export class InteractionController {
	#engine;
	#renderer;
	#store;
	#root = null;
	#abortController = null;

	constructor({ engine, renderer, store }) {
		this.#engine = engine;
		this.#renderer = renderer;
		this.#store = store;
	}

	async init(signal) {
		this.#abortController = new AbortController();
		signal?.addEventListener("abort", () => this.destroy(), { once: true });
	}

	bind(root) {
		this.#root = root;
		root.addEventListener("click", this.#handleClick, {
			signal: this.#abortController.signal,
		});
		root.addEventListener("keydown", this.#handleKeydown, {
			signal: this.#abortController.signal,
		});
	}

	destroy() {
		this.#abortController?.abort();
		this.#root = null;
	}

	#handleClick = (event) => {
		const target = event.target.closest("[data-action]");
		if (!target || !this.#root?.contains(target)) {
			return;
		}
		void this.#perform(target.dataset.action, target.dataset).catch((error) =>
			reportError(ERROR_SCOPES.INTERACTION, error),
		);
	};

	#handleKeydown = (event) => {
		if (event.key !== "Enter" && event.key !== " ") {
			return;
		}
		const target = event.target.closest("[data-action]");
		if (!target || !this.#root?.contains(target)) {
			return;
		}
		event.preventDefault();
		void this.#perform(target.dataset.action, target.dataset).catch((error) =>
			reportError(ERROR_SCOPES.INTERACTION, error),
		);
	};

	async #perform(action, dataset) {
		const actions = {
			mission: () => this.#engine.selectMission(dataset.missionId),
			scan: () => this.#engine.scanCurrent(),
			token: () => this.#engine.selectToken(dataset.tokenId),
			label: () => this.#engine.applyLabel(dataset.labelId),
			exception: () => this.#engine.markException(dataset.reasonId),
			hint: () => this.#engine.showHint(),
			undo: () => this.#engine.undo(),
			next: () => this.#engine.goNext(),
			reset: async () => {
				await this.#store.reset();
				return this.#engine.reset();
			},
		};
		const nextState = await actions[action]?.();
		if (nextState) {
			this.#renderer.render(nextState);
		}
	}
}
