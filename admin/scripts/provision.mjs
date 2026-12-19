/*
  Sets the editor up on Cloudflare in one go.

    node scripts/provision.mjs

  Needs CLOUDFLARE_API_TOKEN in the environment. Set CLOUDFLARE_ACCOUNT_ID
  too if the token can see more than one account.

  Safe to run again. Every step checks whether it has already been done, so
  a failure halfway through is fixed by running it a second time rather
  than by undoing anything.
*/

import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const configPath = resolve(root, "wrangler.jsonc");
const BINARY = resolve(root, "node_modules/wrangler/bin/wrangler.js");

const DATABASE = "akunnama";
const BUCKET = "akunnama-media";

if (!process.env.CLOUDFLARE_API_TOKEN) {
  console.error("\n  CLOUDFLARE_API_TOKEN is not set. Nothing was changed.\n");
  process.exit(1);
}

function run(args, { quiet = false } = {}) {
  return execFileSync(process.execPath, [BINARY, ...args], {
    cwd: root,
    encoding: "utf8",
    stdio: quiet ? ["ignore", "pipe", "pipe"] : ["ignore", "pipe", "inherit"],
    env: { ...process.env, WRANGLER_HIDE_BANNER: "true" },
  });
}

function tryRun(args) {
  try {
    return { ok: true, out: run(args, { quiet: true }) };
  } catch (error) {
    return { ok: false, out: `${error.stdout ?? ""}${error.stderr ?? ""}` };
  }
}

const step = (n, text) => console.log(`\n  ${n}. ${text}`);

/* 1. who are we ------------------------------------------------------ */

step(1, "Checking the token");
const who = tryRun(["whoami"]);
if (!who.ok) {
  console.error("     The token was not accepted. Check it and try again.");
  process.exit(1);
}
const accounts = [...who.out.matchAll(/│\s*([^│]+?)\s*│\s*([0-9a-f]{32})\s*│/g)].map(
  (m) => ({ name: m[1].trim(), id: m[2] }),
);
for (const account of accounts) console.log(`     ${account.name}  ${account.id}`);
if (accounts.length > 1 && !process.env.CLOUDFLARE_ACCOUNT_ID) {
  console.error(
    "\n     This token can see more than one account. Set CLOUDFLARE_ACCOUNT_ID\n" +
      "     to the one the farm's site should live in, then run this again.\n",
  );
  process.exit(1);
}
const accountId = process.env.CLOUDFLARE_ACCOUNT_ID || accounts[0]?.id || "";

/* 2. the database ---------------------------------------------------- */

step(2, `Database "${DATABASE}"`);
let listed = tryRun(["d1", "list", "--json"]);
let databases = [];
try {
  databases = JSON.parse(listed.out.slice(listed.out.indexOf("[")));
} catch {
  databases = [];
}
let database = databases.find((d) => d.name === DATABASE);
if (database) {
  console.log("     Already there.");
} else {
  const created = tryRun(["d1", "create", DATABASE]);
  if (!created.ok && !/already exists/i.test(created.out)) {
    console.error(created.out);
    process.exit(1);
  }
  listed = tryRun(["d1", "list", "--json"]);
  try {
    databases = JSON.parse(listed.out.slice(listed.out.indexOf("[")));
  } catch {
    databases = [];
  }
  database = databases.find((d) => d.name === DATABASE);
  console.log("     Created.");
}
if (!database?.uuid) {
  console.error("     Could not work out the database id. Stopping.");
  process.exit(1);
}

/* 3. write the id into the config ------------------------------------ */

step(3, "Putting the database id into wrangler.jsonc");
const config = readFileSync(configPath, "utf8");
const updated = config.replace(
  /("database_id":\s*")[^"]*(")/,
  `$1${database.uuid}$2`,
);
if (updated !== config) {
  writeFileSync(configPath, updated);
  console.log(`     Set to ${database.uuid}`);
} else {
  console.log("     Already correct.");
}

/* 4. the bucket ------------------------------------------------------ */

step(4, `Bucket "${BUCKET}"`);
const buckets = tryRun(["r2", "bucket", "list"]);
if (buckets.ok && buckets.out.includes(BUCKET)) {
  console.log("     Already there.");
} else {
  const made = tryRun(["r2", "bucket", "create", BUCKET]);
  if (!made.ok && !/already (exists|owned)/i.test(made.out)) {
    console.error(made.out);
    process.exit(1);
  }
  console.log("     Created.");
}

/* 5. tables ---------------------------------------------------------- */

step(5, "Creating the tables");
run(["d1", "execute", DATABASE, "--remote", "--file=./schema.sql", "-y"]);
console.log("     Done.");

/* 6. the listings already on the site -------------------------------- */

step(6, "Loading the seven listings that are already on the site");
execFileSync(process.execPath, [resolve(here, "seed-listings.mjs")], {
  cwd: root,
  stdio: "inherit",
  env: process.env,
});

/* 7. deploy ---------------------------------------------------------- */

step(7, "Deploying the editor");
const deployed = run(["deploy"], { quiet: true });
console.log(deployed.split("\n").filter((l) => l.trim()).slice(-6).join("\n"));
const url = /https:\/\/[a-z0-9-]+\.[a-z0-9-]+\.workers\.dev/i.exec(deployed)?.[0];

/* done --------------------------------------------------------------- */

console.log("\n  ------------------------------------------------------------");
console.log("  The editor is up.\n");
if (url) console.log(`    ${url}\n`);
console.log("  Still to do, and each needs a decision rather than a command:\n");
console.log("    node scripts/add-user.mjs her@email.example \"Alozie Akudo Clementina\"");
console.log("        creates her sign-in and prints the password once\n");
console.log("    npx wrangler secret put GITHUB_TOKEN");
console.log("        so a save also rebuilds the site. Fine-grained token,");
console.log("        Contents: read and write on the site repository\n");
console.log("    npx wrangler secret put HOOK_SECRET");
console.log("        any long random string, needed only for video\n");
console.log(`    Set the repository variable ADMIN_URL to ${url ?? "the address above"}`);
console.log("        so the built pages read the live prices\n");
if (accountId) console.log(`  Account id, for the R2 secrets later: ${accountId}\n`);
