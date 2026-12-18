import type { Metadata } from "next";
import { site } from "@/config/site";

/**
 * The picture Facebook, WhatsApp, Instagram, TikTok, X and LinkedIn show when
 * somebody pastes a link to this page. Spread it into a page's `metadata`:
 *
 *     export const metadata: Metadata = {
 *       title: "...",
 *       description: "...",
 *       ...socialCard("keeping"),
 *     };
 *
 * The name is the card's filename in public/assets/social, written by
 * scripts/build-social.py. Deliberately no title or description here: left
 * out, Next fills og:title and og:description from the page's own ones.
 *
 * The path is written plainly rather than through Next's file-based
 * opengraph-image convention, which doubles the base path on a GitHub Pages
 * project site and leaves the preview pointing at nothing.
 */
export function socialCard(name: string): Metadata {
  const url = `/assets/social/${name}.jpg`;
  return {
    openGraph: {
      type: "website",
      locale: site.locale,
      siteName: site.name,
      images: [{ url, width: 1200, height: 630, type: "image/jpeg" }],
    },
    twitter: { card: "summary_large_image", images: [url] },
  };
}
