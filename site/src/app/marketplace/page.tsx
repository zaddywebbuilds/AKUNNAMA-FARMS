import type { Metadata } from "next";
import { socialCard } from "@/lib/social";
import { PageHero } from "@/components/PageHero";
import { ProvenanceNote } from "@/components/ProvenanceNote";
import { Section, SectionHead } from "@/components/Section";
import { Marketplace, type Listing } from "@/components/Marketplace";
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

/**
 * Listings describe the kinds of animals the farm keeps. They deliberately
 * carry no invented breed, weight, age, stock count or price, because none
 * has been confirmed by the owner.
 */
const listings: Listing[] = [
  {
    id: "AKF-C01",
    imageId: placements.marketplace.cattle[0],
    category: "Cattle",
    slug: "cattle",
    title: "Fulani White cow",
    breed: "Fulani White",
    size: "Young or mature",
    status: "Available",
    note: "The light coated cattle that make up our herd. Tell us the size you need and we will match it.",
  },
  {
    id: "AKF-C02",
    imageId: placements.marketplace.cattle[1],
    category: "Cattle",
    slug: "cattle",
    title: "Cow for a ceremony",
    breed: "Fulani White",
    status: "Available",
    note: "For weddings, funerals and traditional ceremonies. Give us the date and the guest numbers and we will advise on size.",
  },
  {
    id: "AKF-C03",
    imageId: placements.marketplace.cattle[2],
    category: "Cattle",
    slug: "cattle",
    title: "Cattle in quantity",
    breed: "Fulani White",
    status: "Available",
    note: "For traders, butchers and businesses buying more than one head. Send your numbers for bulk pricing.",
  },
  {
    id: "AKF-G01",
    imageId: placements.marketplace.goats[0],
    category: "Goats",
    slug: "goats",
    title: "Hausa goat (Dankasa)",
    breed: "Hausa (Dankasa)",
    size: "Young or mature",
    status: "Available",
    note: "Our penned goats, sold singly or several at a time. Say what size you have in mind.",
  },
  {
    id: "AKF-G02",
    imageId: placements.marketplace.goats[1],
    category: "Goats",
    slug: "goats",
    title: "Goats in quantity",
    breed: "Hausa (Dankasa)",
    status: "Available",
    note: "For resale, festive buying and events. Ask us what is in the pens this week.",
  },
  {
    id: "AKF-P01",
    imageId: placements.marketplace.pigs[0],
    category: "Pigs",
    slug: "pigs",
    title: "Pigs from our pens",
    size: "Young or mature",
    status: "Available",
    note: "Raised in our own pens, where the sows farrow and litters are reared. Tell us the size you are after.",
  },
  {
    id: "AKF-R01",
    imageId: placements.marketplace.rams[0],
    category: "Rams & Sheep",
    slug: "rams-and-sheep",
    title: "Ram or sheep, sourced to order",
    status: "Available on Preorder",
    note: "Not kept as standing stock. Tell us your date and the size you want, and we source it for you.",
  },
];

export default function MarketplacePage() {
  return (
    <>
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
            lede="We do not publish fixed prices or stock numbers, because both change week to week. Pick what is closest to your need and we will tell you exactly what we have."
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
