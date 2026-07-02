// @MX:NOTE Step104 source traceability marker for TRUST 5.
import { ElementFactory } from "./components/ElementFactory.js";
import { FeedbackComponent } from "./components/FeedbackComponent.js";
import { FooterComponent } from "./components/FooterComponent.js";
import { HeaderComponent } from "./components/HeaderComponent.js";
import { MeterComponent } from "./components/MeterComponent.js";
import { PanelHeading } from "./components/PanelHeading.js";
import { ProgressRailComponent } from "./components/ProgressRailComponent.js";
import { ScenarioBoardComponent } from "./components/ScenarioBoardComponent.js";
import { TaskPanelComponent } from "./components/TaskPanelComponent.js";
import { WorkbenchComponent } from "./components/WorkbenchComponent.js";

export class Renderer {
	#mount;
	#layout;
	#connectorLayerFactory;
	#html;
	#components;
	#tokenElements = new Map();
	#hasInitialized = false;

	constructor({ mount, layout, connectorLayerFactory, html, components }) {
		this.#mount = mount;
		this.#layout = layout;
		this.#connectorLayerFactory = this.#resolveConnectorLayerFactory(
			connectorLayerFactory,
		);
		this.#html = html ?? new ElementFactory();
		this.#components = components ?? this.#createComponents();
	}

	get root() {
		return this.#mount;
	}

	async init() {
		if (!this.#mount) {
			throw new Error("App mount is missing");
		}
		this.#hasInitialized = true;
	}

	render(state) {
		if (!this.#hasInitialized) {
			return;
		}

		this.#tokenElements.clear();
		this.#mount.replaceChildren(
			this.#createShell([
				this.#components.header.render(state),
				this.#renderGrid(state),
				this.#components.footer.render(state),
			]),
		);
		const board = this.#mount.querySelector(".scenario-board__canvas");
		const connectorLayer = this.#connectorLayerFactory({ root: board });
		if (this.#layout.getBreakpoint() !== "mobile") {
			connectorLayer.renderConnections(state.connections, this.#tokenElements);
		}
	}

	#resolveConnectorLayerFactory(connectorLayerFactory) {
		if (connectorLayerFactory) {
			return connectorLayerFactory;
		}
		throw new Error("Connector layer factory is missing");
	}

	#createComponents() {
		const panelHeading = new PanelHeading({ html: this.#html });
		const meter = new MeterComponent({ html: this.#html });
		const feedback = new FeedbackComponent({ html: this.#html });
		return {
			header: new HeaderComponent({
				html: this.#html,
				progressRail: new ProgressRailComponent({ html: this.#html }),
			}),
			scenarioBoard: new ScenarioBoardComponent({
				html: this.#html,
				panelHeading,
			}),
			taskPanel: new TaskPanelComponent({
				html: this.#html,
				panelHeading,
				meter,
				feedback,
			}),
			workbench: new WorkbenchComponent({
				html: this.#html,
				panelHeading,
			}),
			footer: new FooterComponent({
				html: this.#html,
				meter,
				feedback,
			}),
		};
	}

	#createShell(children) {
		const shell = this.#html.element("div", {
			className: "app-shell",
			attributes: {
				"data-breakpoint": this.#layout.getBreakpoint(),
			},
		});
		shell.append(...children);
		return shell;
	}

	#renderGrid(state) {
		const grid = this.#html.element("main", { className: "mission-grid" });
		grid.append(
			this.#components.scenarioBoard.render(state, this.#tokenElements),
			this.#components.taskPanel.render(state),
			this.#components.workbench.render(state),
		);
		return grid;
	}
}
