import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

/*
 * The Soft Launch (public/scaffold.html): the frozen first version of the site,
 * plus the introduction window that opens over it on every visit.
 */
const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const win = (page) => page.locator("#intro-win");

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  // The page's placeholder photos come from another host; the tests don't need them.
  await page.route("https://picsum.photos/**", (route) => route.abort());
});

test("scaffold: the introduction opens on every visit and takes focus", async ({ page }) => {
  await page.goto("/scaffold.html");
  await expect(win(page)).toBeVisible();
  await expect(page.locator("#intro-win-title")).toBeFocused();
  await page.reload();
  await expect(win(page)).toBeVisible();
});

test("scaffold: closes with either button, Escape and the backdrop, but not a click inside", async ({ page }) => {
  const closers = [
    () => win(page).locator("[data-intro='close']").first().click(),
    () => win(page).locator("[data-intro='close']").last().click(),
    () => page.keyboard.press("Escape"),
    () => page.mouse.click(4, 4),
  ];
  for (const close of closers) {
    await page.goto("/scaffold.html");
    await page.locator("#intro-win-title").click();
    await expect(win(page)).toBeVisible();
    await close();
    await expect(win(page)).toBeHidden();
  }
});

for (const [saved, theme] of [["day", "light"], ["night", "dark"], ["dark", "dark"]]) {
  test(`scaffold: a saved "${saved}" theme shows as ${theme}, with no axe violations in the window`, async ({ page }) => {
    await page.addInitScript((value) => localStorage.setItem("chibi-theme", value), saved);
    await page.goto("/scaffold.html");
    await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
    const { violations } = await new AxeBuilder({ page }).include("#intro-win").withTags(AXE_TAGS).analyze();
    expect(violations).toEqual([]);
  });
}

for (const [width, height] of [[320, 568], [390, 844], [844, 390], [1280, 800]]) {
  test(`scaffold: the window fits ${width}x${height} and every control can be reached`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/scaffold.html");
    const box = await win(page).boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(width);
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.y + box.height).toBeLessThanOrEqual(height);
    expect(await win(page).evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
    for (const control of await win(page).locator(".intro-win-actions > *").all()) {
      await control.scrollIntoViewIfNeeded();
      await expect(control).toBeInViewport({ ratio: 0.99 });
      expect((await control.boundingBox()).height).toBeGreaterThanOrEqual(44);
    }
  });
}

test("scaffold: the window only fades in when motion is allowed", async ({ page }) => {
  const animation = () => win(page).evaluate((el) => getComputedStyle(el).animationName);
  await page.goto("/scaffold.html");
  expect(await animation()).toBe("none");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  expect(await animation()).toBe("intro-win-in");
});

test("scaffold: minimize leaves a tab that brings the window back", async ({ page }) => {
  await page.goto("/scaffold.html");
  await win(page).locator("[data-intro='minimize']").click();
  await expect(win(page)).toBeHidden();
  await expect(page.locator("#intro-tab")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(win(page)).toBeVisible();
  await expect(page.locator("#intro-tab")).toBeHidden();
});

test("scaffold: maximize opens the joke, and closing it returns to the window", async ({ page }) => {
  await page.goto("/scaffold.html");
  await win(page).locator("[data-intro='maximize']").click();
  await expect(page.locator("#intro-joke")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#intro-joke")).toBeHidden();
  await expect(win(page)).toBeVisible();
  await expect(win(page).locator("[data-intro='maximize']")).toBeFocused();
});
