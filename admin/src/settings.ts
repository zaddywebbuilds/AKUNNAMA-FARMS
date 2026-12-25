import type { Env } from "./env";
import type { Session } from "./auth";
import { clean, cleanMultiline, fail, json, nowIso } from "./util";
import { publish } from "./publish";

/**
 * The business details that appear all over the website.
 *
 * Until now every one of these lived in the site's source, so changing a
 * phone number needed a developer. They live here instead, and the
 * website reads them.
 *
 * One of them deliberately does not reach the website at all. Bank
 * details are never published on a public page: anybody can copy them and
 * pose as the farm. The field exists so she has them written down in one
 * place, and it is marked so nobody expects it to appear.
 */

type Field = {
  key: string;
  label: string;
  type: "text" | "textarea" | "tel" | "email" | "url" | "list";
  hint?: string;
  max?: number;
  /** Left out of what the website reads. */
  private?: boolean;
};

type Group = { key: string; name: string; icon: string; fields: Field[] };

export const GROUPS: Group[] = [
  {
    key: "business",
    name: "The business",
    icon: "home",
    fields: [
      { key: "name", label: "Business name", type: "text", max: 80 },
      { key: "tagline", label: "Tagline", type: "text", max: 80 },
      { key: "strapline", label: "Strapline", type: "text", max: 80 },
      {
        key: "cacNumber",
        label: "CAC registration number",
        type: "text",
        max: 40,
        hint: "Shown on the website only once it is filled in. Leave it empty rather than guessing.",
      },
    ],
  },
  {
    key: "contact",
    name: "How customers reach you",
    icon: "phone",
    fields: [
      { key: "whatsapp", label: "WhatsApp number", type: "tel", max: 30,
        hint: "As you would write it, such as 0916 946 7048." },
      { key: "phone", label: "Phone number", type: "tel", max: 30 },
      { key: "email", label: "Email address", type: "email", max: 120,
        hint: "Leave empty and no email is shown anywhere." },
    ],
  },
  {
    key: "place",
    name: "Where the farm is",
    icon: "truck",
    fields: [
      { key: "village", label: "Village", type: "text", max: 60 },
      { key: "lga", label: "Local government area", type: "text", max: 60 },
      { key: "state", label: "State", type: "text", max: 60 },
      { key: "landmark", label: "Nearest landmark", type: "text", max: 120 },
      { key: "mapsQuery", label: "What to search for on a map", type: "text", max: 160 },
      { key: "hours", label: "Opening hours", type: "textarea", max: 300,
        hint: "One line per day, or one line for all of them." },
    ],
  },
  {
    key: "social",
    name: "Social media",
    icon: "gallery",
    fields: [
      { key: "facebook", label: "Facebook", type: "url", max: 200 },
      { key: "instagram", label: "Instagram", type: "url", max: 200 },
      { key: "tiktok", label: "TikTok", type: "url", max: 200 },
    ],
  },
  {
    key: "delivery",
    name: "Where you deliver",
    icon: "truck",
    fields: [
      { key: "areas", label: "Places you deliver to", type: "list", max: 1200,
        hint: "One place per line." },
      { key: "note", label: "What to say about delivery", type: "textarea", max: 500 },
    ],
  },
  {
    key: "payment",
    name: "Payment",
    icon: "price",
    fields: [
      { key: "method", label: "How customers pay", type: "text", max: 200 },
      {
        key: "bank",
        label: "Bank details, for your reference only",
        type: "textarea",
        max: 500,
        private: true,
        hint: "NEVER shown on the website. Anybody could copy published account details and pose as the farm, so they are confirmed with each buyer directly. This is only so you have them in one place.",
      },
    ],
  },
];

const BY_KEY: Map<string, Field> = new Map(
  GROUPS.flatMap((g) => g.fields.map((f) => [`${g.key}.${f.key}`, f] as [string, Field])),
);

export async function listSettings(env: Env): Promise<Response> {
  const { results } = await env.DB.prepare(`SELECT key, value FROM settings`).all<{
    key: string;
    value: string;
  }>();
  const values: Record<string, string> = {};
  for (const row of results ?? []) values[row.key] = row.value;
  return json({ groups: GROUPS, values });
}

export async function saveSettings(
  request: Request,
  env: Env,
  user: Session,
): Promise<Response> {
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const writes: D1PreparedStatement[] = [];
  const now = nowIso();

  for (const [key, raw] of Object.entries(body)) {
    const field = BY_KEY.get(key);
    // Anything the settings do not declare is dropped, not stored.
    if (!field) continue;

    const max = field.max ?? 200;
    let value =
      field.type === "textarea" || field.type === "list"
        ? cleanMultiline(raw, max)
        : clean(raw, max);

    if (field.type === "url" && value && !/^https:\/\//i.test(value)) {
      return fail(400, `${field.label} must start with https://`);
    }
    if (field.type === "email" && value && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value)) {
      return fail(400, `${field.label} does not look like an email address.`);
    }
    if (field.type === "tel" && value && !/^[0-9+()\s-]{7,}$/.test(value)) {
      return fail(400, `${field.label} does not look like a phone number.`);
    }

    writes.push(
      env.DB.prepare(
        `INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
      ).bind(key, value, now),
    );
  }

  if (!writes.length) return fail(400, "Nothing to save.");
  writes.push(
    env.DB.prepare(
      `INSERT INTO audit (at, email, action, target, detail) VALUES (?, ?, ?, ?, ?)`,
    ).bind(now, user.email, "settings.save", "settings", `${writes.length} fields`),
  );
  await env.DB.batch(writes);

  const site = await publish(env);
  return json({ ok: true, site });
}

/** What the website is allowed to read. Private fields never appear. */
export async function publishedSettings(env: Env): Promise<Record<string, string>> {
  const { results } = await env.DB.prepare(`SELECT key, value FROM settings`).all<{
    key: string;
    value: string;
  }>();
  const out: Record<string, string> = {};
  for (const row of results ?? []) {
    const field = BY_KEY.get(row.key);
    if (!field || field.private) continue;
    if (row.value) out[row.key] = row.value;
  }
  return out;
}
