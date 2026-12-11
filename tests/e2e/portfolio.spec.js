const { test, expect } = require("@playwright/test");
const fs = require("node:fs");
const AxeBuilder = require("@axe-core/playwright").default;

async function revealAnimatedSections(page) {
  await page.evaluate(async () => {
    const step = Math.max(400, Math.floor(window.innerHeight * 0.75));
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(700);
  await page.addStyleTag({ content: "[data-aos] { opacity: 1 !important; transform: none !important; visibility: visible !important; }" });
}

test("homepage loads portfolio content without first-party runtime errors", async ({ page }, testInfo) => {
  const pageErrors = [];
  const failedFirstPartyRequests = [];

  page.on("pageerror", (error) => pageErrors.push(error.message));
  page.on("requestfailed", (request) => {
    if (request.url().startsWith("http://127.0.0.1:4173/")) {
      failedFirstPartyRequests.push(request.url());
    }
  });

  await page.goto("/_preview/tailwind-preview.html", { waitUntil: "networkidle" });
  await expect(page.locator("#header .logo .sitename")).toContainText("Adrian");
  await expect(page.locator("#hero h1")).toContainText("Engineering dependable software");
  await expect(page.locator("#project .project-card").first()).toBeVisible();
  await expect(page.locator("#contact")).toBeAttached();

  expect(pageErrors).toEqual([]);
  expect(failedFirstPartyRequests).toEqual([]);

  await revealAnimatedSections(page);
  if (testInfo.project.name === "chromium") {
    fs.mkdirSync("test-results/visual-review", { recursive: true });
    await page.screenshot({ path: "test-results/visual-review/desktop-full.png", fullPage: true });
  }
});

test("all local images load successfully", async ({ page }) => {
  await page.goto("/_preview/tailwind-preview.html", { waitUntil: "networkidle" });
  await page.locator("img").evaluateAll((images) => {
    images.forEach((image) => {
      image.loading = "eager";
      image.removeAttribute("loading");
    });
  });
  await page.waitForFunction(
    () => [...document.images].every((image) => image.complete),
    null,
    { timeout: 15000 }
  );

  const brokenImages = await page.locator("img").evaluateAll((images) =>
    images
      .filter((image) => image.currentSrc.startsWith(window.location.origin))
      .filter((image) => !image.complete || image.naturalWidth === 0)
      .map((image) => image.getAttribute("src"))
  );

  expect(brokenImages).toEqual([]);
});

test("mobile navigation is keyboard-operable and exposes its state", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/_preview/tailwind-preview.html", { waitUntil: "networkidle" });

  const toggle = page.getByRole("button", { name: "Open navigation" });
  await expect(toggle).toBeVisible();
  await toggle.focus();
  await page.keyboard.press("Enter");

  await expect(page.locator("#header")).toHaveClass(/header-show/);
  await expect(page.getByRole("button", { name: "Close navigation" })).toHaveAttribute("aria-expanded", "true");

  await page.keyboard.press("Escape");
  await expect(page.locator("#header")).not.toHaveClass(/header-show/);
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
});

test("layout does not overflow common mobile and desktop viewports", async ({ page }, testInfo) => {
  for (const width of [320, 360, 375, 390, 430, 768, 1024, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/_preview/tailwind-preview.html", { waitUntil: "domcontentloaded" });
    await expect(page.locator("#project .project-card").first()).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      document: document.documentElement.scrollWidth
    }));

    expect(dimensions.document, `Horizontal overflow at ${width}px`).toBeLessThanOrEqual(dimensions.viewport + 1);
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/_preview/tailwind-preview.html", { waitUntil: "networkidle" });
  await expect(page.locator("#project .project-card").first()).toBeVisible();
  await revealAnimatedSections(page);
  if (testInfo.project.name === "chromium") {
    fs.mkdirSync("test-results/visual-review", { recursive: true });
    await page.screenshot({ path: "test-results/visual-review/mobile-full.png", fullPage: true });
  }
});

test("homepage meets automated WCAG A and AA checks for serious and critical issues", async ({ page }) => {
  await page.goto("/_preview/tailwind-preview.html", { waitUntil: "networkidle" });
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();

  const seriousViolations = results.violations.filter((violation) =>
    ["serious", "critical"].includes(violation.impact)
  );

  expect(
    seriousViolations.map((violation) => ({
      id: violation.id,
      impact: violation.impact,
      description: violation.description,
      nodes: violation.nodes.map((node) => node.target)
    }))
  ).toEqual([]);
});


test("mobile navigation closes after selecting a section", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/_preview/tailwind-preview.html", { waitUntil: "networkidle" });

  await page.getByRole("button", { name: "Open navigation" }).click();
  await expect(page.locator("#header")).toHaveClass(/header-show/);
  await page.locator('#navmenu a[href="#about"]').click();
  await expect(page.locator("#header")).not.toHaveClass(/header-show/);
  await expect(page).toHaveURL(/#about$/);
});

test("project carousels advance and return between slides", async ({ page }) => {
  await page.goto("/_preview/tailwind-preview.html", { waitUntil: "networkidle" });

  const carousel = page.locator("#project .project-carousel").first();
  const slides = carousel.locator(".gallery-slide");
  await expect(slides.first()).toHaveClass(/is-active/);
  await carousel.locator("[data-gallery-next]").click();
  await expect(slides.nth(1)).toHaveClass(/is-active/);
  await expect(carousel.locator("[data-gallery-current]")).toHaveText("02");
  await carousel.locator("[data-gallery-prev]").click();
  await expect(slides.first()).toHaveClass(/is-active/);
  await expect(carousel.locator("[data-gallery-current]")).toHaveText("01");
});

test("resume download and local page resources are served successfully", async ({ page, request }) => {
  await page.goto("/_preview/tailwind-preview.html", { waitUntil: "networkidle" });

  const resumeLink = page.getByRole("link", { name: /download resume/i });
  const resumeHref = await resumeLink.getAttribute("href");
  expect(resumeHref).toBeTruthy();

  const response = await request.get(new URL(resumeHref, page.url()).toString());
  expect(response.ok()).toBeTruthy();
  expect(response.headers()["content-type"]).toContain("application/pdf");
  expect((await response.body()).byteLength).toBeGreaterThan(0);
});

test("Knockout-backed portfolio sections render their model data", async ({ page }) => {
  await page.goto("/_preview/tailwind-preview.html", { waitUntil: "networkidle" });

  await expect(page.locator("#skills .tech-badge")).toHaveCount(14);
  await expect(page.locator("#resume .resume-item")).toHaveCount(9);
  await expect(page.locator("#project .project-card")).toHaveCount(6);
  await expect(page.locator("#publish .resource-card")).toHaveCount(1);
  await expect(page.locator("#git .resource-card")).toHaveCount(1);
  await expect(page.locator("#header .social-links a")).toHaveCount(3);
});

test("SEO and social metadata expose the expected canonical portfolio identity", async ({ page }) => {
  await page.goto("/_preview/tailwind-preview.html", { waitUntil: "domcontentloaded" });

  await expect(page).toHaveTitle(/Adrian A\. Jaspio.*\.NET Software Engineer/);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /portfolio/i);
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", "https://adrian1612.github.io/");
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary_large_image");
});
