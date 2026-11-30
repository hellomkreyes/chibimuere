import { test, expect } from "@playwright/test";

/* Window controls: close, minimize (to the dock) and maximize (the joke) on
   the page windows and the case study Properties windows. */

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("chibi-motion", "off");
    localStorage.setItem("chibi-cookie-peek", "dismissed");
  });
  await page.goto("/");
});

const pics = (page) => page.locator(".pics[data-window]");
const control = (win, action) => win.locator(`[data-win="${action}"]`);

test("every window's controls are named after the window", async ({ page }) => {
  for (const win of await page.locator("[data-window]").all()) {
    const name = await win.getAttribute("data-win-name");
    for (const action of ["Close", "Minimize", "Maximize"]) {
      await expect(win.locator(`[data-win="${action.toLowerCase()}"]`)).toHaveAttribute("aria-label", `${action} ${name}`);
    }
  }
});

test("close leaves a note, and Reopen brings the window back", async ({ page }) => {
  const win = pics(page);
  await win.scrollIntoViewIfNeeded();
  await control(win, "close").click();
  await expect(win).toBeHidden();
  const reopen = page.getByRole("button", { name: "Reopen" });
  await expect(reopen).toBeFocused();
  await reopen.click();
  await expect(win).toBeVisible();
  await expect(page.locator("[data-win-stub]")).toHaveCount(0);
  await expect(control(win, "close")).toBeFocused();
});

test("minimize sends a page window to the dock, and the tab restores it", async ({ page }) => {
  const win = pics(page);
  await win.scrollIntoViewIfNeeded();
  await control(win, "minimize").click();
  await expect(win).toBeHidden();
  const tab = page.locator(".win-dock").getByRole("button", { name: "Restore My Pictures" });
  await expect(tab).toBeVisible();
  await tab.click();
  await expect(win).toBeVisible();
  await expect(page.locator(".win-dock")).toBeHidden();
});

test("a case study window can be minimized and restored from the dock", async ({ page }) => {
  const button = page.locator("[data-case-open]").first();
  await button.scrollIntoViewIfNeeded();
  await button.click();
  const dialog = page.locator(`#${await button.getAttribute("data-case-open")}`);
  await expect(dialog).toBeVisible();
  await control(dialog, "minimize").click();
  await expect(dialog).toBeHidden();
  const tab = page.locator(".win-dock button");
  await expect(tab).toBeFocused();
  await tab.click();
  await expect(dialog).toBeVisible();
  await control(dialog, "close").click();
  await expect(dialog).toBeHidden();
  await expect(button).toBeFocused();
});

test("maximize opens the joke, and it closes", async ({ page }) => {
  const win = pics(page);
  await win.scrollIntoViewIfNeeded();
  await control(win, "maximize").click();
  const joke = page.locator("dialog.win-joke");
  await expect(joke).toBeVisible();
  await expect(joke).toContainText("you like it big, eh?");
  await joke.locator('[data-win="close"]').click();
  await expect(joke).toBeHidden();
  await expect(control(win, "maximize")).toBeFocused();
});

test("phone: the dock lines up beside the </> button without covering it", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const win = pics(page);
  await win.scrollIntoViewIfNeeded();
  await control(win, "minimize").click();
  const fab = page.locator(".source-fab");
  await expect(fab).toBeVisible();
  const dock = await page.locator(".win-dock button").first().boundingBox();
  const box = await fab.boundingBox();
  expect(dock.x).toBeGreaterThanOrEqual(box.x + box.width);
  expect(Math.abs(dock.y + dock.height - (box.y + box.height))).toBeLessThanOrEqual(14);
});

for (const theme of ["day", "night"]) {
  test(`an open case study window has no axe violations (${theme})`, async ({ page }) => {
    await page.evaluate((t) => localStorage.setItem("chibi-theme", t), theme);
    await page.reload();
    const button = page.locator("[data-case-open]").first();
    await button.scrollIntoViewIfNeeded();
    await button.click();
    const id = await button.getAttribute("data-case-open");
    await expect(page.locator(`#${id}`)).toBeVisible();
    const { default: AxeBuilder } = await import("@axe-core/playwright");
    const results = await new AxeBuilder({ page }).include(`#${id}`).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual([]);
  });
}
