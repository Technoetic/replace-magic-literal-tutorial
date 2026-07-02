// @MX:NOTE Step104 source traceability marker for TRUST 5.
import { ERROR_SCOPES, reportError } from "../support/errorReporter.js";

export class LessonEngine {
	#repository;
	#detector;
	#reporter;
	#store;
	#scenarios = [];
	#scenarioById = new Map();
	#scenarioIndexById = new Map();
	#labelsById = new Map();
	#scenarioIndexesById = new Map();
	#snapshot;
	#history = [];
	#lastAction = null;
	#persistQueue = null;

	constructor({ repository, detector, reporter, store }) {
		this.#repository = repository;
		this.#detector = detector;
		this.#reporter = reporter;
		this.#store = store;
	}

	async init(savedProgress = null, loadedScenarios = null) {
		this.#scenarios = loadedScenarios ?? this.#repository.getAllScenarios();
		this.#rebuildIndexes();
		const firstMissionId = this.#scenarios.at(0)?.id ?? "empty";
		this.#snapshot = this.#normalizeSnapshot(savedProgress, firstMissionId);
		this.#lastAction = null;
	}

	selectMission(id) {
		if (!this.#scenarioById.has(id)) {
			return this.getState();
		}

		this.#pushHistory();
		this.#snapshot = {
			...this.#snapshot,
			currentMissionId: id,
			selectedTokenId: null,
		};
		this.#lastAction = { type: "selected" };
		this.#persist();
		return this.getState();
	}

	selectToken(tokenId) {
		const scenario = this.#currentScenario();
		const token = this.#indexesForScenario(scenario).tokenById.get(tokenId);
		if (!token) {
			return this.getState();
		}

		this.#snapshot = {
			...this.#snapshot,
			selectedTokenId: tokenId,
		};
		this.#lastAction = {
			type: "selected",
			tokenContext: token.context,
		};
		this.#persist();
		return this.getState();
	}

	applyLabel(labelId) {
		const scenario = this.#currentScenario();
		const indexes = this.#indexesForScenario(scenario);
		const token = indexes.tokenById.get(this.#snapshot.selectedTokenId);
		const label = indexes.labelById.get(labelId);

		if (!token || !label) {
			this.#lastAction = {
				type: "wrong",
				reason: "먼저 값을 하나 고른 뒤 이름표를 선택하세요.",
			};
			return this.getState();
		}

		this.#pushHistory();

		if (token.role !== label.targetRole) {
			this.#snapshot = {
				...this.#snapshot,
				wrongAttempts: {
					...this.#snapshot.wrongAttempts,
					[token.id]: label.id,
				},
			};
			this.#lastAction = {
				type: "wrong",
				reason: "같아 보이는 값이어도 놓인 자리가 다르면 이름표도 달라집니다.",
			};
			this.#persist();
			return this.getState();
		}

		const appliedLabels = {
			...this.#snapshot.appliedLabels,
			[token.id]: label.id,
		};
		const exceptionMarks = { ...this.#snapshot.exceptionMarks };
		delete exceptionMarks[token.id];

		this.#snapshot = {
			...this.#snapshot,
			appliedLabels,
			exceptionMarks,
			savedLabelIds: this.#appendUnique(this.#snapshot.savedLabelIds, label.id),
			wrongAttempts: {
				...this.#snapshot.wrongAttempts,
				[token.id]: null,
			},
		};
		this.#lastAction = {
			type: this.#isMissionComplete(this.#snapshot, scenario)
				? "complete"
				: "correct",
			tokenValue: token.displayValue,
			labelName: label.displayLabel,
		};
		this.#persist();
		return this.getState();
	}

	markException(reasonId) {
		const scenario = this.#currentScenario();
		const token = this.#indexesForScenario(scenario).tokenById.get(
			this.#snapshot.selectedTokenId,
		);

		if (!token || !this.#detector.canLeaveAsIs(token, reasonId)) {
			this.#lastAction = {
				type: "wrong",
				reason: "이 값은 화면 뒤의 약속으로 쓰이므로 이름표가 필요합니다.",
			};
			return this.getState();
		}

		this.#pushHistory();
		const appliedLabels = { ...this.#snapshot.appliedLabels };
		delete appliedLabels[token.id];

		this.#snapshot = {
			...this.#snapshot,
			appliedLabels,
			exceptionMarks: {
				...this.#snapshot.exceptionMarks,
				[token.id]: reasonId,
			},
		};
		this.#lastAction = {
			type: this.#isMissionComplete(this.#snapshot, scenario)
				? "complete"
				: "exception",
			message: token.exception.message,
		};
		this.#persist();
		return this.getState();
	}

	undo() {
		const previous = this.#history.pop();
		if (!previous) {
			return this.getState();
		}

		this.#snapshot = previous;
		this.#lastAction = { type: "undo" };
		this.#persist();
		return this.getState();
	}

	goNext() {
		const scenario = this.#currentScenario();

		if (!this.#isMissionComplete(this.#snapshot, scenario)) {
			this.#lastAction = {
				type: "hint",
				message: "남은 값을 먼저 이름표나 그대로 두기 판단으로 정리하세요.",
			};
			return this.getState();
		}

		const currentIndex = this.#currentMissionIndex();
		const nextScenario = this.#scenarios.at(currentIndex + 1);
		this.#pushHistory();

		if (!nextScenario) {
			this.#snapshot = {
				...this.#snapshot,
				completedMissionIds: this.#appendUnique(
					this.#snapshot.completedMissionIds,
					scenario.id,
				),
			};
			this.#lastAction = { type: "finished" };
			this.#persist();
			return this.getState();
		}

		this.#snapshot = {
			...this.#snapshot,
			currentMissionId: nextScenario.id,
			selectedTokenId: null,
			completedMissionIds: this.#appendUnique(
				this.#snapshot.completedMissionIds,
				scenario.id,
			),
		};
		this.#lastAction = {
			type: "selected",
			tokenContext: nextScenario.sceneLead,
		};
		this.#persist();
		return this.getState();
	}

	showHint() {
		this.#lastAction = {
			type: "hint",
			message: this.#currentHint(),
		};
		return this.getState();
	}

	reset() {
		const firstMissionId = this.#scenarios.at(0)?.id ?? "empty";
		this.#snapshot = this.#normalizeSnapshot(null, firstMissionId);
		this.#history = [];
		this.#lastAction = { type: "reset" };
		this.#persist();
		return this.getState();
	}

	getState() {
		const baseState = this.#buildPublicState();
		return {
			...baseState,
			feedback: this.#reporter.buildFeedback(baseState),
			resultMeter: this.#reporter.buildResultMeter(baseState),
		};
	}

	#normalizeSnapshot(snapshot, firstMissionId) {
		return {
			currentMissionId: snapshot?.currentMissionId ?? firstMissionId,
			selectedTokenId: snapshot?.selectedTokenId ?? null,
			appliedLabels: snapshot?.appliedLabels ?? {},
			exceptionMarks: snapshot?.exceptionMarks ?? {},
			connections: snapshot?.connections ?? [],
			savedLabelIds: snapshot?.savedLabelIds ?? [],
			completedMissionIds: snapshot?.completedMissionIds ?? [],
			scannedMissionIds: snapshot?.scannedMissionIds ?? [],
			wrongAttempts: snapshot?.wrongAttempts ?? {},
		};
	}

	scanCurrent() {
		this.#snapshot = {
			...this.#snapshot,
			scannedMissionIds: this.#appendUnique(
				this.#snapshot.scannedMissionIds,
				this.#snapshot.currentMissionId,
			),
		};
		this.#lastAction = {
			type: "hint",
			message: "밝아진 값의 주변 문장을 보고 이름표를 골라 보세요.",
		};
		this.#persist();
		return this.getState();
	}

	#buildPublicState() {
		const scenario = this.#currentScenario();
		const currentMissionIndex = this.#currentMissionIndex();
		const scenarioIndexes = this.#indexesForScenario(scenario);
		const completedMissionIds = new Set(this.#snapshot.completedMissionIds);
		const completionByMissionId = new Map();
		const isComplete = (item) => {
			if (completedMissionIds.has(item.id)) {
				return true;
			}
			if (!completionByMissionId.has(item.id)) {
				completionByMissionId.set(
					item.id,
					this.#isMissionComplete(this.#snapshot, item),
				);
			}
			return completionByMissionId.get(item.id);
		};
		const detectedTokens = this.#detector.detect(scenario);
		const tokens = detectedTokens.map((token) =>
			this.#decorateToken(token, scenarioIndexes),
		);
		const publicScenario = {
			...scenario,
			tokens,
		};
		const selectedToken =
			tokens.find((token) => token.id === this.#snapshot.selectedTokenId) ??
			null;

		return {
			missions: this.#scenarios.map((item) => ({
				id: item.id,
				shortTitle: item.shortTitle,
				displayTitle: item.displayTitle,
				isCurrent: item.id === scenario.id,
				isComplete: isComplete(item),
			})),
			currentScenario: publicScenario,
			currentMissionIndex,
			selectedToken,
			selectedTokenId: this.#snapshot.selectedTokenId,
			savedLabels: this.#savedLabels(),
			connections: this.#snapshot.connections,
			currentHint: this.#currentHint(scenario, currentMissionIndex),
			isCurrentComplete: isComplete(scenario),
			allComplete: this.#scenarios.every((item) => isComplete(item)),
			lastAction: this.#lastAction,
		};
	}

	#decorateToken(token, scenarioIndexes) {
		const labelId = this.#snapshot.appliedLabels[token.id];
		const label = scenarioIndexes.labelById.get(labelId) ?? null;
		const exceptionReason = this.#snapshot.exceptionMarks[token.id] ?? null;
		const wrongLabel =
			scenarioIndexes.labelById.get(this.#snapshot.wrongAttempts[token.id]) ??
			null;

		return {
			...token,
			status: this.#tokenStatus(token, label, exceptionReason, wrongLabel),
			appliedLabel: label,
			exceptionReason,
			wrongLabel,
			isSelected: token.id === this.#snapshot.selectedTokenId,
		};
	}

	#tokenStatus(token, label, exceptionReason, wrongLabel) {
		if (label) {
			return "named";
		}
		if (exceptionReason) {
			return "exception";
		}
		if (wrongLabel) {
			return "wrong";
		}
		if (token.id === this.#snapshot.selectedTokenId) {
			return "selected";
		}
		return "unknown";
	}

	#currentScenario() {
		return (
			this.#scenarioById.get(this.#snapshot.currentMissionId) ??
			this.#scenarios.at(0)
		);
	}

	#currentMissionIndex() {
		return this.#scenarioIndexById.get(this.#snapshot.currentMissionId) ?? 0;
	}

	#isMissionComplete(snapshot, scenario) {
		if (!scenario || scenario.tokens.length === 0) {
			return false;
		}
		return scenario.tokens.every((token) =>
			Boolean(
				snapshot.appliedLabels[token.id] || snapshot.exceptionMarks[token.id],
			),
		);
	}

	#savedLabels() {
		return this.#snapshot.savedLabelIds
			.map((id) => this.#labelsById.get(id))
			.filter(Boolean)
			.map((label) => ({
				id: label.id,
				displayLabel: label.displayLabel,
				iconName: label.iconName,
			}));
	}

	#currentHint(scenario = this.#currentScenario(), currentMissionIndex = null) {
		if (!scenario) {
			return "값이 놓인 맥락을 먼저 살펴보세요.";
		}
		const hintIndex = Math.min(
			scenario.hints.length - 1,
			currentMissionIndex ?? this.#currentMissionIndex(),
		);
		return scenario.hints.at(hintIndex) ?? "값이 놓인 맥락을 먼저 살펴보세요.";
	}

	#rebuildIndexes() {
		this.#scenarioById = new Map();
		this.#scenarioIndexById = new Map();
		this.#labelsById = new Map();
		this.#scenarioIndexesById = new Map();

		for (const [index, scenario] of this.#scenarios.entries()) {
			if (!this.#scenarioById.has(scenario.id)) {
				this.#scenarioById.set(scenario.id, scenario);
				this.#scenarioIndexById.set(scenario.id, index);
			}

			const tokenById = new Map();
			for (const token of scenario.tokens) {
				if (!tokenById.has(token.id)) {
					tokenById.set(token.id, token);
				}
			}

			const labelById = new Map();
			for (const label of scenario.labels) {
				if (!labelById.has(label.id)) {
					labelById.set(label.id, label);
				}
				if (!this.#labelsById.has(label.id)) {
					this.#labelsById.set(label.id, label);
				}
			}

			if (!this.#scenarioIndexesById.has(scenario.id)) {
				this.#scenarioIndexesById.set(scenario.id, { tokenById, labelById });
			}
		}
	}

	#indexesForScenario(scenario) {
		return (
			this.#scenarioIndexesById.get(scenario?.id) ?? {
				tokenById: new Map(),
				labelById: new Map(),
			}
		);
	}

	#appendUnique(items, nextItem) {
		return items.includes(nextItem) ? items : [...items, nextItem];
	}

	#pushHistory() {
		this.#history = [
			...this.#history.slice(-8),
			structuredClone(this.#snapshot),
		];
	}

	#persist() {
		const snapshot = structuredClone(this.#snapshot);
		const saveSnapshot = () => this.#saveSnapshot(snapshot);
		let nextPersist;

		if (this.#persistQueue) {
			nextPersist = this.#persistQueue.then(saveSnapshot, saveSnapshot);
		} else {
			nextPersist = saveSnapshot();
		}

		nextPersist = nextPersist.finally(() => {
			if (this.#persistQueue === nextPersist) {
				this.#persistQueue = null;
			}
		});
		this.#persistQueue = nextPersist;
	}

	#saveSnapshot(snapshot) {
		try {
			return Promise.resolve(this.#store.save(snapshot)).catch((error) =>
				reportError(ERROR_SCOPES.PROGRESS_SAVE, error),
			);
		} catch (error) {
			reportError(ERROR_SCOPES.PROGRESS_SAVE, error);
			return Promise.resolve();
		}
	}
}
