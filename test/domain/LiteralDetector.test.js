import { describe, expect, it } from "vitest";
import { scenarios } from "../../src/data/scenarios.js";
import { LiteralDetector } from "../../src/domain/LiteralDetector.js";

describe("LiteralDetector", () => {
	it("detects every educational value candidate", () => {
		const detector = new LiteralDetector();
		for (const scenario of scenarios) {
			expect(detector.detect(scenario)).toHaveLength(scenario.tokens.length);
		}
	});

	it("separates leave-as-is exceptions from values that need names", () => {
		const detector = new LiteralDetector();
		const payment = scenarios.find(
			(scenario) => scenario.id === "payment-pass",
		);
		const freeBadge = payment.tokens.find((token) => token.id === "pay-free");
		const taxRate = payment.tokens.find((token) => token.id === "pay-tax");

		expect(detector.isException(freeBadge)).toBe(true);
		expect(detector.canLeaveAsIs(freeBadge, "visible-copy")).toBe(true);
		expect(detector.isException(taxRate)).toBe(false);
		expect(detector.canLeaveAsIs(taxRate, "visible-copy")).toBe(false);
	});
});
