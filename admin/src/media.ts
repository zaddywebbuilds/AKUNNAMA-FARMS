import type { Env } from "./env";
import type { Session } from "./auth";
import { clean, fail, json, nowIso, shortId } from "./util";

/**
 * Photographs the farm uploads herself.
 *
 * They arrive already resized. The browser does that work on the phone
 * before anything is sent, which keeps a four megabyte camera photograph
 * from being pushed over a Nigerian mobile connection and means no image
 * library has to run on the server. What reaches here is three small WebP
 * files, the largest around 150 KB.
 *
 * The bytes go into the database. That is an odd home for an image and
 * with object storage available it would be object storage, but R2 needs
 * a payment card on the account and this does not. The build then copies
 * every upload into the static site, so visitors are served from GitHub's
 * network and this Worker is only the fallback while a build catches up.
 *
 * Video is not handled here. Converting a phone recording into something
 * that will play over 3G needs ffmpeg, and there is nowhere free to run
 * it in this arrangement, so clips still go through the developer. Better
 * that than putting a 50 MB upload straight onto the site.
 */

/** A single resized WebP should never be anywhere near this. */
const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
const MAX_WIDTHS = 4;

type MediaRow = {
  sha256: string;
  caption: string;
  id: string;
  kind: string;
  title: string;
  alt: string;
  category: string;
  w: number;
  h: number;
  src: string;
  srcset: string;
  status: string;
  note: string;
  bytes: number;
  created_at: string;
};

/**
 * Pulls an uploaded file out of a form.
 *
 * The Workers type for FormData.get says "string", but a multipart upload
 * really does hand back a File, so this checks the shape rather than the
 * declared type.
 */
function fileFrom(form: FormData, name: string): File | null {
  const value = form.get(name) as unknown;
  if (value && typeof value === "object" && "stream" in (value as object)) {
    return value as File;
  }
  return null;
}

function publicMedia(row: MediaRow) {
  let srcset: unknown = [];
  try {
    srcset = JSON.parse(row.srcset);
  } catch {
    srcset = [];
  }
  return {
    id: row.id,
    kind: row.kind,
    title: row.title,
    alt: row.alt,
    caption: row.caption,
    category: row.category,
    w: row.w,
    h: row.h,
    src: row.src,
    srcset,
    status: row.status,
    note: row.note,
    bytes: row.bytes,
    createdAt: row.created_at,
  };
}

/**
 * Where each picture is used.
 *
 * Worked out by looking, every time it is asked for, rather than kept in
 * a table of its own. A table would drift the first time somebody changed
 * a listing, and then the warning about deleting a picture in use would
 * be the thing that was wrong.
 */
async function usageMap(env: Env): Promise<Map<string, string[]>> {
  const used = new Map<string, string[]>();
  const add = (id: string, where: string) => {
    if (!id) return;
    const list = used.get(id) ?? [];
    if (!list.includes(where)) list.push(where);
    used.set(id, list);
  };
  // Anything referring to an upload mentions its id in the address.
  const mention = (text: string, where: string) => {
    for (const match of text.matchAll(/\/m\/(up-[a-z0-9]+)-/g)) add(match[1], where);
  };

  const [listings, sections, reviews] = await env.DB.batch([
    env.DB.prepare(`SELECT title, image, gallery FROM listings`),
    env.DB.prepare(`SELECT name, page_slug, published, draft FROM sections`),
    env.DB.prepare(`SELECT name, media_id FROM testimonials`),
  ]);

  for (const row of (listings.results ?? []) as { title: string; image: string; gallery: string }[]) {
    mention(`${row.image} ${row.gallery}`, row.title);
  }
  for (const row of (sections.results ?? []) as {
    name: string; page_slug: string; published: string; draft: string;
  }[]) {
    mention(`${row.published} ${row.draft}`, `${row.page_slug}: ${row.name}`);
  }
  for (const row of (reviews.results ?? []) as { name: string; media_id: string }[]) {
    add(row.media_id, `review from ${row.name}`);
  }
  return used;
}

