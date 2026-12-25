import type { Env } from "./env";
import {
  CLIENT_ITERATIONS,
  KDF_VERSION,
  currentUser,
  handleLogin,
  handleNewRecoveryCode,
  handleRecover,
  handleLogout,
  handlePasswordChange,
  requireOwner,
  requireUser,
  type Session,
} from "./auth";
import {
  addBreed,
  bulkPrice,
  createListing,
  deleteListing,
  listListings,
  priceHistory,
  reorderListings,
  updateListing,
} from "./listings";
import {
  addEnquiry,
  addEnquiryNote,
  getEnquiry,
  listEnquiries,
  receiveEnquiry,
  setEnquiryStatus,
} from "./enquiries";
import {
  addPayment,
  createReservation,
  getReservation,
  listReservations,
  setReservationStatus,
} from "./reservations";
import {
  deleteTestimonial,
  listTestimonials,
  saveTestimonial,
} from "./testimonials";
import { listSettings, saveSettings } from "./settings";
import { addUser, listUsers, resetUserRecovery, setUserActive } from "./users";
import { deleteMedia, listMedia, serveFile, updateMedia, uploadImage } from "./media";
import { serveFeed } from "./publish";
import { overview } from "./overview";
import {
  discardDraft,
  listContent,
  publishSection,
  reorderSections,
  restoreVersion,
  saveDraft,
  savePageSeo,
  sectionHistory,
  setVisible,
} from "./content";
import { fail, json } from "./util";

// The photographs already on the website, so the editor can offer them as a
// choice rather than making every listing need a fresh upload. Imported from
// the site itself, so the two cannot drift apart.
import libraryManifest from "../../site/src/content/media-manifest.json";

type LibraryEntry = {
  id: string;
  category: string;
  src: string;
  w: number;
  h: number;
  srcset?: { w: number; h: number; file: string }[];
};

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method;

    try {
      // Uploaded files. Public, because the website embeds them.
      if (path.startsWith("/m/")) {
        if (method !== "GET" && method !== "HEAD") return fail(405, "No.");
        return serveFile(request, env);
      }

      // What the website reads: the animals, and its own wording.
      if (path === "/feed/listings.json") {
        if (method === "OPTIONS") return preflight(request, env);
        return serveFeed(request, env, "feed");
      }
      if (path === "/feed/content.json") {
        if (method === "OPTIONS") return preflight(request, env);
        return serveFeed(request, env, "content");
      }

      if (path.startsWith("/api/")) {
        const response = await api(request, env, url, path, method);
        return response;
      }

      // Everything else is the editor's own pages.
      const assetResponse = await env.ASSETS.fetch(request);
      return withSecurityHeaders(assetResponse);
    } catch (error) {
      console.error(error);
      return fail(500, "Something went wrong at our end. Try again.");
    }
  },
} satisfies ExportedHandler<Env>;

