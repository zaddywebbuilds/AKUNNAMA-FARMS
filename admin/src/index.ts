import type { Env } from "./env";
import {
  CLIENT_ITERATIONS,
  KDF_VERSION,
  currentUser,
  handleLogin,
  handleLogout,
  handlePasswordChange,
  requireUser,
  type Session,
} from "./auth";
import {
  createListing,
  deleteListing,
  listListings,
  reorderListings,
  updateListing,
} from "./listings";
import {
  deleteMedia,
  listMedia,
  serveFile,
  uploadImage,
  uploadVideo,
  videoConverted,
} from "./media";
import { serveFeed } from "./publish";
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

      // The live listings the website reads.
      if (path === "/feed/listings.json") {
        if (method === "OPTIONS") return preflight(request, env);
        return serveFeed(request, env);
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
  if (path === "/api/hooks/video-done" && method === "POST") {
    return videoConverted(request, env);
  }
  // How the browser must stretch a password before sending it. Asked for
  // before signing in, so it carries nothing about who has an account.
  if (path === "/api/kdf" && method === "GET") {
    return json({ iterations: CLIENT_ITERATIONS, version: KDF_VERSION });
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

  if (path === "/api/listings") {
    if (method === "GET") return listListings(env);
    if (method === "POST") return createListing(request, env, who);
  }
  if (path === "/api/listings/reorder" && method === "POST") {
    return reorderListings(request, env, who);
  }
  const listingMatch = /^\/api\/listings\/([A-Za-z0-9-]{1,40})$/.exec(path);
  if (listingMatch) {
    const id = listingMatch[1];
    if (method === "PUT") return updateListing(request, env, who, id);
    if (method === "DELETE") return deleteListing(env, who, id);
  }

  if (path === "/api/media" && method === "GET") return listMedia(request, env);
  if (path === "/api/media/image" && method === "POST") {
    return uploadImage(request, env, who);
  }
  if (path === "/api/media/video" && method === "POST") {
    return uploadVideo(request, env, who);
  }
  const mediaMatch = /^\/api\/media\/([A-Za-z0-9-]{1,60})$/.exec(path);
  if (mediaMatch && method === "DELETE") {
    return deleteMedia(env, who, mediaMatch[1]);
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

function preflight(request: Request, env: Env): Response {
  const origin = request.headers.get("origin") ?? "";
  const allowed = env.SITE_ORIGINS.split(",").map((s) => s.trim());
  const headers = new Headers({ "access-control-allow-methods": "GET, OPTIONS" });
  if (origin && allowed.includes(origin)) {
    headers.set("access-control-allow-origin", origin);
    headers.set("vary", "origin");
  }
  return new Response(null, { status: 204, headers });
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
