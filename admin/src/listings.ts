import type { Env } from "./env";
import type { Session } from "./auth";
import { clean, cleanMultiline, fail, json, nowIso } from "./util";
import { publish } from "./publish";

/**
 * The animals shown on the marketplace.
 *
 * The categories and statuses are fixed lists rather than free text, because
 * the website styles each one and a typo would quietly produce a listing with
 * no badge and no page to sit on.
 */
const CATEGORIES = {
  Cattle: { slug: "cattle", prefix: "C" },
  Goats: { slug: "goats", prefix: "G" },
  Pigs: { slug: "pigs", prefix: "P" },
  "Rams & Sheep": { slug: "rams-and-sheep", prefix: "R" },
} as const;

type CategoryName = keyof typeof CATEGORIES;

const STATUSES = [
  "Available",
  "Available on Preorder",
  "Reserved",
  "Sold",
] as const;

export type Row = {
  id: string;
  category: string;
  slug: string;
  title: string;
  note: string;
  breed: string;
  size: string;
  status: string;
  price: number | null;
  price_note: string;
  image: string;
  position: number;
  hidden: number;
  updated_at: string;
};

function isCategory(value: string): value is CategoryName {
  return Object.prototype.hasOwnProperty.call(CATEGORIES, value);
}

/** The shape the website reads, from the shape the database stores. */
export function toPublic(row: Row) {
  let image: unknown;
  try {
    image = JSON.parse(row.image);
  } catch {
    image = { kind: "library", id: "" };
  }
  return {
    id: row.id,
    category: row.category,
    slug: row.slug,
    title: row.title,
    note: row.note,
    ...(row.breed ? { breed: row.breed } : {}),
    ...(row.size ? { size: row.size } : {}),
    status: row.status,
    price: row.price,
    priceNote: row.price_note,
    updatedAt: row.updated_at,
    image,
  };
}

/** Everything, hidden ones included. Only the editor sees this. */
export async function allRows(env: Env): Promise<Row[]> {
  const { results } = await env.DB.prepare(
    `SELECT * FROM listings ORDER BY position ASC, id ASC`,
  ).all<Row>();
  return results ?? [];
}

async function nextId(env: Env, category: CategoryName): Promise<string> {
  const prefix = CATEGORIES[category].prefix;
  const { results } = await env.DB.prepare(
    `SELECT id FROM listings WHERE id LIKE ?`,
  )
    .bind(`AKF-${prefix}%`)
    .all<{ id: string }>();
  let highest = 0;
  for (const row of results ?? []) {
    const match = /^AKF-[A-Z](\d+)$/.exec(row.id);
    if (match) highest = Math.max(highest, Number(match[1]));
  }
  return `AKF-${prefix}${String(highest + 1).padStart(2, "0")}`;
}

/**
 * Reads a listing out of whatever the browser posted.
 *
 * Nothing is trusted: an unknown category or status is refused outright, and
 * a price that is not a whole number of naira becomes "On enquiry" rather
 * than a wrong figure on a public page.
 */
function readListing(body: Record<string, unknown>):
  | { ok: true; value: Omit<Row, "id" | "position"> }
  | { ok: false; message: string } {
  const category = clean(body.category, 40);
  if (!isCategory(category)) {
    return { ok: false, message: "Choose cattle, goats, pigs or rams and sheep." };
  }

  const title = clean(body.title, 120);
  if (!title) return { ok: false, message: "Give the animal a short name." };

  const status = clean(body.status, 40);
  if (!(STATUSES as readonly string[]).includes(status)) {
    return { ok: false, message: "Choose a status from the list." };
  }

  let price: number | null = null;
  const raw = body.price;
  if (raw !== null && raw !== undefined && raw !== "") {
    const n = typeof raw === "number" ? raw : Number(String(raw).replace(/[^\d.]/g, ""));
    if (!Number.isFinite(n) || n < 0) {
      return { ok: false, message: "A price has to be a number, or left empty." };
    }
    price = Math.round(n);
    if (price > 1_000_000_000) {
      return { ok: false, message: "That price looks wrong. Check the figure." };
    }
  }

  const image = body.image as Record<string, unknown> | undefined;
  if (!image || typeof image !== "object") {
    return { ok: false, message: "Pick a picture for this animal." };
  }
  let stored: string;
  if (image.kind === "library" && clean(image.id, 60)) {
    stored = JSON.stringify({ kind: "library", id: clean(image.id, 60) });
  } else if (image.kind === "upload" && clean(image.url, 400)) {
    // The sizes the browser made, so a phone is not sent the largest file.
    const srcset = Array.isArray(image.srcset)
      ? (image.srcset as Record<string, unknown>[])
          .map((entry) => ({
            w: Number(entry.w) || 0,
            h: Number(entry.h) || 0,
            file: clean(entry.file, 400),
          }))
          .filter((entry) => entry.w > 0 && entry.file)
          .slice(0, 4)
      : [];
    stored = JSON.stringify({
      kind: "upload",
      url: clean(image.url, 400),
      w: Number(image.w) || 0,
      h: Number(image.h) || 0,
      alt: clean(image.alt, 300),
      srcset,
    });
  } else {
    return { ok: false, message: "Pick a picture for this animal." };
  }

  return {
    ok: true,
    value: {
      category,
      slug: CATEGORIES[category].slug,
      title,
      note: cleanMultiline(body.note, 600),
      breed: clean(body.breed, 80),
      size: clean(body.size, 80),
      status,
      price,
      price_note: clean(body.priceNote, 60),
      image: stored,
      hidden: body.hidden ? 1 : 0,
      updated_at: nowIso().slice(0, 10),
    },
  };
}

