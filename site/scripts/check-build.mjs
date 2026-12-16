/**
 * Post-build check: every internal link resolves to a generated page, and
 * every local image, video and poster referenced in the HTML exists on disk.
 * Run with: npm run check
 */
import { readdirSync, statSync, existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const OUT = resolve("out");
// When the site is built for a sub-folder deployment, URLs in the HTML carry
// that prefix while the files on disk do not.
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const strip = (u) => (BASE && u.startsWith(BASE) ? u.slice(BASE.length) || "/" : u);
const html = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (name.endsWith(".html")) html.push(p);
  }
})(OUT);

const problems = [];
const seenLinks = new Set();
const seenAssets = new Set();

const pageExists = (href) => {
  const clean = strip(href.split("#")[0].split("?")[0]);
  if (clean === "/" || clean === "") return existsSync(join(OUT, "index.html"));
  const base = clean.replace(/^\/|\/$/g, "");
  return (
    existsSync(join(OUT, base, "index.html")) || existsSync(join(OUT, `${base}.html`))
  );
};

for (const file of html) {
  const src = readFileSync(file, "utf8");
  const page = file.replace(OUT, "").replace(/\\/g, "/");

  for (const m of src.matchAll(/href="(\/[^"]*)"/g)) {
    const href = m[1];
    const bare = strip(href);
    if (bare.startsWith("/_next") || bare.startsWith("/assets")) continue;
    // Anything with a file extension is a file reference, not a page link.
    if (/\.[a-z0-9]{2,5}($|[?#])/i.test(href)) {
      const filePath = strip(href.split("?")[0].split("#")[0]);
      seenAssets.add(filePath);
      if (!existsSync(join(OUT, filePath)))
        problems.push(`${page}: missing file -> ${filePath}`);
      continue;
    }
    seenLinks.add(href);
    if (!pageExists(href)) problems.push(`${page}: broken link -> ${href}`);
  }

  for (const m of src.matchAll(/(?:src|srcSet|srcset|poster)="([^"]+)"/g)) {
    for (const part of m[1].split(",")) {
      const url = part.trim().split(" ")[0];
      const file = strip(url);
      if (!file.startsWith("/assets")) continue;
      seenAssets.add(file);
      if (!existsSync(join(OUT, file))) problems.push(`${page}: missing asset -> ${url}`);
    }
  }
}

console.log(`Pages checked:   ${html.length}`);
console.log(`Internal links:  ${seenLinks.size}`);
console.log(`Local assets:    ${seenAssets.size}`);

if (problems.length) {
  console.error(`\n${problems.length} problem(s):`);
  for (const p of problems) console.error(" - " + p);
  process.exit(1);
}
console.log("\nNo broken links and no missing assets.");
