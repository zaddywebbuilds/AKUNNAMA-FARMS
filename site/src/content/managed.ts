import data from "./site-content.json";

/**
 * Wording the farm manages herself.
 *
 * Every page still carries its own words in the source. What the editor
 * publishes is pulled in at build time and overlays them. So if the editor
 * is unreachable, or a section has never been touched, the page renders
 * exactly what it always did. There is no state in which the site goes
 * blank because a database was slow.
 *
 * That is why every call takes a fallback. The fallback is not a
 * placeholder: it is the real wording, and it stays the thing that renders
 * until somebody deliberately changes it.
 */

export type ManagedImage = {
  kind: "library" | "upload" | "site";
  id?: string;
  src?: string;
  alt?: string;
  w?: number;
  h?: number;
};

type Values = Record<string, string | ManagedImage | null>;

type Feed = {
  pages?: Record<string, Record<string, Values>>;
  hidden?: string[];
  settings?: Record<string, string>;
  seo?: Record<string, { title?: string; description?: string; noindex?: boolean }>;
  testimonials?: {
    id: string;
    name: string;
    place: string;
    words: string;
    rating: number | null;
  }[];
};

const feed = data as Feed;
const published = feed.pages ?? {};
const hidden = new Set(feed.hidden ?? []);
const settings = feed.settings ?? {};

/** One piece of wording, or the page's own if it has never been changed. */
export function copy(
  page: string,
  section: string,
  field: string,
  fallback: string,
): string {
  const value = published[page]?.[section]?.[field];
  return typeof value === "string" && value.trim() ? value : fallback;
}

/** A picture the farm chose, or nothing if she has not chosen one. */
export function picture(
  page: string,
  section: string,
  field: string,
): ManagedImage | null {
  const value = published[page]?.[section]?.[field];
  if (value && typeof value === "object") return value as ManagedImage;
  return null;
}

/**
 * Whether a section should be on the page.
 *
 * Hidden is the exception rather than the rule: a section nobody has
 * touched is shown, which is what the site did before any of this existed.
 */
export function shown(page: string, section: string): boolean {
  return !hidden.has(`${page}.${section}`);
}


/**
 * A business detail she manages herself, such as a phone number.
 *
 * Same rule as the wording: the site's own value is used until she has
 * put something in, so nothing can go missing because a field was left
 * blank.
 */
export function setting(key: string, fallback: string): string {
  const value = settings[key];
  return typeof value === "string" && value.trim() ? value : fallback;
}

/** A phone number with the spaces taken out, ready for a link. */
export function dialable(key: string, fallback: string): string {
  const value = setting(key, fallback).replace(/[^\d+]/g, "");
  if (value.startsWith("+")) return value.slice(1);
  // A Nigerian number written as 0916... dials as 234916...
  if (value.startsWith("0")) return `234${value.slice(1)}`;
  return value;
}

/** Search wording she has overridden for a page, if any. */
export function pageSeo(page: string) {
  return feed.seo?.[page] ?? null;
}

/**
 * Reviews. Only ones published and marked as consented to reach the feed
 * at all, so anything here is both real and allowed to be shown.
 */
export function testimonials() {
  return feed.testimonials ?? [];
}
