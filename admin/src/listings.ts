import type { Env } from "./env";
import type { Session } from "./auth";
import { clean, cleanMultiline, fail, json, nowIso } from "./util";
import { publish } from "./publish";

/**
 * The animals offered on the marketplace.
 *
 * Categories and statuses are fixed lists rather than free text, because
 * the website styles each one and a typo would quietly produce a listing
 * with no badge and no page to sit on. Breeds are not fixed: she can add
 * one, because a breed is a fact about an animal rather than a thing the
 * website has to know how to draw.
 *
 * Every field about the animal itself is optional and empty by default.
 * The site has always refused to state a weight or an age that nobody
 * measured, and an empty field simply does not appear.
 */

const CATEGORIES = {
  Cattle: { slug: "cattle", prefix: "C" },
  Goats: { slug: "goats", prefix: "G" },
  Pigs: { slug: "pigs", prefix: "P" },
  "Rams & Sheep": { slug: "rams-and-sheep", prefix: "R" },
} as const;

type CategoryName = keyof typeof CATEGORIES;

const STATUSES = ["Available", "Available on Preorder", "Reserved", "Sold"] as const;
/** draft: here only. published: on the website. archived: kept, out of the way. */
const STATES = ["draft", "published", "archived"] as const;
/** fixed: one price. from: a starting price. range: two. quote: on enquiry. */
const PRICE_MODES = ["fixed", "from", "range", "quote"] as const;
const SEXES = ["", "Male", "Female", "Mixed"] as const;

export type Row = {
  id: string;
  category: string;
  slug: string;
  title: string;
  note: string;
  breed: string;
  size: string;
  sex: string;
  age: string;
  weight: string;
  quantity: number;
  reserved_count: number;
  status: string;
  price: number | null;
  price_max: number | null;
  price_mode: string;
  price_note: string;
  image: string;
  gallery: string;
  featured: number;
  state: string;
  position: number;
  hidden: number;
  created_at: string;
  updated_at: string;
};

const isCategory = (v: string): v is CategoryName =>
  Object.prototype.hasOwnProperty.call(CATEGORIES, v);

