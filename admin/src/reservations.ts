import type { Env } from "./env";
import type { Session } from "./auth";
import { clean, cleanMultiline, fail, json, nowIso, shortId } from "./util";
import { publish } from "./publish";

/**
 * Animals held for a customer, and what has been paid.
 *
 * Nothing here talks to a bank. Every payment is recorded by a named
 * person who saw the money arrive, and the record says who. That is the
 * honest arrangement, and it is also the only safe one: a website that
 * claimed to confirm payments by itself would eventually confirm one that
 * never happened.
 */

export const STATUSES = [
  "Held",
  "Deposit paid",
  "Paid in full",
  "Completed",
  "Cancelled",
] as const;

const FULFILMENT = ["Collection", "Delivery"] as const;
/** A reservation that is over and done with no longer holds an animal. */
const CLOSED = new Set(["Completed", "Cancelled"]);

type Row = {
  id: string;
  customer_name: string;
  customer_phone: string;
  listing_id: string;
  listing_title: string;
  quantity: number;
  agreed_price: number | null;
  reserved_on: string;
  due_on: string;
  fulfilment: string;
  status: string;
  notes: string;
  created_at: string;
  updated_at: string;
};

function publicReservation(row: Row, paid = 0) {
  return {
    id: row.id,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    listingId: row.listing_id,
    listingTitle: row.listing_title,
    quantity: row.quantity,
    agreedPrice: row.agreed_price,
    paid,
    outstanding:
      row.agreed_price === null ? null : Math.max(0, row.agreed_price - paid),
    reservedOn: row.reserved_on,
    dueOn: row.due_on,
    fulfilment: row.fulfilment,
    status: row.status,
    notes: row.notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/** A date, or nothing. Refuses anything that is not a real day. */
function readDate(value: unknown): string {
  const text = clean(value, 20);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return "";
  const d = new Date(`${text}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? "" : text;
}

function readMoney(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const n = typeof value === "number" ? value : Number(String(value).replace(/[^\d.]/g, ""));
  if (!Number.isFinite(n) || n < 0 || n > 1_000_000_000) return null;
  return Math.round(n);
}

export async function listReservations(request: Request, env: Env): Promise<Response> {
  const status = new URL(request.url).searchParams.get("status") ?? "";
  const rows = await (status && status !== "All"
    ? env.DB.prepare(
        `SELECT * FROM reservations WHERE status = ? ORDER BY created_at DESC LIMIT 300`,
      ).bind(status)
    : env.DB.prepare(`SELECT * FROM reservations ORDER BY created_at DESC LIMIT 300`)
  ).all<Row>();

  const { results: sums } = await env.DB.prepare(
    `SELECT reservation_id, COALESCE(SUM(amount), 0) AS paid
       FROM payments GROUP BY reservation_id`,
  ).all<{ reservation_id: string; paid: number }>();
  const paidBy = new Map((sums ?? []).map((s) => [s.reservation_id, s.paid]));

  return json({
    reservations: (rows.results ?? []).map((r) =>
      publicReservation(r, paidBy.get(r.id) ?? 0),
    ),
    statuses: STATUSES,
    fulfilment: FULFILMENT,
  });
}

export async function getReservation(env: Env, id: string): Promise<Response> {
  const row = await env.DB.prepare(`SELECT * FROM reservations WHERE id = ?`)
    .bind(id)
    .first<Row>();
  if (!row) return fail(404, "That reservation is no longer here.");
  const { results } = await env.DB.prepare(
    `SELECT id, at, amount, method, reference, recorded_by, note
       FROM payments WHERE reservation_id = ? ORDER BY id ASC`,
  )
    .bind(id)
    .all<{ amount: number }>();
  const paid = (results ?? []).reduce((n, p) => n + Number(p.amount || 0), 0);
  return json({ reservation: publicReservation(row, paid), payments: results ?? [] });
}

export async function createReservation(
  request: Request,
  env: Env,
  user: Session,
): Promise<Response> {
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const name = clean(body.customerName, 120);
  if (!name) return fail(400, "Whose reservation is this?");

  const listingId = clean(body.listingId, 40);
  let listingTitle = "";
  if (listingId) {
    const listing = await env.DB.prepare(
      `SELECT title, quantity, reserved_count FROM listings WHERE id = ?`,
    )
      .bind(listingId)
      .first<{ title: string; quantity: number; reserved_count: number }>();
    if (!listing) return fail(404, "That animal is not on the list.");
    listingTitle = listing.title;

    // Where a count is kept, do not let more be promised than exist. A
    // quantity of zero means nobody is counting, so nothing is enforced.
    const wanted = Math.max(1, Number(body.quantity) || 1);
    if (listing.quantity > 0 && listing.reserved_count + wanted > listing.quantity) {
      const left = Math.max(0, listing.quantity - listing.reserved_count);
      return fail(
        409,
        left
          ? `Only ${left} of those are left unreserved.`
          : "Those are all reserved already.",
      );
    }
  }

  const quantity = Math.max(1, Number(body.quantity) || 1);
  const id = `RES-${shortId()}`;
  const now = nowIso();

  await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO reservations
         (id, customer_name, customer_phone, listing_id, listing_title, quantity,
          agreed_price, reserved_on, due_on, fulfilment, status, notes,
          created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Held', ?, ?, ?)`,
    ).bind(
      id,
      name,
      clean(body.customerPhone, 40),
      listingId,
      listingTitle,
      quantity,
      readMoney(body.agreedPrice),
      readDate(body.reservedOn) || now.slice(0, 10),
      readDate(body.dueOn),
      (FULFILMENT as readonly string[]).includes(clean(body.fulfilment, 20))
        ? clean(body.fulfilment, 20)
        : "",
      cleanMultiline(body.notes, 800),
      now,
      now,
    ),
    ...(listingId
      ? [
          env.DB.prepare(
            `UPDATE listings SET reserved_count = reserved_count + ? WHERE id = ?`,
          ).bind(quantity, listingId),
        ]
      : []),
    env.DB.prepare(
      `INSERT INTO audit (at, email, action, target, detail) VALUES (?, ?, ?, ?, ?)`,
    ).bind(now, user.email, "reservation.create", id, `${name}${listingTitle ? " / " + listingTitle : ""}`),
  ]);

  return json({ id });
}

