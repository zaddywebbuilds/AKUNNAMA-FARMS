import type { Env } from "./env";
import type { Session } from "./auth";
import { clean, cleanMultiline, fail, json, nowIso, sha256Hex, shortId } from "./util";

/**
 * Customer enquiries.
 *
 * Until now every enquiry opened WhatsApp and nothing was written down. If
 * a message was missed it was simply gone, with no name, no number and no
 * record that anybody had asked. The website now posts a copy here as
 * well, so there is a list to work through.
 *
 * It does not pretend to read WhatsApp. An enquiry that arrives by phone
 * or in person is typed in by hand and marked as such, so the source of
 * every record is honest.
 */

export const STATUSES = [
  "New",
  "Contacted",
  "Quoted",
  "Awaiting payment",
  "Confirmed",
  "Completed",
  "Cancelled",
] as const;

const SOURCES = ["website", "whatsapp", "phone", "in person"] as const;

/** Enquiries allowed from one place in the window, before it is refused. */
const MAX_PER_WINDOW = 6;
const WINDOW_MINUTES = 10;

type Row = {
  id: string;
  name: string;
  phone: string;
  email: string;
  interest: string;
  quantity: string;
  budget: string;
  wanted_for: string;
  destination: string;
  message: string;
  source: string;
  status: string;
  created_at: string;
  updated_at: string;
};

function publicEnquiry(row: Row) {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    email: row.email,
    interest: row.interest,
    quantity: row.quantity,
    budget: row.budget,
    wantedFor: row.wanted_for,
    destination: row.destination,
    message: row.message,
    source: row.source,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/** Reads an enquiry out of whatever was posted, from either side. */
function readEnquiry(body: Record<string, unknown>) {
  const name = clean(body.name, 120);
  const phone = clean(body.phone, 40);
  if (!name) return { ok: false as const, message: "A name is needed." };
  if (!phone && !clean(body.email, 200)) {
    return { ok: false as const, message: "A phone number or an email is needed." };
  }
  return {
    ok: true as const,
    value: {
      name,
      phone,
      email: clean(body.email, 200),
      interest: clean(body.interest, 120),
      quantity: clean(body.quantity, 60),
      budget: clean(body.budget, 60),
      wantedFor: clean(body.wantedFor, 120),
      destination: clean(body.destination, 160),
      message: cleanMultiline(body.message, 1500),
    },
  };
}

/**
 * The website posting an enquiry. Open to anyone, so it is rate limited by
 * where the request came from. The address itself is hashed and used only
 * for counting; it is never stored against the enquiry.
 */
export async function receiveEnquiry(request: Request, env: Env): Promise<Response> {
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;

  // A field no person can see. Anything that fills it in is not a person,
  // and is thanked and ignored rather than told it was caught.
  if (clean(body.website, 80)) return json({ ok: true });

  const parsed = readEnquiry(body);
  if (!parsed.ok) return fail(400, parsed.message);

  const from = request.headers.get("cf-connecting-ip") ?? "unknown";
  const marker = `enq:${(await sha256Hex(from)).slice(0, 24)}`;
  const since = new Date(Date.now() - WINDOW_MINUTES * 60_000).toISOString();
  const recent = await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM login_attempts WHERE email = ? AND at > ?`,
  )
    .bind(marker, since)
    .first<{ n: number }>();
  if ((recent?.n ?? 0) >= MAX_PER_WINDOW) {
    return fail(429, "That is a lot of messages at once. Please try again shortly.");
  }

  const id = `ENQ-${shortId()}`;
  const now = nowIso();
  await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO enquiries
         (id, name, phone, email, interest, quantity, budget, wanted_for,
          destination, message, source, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'website', 'New', ?, ?)`,
    ).bind(
      id,
      parsed.value.name,
      parsed.value.phone,
      parsed.value.email,
      parsed.value.interest,
      parsed.value.quantity,
      parsed.value.budget,
      parsed.value.wantedFor,
      parsed.value.destination,
      parsed.value.message,
      now,
      now,
    ),
    env.DB.prepare(`INSERT INTO login_attempts (email, at) VALUES (?, ?)`).bind(marker, now),
  ]);

  return json({ ok: true, id });
}