function parseJson<T>(value: string, fallback: T): T {
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

/** The shape the website reads, from the shape the database stores. */
export function toPublic(row: Row) {
  return {
    id: row.id,
    category: row.category,
    slug: row.slug,
    title: row.title,
    note: row.note,
    ...(row.breed ? { breed: row.breed } : {}),
    ...(row.size ? { size: row.size } : {}),
    ...(row.sex ? { sex: row.sex } : {}),
    ...(row.age ? { age: row.age } : {}),
    ...(row.weight ? { weight: row.weight } : {}),
    status: row.status,
    price: row.price,
    priceMax: row.price_max,
    priceMode: row.price_mode || "quote",
    priceNote: row.price_note,
    featured: !!row.featured,
    updatedAt: row.updated_at,
    image: parseJson<unknown>(row.image, { kind: "library", id: "" }),
    gallery: parseJson<unknown[]>(row.gallery, []),
  };
}

/** Everything, drafts and archive included. Only the editor sees this. */
export async function allRows(env: Env): Promise<Row[]> {
  const { results } = await env.DB.prepare(
    `SELECT * FROM listings ORDER BY position ASC, id ASC`,
  ).all<Row>();
  return results ?? [];
}

async function nextId(env: Env, category: CategoryName): Promise<string> {
  const prefix = CATEGORIES[category].prefix;
  const { results } = await env.DB.prepare(`SELECT id FROM listings WHERE id LIKE ?`)
    .bind(`AKF-${prefix}%`)
    .all<{ id: string }>();
  let highest = 0;
  for (const row of results ?? []) {
    const match = /^AKF-[A-Z](\d+)$/.exec(row.id);
    if (match) highest = Math.max(highest, Number(match[1]));
  }
  return `AKF-${prefix}${String(highest + 1).padStart(2, "0")}`;
}

function readMoney(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const n = typeof value === "number" ? value : Number(String(value).replace(/[^\d.]/g, ""));
  if (!Number.isFinite(n) || n < 0 || n > 1_000_000_000) return null;
  return Math.round(n);
}

function readImage(value: unknown): string | null {
  if (!value || typeof value !== "object") return null;
  const image = value as Record<string, unknown>;
  if (image.kind === "library" && clean(image.id, 60)) {
    return JSON.stringify({ kind: "library", id: clean(image.id, 60) });
  }
  if (image.kind === "upload" && clean(image.url, 400)) {
    const srcset = Array.isArray(image.srcset)
      ? (image.srcset as Record<string, unknown>[])
          .map((e) => ({ w: Number(e.w) || 0, h: Number(e.h) || 0, file: clean(e.file, 400) }))
          .filter((e) => e.w > 0 && e.file)
          .slice(0, 4)
      : [];
    return JSON.stringify({
      kind: "upload",
      url: clean(image.url, 400),
      w: Number(image.w) || 0,
      h: Number(image.h) || 0,
      alt: clean(image.alt, 300),
      srcset,
    });
  }
  return null;
}

type Parsed = Omit<Row, "id" | "position" | "created_at" | "reserved_count">;

/** Nothing is trusted: an unknown value is refused rather than stored. */
function readListing(
  body: Record<string, unknown>,
): { ok: true; value: Parsed } | { ok: false; message: string } {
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

  const state = clean(body.state, 20) || (body.hidden ? "draft" : "published");
  if (!(STATES as readonly string[]).includes(state)) {
    return { ok: false, message: "Choose draft, published or archived." };
  }

  const priceMode = clean(body.priceMode, 20) || "quote";
  if (!(PRICE_MODES as readonly string[]).includes(priceMode)) {
    return { ok: false, message: "Choose how this animal is priced." };
  }

  let price = readMoney(body.price);
  let priceMax = readMoney(body.priceMax);
  if (priceMode === "quote") {
    price = null;
    priceMax = null;
  } else if (price === null) {
    return { ok: false, message: "Put in a price, or choose priced on enquiry." };
  }
  if (priceMode === "range") {
    if (priceMax === null) return { ok: false, message: "A range needs a second price." };
    if (priceMax <= (price ?? 0)) {
      return { ok: false, message: "The second price has to be higher than the first." };
    }
  } else {
    priceMax = null;
  }

  const sex = clean(body.sex, 20);
  if (!(SEXES as readonly string[]).includes(sex)) {
    return { ok: false, message: "Choose male, female, mixed, or leave it blank." };
  }

  const quantityRaw = body.quantity;
  const quantity =
    quantityRaw === "" || quantityRaw === null || quantityRaw === undefined
      ? 0
      : Math.max(0, Math.min(10_000, Math.round(Number(quantityRaw) || 0)));

  const image = readImage(body.image);
  if (!image) return { ok: false, message: "Pick a picture for this animal." };

  const gallery = Array.isArray(body.gallery)
    ? body.gallery.map(readImage).filter((v): v is string => !!v).slice(0, 8)
    : [];

  return {
    ok: true,
    value: {
      category,
      slug: CATEGORIES[category].slug,
      title,
      note: cleanMultiline(body.note, 600),
      breed: clean(body.breed, 80),
      size: clean(body.size, 80),
      sex,
      age: clean(body.age, 60),
      weight: clean(body.weight, 60),
      quantity,
      status,
      price,
      price_max: priceMax,
      price_mode: priceMode,
      price_note: clean(body.priceNote, 60),
      image,
      gallery: JSON.stringify(gallery.map((g) => JSON.parse(g))),
      featured: body.featured ? 1 : 0,
      state,
      hidden: state === "published" ? 0 : 1,
      updated_at: nowIso().slice(0, 10),
    },
  };
}

async function note(env: Env, user: Session, action: string, target: string, detail: string) {
  await env.DB.prepare(
    `INSERT INTO audit (at, email, action, target, detail) VALUES (?, ?, ?, ?, ?)`,
  )
    .bind(nowIso(), user.email, action, target, detail)
    .run();
}

/** Writes a line of price history whenever a figure actually changes. */
function priceChange(
  env: Env,
  user: Session,
  id: string,
  before: Row | null,
  after: Parsed,
  why: string,
): D1PreparedStatement | null {
  const same =
    before &&
    before.price === after.price &&
    before.price_max === after.price_max &&
    (before.price_mode || "quote") === after.price_mode;
  if (same) return null;
  return env.DB.prepare(
    `INSERT INTO price_history
       (listing_id, at, email, old_mode, old_price, old_price_max,
        new_mode, new_price, new_price_max, note)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).bind(
    id,
    nowIso(),
    user.email,
    before?.price_mode ?? "",
    before?.price ?? null,
    before?.price_max ?? null,
    after.price_mode,
    after.price,
    after.price_max,
    why,
  );
}

export async function listListings(env: Env): Promise<Response> {
  const rows = await allRows(env);
  const { results: breeds } = await env.DB.prepare(
    `SELECT category_slug, name FROM breeds WHERE active = 1 ORDER BY name ASC`,
  ).all<{ category_slug: string; name: string }>();

  return json({
    listings: rows.map((r) => ({
      ...toPublic(r),
      state: r.state,
      hidden: !!r.hidden,
      quantity: r.quantity,
      reserved: r.reserved_count,
      position: r.position,
    })),
    categories: Object.keys(CATEGORIES),
    statuses: STATUSES,
    states: STATES,
    priceModes: PRICE_MODES,
    sexes: SEXES,
    breeds: breeds ?? [],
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
  const v = parsed.value;

  const id = await nextId(env, v.category as CategoryName);
  const last = await env.DB.prepare(
    `SELECT COALESCE(MAX(position), 0) AS p FROM listings`,
  ).first<{ p: number }>();
  const now = nowIso();

  const writes: D1PreparedStatement[] = [
    env.DB.prepare(
      `INSERT INTO listings
         (id, category, slug, title, note, breed, size, sex, age, weight,
          quantity, reserved_count, status, price, price_max, price_mode,
          price_note, image, gallery, featured, state, position, hidden,
          created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).bind(
      id, v.category, v.slug, v.title, v.note, v.breed, v.size, v.sex, v.age,
      v.weight, v.quantity, v.status, v.price, v.price_max, v.price_mode,
      v.price_note, v.image, v.gallery, v.featured, v.state,
      (last?.p ?? 0) + 10, v.hidden, now.slice(0, 10), v.updated_at,
    ),
  ];
  const history = priceChange(env, user, id, null, v, "first entered");
  if (history) writes.push(history);
  await env.DB.batch(writes);

  await note(env, user, "listing.create", id, v.title);
  const published = await publish(env);
  return json({ id, published });
}

export async function updateListing(
  request: Request,
  env: Env,
  user: Session,
  id: string,
): Promise<Response> {
  const before = await env.DB.prepare(`SELECT * FROM listings WHERE id = ?`)
    .bind(id)
    .first<Row>();
  if (!before) return fail(404, "That animal is no longer on the list.");

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const parsed = readListing(body);
  if (!parsed.ok) return fail(400, parsed.message);
  const v = parsed.value;

  const writes: D1PreparedStatement[] = [
    env.DB.prepare(
      `UPDATE listings SET category = ?, slug = ?, title = ?, note = ?, breed = ?,
         size = ?, sex = ?, age = ?, weight = ?, quantity = ?, status = ?,
         price = ?, price_max = ?, price_mode = ?, price_note = ?, image = ?,
         gallery = ?, featured = ?, state = ?, hidden = ?, updated_at = ?
       WHERE id = ?`,
    ).bind(
      v.category, v.slug, v.title, v.note, v.breed, v.size, v.sex, v.age,
      v.weight, v.quantity, v.status, v.price, v.price_max, v.price_mode,
      v.price_note, v.image, v.gallery, v.featured, v.state, v.hidden,
      v.updated_at, id,
    ),
  ];
  const history = priceChange(env, user, id, before, v, clean(body.priceReason, 200));
  if (history) writes.push(history);
  await env.DB.batch(writes);

  await note(env, user, "listing.update", id, v.title);
  const published = await publish(env);
  return json({ id, published });
}

/** Several animals repriced at once. */
export async function bulkPrice(
  request: Request,
  env: Env,
  user: Session,
): Promise<Response> {
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const ids = Array.isArray(body.ids) ? body.ids.map(String).slice(0, 100) : [];
  if (!ids.length) return fail(400, "Choose which animals to reprice.");

  const mode = clean(body.priceMode, 20) || "quote";
  if (!(PRICE_MODES as readonly string[]).includes(mode)) {
    return fail(400, "Choose how these animals are priced.");
  }
  let price = readMoney(body.price);
  let priceMax = readMoney(body.priceMax);
  if (mode === "quote") { price = null; priceMax = null; }
  else if (price === null) return fail(400, "Put in a price, or choose priced on enquiry.");
  if (mode === "range") {
    if (priceMax === null) return fail(400, "A range needs a second price.");
    if (priceMax <= (price ?? 0)) {
      return fail(400, "The second price has to be higher than the first.");
    }
  } else priceMax = null;

  const why = clean(body.priceReason, 200) || "changed with others";
  const now = nowIso();
  const writes: D1PreparedStatement[] = [];
  let changed = 0;

  for (const id of ids) {
    const before = await env.DB.prepare(
      `SELECT price, price_max, price_mode FROM listings WHERE id = ?`,
    )
      .bind(id)
      .first<{ price: number | null; price_max: number | null; price_mode: string }>();
    if (!before) continue;
    if (before.price === price && before.price_max === priceMax && before.price_mode === mode) {
      continue;
    }
    changed += 1;
    writes.push(
      env.DB.prepare(
        `UPDATE listings SET price = ?, price_max = ?, price_mode = ?, updated_at = ?
         WHERE id = ?`,
      ).bind(price, priceMax, mode, now.slice(0, 10), id),
      env.DB.prepare(
        `INSERT INTO price_history
           (listing_id, at, email, old_mode, old_price, old_price_max,
            new_mode, new_price, new_price_max, note)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ).bind(id, now, user.email, before.price_mode, before.price, before.price_max,
             mode, price, priceMax, why),
    );
  }

  if (!writes.length) return json({ changed: 0, published: null });
  writes.push(
    env.DB.prepare(
      `INSERT INTO audit (at, email, action, target, detail) VALUES (?, ?, ?, ?, ?)`,
    ).bind(now, user.email, "listing.bulkprice", "listings", `${changed} animals`),
  );
  await env.DB.batch(writes);
  const published = await publish(env);
  return json({ changed, published });
}

/** What this animal has cost over time, newest first. */
export async function priceHistory(env: Env, id: string): Promise<Response> {
  const { results } = await env.DB.prepare(
    `SELECT at, email, old_mode, old_price, old_price_max,
            new_mode, new_price, new_price_max, note
       FROM price_history WHERE listing_id = ? ORDER BY id DESC LIMIT 50`,
  )
    .bind(id)
    .all();
  return json({ history: results ?? [] });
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

  const held = await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM reservations
      WHERE listing_id = ? AND status NOT IN ('Completed', 'Cancelled')`,
  )
    .bind(id)
    .first<{ n: number }>();
  if ((held?.n ?? 0) > 0) {
    return fail(409, "Somebody has this reserved. Finish or cancel that reservation first.");
  }

  await env.DB.prepare(`DELETE FROM listings WHERE id = ?`).bind(id).run();
  await note(env, user, "listing.delete", id, row.title);
  const published = await publish(env);
  return json({ ok: true, published });
}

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
      env.DB.prepare(`UPDATE listings SET position = ? WHERE id = ?`).bind((i + 1) * 10, id),
    ),
  );
  await note(env, user, "listing.reorder", "listings", `${ids.length} items`);
  const published = await publish(env);
  return json({ ok: true, published });
}

/** Breeds she has added. The four categories themselves stay fixed. */
export async function addBreed(
  request: Request,
  env: Env,
  user: Session,
): Promise<Response> {
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const category = clean(body.category, 40);
  const name = clean(body.name, 80);
  if (!isCategory(category)) return fail(400, "Which kind of animal is this breed?");
  if (!name) return fail(400, "What is the breed called?");

  await env.DB.prepare(
    `INSERT INTO breeds (category_slug, name) VALUES (?, ?)
     ON CONFLICT(category_slug, name) DO UPDATE SET active = 1`,
  )
    .bind(CATEGORIES[category].slug, name)
    .run();
  await note(env, user, "breed.add", CATEGORIES[category].slug, name);
  return json({ ok: true });
}
