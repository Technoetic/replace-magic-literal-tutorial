import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

const sourceUrl = new URL("../../src/css/layout.css", import.meta.url);
const hexColorPattern = /#[0-9a-fA-F]{3,8}\b/;

async function readCss() {
	return readFile(sourceUrl, "utf8");
}

describe("layout.css contract", () => {
	it("keeps the desktop footer in flow and the responsive grid breakpoints intact", async () => {
		const css = await readCss();

		expect(css).toContain(".mission-footer");
		expect(css).toContain("@media (width <= 1199px)");
		expect(css).toContain("@media (width <= 767px)");
		expect(css).not.toMatch(hexColorPattern);
		expect(css).not.toMatch(/position:\s*fixed;/);

		expect(css).toMatch(
			/\.mission-grid\s*\{[\s\S]*?grid-template-columns:\s*minmax\(var\(--panel-column-min\),\s*1\.05fr\)\s+minmax\(var\(--panel-column-min\),\s*1fr\)\s+minmax\(var\(--panel-column-min\),\s*0\.85fr\);/m,
		);
		expect(css).toMatch(
			/\.mission-footer\s*\{[\s\S]*?display:\s*grid;[\s\S]*?grid-template-columns:\s*auto\s+auto\s+minmax\(0,\s*1fr\)\s+auto;[\s\S]*?width:\s*100%;/m,
		);
		expect(css).toMatch(
			/@media \(width <= 1199px\)\s*\{[\s\S]*?\.mission-grid\s*\{[\s\S]*?grid-template-columns:\s*minmax\(0,\s*1fr\)\s+minmax\(0,\s*1fr\);/m,
		);
		expect(css).toMatch(
			/@media \(width <= 767px\)\s*\{[\s\S]*?\.mission-footer\s*\{[\s\S]*?position:\s*static;[\s\S]*?grid-template-columns:\s*minmax\(0,\s*1fr\)\s+minmax\(0,\s*1fr\);/m,
		);
		expect(css).toMatch(
			/@media \(width <= 767px\)\s*\{[\s\S]*?\.mission-footer__meter,\s*\.mission-footer \.feedback-bar\s*\{[\s\S]*?grid-column:\s*1\s*\/\s*-1;/m,
		);
	});
});
