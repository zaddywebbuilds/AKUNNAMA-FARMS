import type { Env } from "./env";
import { json } from "./util";

/**
 * The numbers on the first screen.
 *
 * Every one is counted from the database at the moment it is asked for.
 * None is stored, cached or estimated, because a dashboard that quietly
 * shows yesterday's figures is worse than no dashboard.
 */
export async function overview(env: Env): Promise<Response> {
  const [stock, enquiries, reservations, activity, media] = await env.DB.batch([
    env.DB.prepare(
      `SELECT
         COUNT(*) AS total,
         SUM(CASE WHEN state = 'published' THEN 1 ELSE 0 END) AS published,
         SUM(CASE WHEN state = 'draft' THEN 1 ELSE 0 END) AS draft,
         SUM(CASE WHEN state = 'archived' THEN 1 ELSE 0 END) AS archived,
         SUM(CASE WHEN state = 'published' AND status = 'Available' THEN 1 ELSE 0 END) AS available,
         SUM(CASE WHEN state = 'published' AND status = 'Available on Preorder' THEN 1 ELSE 0 END) AS preorder,
         SUM(CASE WHEN status = 'Reserved' THEN 1 ELSE 0 END) AS reserved,
         SUM(CASE WHEN status = 'Sold' THEN 1 ELSE 0 END) AS sold,
         SUM(CASE WHEN price IS NOT NULL THEN 1 ELSE 0 END) AS priced
       FROM listings`,
    ),
    env.DB.prepare(
      `SELECT
         COUNT(*) AS total,
         SUM(CASE WHEN status = 'New' THEN 1 ELSE 0 END) AS fresh
       FROM enquiries`,
    ),
    env.DB.prepare(
      `SELECT
         COUNT(*) AS total,
         SUM(CASE WHEN status IN ('Held', 'Deposit paid') THEN 1 ELSE 0 END) AS pending
       FROM reservations`,
    ),
    env.DB.prepare(
      `SELECT at, email, action, detail FROM audit ORDER BY id DESC LIMIT 12`,
    ),
    env.DB.prepare(
      `SELECT COUNT(*) AS total, COALESCE(SUM(bytes), 0) AS bytes FROM media`,
    ),
  ]);

  const s = (stock.results?.[0] ?? {}) as Record<string, number | null>;
  const e = (enquiries.results?.[0] ?? {}) as Record<string, number | null>;
  const r = (reservations.results?.[0] ?? {}) as Record<string, number | null>;
  const m = (media.results?.[0] ?? {}) as Record<string, number | null>;
  const n = (value: number | null | undefined) => Number(value ?? 0);

  // Sections with something typed but not yet put on the website, so she is
  // never left wondering why a change has not appeared.
  const unpublished = await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM sections WHERE draft <> ''`,
  ).first<{ n: number }>();

  return json({
    livestock: {
      total: n(s.total),
      published: n(s.published),
      draft: n(s.draft),
      archived: n(s.archived),
      available: n(s.available),
      preorder: n(s.preorder),
      reserved: n(s.reserved),
      sold: n(s.sold),
      priced: n(s.priced),
    },
    enquiries: { total: n(e.total), new: n(e.fresh) },
    reservations: { total: n(r.total), pending: n(r.pending) },
    media: { total: n(m.total), bytes: n(m.bytes) },
    content: { unpublished: n(unpublished?.n) },
    activity: activity.results ?? [],
  });
}
