/*
  Pulls the marketplace listings from the editor before the site is built.

  The editor is the place the farm changes prices, so the published feed is
  the truth and the copy in the repository is a snapshot of it. Running this
  first means the built HTML carries the current prices, which is what
  Google, WhatsApp link previews and anyone with JavaScript turned off will
  see.

  If the editor cannot be reached the build carries on with the snapshot
  already in the repository. A website that is a few hours out of date is a
  great deal better than a build that fails.

    FEED_URL=https://...workers.dev/feed/listings.json node scripts/sync-listings.mjs
*/

import { writeFileSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const target = resolve(here, "../src/content/listings.json");

const feedUrl = process.env.FEED_URL || "";
if (!feedUrl) {
  console.log("  No FEED_URL set, so the listings in the repository are used.");
  process.exit(0);
}

const KNOWN_STATUSES = new Set([
  "Available",
  "Available on Preorder",
  "Reserved",
  "Sold",
]);
const KNOWN_SLUGS = new Set(["cattle", "goats", "pigs", "rams-and-sheep"]);

/** Refuses anything that would build a broken page. */
function usable(listing) {
  if (!listing || typeof listing !== "object") return false;
  if (typeof listing.id !== "string" || !listing.id) return false;
  if (typeof listing.title !== "string" || !listing.title) return false;
  if (!KNOWN_SLUGS.has(listing.slug)) return false;
  if (!KNOWN_STATUSES.has(listing.status)) return false;
  if (listing.price !== null && !Number.isFinite(listing.price)) return false;
  const image = listing.image;
  if (!image || typeof image !== "object") return false;
  if (image.kind === "library") return typeof image.id === "string" && !!image.id;
  if (image.kind === "upload") {
    return (
      typeof image.url === "string" &&
      image.url.startsWith("https://") &&
      Number.isFinite(image.w) &&
      Number.isFinite(image.h)
    );
  }
  return false;
}

try {
  const response = await fetch(feedUrl, {
    headers: { accept: "application/json" },
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error(`the editor answered ${response.status}`);

  const data = await response.json();
  const listings = Array.isArray(data.listings) ? data.listings : [];
  const good = listings.filter(usable);
  const dropped = listings.length - good.length;

  if (!good.length) {
    console.log(
      "  The editor returned no usable listings, so the repository copy is used.",
    );
    process.exit(0);
  }

  const before = readFileSync(target, "utf8");
  const after = JSON.stringify(good, null, 1) + "\n";
  writeFileSync(target, after);

  console.log(`  ${good.length} listings taken from the editor.`);
  if (dropped) console.log(`  ${dropped} were skipped as incomplete.`);
  if (before.trim() === after.trim()) console.log("  Nothing had changed.");
} catch (error) {
  console.log(`  Could not reach the editor (${error.message}).`);
  console.log("  Building with the listings already in the repository.");
}
