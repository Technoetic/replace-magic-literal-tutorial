import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, resolve } from "node:path";

const port = Number(process.env.PORT ?? 4174);
const root = resolve("dist");
const types = new Map([
	[".html", "text/html; charset=utf-8"],
	[".js", "text/javascript; charset=utf-8"],
	[".css", "text/css; charset=utf-8"],
	[".svg", "image/svg+xml"],
	[".json", "application/json; charset=utf-8"],
]);

const server = createServer((request, response) => {
	const requestedPath = new URL(request.url ?? "/", `http://localhost:${port}`)
		.pathname;
	const safePath = requestedPath === "/" ? "/index.html" : requestedPath;
	const target = resolve(join(root, safePath));

	if (
		!target.startsWith(root) ||
		!existsSync(target) ||
		statSync(target).isDirectory()
	) {
		response.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
		response.end("Not found");
		return;
	}

	response.writeHead(200, {
		"content-type": types.get(extname(target)) ?? "application/octet-stream",
	});
	createReadStream(target).pipe(response);
});

server.listen(port, () => {
	console.log(`dist preview: http://localhost:${port}`);
});
