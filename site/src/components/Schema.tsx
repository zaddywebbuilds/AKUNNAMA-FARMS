import { contact, deliveryAreas, founder, location, services, site } from "@/config/site";
import { img } from "@/content/media";
import type { Listing } from "@/content/listings";

/**
 * Structured data describing the real business only. No review ratings are
 * published, because none have been supplied. A listing's price appears here
 * only where the farm has entered one; the rest are described without a
 * price rather than with a made-up one.
 */
export function OrganizationSchema() {
  const data = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    additionalType: "https://schema.org/Farm",
    "@id": `${site.url}/#business`,
    name: site.name,
    slogan: site.tagline,
    foundingDate: "2025-07",
    founder: { "@type": "Person", name: founder.name },
    description: site.description,
    url: site.url,
    image: `${site.url}/assets/brand/logo-1080.webp`,
    logo: `${site.url}/assets/brand/logo-1080.webp`,
    telephone: `+${contact.phone.e164}`,
    sameAs: contact.social.map((s) => s.href),
    address: {
      "@type": "PostalAddress",
      addressLocality: location.village,
      addressRegion: location.state,
      addressCountry: "NG",
    },
    areaServed: deliveryAreas.map((a) => ({ "@type": "Place", name: a.name })),
    openingHours: "Mo-Su 00:00-23:59",
    knowsAbout: ["Cattle", "Goats", "Pigs", "Rams", "Sheep", "Fresh meat", "Livestock supply"],
    makesOffer: services.map((s) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name: s.title, description: s.detail },
    })),
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export function BreadcrumbSchema({
  items,
}: {
  items: { name: string; href: string }[];
}) {
  const data = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: `${site.url}${item.href}`,
    })),
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export function FaqSchema({
  faqs,
}: {
  faqs: { q: string; a: string }[];
}) {
  const data = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

/**
 * The marketplace listings, so a search engine can show what is for sale and,
 * where the farm has set one, the price. A listing with no price is still
 * described, so it can appear in results, but carries no offer.
 */
const PRICE_GOOD_FOR_DAYS = 30;

/** A price checked on this day is treated as current for a month after it. */
function validUntil(checked: string): string {
  if (!checked) return "";
  const d = new Date(checked);
  if (Number.isNaN(d.getTime())) return "";
  d.setDate(d.getDate() + PRICE_GOOD_FOR_DAYS);
  return d.toISOString().slice(0, 10);
}

export function ListingSchema({ listings }: { listings: Listing[] }) {
  const availability: Record<Listing["status"], string> = {
    Available: "https://schema.org/InStock",
    "Available on Preorder": "https://schema.org/PreOrder",
    Reserved: "https://schema.org/LimitedAvailability",
    Sold: "https://schema.org/SoldOut",
  };
  const data = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: listings.map((l, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "Product",
        "@id": `${site.url}/marketplace/#${l.id}`,
        name: l.title,
        sku: l.id,
        description: l.note,
        category: l.category,
        ...(l.breed ? { additionalProperty: [{ "@type": "PropertyValue", name: "Breed", value: l.breed }] } : {}),
        image:
          l.image.kind === "library"
            ? `${site.url}${img(l.image.id).src}`
            : l.image.url,
        brand: { "@type": "Brand", name: site.name },
        ...(l.price !== null
          ? {
              offers: {
                "@type": "Offer",
                price: l.price,
                priceCurrency: "NGN",
                availability: availability[l.status],
                url: `${site.url}/marketplace/`,
                seller: { "@id": `${site.url}/#business` },
                // How long Google should treat the price as current. Dated
                // from when it was last checked, not from today, so a price
                // nobody has touched in months stops being advertised as
                // live rather than going on looking fresh for ever.
                ...(validUntil(l.updatedAt) ? { priceValidUntil: validUntil(l.updatedAt) } : {}),
              },
            }
          : {}),
      },
    })),
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