async function api(
  request: Request,
  env: Env,
  url: URL,
  path: string,
  method: string,
): Promise<Response> {
  // Open routes.
  if (path === "/api/login" && method === "POST") return handleLogin(request, env);
  if (path === "/api/logout" && method === "POST") return handleLogout(request, env);
  if (path === "/api/recover" && method === "POST") return handleRecover(request, env);
  // The website's own contact form. Open, rate limited, and the only
  // route here that anybody on the internet is meant to reach.
  if (path === "/api/enquiry") {
    if (method === "OPTIONS") return preflight(request, env, "POST, OPTIONS");
    if (method === "POST") {
      const response = await receiveEnquiry(request, env);
      return withCors(request, env, response);
    }
  }
  // How the browser must stretch a password before sending it. Asked for
  // before signing in, so it carries nothing about who has an account.
  if (path === "/api/kdf" && method === "GET") {
    return json({
      iterations: CLIENT_ITERATIONS,
      version: KDF_VERSION,
      siteUrl: env.SITE_URL,
    });
  }
  if (path === "/api/me" && method === "GET") {
    const user = await currentUser(request, env);
    return json({ user });
  }

  // Everything below needs somebody signed in.
  const user = await requireUser(request, env);
  if (user instanceof Response) return user;
  const who: Session = user;

  if (path === "/api/password" && method === "POST") {
    return handlePasswordChange(request, env, who);
  }
  if (path === "/api/recovery-code" && method === "POST") {
    return handleNewRecoveryCode(env, who);
  }

  if (path === "/api/listings") {
    if (method === "GET") return listListings(env);
    if (method === "POST") return createListing(request, env, who);
  }
  if (path === "/api/listings/reorder" && method === "POST") {
    return reorderListings(request, env, who);
  }
  if (path === "/api/listings/bulk-price" && method === "POST") {
    return bulkPrice(request, env, who);
  }
  if (path === "/api/breeds" && method === "POST") return addBreed(request, env, who);
  const listingMatch = /^\/api\/listings\/([A-Za-z0-9-]{1,40})(\/[a-z-]+)?$/.exec(path);
  if (listingMatch) {
    const id = listingMatch[1];
    const action = (listingMatch[2] ?? "").slice(1);
    if (!action && method === "PUT") return updateListing(request, env, who, id);
    if (!action && method === "DELETE") {
      const refused = requireOwner(who);
      if (refused) return refused;
      return deleteListing(env, who, id);
    }
    if (action === "price-history" && method === "GET") return priceHistory(env, id);
  }

  if (path === "/api/overview" && method === "GET") return overview(env);

  if (path === "/api/content" && method === "GET") return listContent(env);
  if (path === "/api/content/reorder" && method === "POST") {
    return reorderSections(request, env, who);
  }
  const sectionMatch = /^\/api\/content\/([a-z0-9-]+\.[a-zA-Z0-9-]+)(\/[a-z]+)?$/.exec(path);
  if (sectionMatch) {
    const id = sectionMatch[1];
    const action = (sectionMatch[2] ?? "").slice(1);
    if (!action && method === "PUT") return saveDraft(request, env, who, id);
    if (action === "publish" && method === "POST") {
      return publishSection(request, env, who, id);
    }
    if (action === "discard" && method === "POST") return discardDraft(env, who, id);
    if (action === "visible" && method === "POST") {
      return setVisible(request, env, who, id);
    }
    if (action === "history" && method === "GET") return sectionHistory(env, id);
    if (action === "restore" && method === "POST") {
      return restoreVersion(request, env, who, id);
    }
  }

  // ---- enquiries ----
  if (path === "/api/enquiries" && method === "GET") return listEnquiries(request, env);
  if (path === "/api/enquiries" && method === "POST") return addEnquiry(request, env, who);
  const enquiryMatch = /^\/api\/enquiries\/(ENQ-[a-z0-9]+)(\/[a-z]+)?$/.exec(path);
  if (enquiryMatch) {
    const id = enquiryMatch[1];
    const action = (enquiryMatch[2] ?? "").slice(1);
    if (!action && method === "GET") return getEnquiry(env, id);
    if (action === "status" && method === "POST") {
      return setEnquiryStatus(request, env, who, id);
    }
    if (action === "note" && method === "POST") {
      return addEnquiryNote(request, env, who, id);
    }
  }

  // ---- reservations ----
  if (path === "/api/reservations" && method === "GET") {
    return listReservations(request, env);
  }
  if (path === "/api/reservations" && method === "POST") {
    return createReservation(request, env, who);
  }
  const reservationMatch = /^\/api\/reservations\/(RES-[a-z0-9]+)(\/[a-z]+)?$/.exec(path);
  if (reservationMatch) {
    const id = reservationMatch[1];
    const action = (reservationMatch[2] ?? "").slice(1);
    if (!action && method === "GET") return getReservation(env, id);
    if (action === "status" && method === "POST") {
      return setReservationStatus(request, env, who, id);
    }
    if (action === "payment" && method === "POST") {
      return addPayment(request, env, who, id);
    }
  }

  // ---- testimonials ----
  if (path === "/api/testimonials" && method === "GET") return listTestimonials(env);
  if (path === "/api/testimonials" && method === "POST") {
    return saveTestimonial(request, env, who);
  }
  const reviewMatch = /^\/api\/testimonials\/(REV-[a-z0-9]+)$/.exec(path);
  if (reviewMatch) {
    if (method === "PUT") return saveTestimonial(request, env, who, reviewMatch[1]);
    if (method === "DELETE") return deleteTestimonial(env, who, reviewMatch[1]);
  }

  // ---- search wording ----
  const seoMatch = /^\/api\/seo\/([a-z0-9-]+)$/.exec(path);
  if (seoMatch && method === "POST") return savePageSeo(request, env, who, seoMatch[1]);

  // ---- settings and accounts, the owner's alone ----
  if (path === "/api/settings") {
    const refused = requireOwner(who);
    if (refused) return refused;
    if (method === "GET") return listSettings(env);
    if (method === "POST") return saveSettings(request, env, who);
  }
  if (path === "/api/users") {
    const refused = requireOwner(who);
    if (refused) return refused;
    if (method === "GET") return listUsers(env);
    if (method === "POST") return addUser(request, env, who);
  }
  const userMatch = /^\/api\/users\/([^/]{3,200})\/([a-z]+)$/.exec(path);
  if (userMatch && method === "POST") {
    const refused = requireOwner(who);
    if (refused) return refused;
    const email = decodeURIComponent(userMatch[1]).toLowerCase();
    if (userMatch[2] === "active") return setUserActive(request, env, who, email);
    if (userMatch[2] === "recovery") return resetUserRecovery(env, who, email);
  }

  if (path === "/api/media" && method === "GET") return listMedia(request, env);
  if (path === "/api/media/image" && method === "POST") {
    return uploadImage(request, env, who);
  }
  const mediaMatch = /^\/api\/media\/([A-Za-z0-9-]{1,60})$/.exec(path);
  if (mediaMatch) {
    if (method === "PUT") return updateMedia(request, env, who, mediaMatch[1]);
    if (method === "DELETE") {
      // Deleting outright is the owner's call; staff can replace a
      // picture but not remove one from the record.
      const refused = requireOwner(who);
      if (refused) return refused;
      return deleteMedia(env, who, mediaMatch[1]);
    }
  }

  if (path === "/api/library" && method === "GET") {
    const wanted = url.searchParams.get("category") ?? "";
    const all = libraryManifest as LibraryEntry[];
    // Absolute, because these files live on the website, not here.
    const base = env.SITE_URL.replace(/\/$/, "");
    const entries = (wanted ? all.filter((e) => e.category === wanted) : all).map(
      (e) => ({
        id: e.id,
        category: e.category,
        src: base + e.src,
        thumb: base + (e.srcset?.[0]?.file ?? e.src),
        w: e.w,
        h: e.h,
      }),
    );
    const categories = [...new Set(all.map((e) => e.category))].sort();
    return json({ library: entries, categories });
  }

  if (path === "/api/audit" && method === "GET") {
    const { results } = await env.DB.prepare(
      `SELECT at, email, action, detail FROM audit ORDER BY id DESC LIMIT 60`,
    ).all();
    return json({ audit: results ?? [] });
  }

  return fail(404, "No such thing here.");
}

