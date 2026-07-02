import { expect, test } from "playwright/test";

const distUrl = new URL("../../dist/index.html", import.meta.url).href;

async function openFreshTutorial(page) {
	await page.addInitScript(() => window.localStorage.clear());
	await page.goto(distUrl, { waitUntil: "load" });
	await expect(page.locator("#app")).not.toBeEmpty();
}

async function clickData(page, attribute, value) {
	await page.locator(`[${attribute}="${value}"]`).click();
}

async function labelToken(page, tokenId, labelId) {
	await clickData(page, "data-token-id", tokenId);
	await clickData(page, "data-label-id", labelId);
}

async function exceptToken(page, tokenId, reasonId) {
	await clickData(page, "data-token-id", tokenId);
	await clickData(page, "data-reason-id", reasonId);
}

async function completePayment(page) {
	await labelToken(page, "pay-price", "label-monthly-price");
	await labelToken(page, "pay-tax", "label-local-tax");
	await exceptToken(page, "pay-free", "visible-copy");
}

async function completeNotification(page) {
	await labelToken(page, "noti-snooze", "label-snooze-minutes");
	await labelToken(page, "noti-retention", "label-history-days");
	await labelToken(page, "noti-volume", "label-volume-percent");
}

async function completeMap(page) {
	await labelToken(page, "map-home", "label-home-place");
	await labelToken(page, "map-radius", "label-nearby-radius");
	await labelToken(page, "map-starred", "label-saved-list");
}

async function completeMusic(page) {
	await labelToken(page, "music-preview", "label-preview-seconds");
	await exceptToken(page, "music-mood", "visible-copy");
	await labelToken(page, "music-repeat", "label-repeat-count");
}

async function completeAllMissions(page) {
	await completePayment(page);
	await clickData(page, "data-action", "next");
	await completeNotification(page);
	await clickData(page, "data-action", "next");
	await completeMap(page);
	await clickData(page, "data-action", "next");
	await completeMusic(page);
}

async function expectStableScreenshot(page, name) {
	await expect(page).toHaveScreenshot(name, {
		animations: "disabled",
		fullPage: true,
		maxDiffPixelRatio: 0.01,
		threshold: 0.2,
	});
}

test("visual regression: desktop initial tutorial", async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 1100 });
	await openFreshTutorial(page);

	// @MX:NOTE Locks the first-screen layout, card rhythm, and footer placement.
	await expectStableScreenshot(page, "desktop-initial.png");
});

test("visual regression: desktop completed payment", async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 1100 });
	await openFreshTutorial(page);
	await completePayment(page);

	await expectStableScreenshot(page, "desktop-payment-complete.png");
});

test("visual regression: mobile all missions complete", async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await openFreshTutorial(page);
	await completeAllMissions(page);

	await expectStableScreenshot(page, "mobile-all-complete.png");
});
