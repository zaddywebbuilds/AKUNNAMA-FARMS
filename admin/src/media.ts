import type { Env } from "./env";
import type { Session } from "./auth";
import { clean, fail, json, nowIso, shortId } from "./util";

/**
 * Pictures and video the farm uploads herself.
 *
 * Pictures arrive already resized. The browser does that work on the phone
 * before anything is sent, which keeps a 4 MB camera photograph from being
 * uploaded over a Nigerian mobile connection and means no image library has
 * to run on the server. What reaches here is three small WebP files.
 *
 * Video cannot be done that way, so the original is stored and a GitHub
 * Action converts it with the same settings the rest of the site's video
 * uses. Until that finishes the clip is marked "processing" and the editor
 * says so plainly rather than showing a broken player.
 */

/** The sizes the browser aims for. A smaller original produces fewer. */
const MAX_WIDTHS = 4;
/** A single resized WebP should never be anywhere near this. */
const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
const MAX_VIDEO_BYTES = 95 * 1024 * 1024;

type MediaRow = {
  id: string;
  kind: string;
  title: string;
  alt: string;
  category: string;
  w: number;
  h: number;
  src: string;
  srcset: string;
  poster: string;
  status: string;
  note: string;
  source_key: string;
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
    category: row.category,
    w: row.w,
    h: row.h,
    src: row.src,
    srcset,
    poster: row.poster,
    status: row.status,
    note: row.note,
    bytes: row.bytes,
    createdAt: row.created_at,
  };
}

export async function listMedia(request: Request, env: Env): Promise<Response> {
  const kind = new URL(request.url).searchParams.get("kind") ?? "";
  const query = kind
    ? env.DB.prepare(
        `SELECT * FROM media WHERE kind = ? ORDER BY created_at DESC`,
      ).bind(kind)
    : env.DB.prepare(`SELECT * FROM media ORDER BY created_at DESC`);
  const { results } = await query.all<MediaRow>();
  return json({ media: (results ?? []).map(publicMedia) });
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

  const id = `up-${shortId()}`;
  const srcset: { w: number; h: number; file: string }[] = [];
  let total = 0;

  for (const width of widths) {
    const file = fileFrom(form, `w${width}`);
    if (!file) continue;
    if (file.size > MAX_IMAGE_BYTES) {
      return fail(400, "One of those files is far too big. Try a smaller picture.");
    }
    const height = Math.round((fullHeight / fullWidth) * width);
    const key = `img/${id}-${width}.webp`;
    await env.MEDIA.put(key, file.stream(), {
      httpMetadata: {
        contentType: "image/webp",
        // The id is unique per upload and a file is never replaced in place,
        // so this can be cached hard and forever.
        cacheControl: "public, max-age=31536000, immutable",
      },
    });
    srcset.push({ w: width, h: height, file: `/m/${key}` });
    total += file.size;
  }

  if (!srcset.length) return fail(400, "No picture came through. Try again.");

  srcset.sort((a, b) => a.w - b.w);
  const largest = srcset[srcset.length - 1];
  await env.DB.prepare(
    `INSERT INTO media
       (id, kind, title, alt, category, w, h, src, srcset, poster, status,
        note, bytes, created_at)
     VALUES (?, 'image', ?, ?, ?, ?, ?, ?, ?, '', 'ready', '', ?, ?)`,
  )
    .bind(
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
    )
    .run();

  await env.DB.prepare(
    `INSERT INTO audit (at, email, action, detail) VALUES (?, ?, ?, ?)`,
  )
    .bind(nowIso(), user.email, "media.image", `${id} ${title}`)
    .run();

  const row = await env.DB.prepare(`SELECT * FROM media WHERE id = ?`)
    .bind(id)
    .first<MediaRow>();
  return json({ media: publicMedia(row!) });
}

export async function uploadVideo(
  request: Request,
  env: Env,
  user: Session,
): Promise<Response> {
  const form = await request.formData().catch(() => null);
  if (!form) return fail(400, "That upload did not arrive in one piece.");

  const alt = clean(form.get("alt"), 300);
  if (!alt) return fail(400, "Describe what the video shows, in a few words.");
  const title = clean(form.get("title"), 120) || alt.slice(0, 60);
  const category = clean(form.get("category"), 40);

  const file = fileFrom(form, "file");
  if (!file) return fail(400, "No video came through.");
  if (file.size > MAX_VIDEO_BYTES) {
    return fail(
      400,
      "That video is too big to send in one go. Please trim it to under a minute and a half.",
    );
  }

  const id = `vid-${shortId()}`;
  const extension = (file.name.split(".").pop() ?? "mp4")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .slice(0, 5);
  const sourceKey = `video-src/${id}.${extension || "mp4"}`;

  await env.MEDIA.put(sourceKey, file.stream(), {
    httpMetadata: { contentType: file.type || "video/mp4" },
  });

  await env.DB.prepare(
    `INSERT INTO media
       (id, kind, title, alt, category, w, h, src, srcset, poster, status,
        note, source_key, bytes, created_at)
     VALUES (?, 'video', ?, ?, ?, 0, 0, '', '[]', '', 'processing', '', ?, ?, ?)`,
  )
    .bind(
      id,
      title,
      alt,
      category,
      sourceKey,
      file.size,
      nowIso(),
    )
    .run();

  await env.DB.prepare(
    `INSERT INTO audit (at, email, action, detail) VALUES (?, ?, ?, ?)`,
  )
    .bind(nowIso(), user.email, "media.video", `${id} ${title}`)
    .run();

  const queued = await queueConversion(env, id, sourceKey);

  const row = await env.DB.prepare(`SELECT * FROM media WHERE id = ?`)
    .bind(id)
    .first<MediaRow>();
  return json({ media: publicMedia(row!), queued });
}

