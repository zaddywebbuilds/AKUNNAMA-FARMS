import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { categories } from "@/content/livestock";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const routes = [
    { path: "/", priority: 1 },
    { path: "/about", priority: 0.8 },
    { path: "/livestock", priority: 0.9 },
    ...categories.map((c) => ({ path: `/livestock/${c.slug}`, priority: 0.9 })),
    { path: "/marketplace", priority: 0.9 },
    { path: "/fresh-meat", priority: 0.8 },
    { path: "/bulk-orders", priority: 0.8 },
    { path: "/delivery", priority: 0.8 },
    { path: "/reservations", priority: 0.7 },
    { path: "/keeping", priority: 0.8 },
    { path: "/farm-visits", priority: 0.7 },
    { path: "/farm-life", priority: 0.6 },
    { path: "/gallery", priority: 0.6 },
    { path: "/contact", priority: 0.8 },
    { path: "/privacy-policy", priority: 0.2 },
  ];
  return routes.map((r) => ({
    // Trailing slash, because the site is built with trailingSlash and
    // every page says so in its own canonical tag. Listing the address
    // without it points search engines at a redirect, which turns up in
    // Search Console as a page full of warnings about pages that are fine.
    url: `${site.url}${r.path}${r.path.endsWith("/") ? "" : "/"}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: r.priority,
  }));
}
