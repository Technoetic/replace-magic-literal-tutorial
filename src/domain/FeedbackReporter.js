// @MX:NOTE Step104 source traceability marker for TRUST 5.
export class FeedbackReporter {
	buildFeedback(state) {
		const action = state.lastAction;

		if (!action) {
			return {
				tone: "idle",
				title: "값을 하나 선택하세요",
				message: "정체가 흐린 값을 고른 뒤 어울리는 이름표를 붙여 보세요.",
			};
		}

		const feedbackByType = {
			selected: () => ({
				tone: "focus",
				title: "이 값의 주변을 살펴보세요",
				message:
					action.tokenContext ??
					"값이 놓인 화면 맥락이 이름을 고르는 단서입니다.",
			}),
			correct: () => ({
				tone: "success",
				title: "의미가 살아났어요",
				message: `${action.tokenValue} 값이 "${action.labelName}" 이름표를 얻었습니다.`,
			}),
			exception: () => ({
				tone: "success",
				title: "그대로 두는 판단도 이름 있는 선택입니다",
				message:
					action.message ??
					"사람에게 직접 보이는 짧은 문구는 그대로 두어도 좋습니다.",
			}),
			wrong: () => ({
				tone: "warn",
				title: "이름표가 아직 어긋납니다",
				message:
					action.reason ?? "값이 놓인 자리와 이름표의 역할을 다시 맞춰 보세요.",
			}),
			complete: () => ({
				tone: "success",
				title: "이 화면의 값들이 정리됐습니다",
				message: "이제 다음 앱 화면으로 넘어갈 수 있습니다.",
			}),
			finished: () => ({
				tone: "success",
				title: "모든 앱 화면이 맑아졌습니다",
				message: "정체가 흐린 값이 이름을 얻으면 바꾸기 쉬운 약속이 됩니다.",
			}),
			hint: () => ({
				tone: "focus",
				title: "작은 힌트",
				message: action.message ?? state.currentHint,
			}),
			undo: () => ({
				tone: "focus",
				title: "한 단계 되돌렸습니다",
				message: "다른 이름표를 다시 시도해 보세요.",
			}),
			reset: () => ({
				tone: "idle",
				title: "처음 상태로 돌아왔습니다",
				message: "값을 다시 고르고 의미를 살려 보세요.",
			}),
		};

		return (feedbackByType[action.type] ?? feedbackByType.selected)();
	}

	buildResultMeter(state) {
		const total = state.currentScenario.tokens.length;
		const completed = state.currentScenario.tokens.filter(
			(token) => token.status === "named" || token.status === "exception",
		).length;
		const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
		const bucket = this.#toBucket(percent);

		return {
			completed,
			total,
			percent,
			bucket,
			label: `${completed}/${total} 의미 회복`,
			statusText: state.isCurrentComplete
				? "안정적인 화면"
				: "아직 흐린 값이 남음",
		};
	}

	#toBucket(percent) {
		if (percent >= 100) {
			return 100;
		}
		if (percent >= 75) {
			return 75;
		}
		if (percent >= 50) {
			return 50;
		}
		if (percent >= 25) {
			return 25;
		}
		return 0;
	}
}
