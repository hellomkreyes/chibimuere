import { test, expect, devices } from "@playwright/test";

/* Case studies: a row of cards on wide screens, a swipeable carousel with
   star buttons on phones. Checks structure and behaviour, not the copy. */

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("chibi-theme", "night");
    localStorage.setItem("chibi-motion", "off");
    localStorage.setItem("chibi-cookie-peek", "dismissed");
  });
  await page.goto("/");
  await page.locator(".cases-section").scrollIntoViewIfNeeded();
});

test("every card has a star, the first star is current, and every star is named", async ({ page }) => {
  const slides = page.locator(".cases-section [data-case-slide]");
  const stars = page.locator(".cases-section [data-case-star]");
  const count = await slides.count();
  expect(count).toBeGreaterThan(0);
  await expect(stars).toHaveCount(count);
  await expect(stars.first()).toHaveAttribute("aria-current", "true");
  for (const star of await stars.all()) {
    expect(await star.getAttribute("aria-label")).toBeTruthy();
  }
});

test("each card's button opens its own Properties window, and the window's links are safe", async ({ page }) => {
  const buttons = page.locator(".cases-section [data-case-open]");
  const count = await buttons.count();
  expect(count).toBeGreaterThan(0);
  await expect(page.locator("[data-case-fallback]")).toHaveCount(0);
  for (let i = 0; i < count; i++) {
    const button = buttons.nth(i);
    await button.scrollIntoViewIfNeeded();
    await button.click();
    const dialog = page.locator(`#${await button.getAttribute("data-case-open")}`);
    await expect(dialog).toBeVisible();
    await expect(dialog.locator("h3")).toBeVisible();
    for (const link of await dialog.locator("a").all()) {
      await expect(link).toHaveAttribute("target", "_blank");
      await expect(link).toHaveAttribute("rel", /noopener/);
      expect(await link.getAttribute("href")).toMatch(/^https:\/\//);
    }
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(button).toBeFocused();
  }
});

test("without JS, each card links to the live site instead", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/");
  const links = page.locator(".cases-section [data-case-fallback]");
  expect(await links.count()).toBeGreaterThan(0);
  await expect(page.locator(".cases-section [data-case-open]").first()).toBeHidden();
  await expect(page.locator("[data-win-controls]").first()).toBeHidden();
  await context.close();
});

test("phone: a star scrolls to its card and becomes current", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator(".cases-section .case-pager").scrollIntoViewIfNeeded();
  const stars = page.locator(".cases-section [data-case-star]");
  await expect(stars.first()).toBeVisible();
  await stars.nth(1).click();
  await expect(stars.nth(1)).toHaveAttribute("aria-current", "true");
  await expect(stars.first()).toHaveAttribute("aria-current", "false");
  await expect
    .poll(() => page.locator(".cases-section [data-cases-track]").evaluate((track) => track.scrollLeft))
    .toBeGreaterThan(0);
});

test("phone: swiping the track moves the current star", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const track = page.locator(".cases-section [data-cases-track]");
  await track.evaluate((el) => {
    el.scrollTo({ left: el.scrollWidth, behavior: "instant" });
  });
  const last = page.locator(".cases-section [data-case-star]").last();
  await expect(last).toHaveAttribute("aria-current", "true");
});

test("wide screens show the cards as a grid and hide the stars", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await expect(page.locator(".cases-section [data-case-star]").first()).toBeHidden();
  const columns = await page.locator(".cases-section [data-cases-track]").evaluate(
    (el) => getComputedStyle(el).gridTemplateColumns.split(" ").length,
  );
  expect(columns).toBe(3);
});

/* Project cards: the same carousel on phones, the plain grid from tablet up. */

test("projects: a swipeable row with stars on phones, the grid and no stars on desktop", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const track = page.locator(".portfolio-section [data-cases-track]");
  const stars = page.locator(".portfolio-section [data-case-star]");
  await track.scrollIntoViewIfNeeded();
  const count = await page.locator(".portfolio-section [data-case-slide]").count();
  expect(count).toBeGreaterThan(0);
  await expect(stars).toHaveCount(count);
  await expect(stars.first()).toBeVisible();
  expect(await track.evaluate((el) => getComputedStyle(el).overflowX)).toBe("auto");

  await stars.nth(1).click();
  await expect(stars.nth(1)).toHaveAttribute("aria-current", "true");
  await expect.poll(() => track.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);

  await page.setViewportSize({ width: 1280, height: 900 });
  await expect(stars.first()).toBeHidden();
  expect(await track.evaluate((el) => getComputedStyle(el).display)).toBe("grid");
});

/* Preview images: glazed until hovered or focused; touch screens never see the glaze. */

const glaze = (card) =>
  card.locator(".thumb").evaluate((el) => {
    const foil = getComputedStyle(el, "::after");
    return foil.content === "none" ? "clear" : foil.maskPosition.split(" ")[0] === "100%" ? "wiped" : "glazed";
  });

for (const theme of ["day", "night"]) {
  test(`projects: hover and keyboard focus wipe the glaze off the picture (${theme})`, async ({ page }) => {
    await page.addInitScript((value) => localStorage.setItem("chibi-theme", value), theme);
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
    const card = page.locator(".projects .card").filter({ has: page.locator("[data-glaze]") }).nth(1);
    await card.scrollIntoViewIfNeeded();
    await page.mouse.move(0, 0);
    await expect.poll(() => glaze(card)).toBe("glazed");
    await card.hover();
    await expect.poll(() => glaze(card)).toBe("wiped");
    await page.mouse.move(0, 0);
    await expect.poll(() => glaze(card)).toBe("glazed");
    await card.locator(".card-link").focus();
    await expect.poll(() => glaze(card)).toBe("wiped");
  });
}

test.describe("on a touch screen", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: devices["Pixel 7"].viewport });
  test("projects: the pictures are clear from the start", async ({ page }) => {
    await page.goto("/");
    const card = page.locator(".projects .card").first();
    await card.scrollIntoViewIfNeeded();
    expect(await glaze(card)).toBe("clear");
  });
});

/* Clips: a short recording over the screenshot. The picture always stays underneath. */

const clipCard = (page) => page.locator(".case-card").filter({ has: page.locator("[data-clip]") }).first();

test("clips: with motion off, only the screenshot shows", async ({ page }) => {
  await clipCard(page).scrollIntoViewIfNeeded();
  await clipCard(page).hover();
  await expect(clipCard(page).locator("img")).toBeVisible();
  await expect(page.locator(".shot-clip")).toHaveCount(0);
});

test("clips: play once in view, replay on hover, and go away when motion is paused", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("chibi-motion", "on"));
  await page.goto("/");
  await clipCard(page).locator(".thumb").scrollIntoViewIfNeeded();
  const video = clipCard(page).locator(".shot-clip");
  await expect(video).toHaveCount(1);
  await expect(video).toHaveJSProperty("muted", true);
  await expect(video).toHaveJSProperty("loop", false);
  await expect.poll(() => video.evaluate((el) => el.ended), { timeout: 10_000 }).toBe(true);
  expect(await video.evaluate((el) => el.duration)).toBeLessThan(5);
  await page.mouse.move(0, 0);
  await clipCard(page).hover();
  await expect.poll(() => video.evaluate((el) => el.ended)).toBe(false);
  await page.locator("[data-motion-toggle]:visible").first().click();
  await expect(page.locator(".shot-clip")).toHaveCount(0);
});
