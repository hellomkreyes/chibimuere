import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

/*
 * Standalone pieces: self-contained pages in public/ that Vite copies as-is, so
 * they don't share the site's theme, copy or scripts. Each one must load clean,
 * fetch nothing from other hosts, fit a phone, and pass axe in its main states.
 */
const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const axe = async (page) => expect((await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze()).violations).toEqual([]);

async function open(page, path) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  const problems = [];
  page.on("pageerror", (error) => problems.push(error.message));
  page.on("response", (response) => response.status() >= 400 && problems.push(`${response.status()} ${response.url()}`));
  page.on("request", (request) => !/^(http:\/\/localhost|data:|blob:)/.test(request.url()) && problems.push(`outside request: ${request.url()}`));
  await page.goto(path);
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  return problems;
}

test("lasagna: loads clean with no axe violations", async ({ page }) => {
  const problems = await open(page, "/lasagna/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Your phone is a lasagna");
  await axe(page);
  await page.locator("#next").click();
  await expect(page.locator("#count")).toHaveText("2 / 14");
  await page.locator("#easy").click();
  await axe(page);
  expect(problems).toEqual([]);
});

test("readme: loads clean with no axe violations", async ({ page }) => {
  const problems = await open(page, "/readme/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("The Tech Witch's README");
  await axe(page);
  await page.locator("#modeB").click();
  await axe(page);
  if (await page.locator("#plainB").isVisible()) await page.locator("#plainB").click(); // hidden when there is no WebGL: the page is already plain
  await expect(page.locator("html")).toHaveClass(/plain/);
  await axe(page);
  expect(problems).toEqual([]);
});

test("readme: reads without JavaScript", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await context.newPage();
  await page.goto("/readme/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator("#about")).toBeVisible();
  await context.close();
});

test("seven moons: loads clean with no axe violations", async ({ page }) => {
  const problems = await open(page, "/seven-moons/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Seven Moons");
  await expect(page.locator("html")).toHaveClass(/ready/, { timeout: 25_000 });
  await axe(page);
  if (await page.locator("#scenebtn").isVisible()) { // hidden when there is no WebGL 2: the page explains that instead
    await expect(page.locator("#pause")).toHaveAccessibleName("Play"); // reduced motion opens it paused
    await page.locator("#scenebtn").click();
    await axe(page);
    await page.locator("#about").click();
    await axe(page);
    await page.keyboard.press("Escape");
    await expect(page.locator("#aboutbox")).toBeHidden();
  } else {
    await expect(page.locator("#oops")).toBeVisible();
  }
  expect(problems).toEqual([]);
});

test("seven moons: says it needs JavaScript when it is off", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await context.newPage();
  await page.goto("/seven-moons/");
  await expect(page.locator("noscript p")).toBeVisible(); // getByText skips noscript
  await context.close();
});

test("mactan: loads clean with no axe violations", async ({ page }) => {
  const problems = await open(page, "/mactan/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("The Tide at Mactan");
  await axe(page);
  await page.locator("#inks").click();
  await axe(page);
  await page.locator("#open").click();
  await page.locator("#about summary").click();
  await axe(page);
  await page.keyboard.press("Escape");
  await expect(page.locator("#about")).toBeHidden();
  await expect(page.locator("#open")).toBeFocused();
  expect(problems).toEqual([]);
});

test("mactan: scroll drives the pictures, and pause stops it", async ({ page }) => {
  const problems = await open(page, "/mactan/");
  await expect(page.locator("html")).not.toHaveClass(/motion/); // reduced motion opens it as finished prints
  await page.locator("#pause").click();
  await expect(page.locator("html")).toHaveClass(/motion/);
  await page.evaluate(() => {
    const scene = document.getElementById("lapulapu");
    scrollTo(0, scene.getBoundingClientRect().top + scrollY + (scene.offsetHeight - innerHeight) * 0.5);
  });
  await expect(page.locator("#lapulapu .facts .on")).toHaveCount(1);
  await page.locator("#pause").click();
  await expect(page.locator("html")).not.toHaveClass(/motion/);
  await expect(page.locator("#lapulapu .facts li").last()).toBeVisible();
  expect(problems).toEqual([]);
});

test("mactan: reads without JavaScript", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await context.newPage();
  await page.goto("/mactan/");
  await expect(page.getByRole("heading", { name: "His name was Lapulapu." })).toBeVisible();
  await expect(page.locator("#about details")).toBeVisible();
  await context.close();
});

