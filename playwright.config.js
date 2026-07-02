export default {
	testDir: "./test/e2e",
	timeout: 30_000,
	fullyParallel: true,
	use: {
		headless: true,
		viewport: {
			width: 1440,
			height: 1100,
		},
	},
};
