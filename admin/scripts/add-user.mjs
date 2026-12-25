/*
  Creates, or resets, a person who can sign in to the editor.

    node scripts/add-user.mjs alozie@example.com "Alozie Akudo Clementina"

  A strong password is generated and shown once. Give it to her by hand,
  not by email, and have her change it from the editor's account screen the
  first time she signs in.

  Pass --out <file> to write the credentials to a file instead of printing
  them, which is what you want if anything else can see this terminal.
  Delete the file once she has the password.

  Pass --local to work on the test database instead of the live one.
*/

import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { webcrypto as crypto } from "node:crypto";
import { writeFileSync } from "node:fs";

const CLIENT_ITERATIONS = 310_000;
const KDF_VERSION = 1;

const args = process.argv.slice(2);
const local = args.includes("--local");
const outAt = args.indexOf("--out");
const outFile = outAt === -1 ? "" : args[outAt + 1];
const positional = args.filter(
  (a, i) => !a.startsWith("--") && i !== outAt + 1,
);
const [email, name = ""] = positional;

if (!email || !email.includes("@")) {
  console.error('Usage: node scripts/add-user.mjs <email> "<name>" [--local]');
  process.exit(1);
}

const b64 = (bytes) => Buffer.from(bytes).toString("base64");

/** The same derivation the browser does, so the stored hash matches. */
async function deriveKey(address, password) {
  const encoder = new TextEncoder();
  const saltSource = `akunnama-farms:v${KDF_VERSION}:${address.trim().toLowerCase()}`;
  const salt = await crypto.subtle.digest("SHA-256", encoder.encode(saltSource));
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: CLIENT_ITERATIONS, hash: "SHA-256" },
    key,
    256,
  );
  return b64(new Uint8Array(bits));
}

/**
 * Twenty characters of randomness, in five readable groups. The alphabet
 * leaves out anything misread off paper: no O against 0, no I or L
 * against 1. This is how she gets back in if she forgets her password,
 * because nothing here can send her an email.
 */
function makeRecoveryCode() {
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(20));
  const chars = Array.from(bytes, (b) => alphabet[b % alphabet.length]);
  return [0, 4, 8, 12, 16].map((i) => chars.slice(i, i + 4).join("")).join("-");
}

/** Readable out loud over the phone, and still hard to guess. */
function makePassword() {
  const words = [
    "cattle", "harvest", "compound", "morning", "pasture", "market",
    "yellow", "river", "palm", "thunder", "mango", "copper", "silver",
    "basket", "lantern", "garden", "orange", "pepper", "cotton", "ridge",
  ];
  const pick = () => {
    const i = crypto.getRandomValues(new Uint32Array(1))[0] % words.length;
    return words[i];
  };
  const digits = (crypto.getRandomValues(new Uint32Array(1))[0] % 9000) + 1000;
  return `${pick()}-${pick()}-${pick()}-${digits}`;
}

const password = makePassword();
const address = email.trim().toLowerCase();
const dk = await deriveKey(address, password);

const recoveryCode = makeRecoveryCode();
const recoverySalt = crypto.getRandomValues(new Uint8Array(16));
const recoveryHash = b64(
  new Uint8Array(
    await crypto.subtle.digest(
      "SHA-256",
      (() => {
        const text = new TextEncoder().encode(recoveryCode.replace(/-/g, ""));
        const joined = new Uint8Array(recoverySalt.length + text.length);
        joined.set(recoverySalt, 0);
        joined.set(text, recoverySalt.length);
        return joined;
      })(),
    ),
  ),
);

const saltBytes = crypto.getRandomValues(new Uint8Array(16));
const dkBytes = Buffer.from(dk, "base64");
const combined = new Uint8Array(saltBytes.length + dkBytes.length);
combined.set(saltBytes, 0);
combined.set(dkBytes, saltBytes.length);
const hash = b64(new Uint8Array(await crypto.subtle.digest("SHA-256", combined)));
const salt = b64(saltBytes);

const quote = (value) => `'${String(value).replace(/'/g, "''")}'`;
const sql = `INSERT INTO users
  (email, name, salt, hash, iterations, created_at,
   recovery_salt, recovery_hash, recovery_set_at)
VALUES (${quote(address)}, ${quote(name)}, ${quote(salt)}, ${quote(hash)},
  ${CLIENT_ITERATIONS}, ${quote(new Date().toISOString())},
  ${quote(b64(recoverySalt))}, ${quote(recoveryHash)}, ${quote(new Date().toISOString())})
ON CONFLICT(email) DO UPDATE SET
  name = excluded.name,
  salt = excluded.salt,
  hash = excluded.hash,
  iterations = excluded.iterations,
  recovery_salt = excluded.recovery_salt,
  recovery_hash = excluded.recovery_hash,
  recovery_set_at = excluded.recovery_set_at;
DELETE FROM sessions WHERE email = ${quote(address)};`;

/**
 * Runs a wrangler command.
 *
 * Wrangler's entry point is handed straight to Node rather than going
 * through npx. On Windows npx is a .cmd file, which cannot be started
 * without a shell, and putting a block of SQL through a shell is a good
 * way to lose a quotation mark.
 */
function wrangler(args) {
  const binary = resolve(
    dirname(fileURLToPath(import.meta.url)),
    "../node_modules/wrangler/bin/wrangler.js",
  );
  execFileSync(process.execPath, [binary, ...args], { stdio: "inherit" });
}

wrangler([
  "d1",
  "execute",
  "akunnama",
  local ? "--local" : "--remote",
  "--command",
  sql,
]);

const credentials = [
  "Akunnama Farms website editor",
  "",
  `  Address   ${process.env.ADMIN_URL ?? "the editor's address"}`,
  `  Email     ${address}`,
  `  Password  ${password}`,
  "",
  `  Recovery code  ${recoveryCode}`,
  "",
  "The recovery code is how she gets back in if she forgets the password.",
  "Nothing here can send her an email, so this is the way back. She should",
  "keep it somewhere safe and away from the phone she signs in with. Using",
  "it sets a new password and issues a fresh code.",
  "",
  "Neither of these is stored anywhere and neither can be shown again.",
  "Hand it over in person or by voice, not by email or WhatsApp, and have",
  "her change it from the gear icon in the editor once she is signed in.",
  "Then delete this file.",
  "",
].join("\n");

console.log("");
console.log("  Account ready.");
if (outFile) {
  writeFileSync(outFile, credentials);
  console.log(`  Email and password written to ${outFile}`);
  console.log("  Nothing was printed here. Open that file to read them.");
} else {
  console.log("");
  console.log(credentials);
}
console.log("");
