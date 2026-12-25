/*
  Issues a recovery code to somebody who already has an account, without
  touching their password.

    node scripts/recovery-code.mjs her@email.example [--out <file>] [--local]

  Use it for an account made before recovery codes existed, or when a code
  has been lost. Issuing one cancels any previous code.
*/

import { execFileSync } from "node:child_process";
import { appendFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { webcrypto as crypto } from "node:crypto";

const args = process.argv.slice(2);
const local = args.includes("--local");
const outAt = args.indexOf("--out");
const outFile = outAt === -1 ? "" : args[outAt + 1];
const [email] = args.filter((a, i) => !a.startsWith("--") && i !== outAt + 1);

if (!email || !email.includes("@")) {
  console.error("Usage: node scripts/recovery-code.mjs <email> [--out <file>] [--local]");
  process.exit(1);
}

const b64 = (bytes) => Buffer.from(bytes).toString("base64");

function makeRecoveryCode() {
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(20));
  const chars = Array.from(bytes, (b) => alphabet[b % alphabet.length]);
  return [0, 4, 8, 12, 16].map((i) => chars.slice(i, i + 4).join("")).join("-");
}

const address = email.trim().toLowerCase();
const code = makeRecoveryCode();
const salt = crypto.getRandomValues(new Uint8Array(16));
const text = new TextEncoder().encode(code.replace(/-/g, ""));
const joined = new Uint8Array(salt.length + text.length);
joined.set(salt, 0);
joined.set(text, salt.length);
const hash = b64(new Uint8Array(await crypto.subtle.digest("SHA-256", joined)));

const q = (v) => `'${String(v).replace(/'/g, "''")}'`;
const binary = resolve(
  dirname(fileURLToPath(import.meta.url)),
  "../node_modules/wrangler/bin/wrangler.js",
);
const out = execFileSync(
  process.execPath,
  [binary, "d1", "execute", "akunnama", local ? "--local" : "--remote", "-y", "--command",
   `UPDATE users SET recovery_salt = ${q(b64(salt))}, recovery_hash = ${q(hash)},
      recovery_set_at = ${q(new Date().toISOString())} WHERE email = ${q(address)};
    SELECT changes() AS updated;`],
  { encoding: "utf8", stdio: ["ignore", "pipe", "inherit"],
    env: { ...process.env, WRANGLER_HIDE_BANNER: "true" } },
);

if (/"updated":\s*0/.test(out)) {
  console.error(`\n  No account for ${address}. Nothing changed.\n`);
  process.exit(1);
}

const lines = [
  "",
  `  Recovery code for ${address}`,
  `    ${code}`,
  "",
  "  This is the way back in if the password is forgotten, because nothing",
  "  here can send an email. Keep it somewhere safe and away from the phone",
  "  used to sign in. Using it sets a new password and issues a fresh code.",
  "  Any earlier code has just stopped working.",
  "",
].join("\n");

if (outFile) {
  appendFileSync(outFile, lines);
  console.log(`\n  Recovery code written to ${outFile}\n  Nothing was printed here.\n`);
} else {
  console.log(lines);
}
