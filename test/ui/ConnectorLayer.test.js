import { afterEach, describe, expect, it } from "vitest";
import { ConnectorLayer } from "../../src/ui/ConnectorLayer.js";
import { createFakeElement, installFakeDocument } from "../helpers/fakeDom.js";

describe("ConnectorLayer", () => {
	let restoreDocument;

	afterEach(() => {
		restoreDocument?.();
		restoreDocument = undefined;
	});

	it("draws connector lines relative to the canvas and clears old layers", () => {
		restoreDocument = installFakeDocument();
		const root = createFakeElement("div");
		root.rect = { left: 10, top: 20, width: 200, height: 120 };
		const layer = new ConnectorLayer({ root });
		const source = createFakeElement("button");
		const target = createFakeElement("button");
		source.rect = { left: 20, top: 30, width: 10, height: 10 };
		target.rect = { left: 60, top: 50, width: 20, height: 20 };
		const tokenElements = new Map([
			["source", source],
			["target", target],
		]);

		layer.renderConnections(
			[{ sourceId: "source", targetId: "target" }],
			tokenElements,
		);

		const svg = root.querySelector(".connector-layer");
		const line = svg.querySelector("line");

		expect(svg.getAttribute("aria-hidden")).toBe("true");
		expect(svg.getAttribute("focusable")).toBe("false");
		expect(line.getAttribute("x1")).toBe("15");
		expect(line.getAttribute("y1")).toBe("15");
		expect(line.getAttribute("x2")).toBe("60");
		expect(line.getAttribute("y2")).toBe("40");

		layer.clear();
		expect(root.querySelector(".connector-layer")).toBe(null);
	});
});
