import type { Env } from "./env";
import {
  b64ToBytes,
  bytesToB64,
  clean,
  fail,
  json,
  nowIso,
  sha256Hex,
  timingSafeEqual,
} from "./util";

/**
 * Email and password sign-in.
 *
 * The slow part of checking a password happens in the browser, not here.
 * A Worker on Cloudflare's free plan gets ten milliseconds of processor time
 * per request, and stretching a password properly takes far longer than
 * that, so doing it on the server would simply fail.
 *
 * So the browser runs PBKDF2 over the password, 310,000 rounds, salted with
 * the user's own email address, and sends the result. The server salts that
 * again with a random value of its own and stores a plain SHA-256 of it,
 * which costs almost nothing to check.
 *
 * This is not a weaker arrangement than the usual one. Anybody who steals
 * the database still has to run 310,000 rounds for every password they want
 * to guess, which is the whole point of stretching. What changes is only
 * where that work is done.
 */

/** Rounds the browser runs. Raising this later needs every password reset. */
export const CLIENT_ITERATIONS = 310_000;
/** Bumped if the way the browser derives its key ever changes. */
export const KDF_VERSION = 1;

const COOKIE = "akf_session";
const SESSION_DAYS = 30;
const MAX_ATTEMPTS = 8;
const ATTEMPT_WINDOW_MINUTES = 15;

export type Session = { email: string; name: string; role: "owner" | "staff" };

/**
 * Twenty characters of randomness, in five readable groups.
 *
 * The alphabet leaves out anything that is misread when it is written on
 * paper and typed back in: no O against 0, no I or L against 1.
 */
const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export function newRecoveryCode(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(20));
  const chars = Array.from(bytes, (b) => CODE_ALPHABET[b % CODE_ALPHABET.length]);
  return [0, 4, 8, 12, 16].map((i) => chars.slice(i, i + 4).join("")).join("-");
}

/** Letters and digits only, so a typed code is compared to a tidy one. */
function tidyCode(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 40);
}

/**
 * Hashes a recovery code. Fast on purpose: at ninety odd bits there is
 * nothing to slow down, and the Worker has ten milliseconds to spend.
 */
export async function hashCode(code: string, saltB64: string): Promise<string> {
  const salt = b64ToBytes(saltB64);
  const text = new TextEncoder().encode(tidyCode(code));
  const buffer = new Uint8Array(salt.length + text.length);
  buffer.set(salt, 0);
  buffer.set(text, salt.length);
  const digest = await crypto.subtle.digest("SHA-256", buffer as BufferSource);
  return bytesToB64(new Uint8Array(digest));
}

/** Salts the browser's derived key again and hashes it. Cheap on purpose. */
export async function serverHash(dk: string, saltB64: string): Promise<string> {
  const salt = b64ToBytes(saltB64);
  const key = b64ToBytes(dk);
  const buffer = new Uint8Array(salt.length + key.length);
  buffer.set(salt, 0);
  buffer.set(key, salt.length);
  const digest = await crypto.subtle.digest("SHA-256", buffer as BufferSource);
  return bytesToB64(new Uint8Array(digest));
}

export function newSalt(): string {
  return bytesToB64(crypto.getRandomValues(new Uint8Array(16)));
}

/** The browser sends 32 bytes, base64. Anything else is not worth checking. */
function readDerivedKey(value: unknown): string {
  if (typeof value !== "string") return "";
  if (!/^[A-Za-z0-9+/]{43}=$/.test(value)) return "";
  return value;
}

