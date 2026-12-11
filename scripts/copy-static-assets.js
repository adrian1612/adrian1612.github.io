const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const output = path.join(root, "dist");
const assets = path.join(root, "assets");

if (!fs.existsSync(output)) {
  throw new Error("Vite output directory was not created.");
}

if (!fs.existsSync(assets)) {
  throw new Error("The portfolio assets directory is missing.");
}

// The current portfolio model resolves some images dynamically at runtime,
// so copy the complete asset tree in addition to Vite's statically discovered files.
fs.cpSync(assets, path.join(output, "assets"), {
  recursive: true,
  force: true
});

const adsFile = path.join(root, "app-ads.txt");
if (fs.existsSync(adsFile)) {
  fs.copyFileSync(adsFile, path.join(output, "app-ads.txt"));
}

process.stdout.write("Static portfolio assets copied to dist/.\n");
