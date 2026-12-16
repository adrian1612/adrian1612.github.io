const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

function loadPortfolioModel() {
  let boundModel;
  const context = {
    Math,
    moment: () => ({ diff: () => 30 }),
    ko: {
      observable: (value) => value,
      applyBindings: (model) => { boundModel = model; }
    }
  };

  vm.runInNewContext(read("assets/js/model.js"), context, {
    filename: "assets/js/model.js"
  });

  assert.ok(boundModel, "model.js should register its view model");
  return boundModel;
}

test("portfolio model initializes with a name and contact channels", () => {
  const { Info } = loadPortfolioModel();

  assert.equal(typeof Info.fullname, "string");
  assert.ok(Info.fullname.trim().length > 0);
  assert.match(Info.Email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/);
  assert.match(Info.website.Link, /^https:\/\//);
});

test("portfolio collections have the expected data shape", () => {
  const { Info } = loadPortfolioModel();

  for (const key of ["social", "education", "workExperience", "skills", "Projects", "nugetPublished"]) {
    assert.ok(Array.isArray(Info[key]), `Info.${key} should be an array`);
    assert.ok(Info[key].length > 0, `Info.${key} should not be empty`);
  }
});

test("technical skills have valid labels", () => {
  const { Info } = loadPortfolioModel();

  for (const skill of Info.skills) {
    assert.ok(skill.Name.trim().length > 0);
  }
});

test("project cards contain images with existing local files", () => {
  const { Info } = loadPortfolioModel();

  for (const project of Info.Projects) {
    assert.ok(project.Title.trim().length > 0);
    assert.ok(project.Description.trim().length > 0);
    assert.ok(project.Imgs.length > 0);

    for (const image of project.Imgs) {
      assert.ok(image.title.trim().length > 0);
      assert.ok(fs.existsSync(path.join(root, image.src)), `Missing project image: ${image.src}`);
    }
  }
});

test("external profile and resource links use HTTPS", () => {
  const { Info } = loadPortfolioModel();
  const links = [
    ...Info.social.map((item) => item.Link),
    Info.website.Link,
    ...Info.nugetPublished.map((item) => item.Link)
  ];

  for (const link of links) {
    assert.match(link, /^https:\/\//, `Expected HTTPS URL: ${link}`);
  }
});

test("project release cards have complete labels and links", () => {
  const { Info } = loadPortfolioModel();

  for (const item of Info.nugetPublished) {
    assert.ok(item.Title.trim().length > 0);
    assert.ok(item.Link.trim().length > 0);
  }

  for (const item of Info.nugetPublished) {
    assert.ok(item.Version.trim().length > 0);
    assert.ok(item.Icon.trim().length > 0);
  }
});

test("carousel interval stays within its configured range", () => {
  const { Info } = loadPortfolioModel();

  for (let index = 0; index < 100; index += 1) {
    const interval = Info.randomInterval();
    assert.ok(Number.isInteger(interval));
    assert.ok(interval >= 1500 && interval <= 5000);
  }
});

test("homepage navigation targets existing section IDs", () => {
  const html = read("index.html");
  const ids = new Set([...html.matchAll(/\bid=["']([^"']+)["']/g)].map((match) => match[1]));
  const hashes = [...html.matchAll(/href=["']#([^"'?]+)["']/g)].map((match) => match[1]);

  assert.ok(ids.has("hero"), "homepage should contain its hero section");
  assert.ok(ids.has("contact"), "homepage should contain its contact section");
  assert.ok(hashes.length > 0, "homepage should expose in-page navigation");

  for (const hash of hashes) {
    assert.ok(ids.has(hash), `Navigation target #${hash} does not exist`);
  }
});

test("homepage local script, stylesheet, image, and document references exist", () => {
  const html = read("index.html");
  const references = [...html.matchAll(/(?:src|href)=["']([^"'#]+)["']/g)]
    .map((match) => match[1])
    .filter((value) => !/^(?:https?:)?\/\//i.test(value))
    .filter((value) => !/^(?:mailto:|tel:|javascript:|data:)/i.test(value));

  for (const reference of references) {
    const pathname = decodeURIComponent(reference.split(/[?#]/, 1)[0]);
    if (!pathname || pathname.startsWith("#")) continue;
    const localPath = pathname.startsWith("/")
      ? path.join(root, pathname.slice(1))
      : path.join(root, pathname);
    assert.ok(fs.existsSync(localPath), `Missing local homepage reference: ${reference}`);
  }
});


test("profile imagery configured in the model exists locally", () => {
  const { Info } = loadPortfolioModel();

  for (const key of ["profile", "banner", "AboutPicture"]) {
    const asset = Info[key];
    assert.ok(typeof asset === "string" && asset.trim(), `Info.${key} should be configured`);
    assert.ok(fs.existsSync(path.join(root, asset)), `Missing profile asset: ${asset}`);
  }
});

test("portfolio model uses unique project names and image paths", () => {
  const { Info } = loadPortfolioModel();
  const projectNames = Info.Projects.map((project) => project.Title);
  const imagePaths = Info.Projects.flatMap((project) => project.Imgs.map((image) => image.src));

  assert.equal(new Set(projectNames).size, projectNames.length, "Project names should be unique");
  assert.equal(new Set(imagePaths).size, imagePaths.length, "Project image paths should be unique");
});

test("social and published resource URLs are valid secure URLs", () => {
  const { Info } = loadPortfolioModel();
  const entries = [
    ...Info.social.map((item) => ({ label: item.Name, url: item.Link })),
    ...Info.nugetPublished.map((item) => ({ label: item.Title, url: item.Link }))
  ];

  for (const entry of entries) {
    assert.ok(entry.label.trim(), "Every external link should have a label");
    const url = new URL(entry.url);
    assert.equal(url.protocol, "https:", `${entry.label} should use HTTPS`);
    assert.ok(url.hostname, `${entry.label} should have a hostname`);
  }
});

test("homepage metadata includes search and social sharing essentials", () => {
  const html = read("index.html");

  for (const property of [
    'name="description"',
    'property="og:title"',
    'property="og:description"',
    'property="og:url"',
    'property="og:image"',
    'name="twitter:card"'
  ]) {
    assert.ok(html.includes(property), `Missing metadata: ${property}`);
  }

  assert.match(html, /<title>[^<]+<\/title>/i);
  assert.match(html, /<html lang="en">/i);
});

test("homepage IDs are unique and ARIA controls resolve to existing elements", () => {
  const html = read("index.html");
  const ids = [...html.matchAll(/\bid=["']([^"']+)["']/g)].map((match) => match[1]);
  const counts = new Map();

  for (const id of ids) counts.set(id, (counts.get(id) || 0) + 1);
  const duplicates = [...counts].filter(([, count]) => count > 1).map(([id]) => id);
  assert.deepEqual(duplicates, [], "Static HTML IDs should be unique");

  const ariaControls = [...html.matchAll(/aria-controls=["']([^"']+)["']/g)].map((match) => match[1]);
  for (const id of ariaControls) {
    assert.ok(counts.has(id), `aria-controls references missing ID: ${id}`);
  }
});


test("homepage exposes accessible dark, light, and system theme choices", () => {
  const html = read("index.html");
  const styles = read("src/styles.css");
  const script = read("src/main.js");

  for (const theme of ["dark", "light", "system"]) {
    assert.match(html, new RegExp(`data-theme-choice="${theme}"`));
  }

  assert.match(html, /aria-controls="appearance-menu"/);
  assert.match(html, /id="appearance-menu"/);
  assert.match(html, /localStorage\.getItem\("portfolio-theme"\)/);
  assert.match(styles, /html\[data-theme="light"\]/);
  assert.match(script, /prefers-color-scheme: dark/);
  assert.match(script, /localStorage\.setItem\(themeStorageKey, themePreference\)/);
});


test("photo gallery includes all ten newly added images", () => {
  const html = read("index.html");
  const script = read("src/main.js");
  for (let number = 11; number <= 20; number += 1) {
    const filename = `Image%20%28${number}%29.jpg`;
    assert.ok(html.includes(filename), `Gallery should render ${filename}`);
    assert.ok(fs.existsSync(path.join(root, "assets/img", `Image (${number}).jpg`)), `Missing gallery image ${number}`);
  }
  assert.match(html, /id="gallery"/);
  assert.match(html, /id="gallery-lightbox"/);
  assert.match(script, /ArrowLeft/);
  assert.match(script, /ArrowRight/);
});
