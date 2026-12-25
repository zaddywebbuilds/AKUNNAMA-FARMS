import type { Env } from "./env";
import type { Session } from "./auth";
import { clean, cleanMultiline, fail, json, nowIso } from "./util";
import { publish } from "./publish";

/**
 * The website's own wording.
 *
 * A section is one editable block of a page, and it carries its own field
 * definitions, so the editor builds the right form for each one and nobody
 * has to write HTML to change a headline.
 *
 * Saving and publishing are deliberately separate. A draft sits beside the
 * published wording and the website keeps showing the published version
 * until somebody says otherwise, so a half finished sentence cannot reach
 * a customer by accident.
 */

type FieldDef = {
  key: string;
  label: string;
  type: "text" | "textarea" | "link" | "image";
  max?: number;
  required?: boolean;
  hint?: string;
};

type SectionRow = {
  id: string;
  page_slug: string;
  key: string;
  name: string;
  hint: string;
  position: number;
  visible: number;
  optional: number;
  fields: string;
  published: string;
  draft: string;
  updated_at: string;
};

function parse<T>(value: string, fallback: T): T {
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

function publicSection(row: SectionRow) {
  const meta = parse<{ icon?: string; fields?: FieldDef[] }>(row.fields, {});
  return {
    id: row.id,
    page: row.page_slug,
    key: row.key,
    name: row.name,
    hint: row.hint,
    icon: meta.icon ?? "layers",
    position: row.position,
    visible: !!row.visible,
    optional: !!row.optional,
    fields: meta.fields ?? [],
    values: parse<Record<string, unknown>>(row.published, {}),
    draft: row.draft ? parse<Record<string, unknown>>(row.draft, {}) : null,
    updatedAt: row.updated_at,
  };
}

export async function listContent(env: Env): Promise<Response> {
  const [pages, sections] = await env.DB.batch([
    env.DB.prepare(`SELECT * FROM pages ORDER BY position ASC`),
    env.DB.prepare(`SELECT * FROM sections ORDER BY page_slug ASC, position ASC`),
  ]);
  return json({
    pages: pages.results ?? [],
    sections: ((sections.results ?? []) as unknown as SectionRow[]).map(publicSection),
  });
}

/**
 * Cleans what was typed, field by field, against that section's own
 * definitions. Anything the section does not declare is dropped rather
 * than stored, so a crafted request cannot add fields of its own.
 */
function readValues(
  fields: FieldDef[],
  body: Record<string, unknown>,
): { ok: true; values: Record<string, unknown> } | { ok: false; message: string } {
  const values: Record<string, unknown> = {};

  for (const field of fields) {
    const raw = body[field.key];

    if (field.type === "image") {
      if (raw && typeof raw === "object") {
        const image = raw as Record<string, unknown>;
        const kind = clean(image.kind, 20);
        if (kind === "library") {
          values[field.key] = { kind, id: clean(image.id, 60) };
        } else if (kind === "upload" || kind === "site") {
          values[field.key] = {
            kind,
            src: clean(image.src, 400),
            alt: clean(image.alt, 300),
            ...(Number(image.w) ? { w: Number(image.w) } : {}),
            ...(Number(image.h) ? { h: Number(image.h) } : {}),
          };
        }
      }
      if (field.required && !values[field.key]) {
        return { ok: false, message: `${field.label} is needed.` };
      }
      continue;
    }

    const max = field.max ?? 400;
    const text =
      field.type === "textarea" ? cleanMultiline(raw, max) : clean(raw, max);

    if (field.type === "link" && text) {
      // Only somewhere on this website, or a telephone, email or WhatsApp
      // address. A button must never be able to send a customer off to
      // somewhere nobody meant.
      const allowed =
        text.startsWith("/") ||
        text.startsWith("tel:") ||
        text.startsWith("mailto:") ||
        text.startsWith("https://wa.me/");
      if (!allowed) {
        return {
          ok: false,
          message: `${field.label} must be a page on this website, such as /marketplace.`,
        };
      }
    }

    if (field.required && !text) {
      return { ok: false, message: `${field.label} cannot be empty.` };
    }
    values[field.key] = text;
  }

  return { ok: true, values };
}

async function sectionOr404(env: Env, id: string): Promise<SectionRow | null> {
  return env.DB.prepare(`SELECT * FROM sections WHERE id = ?`)
    .bind(id)
    .first<SectionRow>();
}

async function note(env: Env, user: Session, action: string, target: string, detail = "") {
  await env.DB.prepare(
    `INSERT INTO audit (at, email, action, target, detail) VALUES (?, ?, ?, ?, ?)`,
  )
    .bind(nowIso(), user.email, action, target, detail)
    .run();
}

/** Saves a draft. The website does not change. */
export async function saveDraft(
  request: Request,
  env: Env,
  user: Session,
  id: string,
): Promise<Response> {
  const row = await sectionOr404(env, id);
  if (!row) return fail(404, "That part of the page is no longer there.");

  const meta = parse<{ fields?: FieldDef[] }>(row.fields, {});
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const read = readValues(meta.fields ?? [], body);
  if (!read.ok) return fail(400, read.message);

  await env.DB.prepare(
    `UPDATE sections SET draft = ?, updated_at = ? WHERE id = ?`,
  )
    .bind(JSON.stringify(read.values), nowIso(), id)
    .run();

  await note(env, user, "content.draft", id, row.name);
  return json({ saved: true, values: read.values });
}

/** Puts the draft, or what was just typed, onto the website. */
export async function publishSection(
  request: Request,
  env: Env,
  user: Session,
  id: string,
): Promise<Response> {
  const row = await sectionOr404(env, id);
  if (!row) return fail(404, "That part of the page is no longer there.");

  const meta = parse<{ fields?: FieldDef[] }>(row.fields, {});
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;

  // Publishing with nothing in the body means "publish the saved draft".
  const source = Object.keys(body).length
    ? body
    : parse<Record<string, unknown>>(row.draft || row.published, {});
  const read = readValues(meta.fields ?? [], source);
  if (!read.ok) return fail(400, read.message);

  await env.DB.batch([
    // Keep what is being replaced, so it can be put back.
    env.DB.prepare(
      `INSERT INTO content_versions (section_id, at, email, payload)
       VALUES (?, ?, ?, ?)`,
    ).bind(id, nowIso(), user.email, row.published),
    env.DB.prepare(
      `UPDATE sections SET published = ?, draft = '', updated_at = ? WHERE id = ?`,
    ).bind(JSON.stringify(read.values), nowIso(), id),
  ]);

  await note(env, user, "content.publish", id, row.name);
  const published = await publish(env);
  return json({ published: true, values: read.values, site: published });
}

/** Throws a draft away and goes back to what the website is showing. */
export async function discardDraft(
  env: Env,
  user: Session,
  id: string,
): Promise<Response> {
  const row = await sectionOr404(env, id);
  if (!row) return fail(404, "That part of the page is no longer there.");
  await env.DB.prepare(`UPDATE sections SET draft = '' WHERE id = ?`).bind(id).run();
  await note(env, user, "content.discard", id, row.name);
  return json({ ok: true, values: parse(row.published, {}) });
}

/** Shows or hides a section. Some cannot be hidden at all. */
export async function setVisible(
  request: Request,
  env: Env,
  user: Session,
  id: string,
): Promise<Response> {
  const row = await sectionOr404(env, id);
  if (!row) return fail(404, "That part of the page is no longer there.");
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const visible = body.visible ? 1 : 0;

  if (!visible && !row.optional) {
    return fail(400, "This part of the page cannot be hidden.");
  }

  await env.DB.prepare(`UPDATE sections SET visible = ? WHERE id = ?`)
    .bind(visible, id)
    .run();
  await note(env, user, visible ? "content.show" : "content.hide", id, row.name);
  const site = await publish(env);
  return json({ visible: !!visible, site });
}

/** Saves a new running order for one page's sections. */
export async function reorderSections(
  request: Request,
  env: Env,
  user: Session,
): Promise<Response> {
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const ids = Array.isArray(body.ids) ? body.ids.map((v) => String(v)) : [];
  if (!ids.length) return fail(400, "Nothing to reorder.");

  await env.DB.batch(
    ids.map((id, i) =>
      env.DB.prepare(`UPDATE sections SET position = ? WHERE id = ?`).bind(
        (i + 1) * 10,
        id,
      ),
    ),
  );
  await note(env, user, "content.reorder", clean(body.page, 40), `${ids.length} sections`);
  const site = await publish(env);
  return json({ ok: true, site });
}

/** What this section used to say, newest first. */
export async function sectionHistory(env: Env, id: string): Promise<Response> {
  const { results } = await env.DB.prepare(
    `SELECT id, at, email, payload FROM content_versions
      WHERE section_id = ? ORDER BY id DESC LIMIT 20`,
  )
    .bind(id)
    .all<{ id: number; at: string; email: string; payload: string }>();
  return json({
    history: (results ?? []).map((v) => ({
      id: v.id,
      at: v.at,
      email: v.email,
      values: parse<Record<string, unknown>>(v.payload, {}),
    })),
  });
}

/** Puts an earlier version back, as a draft so it can be looked at first. */
export async function restoreVersion(
  request: Request,
  env: Env,
  user: Session,
  id: string,
): Promise<Response> {
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const versionId = Number(body.version);
  if (!Number.isInteger(versionId)) return fail(400, "Which version?");

  const version = await env.DB.prepare(
    `SELECT payload FROM content_versions WHERE id = ? AND section_id = ?`,
  )
    .bind(versionId, id)
    .first<{ payload: string }>();
  if (!version) return fail(404, "That version is no longer kept.");

  await env.DB.prepare(`UPDATE sections SET draft = ?, updated_at = ? WHERE id = ?`)
    .bind(version.payload, nowIso(), id)
    .run();
  await note(env, user, "content.restore", id, `version ${versionId}`);
  return json({ ok: true, values: parse(version.payload, {}) });
}


/** The search wording for one page. */
export async function savePageSeo(
  request: Request,
  env: Env,
  user: Session,
  slug: string,
): Promise<Response> {
  const page = await env.DB.prepare(`SELECT name FROM pages WHERE slug = ?`)
    .bind(slug)
    .first<{ name: string }>();
  if (!page) return fail(404, "There is no such page.");

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const title = clean(body.seoTitle, 70);
  const description = clean(body.seoDescription, 180);

  // Google cuts a title at roughly sixty characters and a description at
  // about a hundred and sixty. Past that the end of the sentence never
  // reaches the person deciding whether to click, so it is refused here
  // rather than quietly truncated by somebody else.
  if (title.length > 60) {
    return fail(400, `That title is ${title.length} characters. Google shows about 60.`);
  }
  if (description && description.length > 160) {
    return fail(
      400,
      `That description is ${description.length} characters. Google shows about 160.`,
    );
  }
  if (description && description.length < 70) {
    return fail(400, "That description is too short to be useful. Aim for 70 to 160.");
  }

  await env.DB.prepare(
    `UPDATE pages SET seo_title = ?, seo_description = ?, noindex = ? WHERE slug = ?`,
  )
    .bind(title, description, body.noindex ? 1 : 0, slug)
    .run();
  await note(env, user, "seo.save", slug, page.name);
  const site = await publish(env);
  return json({ ok: true, site });
}
