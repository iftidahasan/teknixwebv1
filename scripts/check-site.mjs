#!/usr/bin/env node
/**
 * Dependency-free static checks for the TekNix InfoSys website.
 *
 * Run with `npm run check`. This verifies the shipped files only; browser
 * behaviour (focus, layout, axe) is covered separately by the Playwright
 * harness described in WEBSITE_UPGRADE_PLAN.md.
 */

import { execFile } from "node:child_process";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const root = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const run = promisify(execFile);

let checks = 0;
let failures = 0;
let warnings = 0;

function pass(label, detail) {
  checks += 1;
  console.log(`  ok   ${label}${detail ? ` — ${detail}` : ""}`);
}

function fail(label, detail) {
  checks += 1;
  failures += 1;
  console.error(`  FAIL ${label}${detail ? ` — ${detail}` : ""}`);
}

function warn(label, detail) {
  warnings += 1;
  console.warn(`  note ${label}${detail ? ` — ${detail}` : ""}`);
}

function check(label, condition, detail) {
  if (condition) pass(label, detail);
  else fail(label, detail);
}

function collect(regex, text) {
  const found = [];
  for (const match of text.matchAll(regex)) found.push(match);
  return found;
}

function parseAttributes(source) {
  const attributes = new Map();
  const regex = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
  for (const match of source.matchAll(regex)) {
    const name = match[1].toLowerCase();
    const value = match[2] ?? match[3] ?? match[4] ?? "";
    if (!attributes.has(name)) attributes.set(name, value);
  }
  return attributes;
}

function readTag(tagSource) {
  const match = tagSource.match(/^<([a-z][a-z0-9-]*)\b([\s\S]*?)\/?>$/i);
  if (!match) return null;
  return {
    tag: match[1].toLowerCase(),
    attrs: parseAttributes(match[2]),
    source: tagSource,
  };
}

function decodeEntities(value) {
  return value
    .replaceAll("&amp;", "&")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'");
}

function localPath(reference, baseDir) {
  if (!reference) return null;
  const trimmed = reference.trim();
  if (
    trimmed === "" ||
    trimmed.startsWith("#") ||
    trimmed.startsWith("//") ||
    /^(mailto|tel|data|javascript):/i.test(trimmed) ||
    /^https?:/i.test(trimmed)
  ) {
    return null;
  }
  const clean = decodeEntities(trimmed.split(/[?#]/)[0]);
  return path.resolve(baseDir, clean);
}

async function fileExists(filePath) {
  try {
    const info = await stat(filePath);
    return info.isFile();
  } catch {
    return false;
  }
}

function pngSize(buffer) {
  const signature = buffer.subarray(0, 8).toString("hex");
  if (signature !== "89504e470d0a1a0a" || buffer.subarray(12, 16).toString() !== "IHDR") return null;
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
}

async function readOptional(relativePath) {
  try {
    return await readFile(path.join(root, relativePath), "utf8");
  } catch {
    return null;
  }
}

const html = await readFile(path.join(root, "index.html"), "utf8");
const css = await readFile(path.join(root, "assets/css/styles.css"), "utf8");
const js = await readFile(path.join(root, "assets/js/main.js"), "utf8");
const manifestText = await readFile(path.join(root, "assets/brand/site.webmanifest"), "utf8");

const tags = collect(/<[a-z][^>]*>/gi, html).map(([source]) => readTag(source)).filter(Boolean);
const allIds = tags.map((item) => item.attrs.get("id")).filter(Boolean);
const idSet = new Set(allIds);

console.log("TekNix InfoSys — static site checks");
console.log(`Root: ${root}\n`);

/* ---------------------------------------------------------------- document */
console.log("Document and metadata");
check("doctype is HTML5", /^<!doctype html>/i.test(html.trim()));
check("document language is set", /<html\b[^>]*\blang="[a-z-]+"/i.test(html));
check(
  "viewport allows zoom",
  /<meta\s+name="viewport"\s+content="[^"]*width=device-width/i.test(html) &&
    !/user-scalable\s*=\s*no/i.test(html) &&
    !/maximum-scale\s*=\s*1(?:\.0)?\b/i.test(html),
);
const title = html.match(/<title>([\s\S]*?)<\/title>/i)?.[1]?.trim() ?? "";
const description = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i)?.[1] ?? "";
check("title is present and descriptive", title.length >= 20 && title.length <= 65, `${title.length} chars`);
check(
  "meta description is present and sized",
  description.length >= 80 && description.length <= 165,
  `${description.length} chars`,
);
check("theme-color is present", /<meta\s+name="theme-color"/i.test(html) && /<meta\s+name="theme-color"[^>]*\bid="theme-color"/i.test(html));

const og = {
  type: /<meta\s+property="og:type"\s+content="([^"]+)"/i.exec(html)?.[1],
  title: /<meta\s+property="og:title"\s+content="([^"]+)"/i.exec(html)?.[1],
  description: /<meta\s+property="og:description"\s+content="([^"]+)"/i.exec(html)?.[1],
  siteName: /<meta\s+property="og:site_name"\s+content="([^"]+)"/i.exec(html)?.[1],
};
check("Open Graph basics are present", Boolean(og.type && og.title && og.description && og.siteName));
const twitter = {
  card: /<meta\s+name="twitter:card"\s+content="([^"]+)"/i.exec(html)?.[1],
  title: /<meta\s+name="twitter:title"\s+content="([^"]+)"/i.exec(html)?.[1],
  description: /<meta\s+name="twitter:description"\s+content="([^"]+)"/i.exec(html)?.[1],
};
check("Twitter card metadata is present", Boolean(twitter.card && twitter.title && twitter.description));
if (!/<meta\s+property="og:url"/i.test(html)) {
  warn("canonical/og:url not set", "awaiting the confirmed production domain");
}
if (!/<meta\s+property="og:image"/i.test(html)) {
  warn("og:image not set", "no owner-approved social image supplied");
}

