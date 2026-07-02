// @MX:NOTE Step104 source traceability marker for TRUST 5.
export const ERROR_SCOPES = Object.freeze({
	BOOTSTRAP: "bootstrap",
	DESTROY: "destroy",
	INTERACTION: "interaction",
	PROGRESS_SAVE: "progress-save",
});

export function getErrorMessage(error, fallback = "unknown") {
	if (error instanceof Error && error.message) {
		return error.message;
	}
	if (typeof error === "string" && error.length > 0) {
		return error;
	}
	return fallback;
}

export function reportError(scope, error, logger = console) {
	logger?.error?.(`[${scope}]`, error);
	return getErrorMessage(error);
}