async function queueConversion(
  env: Env,
  id: string,
  sourceKey: string,
): Promise<boolean> {
  if (!env.GITHUB_TOKEN || !env.SITE_REPO) return false;
  const response = await fetch(
    `https://api.github.com/repos/${env.SITE_REPO}/dispatches`,
    {
      method: "POST",
      headers: {
        authorization: `Bearer ${env.GITHUB_TOKEN}`,
        accept: "application/vnd.github+json",
        "content-type": "application/json",
        "user-agent": "akunnama-admin",
      },
      body: JSON.stringify({
        event_type: "video-uploaded",
        client_payload: { id, sourceKey },
      }),
    },
  );
  return response.ok;
}

/**
 * Called by the GitHub Action once a clip has been converted.
 *
 * Guarded by a shared secret rather than a session, because there is no
 * person involved. The secret is set with:
 *   npx wrangler secret put HOOK_SECRET
 */
export async function videoConverted(
  request: Request,
  env: Env,
): Promise<Response> {
  const secret = env.HOOK_SECRET;
  if (!secret || request.headers.get("x-hook-secret") !== secret) {
    return fail(401, "Not allowed.");
  }
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const id = clean(body.id, 60);
  if (!id) return fail(400, "Which clip?");

  if (body.error) {
    await env.DB.prepare(
      `UPDATE media SET status = 'failed', note = ? WHERE id = ?`,
    )
      .bind(clean(body.error, 300), id)
      .run();
    return json({ ok: true });
  }

  await env.DB.prepare(
    `UPDATE media SET status = 'ready', src = ?, poster = ?, w = ?, h = ?,
       bytes = ?, note = '' WHERE id = ?`,
  )
    .bind(
      clean(body.src, 300),
      clean(body.poster, 300),
      Number(body.w) || 0,
      Number(body.h) || 0,
      Number(body.bytes) || 0,
      id,
    )
    .run();
  return json({ ok: true });
}

export async function deleteMedia(
  env: Env,
  user: Session,
  id: string,
): Promise<Response> {
  const row = await env.DB.prepare(`SELECT * FROM media WHERE id = ?`)
    .bind(id)
    .first<MediaRow>();
  if (!row) return fail(404, "That file is already gone.");

  // Refuse while a listing still points at it, rather than leaving the
  // marketplace with a hole where a picture used to be.
  const { results } = await env.DB.prepare(
    `SELECT id, title FROM listings WHERE image LIKE ?`,
  )
    .bind(`%"${id}-%`)
    .all<{ id: string; title: string }>();
  if (results && results.length) {
    const names = results.map((r) => r.title).join(", ");
    return fail(409, `Still used by: ${names}. Change those first.`);
  }

  const keys: string[] = [];
  try {
    for (const entry of JSON.parse(row.srcset) as { file: string }[]) {
      keys.push(entry.file.replace(/^\/m\//, ""));
    }
  } catch {
    /* nothing to remove */
  }
  if (row.src.startsWith("/m/")) keys.push(row.src.slice(3));
  if (row.poster.startsWith("/m/")) keys.push(row.poster.slice(3));
  if (row.source_key) keys.push(row.source_key);

  for (const key of [...new Set(keys)]) {
    await env.MEDIA.delete(key);
  }
  await env.DB.prepare(`DELETE FROM media WHERE id = ?`).bind(id).run();
  await env.DB.prepare(
    `INSERT INTO audit (at, email, action, detail) VALUES (?, ?, ?, ?)`,
  )
    .bind(nowIso(), user.email, "media.delete", `${id} ${row.title}`)
    .run();
  return json({ ok: true });
}

/** Serves an uploaded file out of R2. Public, and cached hard at the edge. */
export async function serveFile(request: Request, env: Env): Promise<Response> {
  const key = decodeURIComponent(new URL(request.url).pathname.slice(3));
  if (!key || key.includes("..")) return fail(404, "Not found.");

  const object = await env.MEDIA.get(key, {
    range: request.headers,
    onlyIf: request.headers,
  });
  if (!object) return new Response("Not found", { status: 404 });

  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set("etag", object.httpEtag);
  headers.set("accept-ranges", "bytes");
  if (!headers.has("cache-control")) {
    headers.set("cache-control", "public, max-age=31536000, immutable");
  }
  headers.set("access-control-allow-origin", "*");

  if (!("body" in object) || !object.body) {
    return new Response(null, { status: 304, headers });
  }
  const range = (object as R2ObjectBody).range as
    | { offset: number; length: number }
    | undefined;
  if (range && request.headers.has("range")) {
    headers.set(
      "content-range",
      `bytes ${range.offset}-${range.offset + range.length - 1}/${object.size}`,
    );
    return new Response(object.body, { status: 206, headers });
  }
  return new Response(object.body, { headers });
}
