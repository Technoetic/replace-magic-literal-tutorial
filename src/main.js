// @MX:NOTE Step104 source traceability marker for TRUST 5.
import "./css/tokens.css";
import "./css/base.css";
import "./css/layout.css";
import "./css/components.css";
import { TutorialApp } from "./app/TutorialApp.js";
import { ScenarioRepository } from "./data/ScenarioRepository.js";
import { FeedbackReporter } from "./domain/FeedbackReporter.js";
import { LessonEngine } from "./domain/LessonEngine.js";
import { LiteralDetector } from "./domain/LiteralDetector.js";
import { ProgressStore } from "./storage/ProgressStore.js";
import { ERROR_SCOPES, reportError } from "./support/errorReporter.js";
import { ConnectorLayer } from "./ui/ConnectorLayer.js";
import { InteractionController } from "./ui/InteractionController.js";
import { LayoutManager } from "./ui/LayoutManager.js";
import { Renderer } from "./ui/Renderer.js";

async function bootstrap() {
	const mount = document.querySelector("#app");
	const repository = new ScenarioRepository();
	const detector = new LiteralDetector();
	const reporter = new FeedbackReporter();
	const store = new ProgressStore();
	const layout = new LayoutManager();
	const engine = new LessonEngine({ repository, detector, reporter, store });
	const renderer = new Renderer({
		mount,
		layout,
		connectorLayerFactory: ({ root }) => new ConnectorLayer({ root }),
	});
	const interactions = new InteractionController({ engine, renderer, store });
	const app = new TutorialApp({
		repository,
		engine,
		renderer,
		interactions,
		layout,
		store,
	});

	await app.init();
	await app.start();

	globalThis.addEventListener("pagehide", () => {
		void app
			.destroy()
			.catch((error) => reportError(ERROR_SCOPES.DESTROY, error));
	});

	return app;
}

bootstrap().catch((error) => {
	document.body.dataset.bootError = reportError(ERROR_SCOPES.BOOTSTRAP, error);
	const mount = document.querySelector("#app");
	if (mount) {
		mount.textContent = "앱을 여는 중 문제가 생겼습니다. 새로고침해 주세요.";
	}
});
