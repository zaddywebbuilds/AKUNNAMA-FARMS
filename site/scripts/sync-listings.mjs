/*
  Pulls the marketplace listings, and any pictures the farm has uploaded,
  from the editor before the site is built.

  The editor is where prices change, so the published feed is the truth and
  the copy in the repository is a snapshot of it. Running this first means
  the built HTML carries the current prices, which is what Google, WhatsApp
  link previews and anyone with JavaScript turned off will see.

  Uploaded pictures are copied into the site as well, so the built site
  serves them from GitHub's network like every other photograph instead of
  sending each visitor to the editor for them.

  If the editor cannot be reached the build carries on with the snapshot
  already in the repository. A website a few hours out of date is a great
  deal better than a build that fails.

    FEED_URL=https://...workers.dev/feed/listings.json node scripts/sync-listings.mjs
*/

import { writeFileSync, readFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const target = resolve(here, "../src/content/listings.json");
const contentTarget = resolve(here, "../src/content/site-content.json");
const uploadDir = resolve(here, "../public/assets/uploads");

const feedUrl = process.env.FEED_URL || "";
if (!feedUrl) {
  console.log("  No FEED_URL set, so the wording in the repository is used.");
  process.exit(0);
}
const contentUrl = feedUrl.replace(/listings\.json$/, "content.json");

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

/**
 * Copies one uploaded picture into the site and gives back its local path.
 *
 * Returns the original address unchanged if anything goes wrong, so a
 * picture that cannot be copied is still shown, just from the editor.
 */
const copied = new Map();
async function localise(url) {
  if (copied.has(url)) return copied.get(url);

  const name = url.split("/").pop() ?? "";
  if (!/^[A-Za-z0-9._-]{1,80}\.(webp|jpg|jpeg|png)$/.test(name)) {
    copied.set(url, url);
    return url;
  }

  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(20000) });
    if (!response.ok) throw new Error(`answered ${response.status}`);
    const bytes = Buffer.from(await response.arrayBuffer());
    if (!bytes.length) throw new Error("came back empty");
    mkdirSync(uploadDir, { recursive: true });
    writeFileSync(resolve(uploadDir, name), bytes);
    const local = `/assets/uploads/${name}`;
    copied.set(url, local);
    return local;
  } catch (error) {
    console.log(`  Could not copy ${name} (${error.message}), leaving it remote.`);
    copied.set(url, url);
    return url;
  }
}

/**
 * The wording the farm has published.
 *
 * Written into the build as a snapshot. Every page keeps its own words in
 * the source and uses this only where something has actually been
 * published, so an unreachable editor costs nothing.
 */
async function pullContent() {
  try {
    const response = await fetch(contentUrl, {
      headers: { accept: "application/json" },
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) throw new Error(`answered ${response.status}`);
    const content = await response.json();
    if (!content || typeof content.pages !== "object") {
      throw new Error("came back in a shape we do not recognise");
    }
    const sections = Object.values(content.pages).reduce(
      (n, page) => n + Object.keys(page).length,
      0,
    );
    writeFileSync(contentTarget, JSON.stringify(content, null, 1) + "\n");
    console.log(`  ${sections} published sections taken from the editor.`);
    if (content.hidden?.length) {
      console.log(`  ${content.hidden.length} section(s) are switched off.`);
    }
  } catch (error) {
    console.log(`  Could not read the wording (${error.message}).`);
    console.log("  The pages keep the words already in the repository.");
  }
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

  for (const listing of good) {
    if (listing.image?.kind !== "upload") continue;
    listing.image.url = await localise(listing.image.url);
    if (Array.isArray(listing.image.srcset)) {
      for (const entry of listing.image.srcset) {
        entry.file = await localise(entry.file);
      }
    }
  }

  const before = readFileSync(target, "utf8");
  const after = JSON.stringify(good, null, 1) + "\n";
  writeFileSync(target, after);

  console.log(`  ${good.length} listings taken from the editor.`);
  if (dropped) console.log(`  ${dropped} were skipped as incomplete.`);
  const localCopies = [...copied.values()].filter((v) => v.startsWith("/")).length;
  if (localCopies) console.log(`  ${localCopies} uploaded pictures copied in.`);
  if (before.trim() === after.trim()) console.log("  Nothing had changed.");
} catch (error) {
  console.log(`  Could not reach the editor (${error.message}).`);
  console.log("  Building with the listings already in the repository.");
}

// Always attempted, whatever happened to the listings. They are two
// separate things and one failing is no reason to skip the other.
await pullContent();
