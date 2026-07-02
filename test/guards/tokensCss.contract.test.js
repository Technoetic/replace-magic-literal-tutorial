import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

const sourceUrl = new URL("../../src/css/tokens.css", import.meta.url);
const requiredTokens = [
	"--color-paper",
	"--color-surface",
	"--color-surface-raised",
	"--color-surface-tint",
	"--color-ink",
	"--color-ink-muted",
	"--color-line",
	"--color-line-strong",
	"--color-accent",
	"--color-accent-dark",
	"--color-accent-soft",
	"--color-accent-sharp",
	"--color-warning",
	"--color-warning-soft",
	"--color-warning-strong",
	"--color-success",
	"--color-success-soft",
	"--color-danger",
	"--color-danger-soft",
	"--color-preview",
	"--color-preview-soft",
	"--color-preview-deep",
	"--space-4",
	"--space-8",
	"--space-12",
	"--space-16",
	"--space-24",
	"--space-32",
	"--space-48",
	"--space-64",
	"--radius-0",
	"--radius-4",
	"--radius-8",
	"--radius-12",
	"--radius-16",
	"--touch-target",
	"--breakpoint-mobile",
	"--breakpoint-tablet",
];

async function readCss() {
	return readFile(sourceUrl, "utf8");
}

describe("tokens.css contract", () => {
	it("keeps the design tokens centralized in :root", async () => {
		const css = await readCss();

		expect(css.trimStart().startsWith(":root")).toBe(true);
		expect(css).not.toContain("@import");
		expect(css).toMatch(/:root\s*\{[\s\S]*\}\s*$/);

		for (const token of requiredTokens) {
			expect(css).toContain(token);
		}

		const hexValues = css.match(/#[0-9a-fA-F]{3,8}\b/g) ?? [];
		expect(hexValues).toHaveLength(22);
		expect(css).toMatch(/--color-paper:\s*#[0-9a-fA-F]{3}(?:[0-9a-fA-F]{3})?;/);
		expect(css).toMatch(
			/--color-surface-raised:\s*#[0-9a-fA-F]{3}(?:[0-9a-fA-F]{3})?;/,
		);
		expect(css).toMatch(
			/--color-accent:\s*#[0-9a-fA-F]{3}(?:[0-9a-fA-F]{3})?;/,
		);
		expect(css).toMatch(
			/--color-danger-soft:\s*#[0-9a-fA-F]{3}(?:[0-9a-fA-F]{3})?;/,
		);
		expect(css).toMatch(/--radius-16:\s*16px;/);
		expect(css).toMatch(/--space-64:\s*64px;/);
		expect(css).toMatch(/--touch-target:\s*44px;/);
	});
});
