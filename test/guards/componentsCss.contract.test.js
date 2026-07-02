import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

const sourceUrl = new URL("../../src/css/components.css", import.meta.url);
const hexColorPattern = /#[0-9a-fA-F]{3,8}\b/g;
const touchTargetPattern = /var\(--touch-target\)/g;

async function readCss() {
	return readFile(sourceUrl, "utf8");
}

describe("components.css contract", () => {
	it("keeps component styling token-driven, touch-friendly, and responsive", async () => {
		const css = await readCss();

		expect(css).toContain(".value-token");
		expect(css).toContain(".label-chip");
		expect(css).toContain(".mission-footer");
		expect(css).toContain("@media (width <= 1199px)");
		expect(css).toContain("@media (width <= 767px)");
		expect(css).not.toMatch(hexColorPattern);

		const touchTargetMatches = css.match(touchTargetPattern) ?? [];
		expect(touchTargetMatches.length).toBeGreaterThanOrEqual(5);
		expect(css).toMatch(
			/\.mission-tab,\s*\.button,\s*\.label-chip,\s*\.value-token\s*\{[\s\S]*?border-radius:\s*var\(--radius-8\);/m,
		);
		expect(css).toMatch(
			/\.mission-tab,\s*\.button,\s*\.label-chip,\s*\.value-token\s*\{[\s\S]*?background:\s*var\(--color-surface-raised\);/m,
		);
		expect(css).toMatch(
			/\.value-token\s*\{[\s\S]*?grid-template-columns:\s*var\(--touch-target\)\s+minmax\(0,\s*1fr\);/m,
		);
		expect(css).toMatch(
			/\.label-chip\s*\{[\s\S]*?grid-template-columns:\s*var\(--touch-target\)\s+minmax\(0,\s*1fr\);/m,
		);
		expect(css).toMatch(
			/\.mission-footer\s*\.feedback-bar\s*\{[\s\S]*?min-height:\s*var\(--touch-target\);[\s\S]*?display:\s*flex;[\s\S]*?white-space:\s*nowrap;/m,
		);
		expect(css).toMatch(/\.mission-footer__meter\s*\{\s*display:\s*none;/m);
	});
});
