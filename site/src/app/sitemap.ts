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
    { path: "/bulk-supply", priority: 0.8 },
    { path: "/farm-life", priority: 0.6 },
    { path: "/gallery", priority: 0.6 },
    { path: "/contact", priority: 0.8 },
    { path: "/privacy", priority: 0.2 },
  ];
  return routes.map((r) => ({
    url: `${site.url}${r.path}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: r.priority,
  }));
}
