import { describe, expect, it } from "vitest";
import { FeedbackReporter } from "../../src/domain/FeedbackReporter.js";

describe("FeedbackReporter", () => {
	it("returns beginner-facing feedback without implementation terms", () => {
		const reporter = new FeedbackReporter();
		const feedback = reporter.buildFeedback({
			lastAction: {
				type: "correct",
				tokenValue: "30",
				labelName: "알림 미루기 시간",
			},
		});

		expect(feedback.tone).toBe("success");
		expect(feedback.message).toContain("이름표");
		expect(feedback.message).not.toMatch(
			/\b(const|function|variable|class|return)\b/i,
		);
	});

	it("rounds result meter into stable visual buckets", () => {
		const reporter = new FeedbackReporter();
		const meter = reporter.buildResultMeter({
			currentScenario: {
				tokens: [
					{ status: "named" },
					{ status: "exception" },
					{ status: "unknown" },
				],
			},
			isCurrentComplete: false,
		});

		expect(meter.percent).toBe(67);
		expect(meter.bucket).toBe(50);
		expect(meter.statusText).toContain("흐린 값");
	});
});
