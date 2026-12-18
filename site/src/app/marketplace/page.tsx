import type { Metadata } from "next";
import { socialCard } from "@/lib/social";
import { PageHero } from "@/components/PageHero";
import { ProvenanceNote } from "@/components/ProvenanceNote";
import { Section, SectionHead } from "@/components/Section";
import { Marketplace } from "@/components/Marketplace";
import { listings } from "@/content/listings";
import { ListingSchema } from "@/components/Schema";
import { Button, ArrowRight, WhatsAppIcon } from "@/components/Button";
import { placements } from "@/content/placements";
import { waLink } from "@/config/site";

export const metadata: Metadata = {
  title: "Livestock Marketplace | Buy Cattle, Goats & Pigs in Abia State",
  description:
    "Browse the livestock we keep at Akunnama Farms in Abia State. Every listing opens a direct conversation with the farm about availability and price.",
  alternates: { canonical: "/marketplace" },
  ...socialCard("marketplace"),
};

export default function MarketplacePage() {
  // The page explains itself differently once the farm has started entering
  // prices, so it never claims not to publish prices while showing one.
  const anyPriced = listings.some((l) => l.price !== null);
  return (
    <>
      <ListingSchema listings={listings} />
      <PageHero
        eyebrow="Marketplace"
        title="Explore Our Livestock Marketplace"
        lede="Browse what we keep, then talk to the farm. Every enquiry reaches the people who look after these animals."
        imageId={placements.marketplace.hero}
        crumbs={[{ name: "Marketplace", href: "/marketplace" }]}
        actions={
          <Button href={waLink("price")} variant="primary" external>
            <WhatsAppIcon />
            Ask for today&apos;s prices
          </Button>
        }
      />

      <Section tone="soft" className="py-8 md:py-10">
        <div className="wrap">
          <SectionHead
            eyebrow="Available livestock"
            title="Browse by Category"
            lede={
              anyPriced
                ? "Where a price is shown, it is the price we last checked, and the date we checked it is on the card. Livestock prices move, so confirm with us before you pay. Anything without a price is quoted on the size you need."
                : "We do not publish fixed prices or stock numbers, because both change week to week. Pick what is closest to your need and we will tell you exactly what we have."
            }
          />
          <ProvenanceNote className="mt-7" />
          <div className="mt-8">
            <Marketplace listings={listings} />
          </div>
        </div>
      </Section>

      <Section tone="ivory" className="py-8 md:py-10">
        <div className="wrap grid gap-10 lg:grid-cols-[1fr_1fr] lg:gap-16">
          <SectionHead
            eyebrow="How this works"
            title="An Enquiry, Not a Checkout"
            lede="Livestock is not a product you add to a basket. Size, condition and price all vary by animal, and the right animal depends on what you need it for."
          />
          <div className="space-y-5">
            {[
              [
                "You tell us what you need",
                "Animal type, rough size, quantity and the date it is for.",
              ],
              [
                "We show you what we have",
                "Photographs or video of the actual animals, with a price for each.",
              ],
              [
                "You decide",
                "Nothing is reserved or charged until you and the farm have agreed it together.",
              ],
            ].map(([t, d], i) => (
              <div key={t} className="reveal flex gap-5">
                <span className="font-display text-3xl font-extrabold text-gold/50">
                  0{i + 1}
                </span>
                <div>
                  <h3 className="font-display text-[1.05rem] font-bold text-forest">
                    {t}
                  </h3>
                  <p className="mt-1.5 leading-relaxed text-deep/70">{d}</p>
                </div>
              </div>
            ))}
            <Button href="/bulk-orders" variant="outline" className="mt-2">
              Buying in bulk instead?
              <ArrowRight />
            </Button>
          </div>
        </div>
      </Section>
    </>
  );
}
