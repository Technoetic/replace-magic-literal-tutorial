import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

const sourceUrl = new URL("../../src/css/base.css", import.meta.url);
const hexColorPattern = /#[0-9a-fA-F]{3,8}\b/;

async function readCss() {
	return readFile(sourceUrl, "utf8");
}

describe("base.css contract", () => {
	it("keeps the global reset, focus ring, and touch target baseline intact", async () => {
		const css = await readCss();

		expect(css).toContain("box-sizing: border-box;");
		expect(css).toContain("button:focus-visible");
		expect(css).toContain("[tabindex]:focus-visible");
		expect(css).toContain("button {");
		expect(css).toContain("min-height: var(--touch-target);");
		expect(css).toContain("body {");
		expect(css).toContain("min-width: 320px;");
		expect(css).toContain("min-height: 100vh;");
		expect(css).toContain("@media (prefers-reduced-motion: reduce)");
		expect(css).not.toMatch(hexColorPattern);

		expect(css).toMatch(
			/button,\s*input,\s*select,\s*textarea\s*\{[\s\S]*?font:\s*inherit;/m,
		);
		expect(css).toMatch(
			/button:focus-visible,\s*\[tabindex\]:focus-visible\s*\{[\s\S]*?outline:\s*var\(--border-width-active\)\s+solid\s+var\(--color-accent\);/m,
		);
		expect(css).toMatch(
			/@media \(prefers-reduced-motion: reduce\)\s*\{[\s\S]*?transition-duration:\s*1ms;[\s\S]*?animation-iteration-count:\s*1;/m,
		);
	});
});
