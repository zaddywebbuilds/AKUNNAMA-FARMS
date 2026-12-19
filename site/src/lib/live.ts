"use client";

import { useEffect, useState } from "react";
import type { Listing } from "@/content/listings";

/**
 * Keeps the marketplace current between rebuilds.
 *
 * The page is built with the listings as they stood at build time, which is
 * what a search engine and a link preview read. A few seconds after it
 * loads, the browser checks the editor's feed and quietly replaces them if
 * the farm has changed something since. That is what lets her put a price
 * up on her phone and see it on the website straight away, without waiting
 * for the site to rebuild.
 *
 * If the feed is unreachable, slow or malformed, nothing happens at all and
 * the built-in listings stay on screen. A stale price is a small problem;
 * an empty marketplace is a large one.
 */

const FEED_URL = process.env.NEXT_PUBLIC_FEED_URL ?? "";

const STATUSES = new Set([
  "Available",
  "Available on Preorder",
  "Reserved",
  "Sold",
]);
const SLUGS = new Set(["cattle", "goats", "pigs", "rams-and-sheep"]);

function usable(value: unknown): value is Listing {
  if (!value || typeof value !== "object") return false;
  const l = value as Record<string, unknown>;
  if (typeof l.id !== "string" || !l.id) return false;
  if (typeof l.title !== "string" || !l.title) return false;
  if (typeof l.slug !== "string" || !SLUGS.has(l.slug)) return false;
  if (typeof l.status !== "string" || !STATUSES.has(l.status)) return false;
  if (l.price !== null && typeof l.price !== "number") return false;

  const image = l.image as Record<string, unknown> | null;
  if (!image || typeof image !== "object") return false;
  if (image.kind === "library") return typeof image.id === "string" && !!image.id;
  if (image.kind === "upload") {
    return (
      typeof image.url === "string" &&
      image.url.startsWith("https://") &&
      typeof image.w === "number" &&
      typeof image.h === "number"
    );
  }
  return false;
}

export function useLiveListings(built: Listing[]): Listing[] {
  const [listings, setListings] = useState(built);

  useEffect(() => {
    if (!FEED_URL) return;
    let current = true;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);

    fetch(FEED_URL, { signal: controller.signal, headers: { accept: "application/json" } })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (!current || !data) return;
        const fresh = Array.isArray(data.listings) ? data.listings : [];
        const good = fresh.filter(usable);
        // Only ever replace the whole set with a whole set. A feed that
        // came back half empty is a fault, not an empty marketplace.
        if (good.length) setListings(good);
      })
      .catch(() => {
        /* the built-in listings are already on screen */
      })
      .finally(() => clearTimeout(timer));

    return () => {
      current = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, []);

  return listings;
}
