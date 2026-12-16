const { test, expect } = require("@playwright/test");
const fs = require("node:fs");
const AxeBuilder = require("@axe-core/playwright").default;

test("homepage presents the social-style developer profile", async ({ page }, testInfo) => {
  const errors = [];
  const failedRequests = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("requestfailed", request => {
    if (request.url().startsWith("http://127.0.0.1:4173/")) failedRequests.push(request.url());
  });

  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page.locator(".brand-name")).toContainText("adrian.jaspio");
  await expect(page.locator("#hero h1")).toBeVisible();
  await expect(page.locator(".profile-sidebar")).toBeVisible();
  await expect(page.locator(".profile-tabs a")).toHaveCount(4);
  await expect(page.locator("#work .featured-project h3")).toContainText("Quality Monitoring");
  await expect(page.locator("#work .secondary-project h3")).toContainText("Program Management System");
  await expect(page.locator("#work .scope-list > div")).toHaveCount(3);
  await expect(page.locator("#work .secondary-image")).toHaveCount(0);
  await expect(page.locator("#work img")).toHaveCount(0);
  await expect(page.locator("#contact")).toBeAttached();
  expect(errors).toEqual([]);
  expect(failedRequests).toEqual([]);

  if (testInfo.project.name === "chromium") {
    fs.mkdirSync("test-results/visual-review", { recursive: true });
    await page.screenshot({ path: "test-results/visual-review/desktop-full.png", fullPage: true });
  }
});

test("the profile image loads successfully", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const profileImage = page.locator(".profile-avatar");
  await expect(profileImage).toBeVisible();
  await page.waitForFunction(() => [...document.images].every(image => image.complete), null, { timeout: 15000 });
  const broken = await profileImage.evaluate(image => !image.complete || image.naturalWidth === 0 ? image.getAttribute("src") : null);
  expect(broken).toBeNull();
});

test("mobile navigation supports keyboard interaction and closes after selection", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/", { waitUntil: "networkidle" });
  const toggle = page.getByRole("button", { name: "Open navigation" });
  await expect(toggle).toBeVisible();
  await toggle.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#header")).toHaveClass(/header-show/);
  await expect(page.getByRole("button", { name: "Close navigation" })).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(page.locator("#header")).not.toHaveClass(/header-show/);
  await expect(toggle).toBeFocused();
  await toggle.click();
  await page.locator('#navmenu a[href="#about"]').click();
  await expect(page.locator("#header")).not.toHaveClass(/header-show/);
  await expect(page).toHaveURL(/#about$/);
});

test("layout does not overflow common mobile and desktop widths", async ({ page }, testInfo) => {
  for (const width of [320, 360, 375, 390, 430, 768, 1024, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.locator("#work .featured-project")).toBeVisible();
    const size = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, page: document.documentElement.scrollWidth }));
    expect(size.page, `Horizontal overflow at ${width}px`).toBeLessThanOrEqual(size.viewport + 1);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/", { waitUntil: "networkidle" });
  if (testInfo.project.name === "chromium") {
    fs.mkdirSync("test-results/visual-review", { recursive: true });
    await page.screenshot({ path: "test-results/visual-review/mobile-full.png", fullPage: true });
  }
});

test("homepage meets automated WCAG A and AA checks for serious and critical issues", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const results = await new AxeBuilder({ page }).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();
  const serious = results.violations.filter(item => ["serious","critical"].includes(item.impact));
  expect(serious.map(item => ({ id: item.id, impact: item.impact, nodes: item.nodes.map(node => node.target) }))).toEqual([]);
});

test("experience, skills, and project selections render from the portfolio model", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page.locator("#experience .experience-item")).toHaveCount(5);
  await expect(page.locator("#expertise .skill-chip")).toHaveCount(14);
  await expect(page.locator("#work .work-tile")).toHaveCount(5);
  await expect(page.locator("#about .social-links a")).toHaveCount(3);
});

test("resume download and SEO metadata are available", async ({ page, request }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const href = await page.getByRole("link", { name: /view résumé/i }).getAttribute("href");
  expect(href).toBeTruthy();
  const response = await request.get(new URL(href, page.url()).toString());
  expect(response.ok()).toBeTruthy();
  expect(response.headers()["content-type"]).toContain("application/pdf");
  expect((await response.body()).byteLength).toBeGreaterThan(0);
  await expect(page).toHaveTitle(/Adrian Jaspio.*Developer Profile/);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /portfolio/i);
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", "https://adrian1612.github.io/");
});

test("public portfolio does not expose excluded internal tools or unselected project branding", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page.locator("body")).not.toContainText("SQL Server Backup Tool");
  await expect(page.locator("body")).not.toContainText("IAN Studio");
});


test("theme menu switches, persists, and follows the system preference", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const trigger = page.getByRole("button", { name: /change color theme/i });
  const menu = page.locator("#appearance-menu");

  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await trigger.click();
  await expect(menu).toBeVisible();

  await menu.getByRole("button", { name: /Light Slate/ }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(menu).toBeHidden();
  await expect(page.locator("meta[name='theme-color']")).toHaveAttribute("content", "#f3f6f9");
  expect(await page.evaluate(() => localStorage.getItem("portfolio-theme"))).toBe("light");

  await page.reload({ waitUntil: "networkidle" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

  await page.getByRole("button", { name: /change color theme/i }).click();
  await page.locator("#appearance-menu").getByRole("button", { name: /System/ }).click();
  expect(await page.evaluate(() => localStorage.getItem("portfolio-theme"))).toBe("system");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.emulateMedia({ colorScheme: "light" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});


test("Light Slate theme meets automated WCAG A and AA checks", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /change color theme/i }).click();
  await page.locator("#appearance-menu").getByRole("button", { name: /Light Slate/ }).click();

  const results = await new AxeBuilder({ page }).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();
  const serious = results.violations.filter(item => ["serious","critical"].includes(item.impact));
  expect(serious.map(item => ({ id: item.id, impact: item.impact, nodes: item.nodes.map(node => node.target) }))).toEqual([]);
});


test("photo gallery opens a lightbox and supports navigation and keyboard controls", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const gallery = page.locator("#gallery");
  await expect(gallery.locator(".gallery-item")).toHaveCount(10);
  await gallery.locator('[data-gallery-index="0"]').click();
  const dialog = page.getByRole("dialog", { name: "Photo 11" });
  await expect(dialog).toBeVisible();
  await expect(dialog.locator(".gallery-viewer-image")).toHaveAttribute("alt", "Gallery photo 11");
  await dialog.getByRole("button", { name: "Next photo" }).click();
  await expect(dialog).toContainText("Photo 12 of 20");
  await page.keyboard.press("ArrowRight");
  await expect(dialog).toContainText("Photo 13 of 20");
  await page.keyboard.press("ArrowLeft");
  await expect(dialog).toContainText("Photo 12 of 20");
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
});
