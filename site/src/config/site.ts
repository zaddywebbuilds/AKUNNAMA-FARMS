/**
 * Single source of truth for business information.
 * Update this file to change contact details across the entire website.
 *
 * Everything here was confirmed by the owner, Alozie Akudo Clementina, except
 * where a `confirmed: false` flag says otherwise. Anything still unconfirmed is
 * listed in docs/OPEN-QUESTIONS.md and is never invented on the page.
 */

import { dialable, setting } from "@/content/managed";

export const site = {
  name: "Akunnama Farms",
  legalName: "Akunnama Farms",
  tagline: "Quality Livestock, Greater Value",
  strapline: "Your Trusted Livestock Plug",
  positioning:
    "Connecting northern livestock sources with buyers across southeastern Nigeria",
  established: "July 2025",
  /** The owner states the business is CAC registered. No number supplied yet. */
  registration: { cacRegistered: true, number: "", numberConfirmed: false },
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://akunnamafarms.com",
  locale: "en_NG",
  description:
    "Explore cattle, goats, pigs and fresh meat at Akunnama Farms in Abia State. Enquire about affordable livestock, bulk orders, reservations and regional delivery.",
} as const;

export const location = {
  village: setting("place.village", "Umuajuju Village"),
  lga: setting("place.lga", "Isiala Ngwa South"),
  state: setting("place.state", "Abia State"),
  country: "Nigeria",
  landmark: setting("place.landmark", "Nkwo Okpa Market, Umuikea Junction"),
  get short() {
    return `${this.village}, ${this.state}`;
  },
  get full() {
    return `${this.village}, ${this.lga}, ${this.state}, ${this.country}`;
  },
  /** No map coordinates confirmed yet, so no map is embedded. */
  mapsQuery: setting(
    "place.mapsQuery",
    "Nkwo Okpa Market, Umuikea Junction, Isiala Ngwa South, Abia State",
  ),
  coordinatesConfirmed: false,
} as const;

/**
 * Numbers as printed on the farm's own promotional flyer, unless the farm
 * has changed them in the editor. Every button on the website dials or
 * messages these, so they are the single place they are decided.
 */
export const contact = {
  whatsapp: {
    display: setting("contact.whatsapp", "0916 946 7048"),
    e164: dialable("contact.whatsapp", "0916 946 7048"),
    confirmed: true,
  },
  phone: {
    display: setting("contact.phone", "0813 897 4395"),
    e164: dialable("contact.phone", "0813 897 4395"),
    confirmed: true,
  },
  email: { address: setting("contact.email", ""), confirmed: false },
  /**
   * Social profiles supplied by the owner. The tracking parameters that came
   * with the shared Facebook link are stripped, so we send nobody's referral
   * data along with a click.
   */
  social: [
    {
      id: "facebook",
      label: "Facebook",
      handle: "Alozie Akudo Clementina",
      href: "https://www.facebook.com/profile.php?id=61588943547796",
    },
    {
      id: "instagram",
      label: "Instagram",
      handle: "@alozie.akudo",
      href: "https://www.instagram.com/alozie.akudo/",
    },
    {
      id: "tiktok",
      label: "TikTok",
      handle: "@akunnama_farms",
      href: "https://www.tiktok.com/@akunnama_farms",
    },
  ] as { id: string; label: string; handle: string; href: string }[],
  hours: {
    confirmed: true,
    /** The owner reports enquiries are taken at any hour, every day. */
    text: "Enquiries 24 hours, Monday to Sunday",
    note: "Farm visits are arranged in advance.",
  },
} as const;

export const founder = {
  name: "Alozie Akudo Clementina",
  nameConfirmed: true,
  role: "Founder",
  roleConfirmed: true,
  firstName: "Alozie",
} as const;

/** How customers pay. No account details are published here, by design. */
export const payment = {
  method: "Bank transfer to the Akunnama Farms business account",
  note: "Payment arrangements are confirmed directly with the farm. We never publish account details on this website. Always confirm them with us before sending money.",
} as const;

/** Delivery destinations confirmed by the owner. */
export const deliveryAreas = [
  { name: "Abia State", note: "Our home state" },
  { name: "Imo State", note: "" },
  { name: "Anambra State", note: "" },
  { name: "Enugu State", note: "" },
  { name: "Ebonyi State", note: "" },
  { name: "Port Harcourt, Rivers State", note: "" },
] as const;

