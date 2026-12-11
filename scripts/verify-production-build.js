const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const dist = path.join(root, "dist");
const requiredFiles = [
  "index.html",
  "robots.txt",
  "sitemap.xml",
  "assets/js/knockout-3.5.1.js",
  "assets/js/model.js",
  "assets/doc/ADRIAN JASPIO.pdf",
  "assets/img/favicon.png",
  "assets/img/profile.jpg"
];

const missing = requiredFiles.filter((file) => !fs.existsSync(path.join(dist, file)));
if (missing.length) {
  console.error("Production build is missing required files:");
  for (const file of missing) console.error(` - ${file}`);
  process.exit(1);
}

const html = fs.readFileSync(path.join(dist, "index.html"), "utf8");
const requiredMarkup = [
  '<html lang="en">',
  '<link rel="canonical" href="https://adrian1612.github.io/">',
  '<meta name="description"',
  'property="og:title"',
  'name="twitter:card"',
  'id="appearance-menu"',
  'data-theme-choice="dark"',
  'data-theme-choice="light"',
  'data-theme-choice="system"'
];
const missingMarkup = requiredMarkup.filter((item) => !html.includes(item));
if (missingMarkup.length) {
  console.error("Production HTML is missing required metadata or UI:");
  for (const item of missingMarkup) console.error(` - ${item}`);
  process.exit(1);
}

console.log("Production build verification passed: required assets, résumé, SEO metadata, and theme controls are present.");