/* ------------------------------------------------------------ manifest/icons */
console.log("\nIcons and manifest");
check("favicon link is present", /<link\s+rel="icon"[^>]*href="assets\/brand\/favicon\.svg"/i.test(html));
check("apple-touch-icon link is present", /<link\s+rel="apple-touch-icon"[^>]*href="assets\/brand\/apple-touch-icon\.png"/i.test(html));
check("manifest link is present", /<link\s+rel="manifest"[^>]*href="assets\/brand\/site\.webmanifest"/i.test(html));

let manifest = null;
try {
  manifest = JSON.parse(manifestText);
  pass("manifest is valid JSON");
} catch (error) {
  fail("manifest is valid JSON", error.message);
}
if (manifest) {
  check(
    "manifest has install metadata",
    Boolean(
      manifest.name &&
        manifest.short_name &&
        manifest.display &&
        manifest.start_url &&
        manifest.scope &&
        manifest.theme_color &&
        manifest.background_color,
    ),
  );
  check("manifest maps PNG icons", Array.isArray(manifest.icons) && manifest.icons.length >= 2);
  for (const icon of manifest.icons ?? []) {
    const iconPath = path.resolve(root, "assets/brand", icon.src);
    if (!(await fileExists(iconPath))) {
      fail("manifest icon exists", icon.src);
      continue;
    }
    if (icon.type === "image/png" && icon.sizes !== "any") {
      const size = pngSize(await readFile(iconPath));
      const expected = icon.sizes.split("x").map(Number);
      check(
        `${icon.src} is ${icon.sizes}`,
        size && size.width === expected[0] && size.height === expected[1],
        size ? `${size.width}×${size.height}` : "unreadable PNG",
      );
    } else {
      pass(`${icon.src} exists`);
    }
  }
}
check("apple touch icon exists", await fileExists(path.join(root, "assets/brand/apple-touch-icon.png")));

/* --------------------------------------------------------------- structure */
console.log("\nDocument structure");
check("exactly one main landmark", tags.filter((item) => item.tag === "main").length === 1);
check("exactly one page heading", tags.filter((item) => item.tag === "h1").length === 1);
check("header landmark is present", tags.some((item) => item.tag === "header"));
check("footer landmark is present", tags.some((item) => item.tag === "footer"));
check(
  "skip link targets main",
  /<a\b[^>]*class="skip-link"[^>]*href="#main"/i.test(html) &&
    /<main\b[^>]*\bid="main"[^>]*\btabindex="-1"/i.test(html),
);
check("IDs are unique", idSet.size === allIds.length, `${idSet.size} unique`);
const headings = collect(/<h([1-6])\b[^>]*>/gi, html).map((match) => Number(match[1]));
let headingSkip = null;
for (let index = 1; index < headings.length; index += 1) {
  if (headings[index] > headings[index - 1] + 1) {
    headingSkip = `h${headings[index - 1]} → h${headings[index]}`;
  }
}
check("heading levels do not skip", !headingSkip, headingSkip ?? `${headings.length} headings`);

const anchorProblems = [];
for (const item of tags.filter((entry) => entry.tag === "a")) {
  const href = item.attrs.get("href");
  if (!href || href === "#") continue;
  if (href.startsWith("#")) {
    const target = decodeEntities(href.slice(1));
    if (!idSet.has(target)) anchorProblems.push(href);
  }
}
check("in-page links resolve", anchorProblems.length === 0, anchorProblems.join(", ") || `${idSet.size} targets available`);

