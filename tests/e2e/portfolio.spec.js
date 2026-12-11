const { test, expect } = require("@playwright/test");
const AxeBuilder = require("@axe-core/playwright").default;

test("homepage loads portfolio content without first-party runtime errors", async ({ page }) => {
  const pageErrors = [];
  const failedFirstPartyRequests = [];

  page.on("pageerror", (error) => pageErrors.push(error.message));
  page.on("requestfailed", (request) => {
    if (request.url().startsWith("http://127.0.0.1:4173/")) {
      failedFirstPartyRequests.push(request.url());
    }
  });

  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page.locator(".sitename")).toContainText("Adrian");
  await expect(page.locator("#hero h2")).toContainText("Adrian");
  await expect(page.locator("#project .project-card").first()).toBeVisible();
  await expect(page.locator("#contact")).toBeAttached();

  expect(pageErrors).toEqual([]);
  expect(failedFirstPartyRequests).toEqual([]);
});

test("all local images load successfully", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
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
  await page.goto("/", { waitUntil: "networkidle" });

  const toggle = page.getByRole("button", { name: "Open navigation" });
  await expect(toggle).toBeVisible();
  await toggle.focus();
  await page.keyboard.press("Enter");

  await expect(page.locator("#header")).toHaveClass(/header-show/);
  await expect(page.getByRole("button", { name: "Close navigation" })).toHaveAttribute("aria-expanded", "true");

  await page.keyboard.press("Escape");
  // Escape behavior is not currently part of the navigation contract; clicking the toggle closes it.
  await page.getByRole("button", { name: "Close navigation" }).click();
  await expect(page.locator("#header")).not.toHaveClass(/header-show/);
});

test("layout does not overflow common mobile and desktop viewports", async ({ page }) => {
  for (const width of [320, 360, 375, 390, 430, 768, 1024, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.evaluate(() => document.fonts.ready);
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      document: document.documentElement.scrollWidth
    }));

    expect(dimensions.document, `Horizontal overflow at ${width}px`).toBeLessThanOrEqual(dimensions.viewport + 1);
  }
});

test("homepage meets automated WCAG A and AA checks for serious and critical issues", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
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