test("calendar: loads clean with no axe violations", async ({ page }) => {
  const problems = await open(page, "/calendar/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("calendar without rulers.");
  await axe(page);
  await page.locator("#view [data-o]").first().click();
  await page.locator("#sheet .now summary").first().click();
  await axe(page);
  await page.keyboard.press("Escape");
  await expect(page.locator("#sheet")).toBeHidden();
  await page.getByRole("button", { name: "Moons and planets" }).click();
  await axe(page);
  await page.keyboard.press("Escape");
  await expect(page.locator("#src")).toBeHidden();
  expect(problems).toEqual([]);
});

test("calendar: says it needs JavaScript when it is off", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await context.newPage();
  await page.goto("/calendar/");
  await expect(page.locator("noscript p")).toBeVisible();
  await context.close();
});

for (const [name, hour] of [["day", 12], ["night", 21]]) {
  test(`exhale: the whole path has no axe violations by ${name}`, async ({ page }) => {
    test.slow(); // four screens, three dialogs and a held affirmation
    await page.clock.setFixedTime(new Date(`2027-01-01T${hour}:00:00`));
    const problems = await open(page, "/exhale/");
    const heading = page.getByRole("heading", { level: 1 });
    await expect(heading).toHaveAccessibleName(/let it go. Follow the breath of the lotus/);
    await expect(page.locator("body")).toHaveClass(/words/, { timeout: 15_000 }); // a line of light passes first
    await page.waitForTimeout(3500);
    await axe(page);
    await page.getByRole("button", { name: "Begin" }).click();
    await expect(page.locator("body")).toHaveClass(hour > 12 ? /night/ : /^(?!.*night)/);
    for (const [question, choice] of [["Where does it feel heavy right now?", "Chest"], ["What feeling consumes you right now?", "Anger"], ["What do your inner waters look like?", "Still"]]) {
      await expect(heading).toHaveAccessibleName(question);
      await page.waitForTimeout(900); // the words fade in
      await axe(page);
      await page.getByRole("button", { name: choice, exact: true }).click();
    }
    await expect(heading).toHaveAccessibleName("Heart chakra");
    await page.getByLabel("Release negative thoughts here").fill("ok");
    await page.waitForTimeout(900);
    await axe(page);
    await page.getByRole("button", { name: "Submit" }).click();
    await expect(page.locator("#affirm")).toHaveText("I can soften without giving in.");
    await expect(page.locator("#mantra")).toBeVisible({ timeout: 10_000 });
    await page.waitForTimeout(900);
    await axe(page);
    for (const [button, title] of [["Practice", "Heart practice"], ["Sounds", "Sounds"], ["Talk to someone", "Someone to talk to"]]) {
      await page.mouse.click(195, 120); // the controls rest after six seconds; a tap brings them back
      await expect(page.locator("body")).not.toHaveClass(/quiet/);
      await page.getByRole("button", { name: button, exact: true }).click();
      await expect(page.getByRole("dialog", { name: title })).toBeVisible();
      await axe(page);
      await page.keyboard.press("Escape");
    }
    expect(problems).toEqual([]);
  });
}

test("exhale: the introduction plays once, and How this works brings it back", async ({ page }) => {
  await page.goto("/exhale/");
  await page.mouse.click(190, 300); // a tap brings the words sooner
  await page.getByRole("button", { name: "Begin" }).click();
  const question = page.getByRole("heading", { name: "Where does it feel heavy right now?" });
  await expect(question).toBeVisible();
  await page.reload();
  await expect(question).toBeVisible();
  await page.getByRole("button", { name: "How this works" }).click();
  await expect(page.getByRole("heading", { name: /Follow the breath/ })).toBeVisible();
});

test("exhale: says it needs JavaScript when it is off", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await context.newPage();
  await page.goto("/exhale/");
  await expect(page.locator("noscript p")).toBeVisible();
  await context.close();
});

test("babaylan: loads clean with no axe violations", async ({ page }) => {
  const problems = await open(page, "/babaylan/");
  await axe(page);
  await page.getByRole("link", { name: "Easy view" }).click();
  await axe(page);
  expect(problems).toEqual([]);
});