const ariaProblems = [];
for (const item of tags) {
  for (const attribute of ["aria-controls", "aria-labelledby", "aria-describedby"]) {
    const value = item.attrs.get(attribute);
    if (!value) continue;
    for (const target of value.split(/\s+/).filter(Boolean)) {
      if (!idSet.has(target)) ariaProblems.push(`${attribute}=${target}`);
    }
  }
}
check("ARIA references resolve", ariaProblems.length === 0, ariaProblems.join(", ") || undefined);

/* ------------------------------------------------------------------ assets */
console.log("\nLocal assets and runtime dependencies");
const assetReferences = [];
for (const item of tags) {
  for (const attribute of ["src", "href"]) {
    const reference = item.attrs.get(attribute);
    if (!reference) continue;
    if (item.tag === "a" && attribute === "href") continue;
    const resolved = localPath(reference, root);
    if (resolved) assetReferences.push({ reference, resolved });
  }
}
const missingAssets = [];
for (const asset of assetReferences) {
  if (!(await fileExists(asset.resolved))) missingAssets.push(asset.reference);
}
check(
  "linked local assets exist",
  missingAssets.length === 0,
  missingAssets.join(", ") || `${assetReferences.length} references`,
);

const fontReferences = collect(/url\(\s*["']?([^"')]+)["']?\s*\)/gi, css)
  .map((match) => match[1])
  .filter((value) => !/^(data|https?):/i.test(value));
const missingFonts = [];
for (const reference of fontReferences) {
  if (!(await fileExists(path.resolve(root, "assets/css", reference)))) missingFonts.push(reference);
}
check("self-hosted font files exist", missingFonts.length === 0, missingFonts.join(", ") || `${fontReferences.length} files`);
check("no CSS @import", !/@import\b/i.test(css));
const licenseFiles = ["inter-OFL.txt", "plus-jakarta-sans-OFL.txt", "jetbrains-mono-OFL.txt"];
check(
  "font licenses are bundled",
  (await Promise.all(licenseFiles.map((name) => fileExists(path.join(root, "assets/fonts/licenses", name))))).every(Boolean),
  `${licenseFiles.length} files`,
);

