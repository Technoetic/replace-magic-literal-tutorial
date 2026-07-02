import { describe, expect, it, vi } from "vitest";
import {
	getErrorMessage,
	reportError,
} from "../../src/support/errorReporter.js";

describe("errorReporter", () => {
	it("normalizes Error and string values into stable messages", () => {
		expect(getErrorMessage(new Error("blocked"))).toBe("blocked");
		expect(getErrorMessage("offline")).toBe("offline");
		expect(getErrorMessage(null, "fallback")).toBe("fallback");
	});

	it("reports scoped errors through an injected logger", () => {
		const logger = {
			error: vi.fn(),
		};
		const error = new Error("boom");

		const message = reportError("interaction", error, logger);

		expect(message).toBe("boom");
		expect(logger.error).toHaveBeenCalledWith("[interaction]", error);
	});
});
