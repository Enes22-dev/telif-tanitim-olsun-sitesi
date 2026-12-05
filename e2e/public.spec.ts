import { test, expect, type Page } from "@playwright/test";

const LEGAL = [
  ["KVKK", "/kvkk"],
  ["KGKK", "/kgkk"],
  ["AYDINLATMA METNİ", "/aydinlatma-metni"],
  ["GİZLİLİK POLİTİKASI", "/gizlilik-politikasi"],
  ["ÇEREZ POLİTİKASI", "/cerez-politikasi"],
] as const;

async function expectNoHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overflow, "no horizontal overflow").toBeLessThanOrEqual(1);
}

test.describe("public site", () => {
  test("homepage renders with no horizontal overflow", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expectNoHorizontalOverflow(page);
  });

  test("primary navigation routes correctly", async ({ page, isMobile }) => {
    await page.goto("/");

    if (isMobile) {
      await page.getByRole("button", { name: /menüyü aç/i }).click();
    }

    await page.getByRole("link", { name: "Hakkımızda", exact: true }).click();
    await expect(page).toHaveURL(/\/hakkimizda$/);

    await page.goto("/");
    if (isMobile) {
      await page.getByRole("button", { name: /menüyü aç/i }).click();
    }
    await page
      .getByRole("link", { name: "Rezervasyon Yap", exact: true })
      .first()
      .click();
    await expect(page).toHaveURL(/\/rezervasyon$/);
  });

  test("menu link points at the external QR menu, not a local route", async ({
    page,
    isMobile,
  }) => {
    await page.goto("/");
    if (isMobile) {
      await page.getByRole("button", { name: /menüyü aç/i }).click();
    }
    const menu = page.getByRole("link", { name: "Menü", exact: true }).first();
    await expect(menu).toHaveAttribute("href", /qr\.telif-tanitim\.com\.tr/);
  });

  test("reservation page: phone is a tel: link", async ({ page }) => {
    await page.goto("/rezervasyon");
    const tel = page.locator('a[href^="tel:"]').first();
    await expect(tel).toBeVisible();
    await expect(tel).toHaveAttribute("href", /^tel:\+\d{6,}$/);
    await expectNoHorizontalOverflow(page);
  });

  test("footer legal links resolve", async ({ page }) => {
    for (const [label, path] of LEGAL) {
      await page.goto("/");
      await page.getByRole("contentinfo").getByRole("link", { name: label }).click();
      await expect(page).toHaveURL(new RegExp(`${path}$`));
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    }
  });

  test("logo returns to the homepage", async ({ page }) => {
    await page.goto("/rezervasyon");
    await page.getByRole("link", { name: /ana sayfa/i }).first().click();
    await expect(page).toHaveURL(/\/$/);
  });

  test("unknown route renders the 404 with a working home link", async ({
    page,
  }) => {
    const res = await page.goto("/bilinmeyen-sayfa");
    expect(res?.status()).toBe(404);
    await page.getByRole("link", { name: /ana sayfaya dön/i }).click();
    await expect(page).toHaveURL(/\/$/);
  });

  test("no dead links: every in-page anchor has a real href", async ({
    page,
  }) => {
    for (const path of ["/", "/hakkimizda", "/rezervasyon"]) {
      await page.goto(path);
      const bad = await page.$$eval("a", (as) =>
        as
          .map((a) => a.getAttribute("href"))
          .filter(
            (h) =>
              h === null ||
              h === "" ||
              h === "#" ||
              h?.startsWith("javascript:"),
          ),
      );
      expect(bad, `dead hrefs on ${path}`).toEqual([]);
    }
  });

  test("structured data is present and valid JSON", async ({ page }) => {
    await page.goto("/");
    const json = await page
      .locator('script[type="application/ld+json"]')
      .first()
      .textContent();
    const data = JSON.parse(json ?? "{}");
    expect(data["@type"]).toBe("Restaurant");
    expect(data.address?.["@type"]).toBe("PostalAddress");
  });
});
