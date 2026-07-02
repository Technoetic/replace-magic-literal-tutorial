import { expect, test } from "playwright/test";

const distUrl = new URL("../../dist/index.html", import.meta.url).href;

async function openFreshTutorial(page) {
	await page.addInitScript(() => window.localStorage.clear());
	await page.goto(distUrl, { waitUntil: "load" });
	await expect(page.locator("#app")).not.toBeEmpty();
}

test("dist tutorial renders from the generated file", async ({ page }) => {
	await openFreshTutorial(page);

	await expect(page.getByText("동네 멤버십 결제")).toBeVisible();
});

test("learner completes the payment mission and advances", async ({ page }) => {
	await openFreshTutorial(page);

	await page
		.getByRole("button", { name: "화면의 뜻이 흐린 값 밝히기" })
		.click();
	await page.getByRole("button", { name: /가격 값 9\.99/ }).click();
	await page.getByRole("button", { name: /^월 멤버십 가격:/ }).click();

	await expect(page.getByText(/1\/3 의미 회복/).first()).toBeVisible();

	await page.getByRole("button", { name: /세금 값 0\.13/ }).click();
	await page.getByRole("button", { name: /^배달 수수료:/ }).click();
	await expect(
		page
			.getByText("같아 보이는 값이어도 놓인 자리가 다르면 이름표도 달라집니다.")
			.first(),
	).toBeVisible();

	await page.getByRole("button", { name: /^지역 세금 비율:/ }).click();
	await page.getByRole("button", { name: /무료 배지 문구/ }).click();
	await page
		.locator('[data-action="exception"][data-reason-id="visible-copy"]')
		.click();

	await expect(page.getByText(/3\/3 의미 회복/).first()).toBeVisible();
	await expect(page.locator('[data-meter="100"]').first()).toBeVisible();
	await expect(page.locator('[data-action="next"]')).toHaveAttribute(
		"aria-disabled",
		"false",
	);

	await page.getByRole("button", { name: "다음" }).click();
	await expect(page.getByText("메신저 알림 조절")).toBeVisible();
});

test("reset clears saved meaning and returns to the first mission", async ({
	page,
}) => {
	await openFreshTutorial(page);

	await page.getByRole("button", { name: /가격 값 9\.99/ }).click();
	await page.getByRole("button", { name: /^월 멤버십 가격:/ }).click();
	await expect(page.getByText("월 멤버십 가격").last()).toBeVisible();

	await page.getByRole("button", { name: "처음 상태로 돌아가기" }).click();

	await expect(page.getByText("동네 멤버십 결제")).toBeVisible();
	await expect(page.getByText("아직 저장된 이름표가 없습니다.")).toBeVisible();
	await expect(page.getByText(/0\/3 의미 회복/).first()).toBeVisible();
	await expect(page.locator('[data-meter="0"]').first()).toBeVisible();
});
