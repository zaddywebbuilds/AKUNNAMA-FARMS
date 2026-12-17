import { contact, deliveryAreas, founder, location, services, site } from "@/config/site";

/**
 * Structured data describing the real business only.
 * No review ratings, prices or product inventory are published here because
 * none have been confirmed by the owner.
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
