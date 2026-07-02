import { describe, expect, it } from "vitest";
import { scenarios } from "../../src/data/scenarios.js";
import { FeedbackReporter } from "../../src/domain/FeedbackReporter.js";

const forbiddenVisiblePatterns = [
	/\bconst\b/i,
	/\blet\b/i,
	/\bvar\b/i,
	/\bfunction\b/i,
	/\bclass\b/i,
	/\breturn\b/i,
	/=>/,
	/\/src\//,
	/\.js\b/i,
	/API/i,
];

function collectVisibleCopy() {
	const copies = [];
	for (const scenario of scenarios) {
		copies.push(
			scenario.displayTitle,
			scenario.shortTitle,
			scenario.sceneLead,
			scenario.userGoal,
			...scenario.hints,
		);
		for (const token of scenario.tokens) {
			copies.push(
				token.displayValue,
				token.context,
				token.a11yLabel,
				token.exception?.message ?? "",
			);
		}
		for (const label of scenario.labels) {
			copies.push(label.displayLabel, label.description);
		}
		for (const reason of scenario.exceptionReasons) {
			copies.push(reason.displayLabel, reason.description);
		}
	}
	const reporter = new FeedbackReporter();
	copies.push(
		reporter.buildFeedback({ lastAction: null }).message,
		reporter.buildFeedback({ lastAction: { type: "wrong" } }).message,
		reporter.buildFeedback({ lastAction: { type: "finished" } }).message,
	);
	return copies.join("\n");
}

describe("visible learning copy", () => {
	it("does not expose code-like snippets or implementation vocabulary", () => {
		const visibleCopy = collectVisibleCopy();
		for (const pattern of forbiddenVisiblePatterns) {
			expect(visibleCopy).not.toMatch(pattern);
		}
	});
});
