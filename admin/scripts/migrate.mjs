/*
  Applies any database migration that has not been applied yet.

    node scripts/migrate.mjs            against the live database
    node scripts/migrate.mjs --local    against the test one

  Migrations are the numbered .sql files in ../migrations, applied in order,
  once each. There is live data now, so the schema can no longer be dropped
  and rebuilt; it has to be changed in steps that can be replayed on a
  database at any point in its history.

  Each file is applied inside its own run and recorded. A file that has
  already been recorded is skipped, so running this is always safe.
*/

import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const migrationsDir = resolve(root, "migrations");
const local = process.argv.includes("--local");
const BINARY = resolve(root, "node_modules/wrangler/bin/wrangler.js");

function wrangler(args, { quiet = false } = {}) {
  return execFileSync(process.execPath, [BINARY, ...args], {
    cwd: root,
    encoding: "utf8",
    stdio: quiet ? ["ignore", "pipe", "pipe"] : ["ignore", "pipe", "inherit"],
    env: { ...process.env, WRANGLER_HIDE_BANNER: "true" },
  });
}

function sql(command, { quiet = true } = {}) {
  return wrangler(
    [
      "d1",
      "execute",
      "akunnama",
      local ? "--local" : "--remote",
      "-y",
      "--command",
      command,
    ],
    { quiet },
  );
}

function file(path) {
  return wrangler([
    "d1",
    "execute",
    "akunnama",
    local ? "--local" : "--remote",
    "-y",
    `--file=${path}`,
  ]);
}

sql(`CREATE TABLE IF NOT EXISTS schema_migrations (
       name TEXT PRIMARY KEY,
       applied_at TEXT NOT NULL
     );`);

const appliedOutput = sql(`SELECT name FROM schema_migrations;`);
const applied = new Set(
  [...appliedOutput.matchAll(/"name":\s*"([^"]+)"/g)].map((m) => m[1]),
);

const pending = readdirSync(migrationsDir)
  .filter((n) => n.endsWith(".sql"))
  .sort()
  .filter((n) => !applied.has(n));

if (!pending.length) {
  console.log(`\n  Nothing to apply. ${applied.size} migrations already in place.\n`);
  process.exit(0);
}

console.log(`\n  ${pending.length} to apply:\n`);
for (const name of pending) {
  process.stdout.write(`    ${name} ... `);
  // Read it first, so a file that cannot be read fails before anything runs.
  readFileSync(resolve(migrationsDir, name), "utf8");
  file(`./migrations/${name}`);
  sql(
    `INSERT INTO schema_migrations (name, applied_at)
     VALUES ('${name}', '${new Date().toISOString()}');`,
  );
  console.log("done");
}
console.log("");
