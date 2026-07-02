import { afterEach, describe, expect, it, vi } from "vitest";
import { Renderer } from "../../src/ui/Renderer.js";
import { createFakeElement, installFakeDocument } from "../helpers/fakeDom.js";

describe("Renderer", () => {
	let restoreDocument;

	afterEach(() => {
		restoreDocument?.();
		restoreDocument = undefined;
	});

	it("waits for init, renders the shell, and skips connectors on mobile", async () => {
		restoreDocument = installFakeDocument();
		const mount = createFakeElement("div");
		const layout = { getBreakpoint: () => "desktop" };
		const connectorInstances = [];
		class FakeConnectorLayer {
			constructor({ root }) {
				this.root = root;
				this.renderConnections = vi.fn();
				connectorInstances.push(this);
			}
		}
		const components = {
			header: { render: () => createFakeElement("header") },
			scenarioBoard: {
				render: (_state, tokenElements) => {
					const canvas = createFakeElement("section");
					canvas.className = "scenario-board__canvas";
					tokenElements.set("alpha", createFakeElement("button"));
					return canvas;
				},
			},
			taskPanel: { render: () => createFakeElement("aside") },
			workbench: { render: () => createFakeElement("section") },
			footer: { render: () => createFakeElement("footer") },
		};
		const renderer = new Renderer({
			mount,
			layout,
			connectorLayerFactory: ({ root }) => new FakeConnectorLayer({ root }),
			components,
		});

		renderer.render({
			connections: [{ sourceId: "alpha", targetId: "alpha" }],
		});
		expect(mount.children).toHaveLength(0);

		await renderer.init();
		renderer.render({
			connections: [{ sourceId: "alpha", targetId: "alpha" }],
		});

		expect(
			mount.querySelector(".app-shell").getAttribute("data-breakpoint"),
		).toBe("desktop");
		expect(connectorInstances.at(-1).root.className).toBe(
			"scenario-board__canvas",
		);
		expect(connectorInstances.at(-1).renderConnections).toHaveBeenCalledTimes(
			1,
		);

		layout.getBreakpoint = () => "mobile";
		renderer.render({
			connections: [{ sourceId: "alpha", targetId: "alpha" }],
		});
		expect(connectorInstances.at(-1).renderConnections).toHaveBeenCalledTimes(
			0,
		);
	});

	it("requires an explicit connector creation strategy", () => {
		expect(
			() =>
				new Renderer({
					mount: createFakeElement("div"),
					layout: { getBreakpoint: () => "desktop" },
				}),
		).toThrow("Connector layer factory is missing");
	});
});
