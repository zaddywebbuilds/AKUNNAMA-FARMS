import type { Env } from "./env";
import { allRows, toPublic } from "./listings";
import { publishedSettings } from "./settings";
import { publishedTestimonials } from "./testimonials";
import { nowIso } from "./util";

/**
 * Puts the current listings where the website can read them.
 *
 * Two things happen on every save, and they answer two different needs.
 *
 * The feed is live within seconds. The marketplace page fetches it in the
 * browser, so the farm sees a price change on her own phone immediately
 * after saving it, which is what makes the editor feel like it works.
 *
 * The rebuild is slower, about two minutes, and it is what puts the new
 * price into the HTML itself. That matters for Google, for link previews
 * and for anyone whose browser never runs the fetch. The page is correct
 * either way; the rebuild just makes it correct without JavaScript.
 */

/** No more than one rebuild in this many minutes, however many saves happen. */
const REBUILD_COOLDOWN_MINUTES = 3;

export type PublishResult = {
  feed: boolean;
  rebuild: "queued" | "cooling-down" | "not-configured" | "failed";
  count: number;
};

export async function publish(env: Env): Promise<PublishResult> {
  const rows = await allRows(env);
  const base = (env.ADMIN_URL || "").replace(/\/$/, "");

  const visible = rows
    .filter((r) => !r.hidden)
    .map(toPublic)
    .map((listing) => {
      // An uploaded picture is held here, not on the website, so the feed
      // carries its full address rather than a path the site cannot
      // resolve. The build replaces these with local copies.
      const image = listing.image as {
        kind?: string;
        url?: string;
        srcset?: { w: number; h: number; file: string }[];
      };
      if (image && image.kind === "upload") {
        const absolute = (path: string) =>
          path.startsWith("/m/") ? base + path : path;
        return {
          ...listing,
          image: {
            ...image,
            url: absolute(image.url ?? ""),
            srcset: (image.srcset ?? []).map((entry) => ({
              ...entry,
              file: absolute(entry.file),
            })),
          },
        };
      }
      return listing;
    });

  const payload = JSON.stringify({ generatedAt: nowIso(), listings: visible });

  await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO meta (key, value) VALUES ('feed', ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
    ).bind(payload),
    env.DB.prepare(
      `INSERT INTO meta (key, value) VALUES ('content', ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
    ).bind(await buildContent(env)),
  ]);

  const rebuild = await requestRebuild(env);
  return { feed: true, rebuild, count: visible.length };
}

/**
 * The website's wording, as the site should render it.
 *
 * Only what has been published, and only sections that are switched on.
 * A draft never appears here, which is the whole point of drafts.
 */
async function buildContent(env: Env): Promise<string> {
  const { results } = await env.DB.prepare(
    `SELECT id, page_slug, key, published, visible
       FROM sections ORDER BY page_slug ASC, position ASC`,
  ).all<{
    id: string;
    page_slug: string;
    key: string;
    published: string;
    visible: number;
  }>();

  const pages: Record<string, Record<string, unknown>> = {};
  const hidden: string[] = [];
  const seo: Record<string, unknown> = {};

  for (const row of results ?? []) {
    if (!row.visible) {
      hidden.push(row.id);
      continue;
    }
    let values: unknown = {};
    try {
      values = JSON.parse(row.published);
    } catch {
      values = {};
    }
    pages[row.page_slug] ??= {};
    pages[row.page_slug][row.key] = values;
  }

  // Per page search wording, and the business details the site shows.
  const { results: pageRows } = await env.DB.prepare(
    `SELECT slug, seo_title, seo_description, noindex FROM pages`,
  ).all<{ slug: string; seo_title: string; seo_description: string; noindex: number }>();
  for (const row of pageRows ?? []) {
    if (!row.seo_title && !row.seo_description && !row.noindex) continue;
    seo[row.slug] = {
      ...(row.seo_title ? { title: row.seo_title } : {}),
      ...(row.seo_description ? { description: row.seo_description } : {}),
      ...(row.noindex ? { noindex: true } : {}),
    };
  }

  return JSON.stringify({
    generatedAt: nowIso(),
    pages,
    hidden,
    seo,
    settings: await publishedSettings(env),
    testimonials: await publishedTestimonials(env),
  });
}

async function requestRebuild(env: Env): Promise<PublishResult["rebuild"]> {
  if (!env.GITHUB_TOKEN || !env.SITE_REPO) return "not-configured";

  const last = await env.DB.prepare(`SELECT value FROM meta WHERE key = ?`)
    .bind("last_rebuild")
    .first<{ value: string }>();
  if (last) {
    const age = Date.now() - new Date(last.value).getTime();
    if (age < REBUILD_COOLDOWN_MINUTES * 60_000) return "cooling-down";
  }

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
      body: JSON.stringify({ event_type: "listings-changed" }),
    },
  );

  if (!response.ok) return "failed";

  await env.DB.prepare(
    `INSERT INTO meta (key, value) VALUES (?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
  )
    .bind("last_rebuild", nowIso())
    .run();
  return "queued";
}

/** Serves a published feed to the website, from any address it runs on. */
export async function serveFeed(
  request: Request,
  env: Env,
  key: "feed" | "content" = "feed",
): Promise<Response> {
  let row = await env.DB.prepare(`SELECT value FROM meta WHERE key = ?`)
    .bind(key)
    .first<{ value: string }>();

  // Nothing has been saved yet, which is what a database that was just
  // seeded looks like. Build the feed now rather than telling the website
  // there are no animals.
  if (!row?.value) {
    await publish(env);
    row = await env.DB.prepare(`SELECT value FROM meta WHERE key = ?`)
      .bind(key)
      .first<{ value: string }>();
  }

  const headers = new Headers();
  headers.set("content-type", "application/json; charset=utf-8");
  // Short, because the point of the feed is that it is current. The browser
  // revalidates often and the edge absorbs the traffic.
  headers.set("cache-control", "public, max-age=60, stale-while-revalidate=600");

  const origin = request.headers.get("origin") ?? "";
  const allowed = env.SITE_ORIGINS.split(",").map((s) => s.trim());
  if (origin && allowed.includes(origin)) {
    headers.set("access-control-allow-origin", origin);
    headers.set("vary", "origin");
  }

  const empty =
    key === "content"
      ? { generatedAt: null, pages: {}, hidden: [], seo: {}, settings: {}, testimonials: [] }
      : { generatedAt: null, listings: [] };
  const body = row?.value ?? JSON.stringify(empty);
  return new Response(body, { headers });
}
