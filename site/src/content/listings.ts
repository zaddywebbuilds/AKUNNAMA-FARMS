import data from "./listings.json";

/**
 * The animals offered on the marketplace.
 *
 * These live in listings.json rather than in the page, because this is the
 * part of the website that changes weekly and the farm has to be able to
 * change it without a developer. Anything writing that file, by hand or
 * through the editor, only has to produce this shape.
 */
export type ListingImage =
  /** A photograph already on the site, by its id in the media manifest. */
  | { kind: "library"; id: string }
  /**
   * A photograph uploaded through the editor. srcset holds the smaller
   * copies, so a phone is not sent the full size one.
   */
  | {
      kind: "upload";
      url: string;
      w: number;
      h: number;
      alt: string;
      srcset?: { w: number; h: number; file: string }[];
    };

export type Listing = {
  id: string;
  category: "Cattle" | "Goats" | "Pigs" | "Rams & Sheep";
  slug: "cattle" | "goats" | "pigs" | "rams-and-sheep";
  title: string;
  note: string;
  breed?: string;
  size?: string;
  status: "Available" | "Available on Preorder" | "Reserved" | "Sold";
  /**
   * Naira, or null for an animal priced on enquiry. Null is the honest
   * default: a price is only ever shown because somebody typed it in.
   */
  price: number | null;
  /** Qualifies the price where it needs it, such as "per head" or "from". */
  priceNote: string;
  /** The day the price was last touched, so a stale one is visible as stale. */
  updatedAt: string;
  image: ListingImage;
};

export const listings = data as Listing[];

/** Library photographs spoken for by a listing, so the gallery skips them. */
export const listingMedia: string[] = listings
  .map((l) => (l.image.kind === "library" ? l.image.id : ""))
  .filter(Boolean);

const naira = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0,
});

export function priceLabel(l: Listing): string {
  if (l.price === null) return "On enquiry";
  return naira.format(l.price) + (l.priceNote ? ` ${l.priceNote}` : "");
}

/** "18 December 2026", or nothing at all if the date is missing or unreadable. */
export function updatedLabel(l: Listing): string {
  if (!l.updatedAt) return "";
  const d = new Date(l.updatedAt);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
