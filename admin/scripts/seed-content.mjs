/*
  Loads the website's existing wording into the editor.

    node scripts/seed-content.mjs [--local]

  Everything in content.json was read off the live site, so the farm opens
  the editor and finds her own words, not placeholder text she has to
  replace before anything makes sense.

  Safe to run again. A section that is already there keeps whatever has
  been typed into it since; only its name, hint and field definitions are
  refreshed. Nothing anybody has written is overwritten.
*/

import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const local = process.argv.includes("--local");
const BINARY = resolve(root, "node_modules/wrangler/bin/wrangler.js");

const data = JSON.parse(readFileSync(resolve(here, "content.json"), "utf8"));
const now = new Date().toISOString();
const q = (v) => `'${String(v).replace(/'/g, "''")}'`;

const statements = [];

for (const page of data.pages) {
  statements.push(
    `INSERT INTO pages (slug, name, path, position)
     VALUES (${q(page.slug)}, ${q(page.name)}, ${q(page.path)}, ${page.position})
     ON CONFLICT(slug) DO UPDATE SET
       name = excluded.name, path = excluded.path, position = excluded.position;`,
  );
}

for (const [pageSlug, sections] of Object.entries(data.sections)) {
  sections.forEach((section, index) => {
    const id = `${pageSlug}.${section.key}`;
    const fields = data.fieldSets[section.fields];
    if (!fields) throw new Error(`unknown field set ${section.fields} on ${id}`);
    const optional = section.optional === false ? 0 : 1;

    statements.push(
      `INSERT INTO sections
         (id, page_slug, key, name, hint, position, visible, optional,
          fields, published, draft, updated_at)
       VALUES (${q(id)}, ${q(pageSlug)}, ${q(section.key)}, ${q(section.name)},
         ${q(section.hint ?? "")}, ${(index + 1) * 10}, 1, ${optional},
         ${q(JSON.stringify({ icon: section.icon ?? "layers", fields }))},
         ${q(JSON.stringify(section.values))}, '', ${q(now)})
       ON CONFLICT(id) DO UPDATE SET
         name = excluded.name,
         hint = excluded.hint,
         position = excluded.position,
         optional = excluded.optional,
         fields = excluded.fields;`,
    );
  });
}

// Throw away what the website last read, so it is rebuilt from this.
statements.push(`DELETE FROM meta WHERE key = 'content';`);

execFileSync(
  process.execPath,
  [
    BINARY,
    "d1",
    "execute",
    "akunnama",
    local ? "--local" : "--remote",
    "-y",
    "--command",
    statements.join("\n"),
  ],
  { cwd: root, stdio: ["ignore", "pipe", "inherit"], env: { ...process.env, WRANGLER_HIDE_BANNER: "true" } },
);

console.log(
  `\n  ${data.pages.length} pages and ` +
    `${Object.values(data.sections).flat().length} sections loaded.\n`,
);