async function note(env: Env, user: Session, action: string, detail: string) {
  await env.DB.prepare(
    `INSERT INTO audit (at, email, action, detail) VALUES (?, ?, ?, ?)`,
  )
    .bind(nowIso(), user.email, action, detail)
    .run();
}

export async function listListings(env: Env): Promise<Response> {
  const rows = await allRows(env);
  return json({
    listings: rows.map((r) => ({ ...toPublic(r), hidden: !!r.hidden, position: r.position })),
    categories: Object.keys(CATEGORIES),
    statuses: STATUSES,
  });
}

export async function createListing(
  request: Request,
  env: Env,
  user: Session,
): Promise<Response> {
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const parsed = readListing(body);
  if (!parsed.ok) return fail(400, parsed.message);

  const id = await nextId(env, parsed.value.category as CategoryName);
  const last = await env.DB.prepare(
    `SELECT COALESCE(MAX(position), 0) AS p FROM listings`,
  ).first<{ p: number }>();

  await env.DB.prepare(
    `INSERT INTO listings
       (id, category, slug, title, note, breed, size, status, price,
        price_note, image, position, hidden, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  )
    .bind(
      id,
      parsed.value.category,
      parsed.value.slug,
      parsed.value.title,
      parsed.value.note,
      parsed.value.breed,
      parsed.value.size,
      parsed.value.status,
      parsed.value.price,
      parsed.value.price_note,
      parsed.value.image,
      (last?.p ?? 0) + 10,
      parsed.value.hidden,
      parsed.value.updated_at,
    )
    .run();

  await note(env, user, "listing.create", `${id} ${parsed.value.title}`);
  const published = await publish(env);
  return json({ id, published });
}

export async function updateListing(
  request: Request,
  env: Env,
  user: Session,
  id: string,
): Promise<Response> {
  const existing = await env.DB.prepare(`SELECT id FROM listings WHERE id = ?`)
    .bind(id)
    .first();
  if (!existing) return fail(404, "That animal is no longer on the list.");

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const parsed = readListing(body);
  if (!parsed.ok) return fail(400, parsed.message);

  await env.DB.prepare(
    `UPDATE listings SET
       category = ?, slug = ?, title = ?, note = ?, breed = ?, size = ?,
       status = ?, price = ?, price_note = ?, image = ?, hidden = ?,
       updated_at = ?
     WHERE id = ?`,
  )
    .bind(
      parsed.value.category,
      parsed.value.slug,
      parsed.value.title,
      parsed.value.note,
      parsed.value.breed,
      parsed.value.size,
      parsed.value.status,
      parsed.value.price,
      parsed.value.price_note,
      parsed.value.image,
      parsed.value.hidden,
      parsed.value.updated_at,
      id,
    )
    .run();

  await note(env, user, "listing.update", `${id} ${parsed.value.title}`);
  const published = await publish(env);
  return json({ id, published });
}

export async function deleteListing(
  env: Env,
  user: Session,
  id: string,
): Promise<Response> {
  const row = await env.DB.prepare(`SELECT title FROM listings WHERE id = ?`)
    .bind(id)
    .first<{ title: string }>();
  if (!row) return fail(404, "That animal is no longer on the list.");
  await env.DB.prepare(`DELETE FROM listings WHERE id = ?`).bind(id).run();
  await note(env, user, "listing.delete", `${id} ${row.title}`);
  const published = await publish(env);
  return json({ ok: true, published });
}

/** Saves a new running order, from a list of ids in the order they should show. */
export async function reorderListings(
  request: Request,
  env: Env,
  user: Session,
): Promise<Response> {
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const ids = Array.isArray(body.ids) ? body.ids.map((v) => String(v)) : [];
  if (!ids.length) return fail(400, "Nothing to reorder.");
  await env.DB.batch(
    ids.map((id, i) =>
      env.DB.prepare(`UPDATE listings SET position = ? WHERE id = ?`).bind(
        (i + 1) * 10,
        id,
      ),
    ),
  );
  await note(env, user, "listing.reorder", `${ids.length} items`);
  const published = await publish(env);
  return json({ ok: true, published });
}