export const deliveryNote =
  "Delivery is charged separately and depends on where you are. Tell us your destination and we will confirm the cost before you commit to anything.";

/** Services confirmed by the owner and by the farm's own flyer. */
export const services = [
  {
    id: "livestock-sales",
    title: "Livestock sales",
    detail: "Cattle, goats and pigs, young or mature.",
    href: "/livestock",
  },
  {
    id: "fresh-meat",
    title: "Fresh meat supply",
    detail: "Live animals and fresh meat.",
    href: "/fresh-meat",
  },
  {
    id: "bulk-orders",
    title: "Bulk orders",
    detail: "For businesses, ceremonies and celebrations.",
    href: "/bulk-orders",
  },
  {
    id: "delivery",
    title: "Regional delivery",
    detail: "Across the Southeast and Port Harcourt.",
    href: "/delivery",
  },
  {
    id: "reservations",
    title: "Livestock reservations",
    detail: "Reserve an animal for a future date.",
    href: "/reservations",
  },
  {
    id: "keeping",
    title: "Keeping at the farm",
    detail: "We keep it free for up to a year, then you collect.",
    href: "/keeping",
  },
  {
    id: "farm-visits",
    title: "Farm visits",
    detail: "Come and inspect the animals yourself.",
    href: "/farm-visits",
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
      { label: "Rams & Sheep", href: "/livestock/rams-and-sheep" },
    ],
  },
  { label: "Marketplace", href: "/marketplace" },
  {
    label: "Services",
    href: "/fresh-meat",
    children: [
      { label: "Fresh Meat Supply", href: "/fresh-meat" },
      { label: "Bulk Orders", href: "/bulk-orders" },
      { label: "Livestock Reservations", href: "/reservations" },
      { label: "Buy Now, Collect Later", href: "/keeping" },
      { label: "Delivery", href: "/delivery" },
      { label: "Farm Visits", href: "/farm-visits" },
    ],
  },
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
  rams: "Hello Akunnama Farms, I would like to preorder a ram or sheep. Please tell me what is possible and what you would need from me.",
  bulk: "Hello Akunnama Farms, I would like to request bulk pricing for a large livestock order.",
  meat: "Hello Akunnama Farms, I would like to enquire about your fresh meat supply.",
  keeping:
    "Hello Akunnama Farms, I would like to buy an animal and leave it at the farm until I am ready to collect it. Please tell me what is available and how the arrangement works.",
  visit:
    "Hello Akunnama Farms, I would like to arrange a visit to your farm to see the available livestock.",
  price:
    "Hello Akunnama Farms, please send me pictures of what you have available now, with prices.",
  reserve:
    "Hello Akunnama Farms, I would like to reserve livestock for a future date. Please tell me how the deposit works.",
  delivery:
    "Hello Akunnama Farms, I would like to know whether you can deliver livestock to my location, and what it would cost.",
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

/**
 * Investment arrangements are NOT published.
 *
 * The owner mentioned contributions with percentage payouts after one month or
 * eight weeks. Publishing returns like that would be financial promotion, and
 * the terms, risks and compliance position have not been documented. The page
 * stays switched off until that paperwork exists and has been reviewed.
 */
/**
 * Measurement. Both values are public: they appear in the page source by
 * design, so neither is a secret and neither belongs in an environment
 * variable, though one can still be used to override the value here.
 *
 * `cloudflareToken` turns on Cloudflare Web Analytics, which counts visits
 * without cookies, without following anyone between websites and without a
 * consent banner. Empty means nothing is loaded at all and the privacy policy
 * says so. See docs/UPDATING.md for how to get one.
 *
 * `googleVerification` is the code Google Search Console gives you to prove
 * the site is yours. It only verifies; it tracks nothing.
 */
/** Paste the Cloudflare Web Analytics token between the quotes. */
const CLOUDFLARE_TOKEN = "";
/** Paste the code Google Search Console gives you between the quotes. */
const GOOGLE_VERIFICATION = "";

export const analytics = {
  cloudflareToken: process.env.NEXT_PUBLIC_CF_ANALYTICS_TOKEN ?? CLOUDFLARE_TOKEN,
  googleVerification: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION ?? GOOGLE_VERIFICATION,
} as const;

export const analyticsOn = analytics.cloudflareToken.length > 0;

export const features = {
  investmentPage: false,
  testimonials: false,
} as const;
