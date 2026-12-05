import { test, expect, type Page } from "@playwright/test";

const EMAIL = process.env.SEED_ADMIN_EMAIL ?? "iletisim@telif-tanitim-olsun-sitesi.example";
const PASSWORD = process.env.SEED_ADMIN_PASSWORD ?? "ChangeMe_Local_2026!";

/** Admin cards load collapsed; open every one so its fields are interactable. */
async function expandCards(page: Page) {
  const closed = page.getByRole("button", { name: "Göster" });
  // Wait for the page to render + hydrate. Cards may already be open (their
  // state is remembered in localStorage), so tolerate "no toggles at all".
  await page
    .getByRole("button", { name: /Göster|Gizle/ })
    .first()
    .waitFor({ state: "visible", timeout: 10000 })
    .catch(() => {});
  await page.waitForTimeout(400);
  // Retry-click: before hydration a click is a no-op and the count won't drop.
  for (let i = 0; i < 60; i++) {
    if ((await closed.count()) === 0) return;
    await closed.first().click({ noWaitAfter: true }).catch(() => {});
    await page.waitForTimeout(150);
  }
}

// The admin editors mutate shared singletons; run them on one project, serially,
// so the two device projects don't race each other.
test.describe.configure({ mode: "serial" });

test.describe("admin", () => {
  test.skip(
    ({ isMobile }) => isMobile,
    "admin flows run on the desktop project only",
  );

  test("anonymous /admin redirects to login", async ({ page }) => {
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/login/);
  });

  test("wrong password is rejected", async ({ page }) => {
    await page.goto("/admin/login");
    await page.getByLabel("E-posta").fill(EMAIL);
    await page.getByLabel("Parola").fill("definitely-wrong");
    await page.getByRole("button", { name: /giriş yap/i }).click();
    await expect(page.getByRole("alert")).toBeVisible();
    await expect(page).toHaveURL(/\/admin\/login/);
  });

  test("login then edit a section round-trips to the public site", async ({
    page,
  }) => {
    await page.goto("/admin/login");
    await page.getByLabel("E-posta").fill(EMAIL);
    await page.getByLabel("Parola").fill(PASSWORD);
    await page.getByRole("button", { name: /giriş yap/i }).click();
    await expect(page).toHaveURL(/\/admin$/);

    // Edit the reservation page title and confirm it appears on the public page.
    await page.goto("/admin/rezervasyon");
    await expandCards(page);
    const marker = `E2E ${Date.now()}`;
    const titleInput = page.getByLabel("Başlık").first();
    await titleInput.fill(marker);
    await page
      .locator("form", { has: titleInput })
      .getByRole("button", { name: "Kaydet" })
      .click();
    await expect(page.getByRole("status").first()).toBeVisible();

    await page.goto("/rezervasyon");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(marker);

    // Restore.
    await page.goto("/admin/rezervasyon");
    await expandCards(page);
    const restore = page.getByLabel("Başlık").first();
    await restore.fill("Masanızı Ayırın");
    await page
      .locator("form", { has: restore })
      .getByRole("button", { name: "Kaydet" })
      .click();
    await expect(page.getByRole("status").first()).toBeVisible();
  });

  test("add a homepage section without a CTA, it publishes and shows", async ({
    page,
  }) => {
    await page.goto("/admin/login");
    await page.getByLabel("E-posta").fill(EMAIL);
    await page.getByLabel("Parola").fill(PASSWORD);
    await page.getByRole("button", { name: /giriş yap/i }).click();
    await expect(page).toHaveURL(/\/admin$/);

    await page.goto("/admin/anasayfa");
    await expandCards(page);

    const marker = `E2E bölüm ${Date.now()}`;
    const addForm = page.locator("form", {
      has: page.getByRole("button", { name: "Bölüm ekle" }),
    });
    await addForm.locator('input[name="title"]').fill(marker);
    await addForm
      .locator('textarea[name="bodyHtml"]')
      .fill("Otomatik testte eklenen bölüm.");
    // Leave the CTA checkbox off — this must not trip validation.
    await addForm.getByRole("button", { name: "Bölüm ekle" }).click();

    // No "Lütfen alanları kontrol edin" — the section is created and listed.
    await expect(page.locator("li", { hasText: marker })).toBeVisible();
    await expect(page.getByText("Lütfen alanları kontrol edin.")).toHaveCount(0);

    await page.goto("/");
    await expect(page.getByRole("heading", { name: marker })).toBeVisible();

    // Clean up: delete the section we just added.
    await page.goto("/admin/anasayfa");
    await expandCards(page);
    const row = page.locator("li", { hasText: marker });
    await row.getByRole("button", { name: "Düzenle" }).click();
    await row.getByRole("button", { name: "Bölümü sil" }).click();
    await expect(row).toHaveCount(0);
  });

  test("draft preview shows the banner and can be exited", async ({ page }) => {
    await page.goto("/admin/login");
    await page.getByLabel("E-posta").fill(EMAIL);
    await page.getByLabel("Parola").fill(PASSWORD);
    await page.getByRole("button", { name: /giriş yap/i }).click();
    await expect(page).toHaveURL(/\/admin$/);

    await page.goto("/admin/preview?to=/");
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByText("Önizleme modu")).toBeVisible();

    await page.getByRole("link", { name: "Çıkış" }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByText("Önizleme modu")).toHaveCount(0);
  });

  test("admin pages are noindex", async ({ page }) => {
    await page.goto("/admin/login");
    const robots = page.locator('meta[name="robots"]');
    await expect(robots).toHaveAttribute("content", /noindex/);
  });
});