export async function listEnquiries(request: Request, env: Env): Promise<Response> {
  const status = new URL(request.url).searchParams.get("status") ?? "";
  const query = status && status !== "All"
    ? env.DB.prepare(
        `SELECT * FROM enquiries WHERE status = ? ORDER BY created_at DESC LIMIT 300`,
      ).bind(status)
    : env.DB.prepare(`SELECT * FROM enquiries ORDER BY created_at DESC LIMIT 300`);

  const [rows, counts] = await env.DB.batch([
    query,
    env.DB.prepare(`SELECT status, COUNT(*) AS n FROM enquiries GROUP BY status`),
  ]);

  return json({
    enquiries: ((rows.results ?? []) as unknown as Row[]).map(publicEnquiry),
    counts: counts.results ?? [],
    statuses: STATUSES,
    sources: SOURCES,
  });
}

/** One enquiry with everything written against it. */
export async function getEnquiry(env: Env, id: string): Promise<Response> {
  const row = await env.DB.prepare(`SELECT * FROM enquiries WHERE id = ?`)
    .bind(id)
    .first<Row>();
  if (!row) return fail(404, "That enquiry is no longer here.");
  const { results } = await env.DB.prepare(
    `SELECT at, email, note FROM enquiry_notes WHERE enquiry_id = ? ORDER BY id ASC`,
  )
    .bind(id)
    .all();
  return json({ enquiry: publicEnquiry(row), notes: results ?? [] });
}

/** An enquiry that came by phone, WhatsApp or in person, typed in by hand. */
export async function addEnquiry(
  request: Request,
  env: Env,
  user: Session,
): Promise<Response> {
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const parsed = readEnquiry(body);
  if (!parsed.ok) return fail(400, parsed.message);

  const source = clean(body.source, 20);
  if (!(SOURCES as readonly string[]).includes(source)) {
    return fail(400, "Say where this enquiry came from.");
  }

  const id = `ENQ-${shortId()}`;
  const now = nowIso();
  await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO enquiries
         (id, name, phone, email, interest, quantity, budget, wanted_for,
          destination, message, source, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'New', ?, ?)`,
    ).bind(
      id, parsed.value.name, parsed.value.phone, parsed.value.email,
      parsed.value.interest, parsed.value.quantity, parsed.value.budget,
      parsed.value.wantedFor, parsed.value.destination, parsed.value.message,
      source, now, now,
    ),
    env.DB.prepare(
      `INSERT INTO audit (at, email, action, target, detail) VALUES (?, ?, ?, ?, ?)`,
    ).bind(now, user.email, "enquiry.add", id, `${parsed.value.name} (${source})`),
  ]);
  return json({ id });
}

export async function setEnquiryStatus(
  request: Request,
  env: Env,
  user: Session,
  id: string,
): Promise<Response> {
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const status = clean(body.status, 40);
  if (!(STATUSES as readonly string[]).includes(status)) {
    return fail(400, "Choose a status from the list.");
  }
  const row = await env.DB.prepare(`SELECT name FROM enquiries WHERE id = ?`)
    .bind(id)
    .first<{ name: string }>();
  if (!row) return fail(404, "That enquiry is no longer here.");

  const now = nowIso();
  await env.DB.batch([
    env.DB.prepare(`UPDATE enquiries SET status = ?, updated_at = ? WHERE id = ?`)
      .bind(status, now, id),
    env.DB.prepare(
      `INSERT INTO audit (at, email, action, target, detail) VALUES (?, ?, ?, ?, ?)`,
    ).bind(now, user.email, "enquiry.status", id, `${row.name}: ${status}`),
  ]);
  return json({ ok: true, status });
}

export async function addEnquiryNote(
  request: Request,
  env: Env,
  user: Session,
  id: string,
): Promise<Response> {
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const note = cleanMultiline(body.note, 1200);
  if (!note) return fail(400, "Write something first.");
  const exists = await env.DB.prepare(`SELECT id FROM enquiries WHERE id = ?`)
    .bind(id)
    .first();
  if (!exists) return fail(404, "That enquiry is no longer here.");

  const now = nowIso();
  await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO enquiry_notes (enquiry_id, at, email, note) VALUES (?, ?, ?, ?)`,
    ).bind(id, now, user.email, note),
    env.DB.prepare(`UPDATE enquiries SET updated_at = ? WHERE id = ?`).bind(now, id),
  ]);
  return json({ ok: true });
}