/** 32 random bytes, base64url, which is the session cookie's value. */
function newToken(): string {
  return bytesToB64(crypto.getRandomValues(new Uint8Array(32)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=/g, "");
}

function cookieHeader(token: string, maxAgeSeconds: number): string {
  return [
    `${COOKIE}=${token}`,
    "Path=/",
    "HttpOnly",
    "Secure",
    "SameSite=Lax",
    `Max-Age=${maxAgeSeconds}`,
  ].join("; ");
}

function readCookie(request: Request): string {
  const header = request.headers.get("cookie") ?? "";
  for (const part of header.split(";")) {
    const [name, ...rest] = part.trim().split("=");
    if (name === COOKIE) return rest.join("=");
  }
  return "";
}

async function startSession(env: Env, email: string): Promise<string> {
  const token = newToken();
  const maxAge = SESSION_DAYS * 24 * 60 * 60;
  await env.DB.prepare(
    `INSERT INTO sessions (token_hash, email, created_at, expires_at)
     VALUES (?, ?, ?, ?)`,
  )
    .bind(
      await sha256Hex(token),
      email,
      nowIso(),
      new Date(Date.now() + maxAge * 1000).toISOString(),
    )
    .run();
  return cookieHeader(token, maxAge);
}

/** The signed-in user, or null. Expired sessions are cleared as they are met. */
export async function currentUser(
  request: Request,
  env: Env,
): Promise<Session | null> {
  const token = readCookie(request);
  if (!token) return null;
  const tokenHash = await sha256Hex(token);
  const row = await env.DB.prepare(
    `SELECT s.email AS email, s.expires_at AS expires_at, u.name AS name,
            u.role AS role, u.active AS active
       FROM sessions s JOIN users u ON u.email = s.email
      WHERE s.token_hash = ?`,
  )
    .bind(tokenHash)
    .first<{
      email: string;
      expires_at: string;
      name: string;
      role: string;
      active: number;
    }>();
  if (!row) return null;
  // An account that has been switched off stops working at once, without
  // waiting for its session to run out.
  if (!row.active) {
    await env.DB.prepare(`DELETE FROM sessions WHERE email = ?`).bind(row.email).run();
    return null;
  }
  if (new Date(row.expires_at).getTime() < Date.now()) {
    await env.DB.prepare(`DELETE FROM sessions WHERE token_hash = ?`)
      .bind(tokenHash)
      .run();
    return null;
  }
  return {
    email: row.email,
    name: row.name,
    role: row.role === "staff" ? "staff" : "owner",
  };
}

/** Refuses anybody but the owner. Accounts and settings are hers alone. */
export function requireOwner(user: Session): Response | null {
  if (user.role === "owner") return null;
  return fail(403, "Only the owner can do that.");
}

export async function requireUser(
  request: Request,
  env: Env,
): Promise<Session | Response> {
  const user = await currentUser(request, env);
  if (!user) return fail(401, "Please sign in again.");
  return user;
}

export async function handleLogin(request: Request, env: Env): Promise<Response> {
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const email = clean(body.email, 200).toLowerCase();
  const dk = readDerivedKey(body.dk);
  if (!email || !dk) return fail(400, "Enter your email and password.");

  const since = new Date(
    Date.now() - ATTEMPT_WINDOW_MINUTES * 60_000,
  ).toISOString();
  const recent = await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM login_attempts WHERE email = ? AND at > ?`,
  )
    .bind(email, since)
    .first<{ n: number }>();
  if ((recent?.n ?? 0) >= MAX_ATTEMPTS) {
    return fail(
      429,
      `Too many tries. Wait ${ATTEMPT_WINDOW_MINUTES} minutes and try again.`,
    );
  }

  const user = await env.DB.prepare(
    `SELECT email, name, salt, hash, role, active FROM users WHERE email = ?`,
  )
    .bind(email)
    .first<{
      email: string;
      name: string;
      salt: string;
      hash: string;
      role: string;
      active: number;
    }>();

  // The same work and the same answer whether or not the address exists, so
  // this cannot be used to find out who has an account.
  const salt = user?.salt ?? newSalt();
  const candidate = await serverHash(dk, salt);
  const ok = !!user && !!user.active && timingSafeEqual(candidate, user.hash);

  if (!ok) {
    await env.DB.prepare(`INSERT INTO login_attempts (email, at) VALUES (?, ?)`)
      .bind(email, nowIso())
      .run();
    return fail(401, "That email and password do not match.");
  }

  await env.DB.prepare(`DELETE FROM login_attempts WHERE email = ?`)
    .bind(email)
    .run();

  const cookie = await startSession(env, email);
  await env.DB.prepare(`UPDATE users SET last_seen_at = ? WHERE email = ?`)
    .bind(nowIso(), email)
    .run();

  return json(
    {
      user: {
        email: user!.email,
        name: user!.name,
        role: user!.role === "staff" ? "staff" : "owner",
      },
    },
    { headers: { "set-cookie": cookie } },
  );
}

export async function handleLogout(request: Request, env: Env): Promise<Response> {
  const token = readCookie(request);
  if (token) {
    await env.DB.prepare(`DELETE FROM sessions WHERE token_hash = ?`)
      .bind(await sha256Hex(token))
      .run();
  }
  return json({ ok: true }, { headers: { "set-cookie": cookieHeader("", 0) } });
}

export async function handlePasswordChange(
  request: Request,
  env: Env,
  user: Session,
): Promise<Response> {
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const current = readDerivedKey(body.current);
  const next = readDerivedKey(body.next);
  if (!current || !next) {
    return fail(400, "Fill in both your current and your new password.");
  }

  const row = await env.DB.prepare(`SELECT salt, hash FROM users WHERE email = ?`)
    .bind(user.email)
    .first<{ salt: string; hash: string }>();
  if (!row) return fail(401, "Please sign in again.");

  const candidate = await serverHash(current, row.salt);
  if (!timingSafeEqual(candidate, row.hash)) {
    return fail(401, "Your current password is not right.");
  }
  if (timingSafeEqual(await serverHash(next, row.salt), row.hash)) {
    return fail(400, "That is the password you already have. Choose a new one.");
  }

  const salt = newSalt();
  const hash = await serverHash(next, salt);
  await env.DB.batch([
    env.DB.prepare(
      `UPDATE users SET salt = ?, hash = ?, iterations = ? WHERE email = ?`,
    ).bind(salt, hash, CLIENT_ITERATIONS, user.email),
    // Every device is signed out, which is the point of changing a password.
    env.DB.prepare(`DELETE FROM sessions WHERE email = ?`).bind(user.email),
  ]);

  // This device included, so it is handed a fresh session straight away
  // rather than being bounced back to the sign-in page.
  const cookie = await startSession(env, user.email);
  return json({ ok: true }, { headers: { "set-cookie": cookie } });
}


/**
 * Sets a new password from a recovery code.
 *
 * Open to anybody, so it is rate limited the same way signing in is, and
 * it gives the same answer whether the address exists or the code is
 * wrong. A code works once: using it issues a new one, which is returned
 * here and shown to her once.
 */
export async function handleRecover(request: Request, env: Env): Promise<Response> {
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const email = clean(body.email, 200).toLowerCase();
  const code = clean(body.code, 60);
  const next = readDerivedKey(body.next);
  if (!email || !code || !next) {
    return fail(400, "Fill in your email, your recovery code and a new password.");
  }

  const marker = `${email}:recover`;
  const since = new Date(Date.now() - ATTEMPT_WINDOW_MINUTES * 60_000).toISOString();
  const recent = await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM login_attempts WHERE email = ? AND at > ?`,
  )
    .bind(marker, since)
    .first<{ n: number }>();
  if ((recent?.n ?? 0) >= MAX_ATTEMPTS) {
    return fail(429, `Too many tries. Wait ${ATTEMPT_WINDOW_MINUTES} minutes and try again.`);
  }

  const user = await env.DB.prepare(
    `SELECT email, recovery_salt, recovery_hash FROM users WHERE email = ?`,
  )
    .bind(email)
    .first<{ email: string; recovery_salt: string; recovery_hash: string }>();

  const salt = user?.recovery_salt || newSalt();
  const candidate = await hashCode(code, salt);
  const ok = !!user && !!user.recovery_hash && timingSafeEqual(candidate, user.recovery_hash);

  if (!ok) {
    await env.DB.prepare(`INSERT INTO login_attempts (email, at) VALUES (?, ?)`)
      .bind(marker, nowIso())
      .run();
    return fail(401, "That email and recovery code do not match.");
  }

  // The code is spent. A new one is issued in the same breath, so she is
  // never left without a way back in.
  const freshCode = newRecoveryCode();
  const codeSalt = newSalt();
  const passwordSalt = newSalt();

  await env.DB.batch([
    env.DB.prepare(
      `UPDATE users SET salt = ?, hash = ?, iterations = ?,
         recovery_salt = ?, recovery_hash = ?, recovery_set_at = ?
       WHERE email = ?`,
    ).bind(
      passwordSalt,
      await serverHash(next, passwordSalt),
      CLIENT_ITERATIONS,
      codeSalt,
      await hashCode(freshCode, codeSalt),
      nowIso(),
      email,
    ),
    env.DB.prepare(`DELETE FROM sessions WHERE email = ?`).bind(email),
    env.DB.prepare(`DELETE FROM login_attempts WHERE email IN (?, ?)`).bind(email, marker),
    env.DB.prepare(
      `INSERT INTO audit (at, email, action, target, detail) VALUES (?, ?, ?, ?, ?)`,
    ).bind(nowIso(), email, "account.recover", email, "password reset with a recovery code"),
  ]);

  const cookie = await startSession(env, email);
  return json({ ok: true, recoveryCode: freshCode }, { headers: { "set-cookie": cookie } });
}

/** Issues a new recovery code to somebody already signed in. */
export async function handleNewRecoveryCode(
  env: Env,
  user: Session,
): Promise<Response> {
  const code = newRecoveryCode();
  const salt = newSalt();
  await env.DB.batch([
    env.DB.prepare(
      `UPDATE users SET recovery_salt = ?, recovery_hash = ?, recovery_set_at = ?
       WHERE email = ?`,
    ).bind(salt, await hashCode(code, salt), nowIso(), user.email),
    env.DB.prepare(
      `INSERT INTO audit (at, email, action, target, detail) VALUES (?, ?, ?, ?, ?)`,
    ).bind(nowIso(), user.email, "account.code", user.email, "new recovery code issued"),
  ]);
  return json({ recoveryCode: code });
}
