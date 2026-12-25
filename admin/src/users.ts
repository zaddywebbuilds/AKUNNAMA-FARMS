import type { Env } from "./env";
import {
  CLIENT_ITERATIONS,
  newRecoveryCode,
  newSalt,
  hashCode,
  serverHash,
  type Session,
} from "./auth";
import { clean, fail, json, nowIso } from "./util";

/**
 * Who can sign in.
 *
 * Two roles. The owner can do everything. Staff can work the day to day
 * list, animals, enquiries, reservations and pictures, but cannot touch
 * accounts or the business settings, and cannot delete an animal outright.
 *
 * Adding somebody produces a password and a recovery code, shown once. The
 * server never sees a plain password: the browser stretches it first, so
 * here a new account is created with a password the owner types into the
 * form and nothing is stored that could be read back.
 */

type Row = {
  email: string;
  name: string;
  role: string;
  active: number;
  created_at: string;
  last_seen_at: string;
  recovery_set_at: string;
};

export async function listUsers(env: Env): Promise<Response> {
  const { results } = await env.DB.prepare(
    `SELECT email, name, role, active, created_at, last_seen_at, recovery_set_at
       FROM users ORDER BY created_at ASC`,
  ).all<Row>();
  return json({
    users: (results ?? []).map((u) => ({
      email: u.email,
      name: u.name,
      role: u.role,
      active: !!u.active,
      createdAt: u.created_at,
      lastSeenAt: u.last_seen_at,
      hasRecoveryCode: !!u.recovery_set_at,
    })),
  });
}

/** The browser sends 32 bytes, base64, the same as signing in. */
function readDerivedKey(value: unknown): string {
  if (typeof value !== "string") return "";
  return /^[A-Za-z0-9+/]{43}=$/.test(value) ? value : "";
}

export async function addUser(
  request: Request,
  env: Env,
  owner: Session,
): Promise<Response> {
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const email = clean(body.email, 200).toLowerCase();
  const name = clean(body.name, 120);
  const dk = readDerivedKey(body.dk);
  const role = clean(body.role, 20) === "owner" ? "owner" : "staff";

  if (!email.includes("@")) return fail(400, "That does not look like an email address.");
  if (!name) return fail(400, "What is this person called?");
  if (!dk) return fail(400, "Give them a password of at least 10 characters.");

  const exists = await env.DB.prepare(`SELECT email FROM users WHERE email = ?`)
    .bind(email)
    .first();
  if (exists) return fail(409, "Somebody already signs in with that address.");

  const salt = newSalt();
  const code = newRecoveryCode();
  const codeSalt = newSalt();
  const now = nowIso();

  await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO users
         (email, name, salt, hash, iterations, created_at, role, active,
          recovery_salt, recovery_hash, recovery_set_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)`,
    ).bind(
      email, name, salt, await serverHash(dk, salt), CLIENT_ITERATIONS, now,
      role, codeSalt, await hashCode(code, codeSalt), now,
    ),
    env.DB.prepare(
      `INSERT INTO audit (at, email, action, target, detail) VALUES (?, ?, ?, ?, ?)`,
    ).bind(now, owner.email, "user.add", email, `${name} (${role})`),
  ]);

  return json({ email, recoveryCode: code });
}

/** Switches an account off, or back on. The owner cannot lock herself out. */
export async function setUserActive(
  request: Request,
  env: Env,
  owner: Session,
  email: string,
): Promise<Response> {
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const active = body.active ? 1 : 0;
  if (email === owner.email && !active) {
    return fail(400, "You cannot switch off your own account.");
  }
  const row = await env.DB.prepare(`SELECT name FROM users WHERE email = ?`)
    .bind(email)
    .first<{ name: string }>();
  if (!row) return fail(404, "There is no such account.");

  const writes: D1PreparedStatement[] = [
    env.DB.prepare(`UPDATE users SET active = ? WHERE email = ?`).bind(active, email),
    env.DB.prepare(
      `INSERT INTO audit (at, email, action, target, detail) VALUES (?, ?, ?, ?, ?)`,
    ).bind(nowIso(), owner.email, active ? "user.enable" : "user.disable", email, row.name),
  ];
  if (!active) {
    writes.push(env.DB.prepare(`DELETE FROM sessions WHERE email = ?`).bind(email));
  }
  await env.DB.batch(writes);
  return json({ ok: true, active: !!active });
}

/** Gives somebody a new recovery code, for when theirs is lost. */
export async function resetUserRecovery(
  env: Env,
  owner: Session,
  email: string,
): Promise<Response> {
  const row = await env.DB.prepare(`SELECT name FROM users WHERE email = ?`)
    .bind(email)
    .first<{ name: string }>();
  if (!row) return fail(404, "There is no such account.");

  const code = newRecoveryCode();
  const salt = newSalt();
  await env.DB.batch([
    env.DB.prepare(
      `UPDATE users SET recovery_salt = ?, recovery_hash = ?, recovery_set_at = ?
       WHERE email = ?`,
    ).bind(salt, await hashCode(code, salt), nowIso(), email),
    env.DB.prepare(
      `INSERT INTO audit (at, email, action, target, detail) VALUES (?, ?, ?, ?, ?)`,
    ).bind(nowIso(), owner.email, "user.recovery", email, row.name),
  ]);
  return json({ recoveryCode: code });
}
