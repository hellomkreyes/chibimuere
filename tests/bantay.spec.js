import { test, expect } from "@playwright/test";

/* The bantay mark: the wax seal in every page's console, the word in the footer. */

for (const path of ["/", "/resume.html", "/404.html", "/scaffold.html", "/babaylan/", "/lasagna/", "/exhale/", "/mactan/", "/readme/", "/seven-moons/"]) {
  test(`${path} prints the seal in the console once`, async ({ page }) => {
    const seals = [];
    page.on("console", (message) => /[\u2801-\u28FF]/.test(message.text()) && seals.push(message.text()));
    await page.goto(path);
    await expect.poll(() => seals.length).toBe(1);
    const rows = seals[0].replace(/^%c/, "").match(/[\u2800-\u28FF]+/g);
    expect(rows).toHaveLength(25);
    expect(rows.every((row) => row.length === 50)).toBe(true);
  });
}

for (const path of ["/", "/resume.html"]) {
  for (const width of [320, 390, 1280]) {
    test(`${path} footer word is centred and clear of the corner buttons at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(path);
      // The home page loads its lower stylesheet (below.css) after first paint, so wait for it before measuring the footer.
      await page.waitForFunction(() => [...document.styleSheets].some((sheet) => sheet.href?.includes("below")));
      const mark = page.getByRole("img", { name: /bantay/i });
      await expect(mark).toHaveCount(1);
      await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
      const box = await mark.boundingBox();
      expect(box.height).toBeCloseTo(16, 0);
      const pageWidth = await page.evaluate(() => document.documentElement.clientWidth);
      expect(Math.abs(box.x + box.width / 2 - pageWidth / 2)).toBeLessThan(2);
      expect(box.x).toBeGreaterThanOrEqual(76); // the corner buttons end 76px from the left edge
      const pause = await page.locator(".site-footer [data-motion-toggle]").boundingBox();
      expect(box.y).toBeGreaterThanOrEqual(pause.y + pause.height);
      const corner = page.locator(".source-fab");
      await expect(corner).toBeVisible();
      if (width < 700) await expect.poll(async () => (await corner.boundingBox()).y).toBeGreaterThanOrEqual(pause.y + pause.height);
    });
  }
}
