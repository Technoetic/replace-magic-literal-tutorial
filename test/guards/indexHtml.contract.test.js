import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

const sourceUrl = new URL("../../src/index.html", import.meta.url);
const expectedStylesheets = [
	"css/tokens.css",
	"css/base.css",
	"css/layout.css",
	"css/components.css",
];

async function readHtml() {
	return readFile(sourceUrl, "utf8");
}

function collectAttributeValues(html, tagName, attributeName) {
	const pattern = new RegExp(
		`<${tagName}\\b[^>]*\\b${attributeName}="([^"]+)"[^>]*>`,
		"g",
	);
	return [...html.matchAll(pattern)].map((match) => match[1]);
}

describe("index.html contract", () => {
	it("keeps the entry document local, module-based, and free of inline styles", async () => {
		const html = await readHtml();
		const stylesheetHrefs = collectAttributeValues(html, "link", "href");

		expect(html).toContain('<html lang="ko">');
		expect(html).toContain('<meta name="viewport"');
		expect(html).toContain(
			'<script type="module" src="/src/main.js"></script>',
		);
		expect(html).not.toMatch(/<style\b/i);
		expect(html).not.toMatch(/\sstyle="/i);
		expect(html).not.toMatch(/https?:\/\//i);
		expect(html).toContain('<div id="app"></div>');

		for (const href of expectedStylesheets) {
			expect(stylesheetHrefs).toContain(href);
		}
		expect(stylesheetHrefs).toHaveLength(expectedStylesheets.length);
		expect(new Set(stylesheetHrefs).size).toBe(expectedStylesheets.length);
		expect(stylesheetHrefs.every((href) => !href.startsWith("http"))).toBe(
			true,
		);
		expect(stylesheetHrefs.every((href) => !href.startsWith("/"))).toBe(true);
		expect(html.match(/<script\b[^>]*src="[^"]+"/g)).toHaveLength(1);
	});
});