export async function setReservationStatus(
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
  const row = await env.DB.prepare(`SELECT * FROM reservations WHERE id = ?`)
    .bind(id)
    .first<Row>();
  if (!row) return fail(404, "That reservation is no longer here.");
  if (row.status === status) return json({ ok: true, status });

  const wasClosed = CLOSED.has(row.status);
  const nowClosed = CLOSED.has(status);
  const now = nowIso();
  const writes: D1PreparedStatement[] = [
    env.DB.prepare(`UPDATE reservations SET status = ?, updated_at = ? WHERE id = ?`)
      .bind(status, now, id),
  ];

  // An animal stops being held once the reservation is finished or called
  // off, and is held again if it is reopened.
  if (row.listing_id && wasClosed !== nowClosed) {
    writes.push(
      env.DB.prepare(
        `UPDATE listings SET reserved_count = MAX(0, reserved_count + ?) WHERE id = ?`,
      ).bind(nowClosed ? -row.quantity : row.quantity, row.listing_id),
    );
  }
  // A completed reservation means the animal has gone.
  if (row.listing_id && status === "Completed") {
    writes.push(
      env.DB.prepare(`UPDATE listings SET status = 'Sold' WHERE id = ?`).bind(row.listing_id),
    );
  }
  writes.push(
    env.DB.prepare(
      `INSERT INTO audit (at, email, action, target, detail) VALUES (?, ?, ?, ?, ?)`,
    ).bind(now, user.email, "reservation.status", id, `${row.customer_name}: ${status}`),
  );

  await env.DB.batch(writes);
  const site = status === "Completed" ? await publish(env) : null;
  return json({ ok: true, status, site });
}

/** Records money that a person saw arrive. */
export async function addPayment(
  request: Request,
  env: Env,
  user: Session,
  id: string,
): Promise<Response> {
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const amount = readMoney(body.amount);
  if (!amount || amount <= 0) return fail(400, "How much was received?");

  const row = await env.DB.prepare(
    `SELECT customer_name, agreed_price FROM reservations WHERE id = ?`,
  )
    .bind(id)
    .first<{ customer_name: string; agreed_price: number | null }>();
  if (!row) return fail(404, "That reservation is no longer here.");

  const now = nowIso();
  await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO payments (reservation_id, at, amount, method, reference, recorded_by, note)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    ).bind(
      id,
      readDate(body.at) || now.slice(0, 10),
      amount,
      clean(body.method, 60),
      clean(body.reference, 120),
      user.email,
      cleanMultiline(body.note, 400),
    ),
    env.DB.prepare(`UPDATE reservations SET updated_at = ? WHERE id = ?`).bind(now, id),
    env.DB.prepare(
      `INSERT INTO audit (at, email, action, target, detail) VALUES (?, ?, ?, ?, ?)`,
    ).bind(now, user.email, "payment.record", id, `${row.customer_name}: ${amount}`),
  ]);

  // Move the reservation along on its own, but never past what was agreed.
  const { results } = await env.DB.prepare(
    `SELECT COALESCE(SUM(amount), 0) AS paid FROM payments WHERE reservation_id = ?`,
  )
    .bind(id)
    .all<{ paid: number }>();
  const paid = Number(results?.[0]?.paid ?? 0);
  if (row.agreed_price !== null) {
    const status = paid >= row.agreed_price ? "Paid in full" : "Deposit paid";
    await env.DB.prepare(
      `UPDATE reservations SET status = ? WHERE id = ? AND status IN ('Held', 'Deposit paid')`,
    )
      .bind(status, id)
      .run();
  }

  return json({ ok: true, paid });
}
