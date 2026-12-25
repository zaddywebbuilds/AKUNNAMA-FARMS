import type { Metadata } from "next";
import { copy } from "@/content/managed";
import { socialCard } from "@/lib/social";
import { PageHero } from "@/components/PageHero";
import { Img } from "@/components/Img";
import { MediaTile } from "@/components/MediaTile";
import { Section, SectionHead } from "@/components/Section";
import { Button, ArrowRight, WhatsAppIcon } from "@/components/Button";
import { ProvenanceNote } from "@/components/ProvenanceNote";
import { LivestockRequest } from "@/components/LivestockRequest";
import { placements } from "@/content/placements";
import { location, waLink } from "@/config/site";

export const metadata: Metadata = {
  title: "Fresh Meat Supply in Abia State",
  description:
    "Fresh meat supply from Akunnama Farms in Abia State, alongside live animals. Enquire about meat for your household, your event or your business.",
  alternates: { canonical: "/fresh-meat" },
  ...socialCard("fresh-meat"),
};

const buyers = [
  ["Households", "Buying for the family, or for a gathering at home."],
  ["Restaurants", "Kitchens that need a dependable supply rather than a one-off."],
  ["Hotels", "Volume catering with a fixed standard to meet."],
  ["Caterers", "Cooking for a set guest number on a set date."],
  ["Butchers", "Buying to break down and sell on."],
  ["Meat retailers", "Shops and market sellers buying regularly."],
  ["Events and celebrations", "Weddings, funerals, festive gatherings."],
  ["Other businesses", "Tell us what you do and what you need."],
];

export default function FreshMeatPage() {
  const p = placements.freshMeat;
  return (
    <>
      <PageHero
        eyebrow={copy("fresh-meat", "intro", "eyebrow", "Fresh meat supply")}
        title={copy("fresh-meat", "intro", "title", "Fresh Meat Supply for Homes, Events and Businesses")}
        lede="Akunnama Farms sells fresh meat as well as live animals. Tell us what you need and we will discuss availability and pricing with you."
        imageId={p.hero}
        crumbs={[{ name: "Fresh Meat", href: "/fresh-meat" }]}
        actions={
          <>
            <Button href={waLink("meat")} variant="primary" external>
              <WhatsAppIcon />
              Request meat supply
            </Button>
            <Button href="/contact" variant="outline">
              Speak with our team
              <ArrowRight />
            </Button>
          </>
        }
      />

      <Section tone="soft" className="py-8 md:py-11">
        <div className="wrap grid items-center gap-10 lg:grid-cols-2 lg:gap-12">
          <div>
            <SectionHead
              eyebrow="Live animals or fresh meat"
              title="Two Ways to Buy From Us"
              lede="Some customers want the animal. Others want the meat, ready to cook or ready to sell. We supply both from the same farm."
            />
            <div className="lede mt-6 space-y-5 text-deep/75">
              <p>
                Whether you are buying for your household, organising a
                celebration or sourcing for your business, tell us the quantity
                you need and when you need it.
              </p>
              <p>
                We have not published cuts, pack sizes or processing options on
                this page, because we would rather agree exactly what you need
                in conversation than list something we cannot guarantee.
              </p>
            </div>
          </div>
          <Img
            id={p.supporting}
            rise
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="rounded-card shadow-float"
          />
        </div>
      </Section>

      <Section tone="ivory" className="py-8 md:py-11">
        <div className="wrap">
          <SectionHead
            eyebrow="Our own photographs"
            title="Meat Cut for a Customer Order"
            lede="Photographed at the farm after slaughter. Tap any picture to ask us about meat supply on WhatsApp."
          />
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {p.cuts.map((id) => (
              <MediaTile
                key={id}
                id={id}
                heading="fresh meat"
                note="Ask about meat supply"
                ratio="3 / 4"
                sizes="(max-width: 640px) 100vw, 30vw"
                className="reveal"
              />
            ))}
          </div>
          <ProvenanceNote className="mt-7" />
        </div>
      </Section>

      <Section tone="soft" className="py-8 md:py-11">
        <div className="wrap">
          <SectionHead
            eyebrow="Who we supply"
            title="From One Household to a Full Kitchen"
          />
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {buyers.map(([t, d]) => (
              <div
                key={t}
                className="reveal rounded-card border border-forest/12 bg-white p-5 shadow-lift"
              >
                <h3 className="font-display text-[1rem] font-bold text-forest">
                  {t}
                </h3>
                <p className="mt-2 text-[0.9rem] leading-relaxed text-deep/70">
                  {d}
                </p>
              </div>
            ))}
          </div>
        </div>
      </Section>

      <Section tone="ivory" className="py-8 md:py-11">
        <div className="wrap grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-12">
          <div>
            <SectionHead
              eyebrow="Request meat supply"
              title="Tell Us What You Need"
              lede="Choose fresh meat below and tell us the quantity and date. We will come back to you on availability and price."
            />
            <div className="mt-7 rounded-card bg-forest p-6 text-ivory">
              <h3 className="font-display text-[1.05rem] font-bold text-gold">
                Buying for a business?
              </h3>
              <p className="mt-2.5 text-[0.92rem] leading-relaxed text-ivory/80">
                If you need supply regularly rather than once, say so when you
                write. Regular supply is agreed case by case.
              </p>
              <Button href="/bulk-orders" variant="gold" className="mt-5">
                Bulk orders
                <ArrowRight />
              </Button>
            </div>
            <p className="mt-6 text-[0.88rem] leading-relaxed text-deep/60">
              Our farm is in {location.full}. Collection and delivery are both
              possible, and delivery is charged separately depending on where
              you are.
            </p>
          </div>
          <LivestockRequest
            heading="Fresh meat enquiry"
            intro="Tell us what you need and we will reply with what we can supply and what it costs."
            defaultLivestock="Fresh meat"
          />
        </div>
      </Section>
    </>
  );
}
