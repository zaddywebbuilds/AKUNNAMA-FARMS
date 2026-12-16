/**
 * Post-build check: every internal link resolves to a generated page, and
 * every local image, video and poster referenced in the HTML exists on disk.
 * Run with: npm run check
 */
import { readdirSync, statSync, existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const OUT = resolve("out");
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
  const clean = href.split("#")[0].split("?")[0];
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
    if (href.startsWith("/_next") || href.startsWith("/assets")) continue;
    // Anything with a file extension is a file reference, not a page link.
    if (/\.[a-z0-9]{2,5}($|[?#])/i.test(href)) {
      const filePath = href.split("?")[0].split("#")[0];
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
      if (!url.startsWith("/assets")) continue;
      seenAssets.add(url);
      if (!existsSync(join(OUT, url))) problems.push(`${page}: missing asset -> ${url}`);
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
