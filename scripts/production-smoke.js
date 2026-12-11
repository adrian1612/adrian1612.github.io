const origin = "https://adrian1612.github.io";
const paths = [
  "/",
  "/robots.txt",
  "/sitemap.xml",
  "/assets/js/knockout-3.5.1.js",
  "/assets/js/model.js",
  "/assets/doc/ADRIAN%20JASPIO.pdf",
  "/assets/img/favicon.png",
  "/assets/img/profile.jpg"
];

async function fetchWithRetry(url, attempts = 12) {
  let lastError;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      const response = await fetch(url, { redirect: "follow", cache: "no-store" });
      if (response.ok) return response;
      lastError = new Error(`${response.status} ${response.statusText}`);
    } catch (error) {
      lastError = error;
    }
    if (attempt < attempts) await new Promise((resolve) => setTimeout(resolve, 10_000));
  }
  throw new Error(`Production check failed for ${url}: ${lastError}`);
}

for (const pathname of paths) {
  const response = await fetchWithRetry(new URL(pathname, origin));
  console.log(`OK ${response.status} ${pathname}`);
  if (pathname === "/") {
    const html = await response.text();
    for (const marker of [
      "<title>Adrian Jaspio",
      'rel="canonical"',
      'name="description"',
      'property="og:title"',
      'id="appearance-menu"'
    ]) {
      if (!html.includes(marker)) throw new Error(`Production homepage is missing: ${marker}`);
    }
  } else if (pathname === "/robots.txt") {
    const text = await response.text();
    if (!text.includes("Sitemap: https://adrian1612.github.io/sitemap.xml")) {
      throw new Error("robots.txt does not advertise the sitemap.");
    }
  } else if (pathname === "/sitemap.xml") {
    const text = await response.text();
    if (!text.includes("https://adrian1612.github.io/")) {
      throw new Error("sitemap.xml does not include the canonical homepage.");
    }
  }
}

console.log("Production smoke checks passed.");
