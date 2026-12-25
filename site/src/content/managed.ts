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

const published = (data as { pages?: Record<string, Record<string, Values>> }).pages ?? {};
const hidden = new Set((data as { hidden?: string[] }).hidden ?? []);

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
