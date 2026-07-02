import { describe, expect, it } from "vitest";
import { ScenarioRepository } from "../../src/data/ScenarioRepository.js";

describe("ScenarioRepository", () => {
	it("filters invalid scenarios and returns a fresh result array", async () => {
		const source = [
			{
				id: "valid-one",
				displayTitle: "Valid one",
				tokens: [],
				labels: [],
			},
			{
				id: "missing-title",
				tokens: [],
				labels: [],
			},
		];
		const repository = new ScenarioRepository({ source });

		const scenarios = await repository.loadScenarios();

		expect(scenarios).toHaveLength(1);
		expect(scenarios[0].id).toBe("valid-one");
		expect(scenarios).not.toBe(source);

		scenarios.push({ id: "local-mutation" });

		const nextScenarios = await repository.loadScenarios();
		expect(nextScenarios).toHaveLength(1);
		expect(nextScenarios[0].id).toBe("valid-one");
	});

	it("falls back to the empty scenario when nothing is valid", async () => {
		const repository = new ScenarioRepository({
			source: [{ id: "broken" }],
		});

		const scenarios = await repository.loadScenarios();

		expect(scenarios).toHaveLength(1);
		expect(scenarios[0].id).toBe("empty");
		expect(scenarios[0].tokens).toEqual([]);
		expect(repository.getAllScenarios()).toEqual([]);
	});
});
