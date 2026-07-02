// @MX:NOTE Step104 source traceability marker for TRUST 5.
import { scenarios } from "./scenarios.js";

export class ScenarioRepository {
	#items;

	constructor({ source = scenarios } = {}) {
		this.#items = source;
	}

	async loadScenarios(signal) {
		if (signal?.aborted) {
			return [];
		}

		const validItems = this.#items.filter((item) =>
			this.#isValidScenario(item),
		);
		return validItems.length > 0 ? validItems : [this.#fallbackScenario()];
	}

	getAllScenarios() {
		return this.#items.filter((item) => this.#isValidScenario(item));
	}

	#isValidScenario(item) {
		return Boolean(
			item &&
				typeof item.id === "string" &&
				typeof item.displayTitle === "string" &&
				Array.isArray(item.tokens) &&
				Array.isArray(item.labels),
		);
	}

	#fallbackScenario() {
		return {
			id: "empty",
			displayTitle: "준비 중",
			shortTitle: "준비",
			appContext: "empty",
			sceneLead: "아직 열 수 있는 미션이 없습니다.",
			userGoal: "잠시 후 다시 시도하세요.",
			tokens: [],
			labels: [],
			exceptionReasons: [],
			hints: ["학습 데이터를 불러오면 미션이 시작됩니다."],
		};
	}
}
