// @MX:NOTE Step106 synthetic monitor for the static production dist.
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { performance } from "node:perf_hooks";

const target =
	process.env.MONITOR_URL ?? process.argv[2] ?? "http://127.0.0.1:4174";
const outputPath =
	process.env.MONITOR_OUTPUT ??
	path.join("step_archive", "monitoring-step106", "monitor-result.json");

const thresholds = {
	homeStatus: 200,
	missingStatus: 404,
	homeP95BudgetMs: 800,
	missingBudgetMs: 800,
	minBodyBytes: 30_000,
	maxBodyBytes: 160_000,
};

const checks = [];
const home = await request("/");
const missing = await request("/__monitoring_missing_asset__");

checks.push({
	name: "home status",
	pass: home.status === thresholds.homeStatus,
	actual: home.status,
	expected: thresholds.homeStatus,
});
checks.push({
	name: "home response time",
	pass: home.durationMs <= thresholds.homeP95BudgetMs,
	actual: home.durationMs,
	expected: `<= ${thresholds.homeP95BudgetMs}ms`,
});
checks.push({
	name: "home content type",
	pass: home.contentType.includes("text/html"),
	actual: home.contentType,
	expected: "text/html",
});
checks.push({
	name: "home content marker",
	pass:
		home.body.includes("의미를 잃은 숫자에 이름을") ||
		home.body.includes("의미 잃은 값에 이름을"),
	actual: markerPreview(home.body),
	expected: "tutorial title marker",
});
checks.push({
	name: "home body size",
	pass:
		home.bytes >= thresholds.minBodyBytes &&
		home.bytes <= thresholds.maxBodyBytes,
	actual: home.bytes,
	expected: `${thresholds.minBodyBytes}-${thresholds.maxBodyBytes} bytes`,
});
checks.push({
	name: "missing asset status",
	pass: missing.status === thresholds.missingStatus,
	actual: missing.status,
	expected: thresholds.missingStatus,
});
checks.push({
	name: "missing asset response time",
	pass: missing.durationMs <= thresholds.missingBudgetMs,
	actual: missing.durationMs,
	expected: `<= ${thresholds.missingBudgetMs}ms`,
});

const summary = {
	generatedAt: new Date().toISOString(),
	target,
	thresholds,
	home: redactBody(home),
	missing: redactBody(missing),
	checks,
	pass: checks.every((check) => check.pass),
};

await mkdir(path.dirname(outputPath), { recursive: true });
await writeFile(outputPath, `${JSON.stringify(summary, null, 2)}\n`);

console.log(JSON.stringify(summary, null, 2));

if (!summary.pass) {
	process.exit(1);
}

async function request(route) {
	const url = new URL(route, target).href;
	const startedAt = performance.now();
	const response = await fetch(url, {
		headers: { "user-agent": "replace-magic-literal-monitor/1.0" },
	});
	const body = await response.text();
	const durationMs = Number((performance.now() - startedAt).toFixed(2));
	return {
		url,
		status: response.status,
		contentType: response.headers.get("content-type") ?? "",
		durationMs,
		bytes: Buffer.byteLength(body),
		body,
	};
}

function redactBody(result) {
	return {
		url: result.url,
		status: result.status,
		contentType: result.contentType,
		durationMs: result.durationMs,
		bytes: result.bytes,
	};
}

function markerPreview(body) {
	return body.replace(/\s+/g, " ").slice(0, 120);
}