function preflight(request: Request, env: Env, methods = "GET, OPTIONS"): Response {
  const origin = request.headers.get("origin") ?? "";
  const allowed = env.SITE_ORIGINS.split(",").map((s) => s.trim());
  const headers = new Headers({
    "access-control-allow-methods": methods,
    "access-control-allow-headers": "content-type",
    "access-control-max-age": "86400",
  });
  if (origin && allowed.includes(origin)) {
    headers.set("access-control-allow-origin", origin);
    headers.set("vary", "origin");
  }
  return new Response(null, { status: 204, headers });
}

/** Lets the website read an answer it asked for from its own pages. */
function withCors(request: Request, env: Env, response: Response): Response {
  const origin = request.headers.get("origin") ?? "";
  const allowed = env.SITE_ORIGINS.split(",").map((s) => s.trim());
  if (!origin || !allowed.includes(origin)) return response;
  const headers = new Headers(response.headers);
  headers.set("access-control-allow-origin", origin);
  headers.set("vary", "origin");
  return new Response(response.body, { status: response.status, headers });
}

/**
 * The editor holds the keys to the website, so its own pages are locked down:
 * no framing, no referrer leakage, and a content policy that allows only the
 * files it ships with plus the pictures it has to show.
 */
function withSecurityHeaders(response: Response): Response {
  const headers = new Headers(response.headers);
  headers.set("x-content-type-options", "nosniff");
  headers.set("x-frame-options", "DENY");
  headers.set("referrer-policy", "same-origin");
  headers.set(
    "content-security-policy",
    [
      "default-src 'self'",
      "img-src 'self' data: blob: https:",
      "media-src 'self' blob: https:",
      "style-src 'self' 'unsafe-inline'",
      "script-src 'self'",
      "connect-src 'self'",
      "frame-ancestors 'none'",
      "base-uri 'none'",
      "form-action 'self'",
    ].join("; "),
  );
  return new Response(response.body, { status: response.status, headers });
}
