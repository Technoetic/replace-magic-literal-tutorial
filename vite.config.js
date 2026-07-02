import { defineConfig } from "vite";

export default defineConfig({
	base: "./",
	build: {
		target: "es2022",
	},
	test: {
		environment: "node",
		globals: false,
		include: ["test/**/*.test.js"],
		exclude: ["node_modules/**", "dist/**", "step_archive/**"],
		// @MX:NOTE Step098 fixes the unit coverage gate in the executable test config.
		coverage: {
			provider: "v8",
			include: ["src/**/*.js"],
			exclude: ["src/main.js"],
			reporter: ["text", "json-summary", "lcov"],
			thresholds: {
				statements: 70,
				branches: 60,
				functions: 70,
				lines: 70,
			},
		},
	},
});