export async function listMedia(request: Request, env: Env): Promise<Response> {
  const { results } = await env.DB.prepare(
    `SELECT id, kind, title, alt, caption, category, w, h, src, srcset, status,
            note, sha256, bytes, created_at
       FROM media ORDER BY created_at DESC`,
  ).all<MediaRow>();

  // How much of the database the pictures are using, so nobody has to
  // discover the limit by hitting it.
  const used = await env.DB.prepare(
    `SELECT COALESCE(SUM(bytes), 0) AS total FROM files`,
  ).first<{ total: number }>();

  const usage = await usageMap(env);
  return json({
    media: (results ?? []).map((row) => ({
      ...publicMedia(row),
      usedIn: usage.get(row.id) ?? [],
    })),
    storage: { usedBytes: used?.total ?? 0, limitBytes: 500 * 1024 * 1024 },
  });
}

export async function uploadImage(
  request: Request,
  env: Env,
  user: Session,
): Promise<Response> {
  const form = await request.formData().catch(() => null);
  if (!form) return fail(400, "That upload did not arrive in one piece.");

  const alt = clean(form.get("alt"), 300);
  if (!alt) {
    return fail(
      400,
      "Describe the picture in a few words, so it still makes sense to someone who cannot see it.",
    );
  }
  const title = clean(form.get("title"), 120) || alt.slice(0, 60);
  const category = clean(form.get("category"), 40);
  const fullWidth = Number(form.get("w")) || 0;
  const fullHeight = Number(form.get("h")) || 0;
  if (!fullWidth || !fullHeight) {
    return fail(400, "That picture's size did not come through. Try again.");
  }

  // The browser says which sizes it made, because a photograph narrower
  // than 1600 pixels is never enlarged to fill a size it does not have.
  const widths = clean(form.get("widths"), 60)
    .split(",")
    .map((value) => Number(value.trim()))
    .filter((value) => Number.isInteger(value) && value > 0 && value <= 4000)
    .slice(0, MAX_WIDTHS);
  if (!widths.length) return fail(400, "That picture did not come through. Try again.");

  // The largest file is fingerprinted, so the same photograph uploaded
  // twice is spotted rather than quietly stored again. She is told and
  // can go ahead anyway, because sometimes a near duplicate is wanted.
  const biggest = fileFrom(form, `w${Math.max(...widths)}`);
  let fingerprint = "";
  if (biggest) {
    const digest = await crypto.subtle.digest("SHA-256", await biggest.arrayBuffer());
    fingerprint = Array.from(new Uint8Array(digest), (b) =>
      b.toString(16).padStart(2, "0"),
    ).join("");
    if (!clean(form.get("anyway"), 10)) {
      const twin = await env.DB.prepare(
        `SELECT id, title FROM media WHERE sha256 = ? LIMIT 1`,
      )
        .bind(fingerprint)
        .first<{ id: string; title: string }>();
      if (twin) {
        return json(
          {
            duplicate: true,
            of: twin.id,
            title: twin.title,
            error: `You have already uploaded this exact photograph, as "${twin.title}".`,
          },
          { status: 409 },
        );
      }
    }
  }

  const id = `up-${shortId()}`;
  const srcset: { w: number; h: number; file: string }[] = [];
  const writes: D1PreparedStatement[] = [];
  let total = 0;

  for (const width of widths) {
    const file = fileFrom(form, `w${width}`);
    if (!file) continue;
    if (file.size > MAX_IMAGE_BYTES) {
      return fail(400, "One of those files is far too big. Try a smaller picture.");
    }
    const height = Math.round((fullHeight / fullWidth) * width);
    const key = `${id}-${width}.webp`;
    const bytes = await file.arrayBuffer();

    writes.push(
      env.DB.prepare(
        `INSERT INTO files (key, media_id, content_type, bytes, content, created_at)
         VALUES (?, ?, 'image/webp', ?, ?, ?)`,
      ).bind(key, id, bytes.byteLength, bytes, nowIso()),
    );
    srcset.push({ w: width, h: height, file: `/m/${key}` });
    total += bytes.byteLength;
  }

  if (!srcset.length) return fail(400, "No picture came through. Try again.");

  srcset.sort((a, b) => a.w - b.w);
  const largest = srcset[srcset.length - 1];

  writes.push(
    env.DB.prepare(
      `INSERT INTO media
         (id, kind, title, alt, category, w, h, src, srcset, status, note,
          bytes, created_at)
       VALUES (?, 'image', ?, ?, ?, ?, ?, ?, ?, 'ready', '', ?, ?)`,
    ).bind(
      id,
      title,
      alt,
      category,
      largest.w,
      largest.h,
      largest.file,
      JSON.stringify(srcset),
      total,
      nowIso(),
    ),
    env.DB.prepare(
      `INSERT INTO audit (at, email, action, detail) VALUES (?, ?, ?, ?)`,
    ).bind(nowIso(), user.email, "media.image", `${id} ${title}`),
  );

  await env.DB.batch(writes);

  const row = await env.DB.prepare(
    `SELECT id, kind, title, alt, caption, category, w, h, src, srcset, status,
            note, sha256, bytes, created_at FROM media WHERE id = ?`,
  )
    .bind(id)
    .first<MediaRow>();
  return json({ media: publicMedia(row!) });
}

