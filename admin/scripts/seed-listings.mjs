/*
  Loads the marketplace listings that are already on the site into the
  editor's database, so she starts with what is there rather than a blank
  page and seven animals to retype.

    node scripts/seed-listings.mjs [--local]

  Safe to run twice: a listing whose id is already in the database is
  updated, not duplicated. Prices typed into the editor are NOT overwritten,
  because the file this reads has no prices in it and the editor is the
  newer source of truth.
*/

import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const source = resolve(here, "../../site/src/content/listings.json");
const local = process.argv.includes("--local");

const listings = JSON.parse(readFileSync(source, "utf8"));
const quote = (value) =>
  value === null || value === undefined
    ? "NULL"
    : `'${String(value).replace(/'/g, "''")}'`;

const statements = listings.map((listing, index) => {
  const image = JSON.stringify(listing.image);
  return `INSERT INTO listings
  (id, category, slug, title, note, breed, size, status, price, price_note,
   image, position, hidden, updated_at)
VALUES (${quote(listing.id)}, ${quote(listing.category)}, ${quote(listing.slug)},
  ${quote(listing.title)}, ${quote(listing.note)}, ${quote(listing.breed ?? "")},
  ${quote(listing.size ?? "")}, ${quote(listing.status)},
  ${listing.price === null || listing.price === undefined ? "NULL" : Number(listing.price)},
  ${quote(listing.priceNote ?? "")}, ${quote(image)}, ${(index + 1) * 10}, 0,
  ${quote(listing.updatedAt || "")})
ON CONFLICT(id) DO UPDATE SET
  category = excluded.category,
  slug = excluded.slug,
  title = excluded.title,
  note = excluded.note,
  breed = excluded.breed,
  size = excluded.size,
  image = excluded.image;`;
});

/**
 * Runs a wrangler command.
 *
 * Wrangler's entry point is handed straight to Node rather than going
 * through npx. On Windows npx is a .cmd file, which cannot be started
 * without a shell, and putting a block of SQL through a shell is a good
 * way to lose a quotation mark.
 */
function wrangler(args) {
  const binary = resolve(
    dirname(fileURLToPath(import.meta.url)),
    "../node_modules/wrangler/bin/wrangler.js",
  );
  execFileSync(process.execPath, [binary, ...args], { stdio: "inherit" });
}

wrangler([
  "d1",
  "execute",
  "akunnama",
  local ? "--local" : "--remote",
  "--command",
  statements.join("\n"),
]);

console.log(`\n  ${listings.length} listings loaded into the editor.\n`);
