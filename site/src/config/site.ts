/**
 * Single source of truth for business information.
 * Update this file to change contact details across the entire website.
 *
 * NOTE: every value marked `confirmed: true` below is taken from material
 * supplied by Akunnama Farms (the business's own promotional flyer and logo).
 * Values marked `confirmed: false` are placeholders that must be approved by
 * the owner before launch — see docs/OPEN-QUESTIONS.md.
 */

export const site = {
  name: "Akunnama Farms",
  legalName: "Akunnama Farms",
  tagline: "Quality Livestock, Greater Value",
  strapline: "Your Trusted Livestock Plug",
  /**
   * Used for canonical URLs, the sitemap and Open Graph.
   * Override at build time with NEXT_PUBLIC_SITE_URL; change the fallback here
   * once the farm's real domain is confirmed.
   */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://akunnamafarms.com",
  locale: "en_NG",
  description:
    "Buy cattle, goats and pigs direct from Akunnama Farms in Isiala Ngwa South, Abia State. Single animals, bulk orders, ceremonies and business supply.",
} as const;

export const location = {
  village: "Umuajuju Village",
  lga: "Isiala Ngwa South",
  state: "Abia State",
  country: "Nigeria",
  get short() {
    return `${this.village}, ${this.state}`;
  },
  get full() {
    return `${this.village}, ${this.lga}, ${this.state}, ${this.country}`;
  },
  /** Not yet confirmed by the owner — no coordinates are published until then. */
  mapsQuery: "Umuajuju, Isiala Ngwa South, Abia State, Nigeria",
  coordinatesConfirmed: false,
} as const;

/** Phone numbers exactly as printed on the farm's own promotional flyer. */
export const contact = {
  whatsapp: { display: "0916 946 7048", e164: "2349169467048", confirmed: true },
  phone: { display: "0813 897 4395", e164: "2348138974395", confirmed: true },
  /** No email address has been supplied yet. */
  email: { address: "", confirmed: false },
  /** No social profiles have been supplied yet. */
  social: [] as { label: string; href: string }[],
  /** Opening hours are not yet confirmed, so none are published. */
  hours: { confirmed: false, text: "" },
} as const;

export const founder = {
  name: "",
  nameConfirmed: false,
  role: "Chief Executive Officer",
  roleConfirmed: true,
  displayName: "the CEO of Akunnama Farms",
} as const;

/** Services exactly as listed on the farm's own flyer. */
export const services = [
  {
    id: "cow-sales",
    title: "Cow sales",
    detail: "For individuals and businesses.",
    href: "/livestock/cattle",
  },
  {
    id: "ram-goat-sales",
    title: "Ram & goat sales",
    detail: "For consumption, ceremonies and resale.",
    href: "/livestock/goats",
  },
  {
    id: "home-delivery",
    title: "Home delivery",
    detail: "Meat portions delivered to you.",
    href: "/contact",
  },
  {
    id: "meat-supply",
    title: "Meat supply",
    detail: "Fresh meat supply from the farm.",
    href: "/bulk-supply",
  },
  {
    id: "bulk-supply",
    title: "Bulk supply",
    detail: "For events and businesses.",
    href: "/bulk-supply",
  },
  {
    id: "investment",
    title: "Investment opportunities",
    detail: "Talk to the farm about livestock investment.",
    href: "/contact",
  },
] as const;

export const nav = [
  { label: "Home", href: "/" },
  { label: "Our Farm", href: "/about" },
  {
    label: "Livestock",
    href: "/livestock",
    children: [
      { label: "Cattle", href: "/livestock/cattle" },
      { label: "Goats", href: "/livestock/goats" },
      { label: "Pigs", href: "/livestock/pigs" },
    ],
  },
  { label: "Marketplace", href: "/marketplace" },
  { label: "Farm Life", href: "/farm-life" },
  { label: "Gallery", href: "/gallery" },
  { label: "Contact", href: "/contact" },
] as const;

/** Pre-filled WhatsApp messages, so every enquiry arrives with context. */
export const whatsappMessages = {
  general:
    "Hello Akunnama Farms, I visited your website and would like to enquire about your livestock.",
  cattle:
    "Hello Akunnama Farms, I am interested in purchasing cattle. Please share information about your current availability and prices.",
  goats:
    "Hello Akunnama Farms, I would like to enquire about your available goats and prices.",
  pigs: "Hello Akunnama Farms, I am interested in purchasing pigs. Please share your available options.",
  bulk: "Hello Akunnama Farms, I would like to request a quotation for a bulk livestock order.",
  meat: "Hello Akunnama Farms, I would like to enquire about your meat supply and home delivery.",
  visit:
    "Hello Akunnama Farms, I would like to enquire about arranging a visit to your farm.",
  price:
    "Hello Akunnama Farms, please send me your current livestock prices and what is available now.",
  investment:
    "Hello Akunnama Farms, I would like to learn about your livestock investment opportunities.",
} as const;

export type WhatsappKey = keyof typeof whatsappMessages;

/** Build a wa.me link with a pre-filled message. */
export function waLink(message: WhatsappKey | (string & {})): string {
  const text =
    message in whatsappMessages
      ? whatsappMessages[message as WhatsappKey]
      : message;
  return `https://wa.me/${contact.whatsapp.e164}?text=${encodeURIComponent(text)}`;
}

export const telLink = `tel:+${contact.phone.e164}`;
