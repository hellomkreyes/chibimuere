import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

/* LFG: player select, the co-op screen, the 7-tap easter egg and the no-JS fallback. */

const TAGS = ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"];

async function open(page, theme) {
  await page.addInitScript((mode) => {
    localStorage.setItem("chibi-theme", mode);
    localStorage.setItem("chibi-motion", "off"); // axe reads colours at rest, not mid-fade
    localStorage.setItem("chibi-cookie-peek", "dismissed");
  }, theme);
  await page.goto("/#artsy");
  await page.locator(".lfg").scrollIntoViewIfNeeded(); // sections load as they come near the viewport
  await expect(page.locator(".lfg")).toHaveAttribute("data-section-ready", "");
}

for (const theme of ["night", "day"]) {
  test(`${theme}: press start, pick a slot, co-op screen; no axe violations`, async ({ page }) => {
    await open(page, theme);
    const stage = page.locator("[data-lfg-stage]").first();
    const start = stage.getByRole("button", { name: /press start/i });
    await expect(start).toHaveAttribute("aria-expanded", "false");

    await start.click();
    const pick = stage.getByRole("button", { name: /^P2 · / });
    await expect(pick).toBeFocused();
    let { violations } = await new AxeBuilder({ page }).include(".lfg").withTags(TAGS).analyze();
    expect(violations.map((v) => v.id)).toEqual([]);

    await pick.click();
    await expect(stage.locator(".lfg-vs-players")).toHaveText(/P1 chibi\.muere \+ P2 you/i);
    await expect(stage.getByRole("link", { name: /join my party/i })).toBeFocused();
    ({ violations } = await new AxeBuilder({ page }).include(".lfg").withTags(TAGS).analyze());
    expect(violations.map((v) => v.id)).toEqual([]);
  });
}

test("Back and Esc put the stage back and refocus Press start", async ({ page }) => {
  await open(page, "day");
  const stage = page.locator("[data-lfg-stage]").first();
  const start = stage.getByRole("button", { name: /press start/i });

  await start.click();
  await stage.getByRole("button", { name: "Back" }).click();
  await expect(start).toBeFocused();
  await expect(start).toHaveAttribute("aria-expanded", "false");

  await start.click();
  await page.keyboard.press("Escape");
  await expect(start).toBeFocused();
});

test("only one stage is open at a time", async ({ page }) => {
  await open(page, "night");
  const stages = page.locator("[data-lfg-stage]");
  await stages.nth(0).getByRole("button", { name: /press start/i }).click();
  await stages.nth(1).getByRole("button", { name: /press start/i }).click();
  await expect(stages.nth(0).locator(".lfg-select")).toHaveCount(0);
  await expect(stages.nth(1).locator(".lfg-select")).toHaveCount(1);
});

test("with motion off the countdown holds still", async ({ page }) => {
  await open(page, "night");
  const stage = page.locator("[data-lfg-stage]").first();
  await stage.getByRole("button", { name: /press start/i }).click();
  await stage.getByRole("button", { name: /^P2 · / }).click();
  const count = stage.locator(".lfg-vs-count");
  await expect(count).toHaveText(/9$/);
  await page.waitForTimeout(1300);
  await expect(count).toHaveText(/9$/);
});

test("join my party lands on #contact", async ({ page }) => {
  await open(page, "day");
  const stage = page.locator("[data-lfg-stage]").first();
  await stage.getByRole("button", { name: /press start/i }).click();
  await stage.getByRole("button", { name: /^P2 · / }).click();
  await stage.getByRole("link", { name: /join my party/i }).click();
  await expect(page).toHaveURL(/#contact$/);
  await expect(page.locator("#contact-title")).toBeFocused();
});

test("tapping the title 7 times flips to the other meaning, 7 more flips back", async ({ page }) => {
  await open(page, "night");
  const tap = page.locator(".lfg-tap");
  const kicker = page.locator("[data-lfg-kicker]");
  const before = await kicker.textContent();
  for (let i = 0; i < 7; i++) await tap.click();
  await expect(kicker).toHaveText(/f\*cking go/i);
  for (let i = 0; i < 7; i++) await tap.click();
  await expect(kicker).toHaveText(before);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("every stage shows its slots and a plain link to #contact", async ({ page }) => {
    await page.goto("/");
    const stage = page.locator("[data-lfg-stage]").first();
    await expect(stage.locator(".lfg-slot")).not.toHaveCount(0);
    await expect(stage.getByRole("link", { name: /press start/i })).toHaveAttribute("href", "#contact");
  });
});
