import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

/* Side-Quest Archive: folder filter, one-open-at-a-time files, the Saved folder,
   the "Save changes?" dialog and the no-JS fallback. */

const TAGS = ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"];

async function open(page, theme) {
  await page.addInitScript((mode) => {
    localStorage.setItem("chibi-theme", mode);
    localStorage.setItem("chibi-motion", "off"); // axe reads colours at rest, not mid-fade
    localStorage.setItem("chibi-cookie-peek", "dismissed");
  }, theme);
  await page.goto("/#artsy");
  await page.locator(".quests").scrollIntoViewIfNeeded(); // sections load as they come near the viewport
  await expect(page.locator(".quests")).toHaveAttribute("data-section-ready", "");
}

for (const theme of ["night", "day"]) {
  test(`${theme}: folders filter the files and one file opens at a time, no axe violations`, async ({ page }) => {
    await open(page, theme);
    const files = page.locator(".quest:not([hidden])");
    const total = await files.count();
    await expect(page.locator("[data-quests-count]")).toHaveText(`${total} of ${total} files`);

    await page.getByRole("button", { name: /\\web/ }).click();
    await expect(page.getByRole("button", { name: /\\web/ })).toHaveAttribute("aria-pressed", "true");
    await expect(files.first()).toHaveAttribute("data-folder", "web");
    const web = await files.count();
    expect(web).toBeLessThan(total);
    await expect(page.locator("[data-quests-count]")).toHaveText(`${web} of ${total} files`);

    await files.nth(0).locator("summary").click();
    await files.nth(1).locator("summary").click();
    await expect(files.nth(1)).toHaveAttribute("open", "");
    await expect(files.nth(0)).not.toHaveAttribute("open", "");

    const { violations } = await new AxeBuilder({ page }).include(".quests").withTags(TAGS).analyze();
    expect(violations.map((v) => v.id)).toEqual([]);
  });
}

test("hidden files never ship", async ({ page }) => {
  await open(page, "night");
  await expect(page.locator(".quest-file", { hasText: "return-from-leave" })).toHaveCount(0);
});

test("the Saved folder shows its empty state and Back returns to all quests", async ({ page }) => {
  await open(page, "night");
  await page.getByRole("button", { name: /^Saved/ }).click();
  await expect(page.locator(".quest:not([hidden])")).toHaveCount(0);
  await expect(page.locator("[data-quests-empty]")).toBeVisible();
  await page.locator("[data-quests-all]").click();
  await expect(page.locator("[data-quests-empty]")).toBeHidden();
  await expect(page.getByRole("button", { name: /^All quests/ })).toBeFocused();
});

test("Save changes? opens, closes with Esc and Not right now, and Join my party lands on #contact", async ({ page }) => {
  await open(page, "day");
  const file = page.locator(".quest").first();
  await file.locator("summary").click();
  const ask = file.getByRole("button", { name: "Help finish this…" });
  const dialog = page.getByRole("dialog", { name: /^Save changes to / });

  await ask.click();
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText(await file.locator(".quest-file").textContent());
  const { violations } = await new AxeBuilder({ page }).include(".quests-dialog").withTags(TAGS).analyze();
  expect(violations.map((v) => v.id)).toEqual([]);

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(ask).toBeFocused();

  await ask.click();
  await dialog.getByRole("button", { name: "Not right now" }).click();
  await expect(dialog).toBeHidden();

  await ask.click();
  await dialog.getByRole("link", { name: "Join my party" }).click();
  await expect(dialog).toBeHidden();
  await expect(page).toHaveURL(/#contact$/);
  await expect(page.locator("#contact-title")).toBeFocused();
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("files still open and link to #contact; no dead controls", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("[data-quests-folders]")).toBeHidden();
    const file = page.locator(".quest").first();
    await file.locator("summary").click();
    await expect(file).toHaveAttribute("open", "");
    await expect(file.getByRole("link", { name: "Help me finish it" })).toHaveAttribute("href", "#contact");
  });
});
