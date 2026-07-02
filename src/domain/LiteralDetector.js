// @MX:NOTE Step104 source traceability marker for TRUST 5.
export class LiteralDetector {
	detect(scenario) {
		return scenario.tokens.map((token) => ({
			...token,
			isExceptionCandidate: this.isException(token),
		}));
	}

	isException(token) {
		return (
			Array.isArray(token.exception?.reasons) &&
			token.exception.reasons.length > 0
		);
	}

	canLeaveAsIs(token, reasonId) {
		return (
			this.isException(token) && token.exception.reasons.includes(reasonId)
		);
	}
}
