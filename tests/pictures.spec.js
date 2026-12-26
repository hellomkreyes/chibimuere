import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

/* My Pictures: select, open, step through, close; and the no-JS links. */

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("chibi-theme", "night");
    localStorage.setItem("chibi-motion", "off"); // axe reads colours at rest, not mid-fade
    localStorage.setItem("chibi-cookie-peek", "dismissed");
  });
  await page.goto("/#artsy");
  await page.locator(".pics").scrollIntoViewIfNeeded(); // sections load as they come near the viewport
  await expect(page.locator(".pics")).toHaveAttribute("data-section-ready", "");
});

test("click selects, a second click opens; Next, axe, and Escape back to the thumbnail", async ({ page }) => {
  const thumbs = page.locator("li:not([hidden]) > [data-pic]");
  const viewer = page.locator("[data-pics-viewer]");
  await expect(page.locator("[data-pics-count]")).toContainText(String(await thumbs.count()));

  await thumbs.nth(1).click();
  await expect(thumbs.nth(1)).toHaveAttribute("aria-current", "true");
  await expect(viewer).toBeHidden();

  await thumbs.nth(1).click();
  await expect(viewer).toBeVisible();
  await expect(viewer).toBeFocused();
  const first = await page.locator("[data-pics-caption]").textContent();

  await page.locator("[data-pics-next]").click();
  await expect(page.locator("[data-pics-caption]")).not.toHaveText(first);
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(violations.map((v) => v.id)).toEqual([]);

  await viewer.press("Escape");
  await expect(viewer).toBeHidden();
  await expect(thumbs.nth(2)).toBeFocused();
});

test("Enter opens a picture, and every thumbnail links to a real file", async ({ page, request }) => {
  const thumb = page.locator("li:not([hidden]) > [data-pic]").first();
  await thumb.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("[data-pics-viewer]")).toBeVisible();

  for (const href of await page.locator("[data-pic]").evaluateAll((links) => links.map((a) => a.getAttribute("href")))) {
    expect((await request.get(href)).status(), href).toBe(200);
  }
});

test("folders filter the grid, and the Recycle Bin is always there but keeps its items to itself", async ({ page }) => {
  const shown = page.locator("li:not([hidden]) > [data-pic]");
  const count = page.locator("[data-pics-count-num]");
  await expect(count).toHaveText("13");
  await expect(page.getByRole("button", { name: "Recycle Bin" })).toBeVisible();
  await expect(page.getByLabel("Show hidden items")).toHaveCount(0);

  // Only two folders: All pictures and the Recycle Bin.
  await expect(page.locator("[data-folder-pick]")).toHaveCount(2);
  await expect(page.getByRole("button", { name: "All pictures" })).toHaveAttribute("aria-pressed", "true");

  await page.getByRole("button", { name: "Recycle Bin" }).click();
  await expect(page.getByRole("button", { name: "Recycle Bin" })).toHaveAttribute("aria-pressed", "true");
  await expect(shown).toHaveCount(4); // the bin's three plus the loose Thumbs.db
  await expect(count).toHaveText("3"); // Thumbs.db is not counted

  await page.getByRole("button", { name: "All pictures" }).click();
  await expect(shown).toHaveCount(13);
});

test("Previous and Next stay inside the open folder", async ({ page }) => {
  await page.getByRole("button", { name: "Recycle Bin" }).click();
  const shown = page.locator("li:not([hidden]) > [data-pic]");
  const total = await shown.count();
  await shown.first().focus();
  await page.keyboard.press("Enter");
  const caption = page.locator("[data-pics-caption]");
  const first = await caption.textContent();
  // Stepping Next once per visible item loops back to where it started: nothing leaks in from All pictures.
  for (let i = 0; i < total; i += 1) await page.locator("[data-pics-next]").click();
  await expect(caption).toHaveText(first);
});

test.describe("on a phone the folder is a carousel", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  const position = (page) => page.locator(".pics-flip-at span").last();
  // The slide in the middle of the strip, by filename.
  const centred = (page) =>
    page.locator("[data-pics-grid]").evaluate((grid) => {
      const box = grid.getBoundingClientRect();
      const x = box.left + box.width / 2;
      const slide = [...grid.querySelectorAll("li:not([hidden])")].find((li) => {
        const r = li.getBoundingClientRect();
        return r.left <= x && r.right >= x;
      });
      return slide?.querySelector(".pics-name").textContent;
    });

  test("one whole picture at a time; Next, Previous and the arrow keys step and wrap; axe", async ({ page }) => {
    const names = await page.locator("li:not([hidden]) .pics-name").allTextContents();
    await expect(position(page)).toHaveText("1 / 13");
    expect(await centred(page)).toBe(names[0]);

    await page.locator(".pics-flip").getByRole("button", { name: "Next" }).click();
    await expect(position(page)).toHaveText("2 / 13");
    expect(await centred(page)).toBe(names[1]);
    await expect(page.locator("li:not([hidden]) .pics-cap").nth(1)).toBeVisible();

    await page.locator("[data-pics-grid]").focus();
    await page.keyboard.press("ArrowLeft");
    await expect(position(page)).toHaveText("1 / 13");

    await page.locator(".pics-flip").getByRole("button", { name: "Previous" }).click();
    await expect(position(page)).toHaveText("13 / 13");
    expect(await centred(page)).toBe(names[12]);

    const { violations } = await new AxeBuilder({ page }).include(".pics").withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    expect(violations.map((v) => v.id)).toEqual([]);
  });

  test("scrolling the strip moves the position, and a tap doesn't open the viewer", async ({ page }) => {
    await page.locator("[data-pics-grid]").evaluate((grid) => grid.scrollTo({ left: grid.querySelector("li:not([hidden])").offsetWidth * 2, behavior: "instant" }));
    await expect(position(page)).toHaveText("3 / 13");
    await page.locator("li:not([hidden]) > [data-pic]").nth(2).tap();
    await page.locator("li:not([hidden]) > [data-pic]").nth(2).tap();
    await expect(page.locator("[data-pics-viewer]")).toBeHidden();
  });

  test("the Recycle Bin starts at its first picture, and widening the window brings the grid back", async ({ page }) => {
    await page.locator(".pics-flip").getByRole("button", { name: "Next" }).click();
    await expect(position(page)).toHaveText("2 / 13");
    await page.getByRole("button", { name: "Recycle Bin" }).click();
    await expect(position(page)).toHaveText("1 / 4");

    await page.setViewportSize({ width: 1024, height: 800 });
    await expect(page.locator(".pics-flip")).toBeHidden();
    await expect(page.locator("[data-pic]").first()).toHaveAttribute("href", /@2x\.webp$/);
  });
});
