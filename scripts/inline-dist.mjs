import { readFile, rm, writeFile } from "node:fs/promises";
import { dirname, isAbsolute, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const rootDirectory = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const distDirectory = resolve(rootDirectory, "dist");
const assetsDirectory = resolve(distDirectory, "assets");
const indexPath = resolve(distDirectory, "index.html");
const moduleScriptOpenTag = ["<script", ' type="module">'].join("");
const scriptCloseTag = ["</script", ">"].join("");

const readDistAsset = async (assetPath) => {
	const assetUrl = new URL(assetPath, "https://local.invalid/");
	if (assetUrl.origin !== "https://local.invalid") {
		throw new Error(`Unexpected external asset URL: ${assetPath}`);
	}

	const normalizedPath = assetUrl.pathname.replace(/^\/+/, "");
	if (!normalizedPath.startsWith("assets/")) {
		throw new Error(`Unexpected dist asset path: ${assetPath}`);
	}

	const targetPath = resolve(distDirectory, normalizedPath);
	const safeRelativePath = relative(assetsDirectory, targetPath);
	if (safeRelativePath.startsWith("..") || isAbsolute(safeRelativePath)) {
		throw new Error(`Dist asset path escapes assets directory: ${assetPath}`);
	}

	return readFile(targetPath, "utf8");
};

const html = await readFile(indexPath, "utf8");

const stylesheetMatch = html.match(
	/<link\s+rel="stylesheet"\s+crossorigin\s+href="(?<href>[^"]+)">/,
);
const scriptMatch = html.match(
	/<script\s+type="module"\s+crossorigin\s+src="(?<src>[^"]+)"><\/script>/,
);

if (!stylesheetMatch?.groups?.href || !scriptMatch?.groups?.src) {
	throw new Error("dist/index.html does not contain the expected Vite assets.");
}

const [stylesheet, script] = await Promise.all([
	readDistAsset(stylesheetMatch.groups.href),
	readDistAsset(scriptMatch.groups.src),
]);

const bundledHtml = html
	.replace(stylesheetMatch[0], `<style>\n${stylesheet}\n</style>`)
	.replace(
		scriptMatch[0],
		`${moduleScriptOpenTag}\n${script}\n${scriptCloseTag}`,
	);

await writeFile(indexPath, bundledHtml, "utf8");
await rm(assetsDirectory, { recursive: true, force: true });

console.log("dist/index.html inlined for file:// playback.");
