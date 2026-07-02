// @MX:NOTE Step104 source traceability marker for TRUST 5.
export class TutorialApp {
	#repository;
	#engine;
	#renderer;
	#interactions;
	#layout;
	#store;
	#abortController;
	#unsubscribeLayout = null;

	constructor({ repository, engine, renderer, interactions, layout, store }) {
		this.#repository = repository;
		this.#engine = engine;
		this.#renderer = renderer;
		this.#interactions = interactions;
		this.#layout = layout;
		this.#store = store;
	}

	async init() {
		this.#abortController = new AbortController();
		const signal = this.#abortController.signal;
		const [scenarios] = await Promise.all([
			this.#repository.loadScenarios(signal),
			this.#layout.init(),
			this.#renderer.init(),
		]);
		const savedProgress = await this.#store.load();
		await this.#engine.init(savedProgress, scenarios);
		await this.#interactions.init(signal);
		this.#unsubscribeLayout = this.#layout.observe(() => {
			this.#renderer.render(this.#engine.getState());
		});
	}

	async start() {
		this.#renderer.render(this.#engine.getState());
		this.#interactions.bind(this.#renderer.root);
	}

	async destroy() {
		this.#abortController?.abort();
		this.#unsubscribeLayout?.();
		this.#interactions.destroy();
		this.#layout.destroy();
	}
}
