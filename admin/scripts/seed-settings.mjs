/*
  Loads the business details the website already uses into Settings.

    node scripts/seed-settings.mjs [--local]

  Without this she opens Settings and sees empty boxes, which look like
  missing information rather than what they are: values held in the
  site's source. Seeding them means she sees her own details and can
  correct them, which is also how she finds out what the website is
  currently telling people.

  Safe to run again. A field she has already filled in is left alone.
*/

import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const local = process.argv.includes("--local");

/** Exactly what the website says today. Nothing here is invented. */
const VALUES = {
  "business.name": "Akunnama Farms",
  "business.tagline": "Quality Livestock, Greater Value",
  "business.strapline": "Your Trusted Livestock Plug",
  // Left empty on purpose: the owner says the business is registered, but
  // no number has been given, and we do not publish one we cannot quote.
  "business.cacNumber": "",

  "contact.whatsapp": "0916 946 7048",
  "contact.phone": "0813 897 4395",
  "contact.email": "",

  "place.village": "Umuajuju Village",
  "place.lga": "Isiala Ngwa South",
  "place.state": "Abia State",
  "place.landmark": "Nkwo Okpa Market, Umuikea Junction",
  "place.mapsQuery":
    "Nkwo Okpa Market, Umuikea Junction, Isiala Ngwa South, Abia State",
  "place.hours":
    "Enquiries 24 hours, Monday to Sunday\nFarm visits are arranged in advance.",

  "social.facebook": "https://www.facebook.com/profile.php?id=61588943547796",
  "social.instagram": "https://www.instagram.com/alozie.akudo/",
  "social.tiktok": "https://www.tiktok.com/@akunnama_farms",

  "delivery.areas": [
    "Abia State",
    "Imo State",
    "Anambra State",
    "Enugu State",
    "Ebonyi State",
    "Port Harcourt, Rivers State",
  ].join("\n"),
  "delivery.note":
    "Delivery is charged separately and depends on where you are. Tell us your destination and we will confirm the cost before you commit to anything.",

  "payment.method": "Bank transfer to the Akunnama Farms business account",
  // Never published. Hers to fill in if she wants them written down.
  "payment.bank": "",
};

const q = (v) => `'${String(v).replace(/'/g, "''")}'`;
const now = new Date().toISOString();

// Only writes a key that is not already there, so nothing she has typed
// is replaced.
const statements = Object.entries(VALUES).map(
  ([key, value]) =>
    `INSERT INTO settings (key, value, updated_at)
     VALUES (${q(key)}, ${q(value)}, ${q(now)})
     ON CONFLICT(key) DO NOTHING;`,
);

// Throw away what the website last read, so it is rebuilt from this the
// next time it is asked for. Without it the site keeps serving the copy
// made before any of this existed.
statements.push(`DELETE FROM meta WHERE key = 'content';`);

execFileSync(
  process.execPath,
  [
    resolve(dirname(fileURLToPath(import.meta.url)), "../node_modules/wrangler/bin/wrangler.js"),
    "d1", "execute", "akunnama", local ? "--local" : "--remote", "-y",
    "--command", statements.join("\n"),
  ],
  { stdio: ["ignore", "pipe", "inherit"], env: { ...process.env, WRANGLER_HIDE_BANNER: "true" } },
);

console.log(`\n  ${statements.length} business details loaded.\n`);
