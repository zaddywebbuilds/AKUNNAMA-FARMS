import type { Env } from "./env";
import type { Session } from "./auth";
import { clean, cleanMultiline, fail, json, nowIso, shortId } from "./util";
import { publish } from "./publish";

/**
 * What real customers have said.
 *
 * Nothing invents a review, and nothing can be published without somebody
 * ticking to say the customer agreed to it being shown. A fabricated
 * review is the fastest way to lose the trust the rest of this site is
 * built on, and a real one used without permission is not much better.
 */

type Row = {
  id: string;
  name: string;
  place: string;
  words: string;
  rating: number | null;
  media_id: string;
  published: number;
  position: number;
  consent: number;
  created_at: string;
};

const publicTestimonial = (row: Row) => ({
  id: row.id,
  name: row.name,
  place: row.place,
  words: row.words,
  rating: row.rating,
  mediaId: row.media_id,
  published: !!row.published,
  position: row.position,
  consent: !!row.consent,
  createdAt: row.created_at,
});

export async function listTestimonials(env: Env): Promise<Response> {
  const { results } = await env.DB.prepare(
    `SELECT * FROM testimonials ORDER BY position ASC, created_at DESC`,
  ).all<Row>();
  return json({ testimonials: (results ?? []).map(publicTestimonial) });
}

function read(body: Record<string, unknown>) {
  const name = clean(body.name, 80);
  const words = cleanMultiline(body.words, 900);
  if (!name) return { ok: false as const, message: "Whose words are these?" };
  if (!words) return { ok: false as const, message: "What did they say?" };

  let rating: number | null = null;
  if (body.rating !== null && body.rating !== undefined && body.rating !== "") {
    const n = Number(body.rating);
    if (!Number.isInteger(n) || n < 1 || n > 5) {
      return { ok: false as const, message: "A rating is one to five, or none at all." };
    }
    rating = n;
  }

  const consent = body.consent ? 1 : 0;
  if (body.published && !consent) {
    return {
      ok: false as const,
      message:
        "This cannot go on the website until you confirm the customer agreed to it being shown.",
    };
  }

  return {
    ok: true as const,
    value: {
      name,
      place: clean(body.place, 80),
      words,
      rating,
      mediaId: clean(body.mediaId, 60),
      consent,
      published: body.published ? 1 : 0,
    },
  };
}

export async function saveTestimonial(
  request: Request,
  env: Env,
  user: Session,
  id?: string,
): Promise<Response> {
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const parsed = read(body);
  if (!parsed.ok) return fail(400, parsed.message);
  const v = parsed.value;
  const now = nowIso();

  if (id) {
    const exists = await env.DB.prepare(`SELECT id FROM testimonials WHERE id = ?`)
      .bind(id)
      .first();
    if (!exists) return fail(404, "That review is no longer here.");
    await env.DB.prepare(
      `UPDATE testimonials SET name = ?, place = ?, words = ?, rating = ?,
         media_id = ?, consent = ?, published = ? WHERE id = ?`,
    )
      .bind(v.name, v.place, v.words, v.rating, v.mediaId, v.consent, v.published, id)
      .run();
  } else {
    const last = await env.DB.prepare(
      `SELECT COALESCE(MAX(position), 0) AS p FROM testimonials`,
    ).first<{ p: number }>();
    id = `REV-${shortId()}`;
    await env.DB.prepare(
      `INSERT INTO testimonials
         (id, name, place, words, rating, media_id, published, position, consent, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind(id, v.name, v.place, v.words, v.rating, v.mediaId, v.published,
            (last?.p ?? 0) + 10, v.consent, now)
      .run();
  }

  await env.DB.prepare(
    `INSERT INTO audit (at, email, action, target, detail) VALUES (?, ?, ?, ?, ?)`,
  )
    .bind(now, user.email, "testimonial.save", id, v.name)
    .run();

  const site = await publish(env);
  return json({ id, site });
}

export async function deleteTestimonial(
  env: Env,
  user: Session,
  id: string,
): Promise<Response> {
  const row = await env.DB.prepare(`SELECT name FROM testimonials WHERE id = ?`)
    .bind(id)
    .first<{ name: string }>();
  if (!row) return fail(404, "That review is already gone.");
  await env.DB.batch([
    env.DB.prepare(`DELETE FROM testimonials WHERE id = ?`).bind(id),
    env.DB.prepare(
      `INSERT INTO audit (at, email, action, target, detail) VALUES (?, ?, ?, ?, ?)`,
    ).bind(nowIso(), user.email, "testimonial.delete", id, row.name),
  ]);
  const site = await publish(env);
  return json({ ok: true, site });
}

/** The ones the website may show: published, and consented to. */
export async function publishedTestimonials(env: Env) {
  const { results } = await env.DB.prepare(
    `SELECT id, name, place, words, rating FROM testimonials
      WHERE published = 1 AND consent = 1 ORDER BY position ASC`,
  ).all();
  return results ?? [];
}