const remoteReferences = [];
for (const [name, text] of [
  ["index.html", html],
  ["styles.css", css],
  ["main.js", js],
  ["site.webmanifest", manifestText],
]) {
  for (const match of text.matchAll(/https?:\/\/[^\s"'<>)]+/gi)) {
    if (!match[0].startsWith("http://www.w3.org/")) remoteReferences.push(`${name}: ${match[0]}`);
  }
}
check("no runtime CDN or remote asset URLs", remoteReferences.length === 0, remoteReferences.join(", ") || undefined);

/* -------------------------------------------------------------------- a11y */
console.log("\nMarkup accessibility");
const inlineHandlers = [];
for (const item of tags) {
  for (const name of item.attrs.keys()) {
    if (/^on[a-z]+$/.test(name)) inlineHandlers.push(`${item.tag}[${name}]`);
  }
}
check("no inline event handlers", inlineHandlers.length === 0, inlineHandlers.join(", ") || undefined);

const buttonsWithoutType = tags
  .filter((item) => item.tag === "button" && !item.attrs.has("type"))
  .map((item) => item.attrs.get("id") || item.source.slice(0, 50));
check("every button declares a type", buttonsWithoutType.length === 0, buttonsWithoutType.join(", ") || undefined);

const imagesWithoutAlt = tags.filter((item) => item.tag === "img" && !item.attrs.has("alt"));
check("all images have alt attributes", imagesWithoutAlt.length === 0, `${tags.filter((item) => item.tag === "img").length} images`);

const blankLinks = tags.filter(
  (item) =>
    item.tag === "a" &&
    item.attrs.get("target") === "_blank" &&
    !/\b(noopener|noreferrer)\b/i.test(item.attrs.get("rel") ?? ""),
);
check("new-tab links use rel=noopener", blankLinks.length === 0, blankLinks.map((item) => item.attrs.get("href")).join(", ") || undefined);

const labelProblems = [];
const formControls = tags.filter((item) => ["input", "select", "textarea"].includes(item.tag));
for (const control of formControls) {
  if (control.attrs.get("type") === "hidden") continue;
  const id = control.attrs.get("id");
  const labelled =
    (id && new RegExp(`<label\\b[^>]*\\bfor="${id}"`, "i").test(html)) ||
    control.attrs.has("aria-label") ||
    control.attrs.has("aria-labelledby") ||
    control.attrs.has("title");
  if (!labelled) labelProblems.push(control.attrs.get("name") || id || control.source.slice(0, 50));
}
check("form controls have labels", labelProblems.length === 0, labelProblems.join(", ") || `${formControls.length} controls`);

check(
  "modal dialog semantics are present",
  /role="dialog"/i.test(html) && /aria-modal="true"/i.test(html) && /aria-labelledby="modal-title"/i.test(html),
);
check(
  "mobile navigation state is exposed",
  /id="menu-toggle"[^>]*aria-expanded="false"[^>]*aria-controls="mobile-menu"/i.test(html),
);

/* ----------------------------------------------------------------- content */
console.log("\nContent and contact honesty");
check(
  "form has a non-network mail fallback",
  /<form\b[^>]*id="inquiry-form"[^>]*action="mailto:hello@teknixinfosys\.com"[^>]*method="post"[^>]*enctype="text\/plain"/i.test(html),
);
check(
  "form states that nothing is sent",
  /does not send or store your message/i.test(html) && /Nothing has been sent\./i.test(html) && />Not sent</i.test(html),
);
check("page does not call a network API", !/\b(fetch|XMLHttpRequest|axios|navigator\.sendBeacon)\s*\(/.test(js));

const banned = [
  /trusted by/i,
  /testimonial/i,
  /case study/i,
  /99\+/,
  /99\.9/,
  /zero[- ]touch/i,
  /zero friction/i,
  /live sandbox/i,
  /production saas/i,
  /iso certified/i,
  /\baward/i,
  /guaranteed/i,
  /24\/7/,
  /\buptime\b/i,
  /\bsla\b/i,
  /app\.texrp/i,
  /portal\.rentex/i,
  /texrp\.cloud/i,
  /rentex\.io/i,
  /storeconnect\.(app|io|com)/i,
  /whatsapp/i,
  /lorem ipsum/i,
  /example\.com/i,
  /(?:TODO|FIXME|XXX)\b/,
];
const bannedHits = [];
for (const pattern of banned) {
  for (const [name, text] of [
    ["index.html", html],
    ["main.js", js],
  ]) {
    const match = pattern.exec(text);
    if (match) bannedHits.push(`${name}: ${match[0]}`);
  }
}
check("no unverified claims or placeholders", bannedHits.length === 0, bannedHits.join(", ") || undefined);

/* ------------------------------------------------------------------ syntax */
console.log("\nSyntax and file health");
try {
  await run(process.execPath, ["--check", path.join(root, "assets/js/main.js")]);
  pass("main.js parses");
} catch (error) {
  fail("main.js parses", String(error.stderr || error.message).trim());
}

let cssBalance = 0;
let inComment = false;
let quote = null;
for (let index = 0; index < css.length; index += 1) {
  const character = css[index];
  const next = css[index + 1];
  if (inComment) {
    if (character === "*" && next === "/") {
      inComment = false;
      index += 1;
    }
    continue;
  }
  if (quote) {
    if (character === "\\") {
      index += 1;
    } else if (character === quote) {
      quote = null;
    }
    continue;
  }
  if (character === "/" && next === "*") {
    inComment = true;
    index += 1;
  } else if (character === '"' || character === "'") {
    quote = character;
  } else if (character === "{") {
    cssBalance += 1;
  } else if (character === "}") {
    cssBalance -= 1;
    if (cssBalance < 0) break;
  }
}
check("styles.css braces balance", cssBalance === 0, `balance ${cssBalance}`);

const sizes = [
  ["index.html", ".html", 120_000],
  ["assets/css/styles.css", ".css", 120_000],
  ["assets/js/main.js", ".js", 80_000],
  ["assets/fonts/inter-latin.woff2", ".woff2", 90_000],
];
for (const [relativePath, kind, limit] of sizes) {
  const info = await stat(path.join(root, relativePath));
  check(`${relativePath} stays lean`, info.size <= limit, `${(info.size / 1024).toFixed(1)} KiB`);
}
const fontTotal = (
  await Promise.all(
    ["inter-latin.woff2", "plus-jakarta-sans-latin.woff2", "jetbrains-mono-latin.woff2"].map(
      (name) => stat(path.join(root, "assets/fonts", name)),
    ),
  )
).reduce((total, info) => total + info.size, 0);
check("font payload is reasonable", fontTotal < 120_000, `${(fontTotal / 1024).toFixed(1)} KiB`);

const readme = await readOptional("README.md");
if (readme) pass("README is present");
else warn("README is missing", "hand-off notes are recommended");

/* ------------------------------------------------------------------ summary */
console.log("\nWarnings and owner inputs");
warn("contact email and location need owner confirmation", "hello@teknixinfosys.com · Dhaka, Bangladesh");
warn("product status and public URLs need owner confirmation", "TexRP · RenTEX · StoreConnect");
warn("a real form endpoint is optional", "the shipped form prepares a mailto draft only");

console.log(`\n${failures === 0 ? "PASS" : "FAIL"} — ${checks} checks, ${failures} failure(s), ${warnings} warning(s)`);
process.exit(failures === 0 ? 0 : 1);