/** The words that go with a picture. */
export async function updateMedia(
  request: Request,
  env: Env,
  user: Session,
  id: string,
): Promise<Response> {
  const row = await env.DB.prepare(`SELECT id FROM media WHERE id = ?`).bind(id).first();
  if (!row) return fail(404, "That picture is no longer here.");

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const alt = clean(body.alt, 300);
  if (!alt) {
    return fail(400, "A picture needs a description for anyone who cannot see it.");
  }
  await env.DB.prepare(
    `UPDATE media SET title = ?, alt = ?, caption = ?, category = ? WHERE id = ?`,
  )
    .bind(clean(body.title, 120) || alt.slice(0, 60), alt, clean(body.caption, 300),
          clean(body.category, 40), id)
    .run();
  await env.DB.prepare(
    `INSERT INTO audit (at, email, action, target, detail) VALUES (?, ?, ?, ?, ?)`,
  )
    .bind(nowIso(), user.email, "media.edit", id, alt.slice(0, 60))
    .run();
  return json({ ok: true });
}

export async function deleteMedia(
  env: Env,
  user: Session,
  id: string,
): Promise<Response> {
  const row = await env.DB.prepare(`SELECT title FROM media WHERE id = ?`)
    .bind(id)
    .first<{ title: string }>();
  if (!row) return fail(404, "That file is already gone.");

  // Refuse while anything still points at it, rather than leaving a hole
  // on the website where a picture used to be.
  const usage = (await usageMap(env)).get(id) ?? [];
  if (usage.length) {
    return fail(409, `Still used by: ${usage.join(", ")}. Change those first.`);
  }

  await env.DB.batch([
    env.DB.prepare(`DELETE FROM files WHERE media_id = ?`).bind(id),
    env.DB.prepare(`DELETE FROM media WHERE id = ?`).bind(id),
    env.DB.prepare(
      `INSERT INTO audit (at, email, action, detail) VALUES (?, ?, ?, ?)`,
    ).bind(nowIso(), user.email, "media.delete", `${id} ${row.title}`),
  ]);
  return json({ ok: true });
}

/**
 * Serves an uploaded picture.
 *
 * Public, and cached hard: the key carries the upload's own id and a file
 * is never replaced in place, so a given address always means the same
 * bytes. Most requests never arrive at all, because the built site carries
 * its own copy.
 */
export async function serveFile(request: Request, env: Env): Promise<Response> {
  const key = decodeURIComponent(new URL(request.url).pathname.slice(3));
  if (!key || !/^[A-Za-z0-9._-]{1,80}$/.test(key)) {
    return new Response("Not found", { status: 404 });
  }

  const row = await env.DB.prepare(
    `SELECT content, content_type, bytes FROM files WHERE key = ?`,
  )
    .bind(key)
    .first<{ content: ArrayBuffer | number[]; content_type: string; bytes: number }>();
  if (!row) return new Response("Not found", { status: 404 });

  // D1 hands a BLOB back as an ArrayBuffer on the real thing and as a plain
  // array of bytes in some local builds, so both are accepted.
  const body =
    row.content instanceof ArrayBuffer
      ? row.content
      : new Uint8Array(row.content as number[]);

  return new Response(body, {
    headers: {
      "content-type": row.content_type,
      "cache-control": "public, max-age=31536000, immutable",
      "access-control-allow-origin": "*",
      "x-content-type-options": "nosniff",
    },
  });
}
