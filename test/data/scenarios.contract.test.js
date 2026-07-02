import { describe, expect, it } from "vitest";
import { scenarios } from "../../src/data/scenarios.js";

describe("scenarios contract", () => {
	it("keeps scenario, token, label, and exception references internally consistent", () => {
		const scenarioIds = new Set();
		const globalTokenIds = new Set();

		for (const scenario of scenarios) {
			expect(typeof scenario.id).toBe("string");
			expect(scenarioIds.has(scenario.id)).toBe(false);
			scenarioIds.add(scenario.id);

			expect(typeof scenario.displayTitle).toBe("string");
			expect(typeof scenario.shortTitle).toBe("string");
			expect(typeof scenario.appContext).toBe("string");
			expect(typeof scenario.sceneLead).toBe("string");
			expect(typeof scenario.userGoal).toBe("string");
			expect(Array.isArray(scenario.tokens)).toBe(true);
			expect(Array.isArray(scenario.labels)).toBe(true);
			expect(Array.isArray(scenario.exceptionReasons)).toBe(true);
			expect(Array.isArray(scenario.hints)).toBe(true);

			const tokenIds = new Set();
			const tokenRoles = new Set();
			const labelIds = new Set();
			const labelTargets = new Set();
			const exceptionReasonIds = new Set(
				scenario.exceptionReasons.map((reason) => reason.id),
			);

			for (const token of scenario.tokens) {
				expect(typeof token.id).toBe("string");
				expect(tokenIds.has(token.id)).toBe(false);
				expect(globalTokenIds.has(token.id)).toBe(false);
				tokenIds.add(token.id);
				globalTokenIds.add(token.id);

				expect(typeof token.displayValue).toBe("string");
				expect(typeof token.role).toBe("string");
				expect(typeof token.context).toBe("string");
				expect(typeof token.shape).toBe("string");
				expect(typeof token.a11yLabel).toBe("string");

				tokenRoles.add(token.role);

				if (token.exception) {
					expect(Array.isArray(token.exception.reasons)).toBe(true);
					expect(typeof token.exception.message).toBe("string");

					for (const reasonId of token.exception.reasons) {
						expect(exceptionReasonIds.has(reasonId)).toBe(true);
					}
				}
			}

			for (const label of scenario.labels) {
				expect(typeof label.id).toBe("string");
				expect(labelIds.has(label.id)).toBe(false);
				labelIds.add(label.id);

				expect(typeof label.displayLabel).toBe("string");
				expect(typeof label.targetRole).toBe("string");
				expect(typeof label.iconName).toBe("string");
				expect(typeof label.description).toBe("string");

				labelTargets.add(label.targetRole);
			}

			for (const token of scenario.tokens) {
				if (token.exception) {
					continue;
				}

				expect(labelTargets.has(token.role)).toBe(true);
			}
		}
	});
});
