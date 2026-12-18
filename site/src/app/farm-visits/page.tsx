import type { Metadata } from "next";
import { socialCard } from "@/lib/social";
import { PageHero } from "@/components/PageHero";
import { Img } from "@/components/Img";
import { Section, SectionHead } from "@/components/Section";
import { Button, ArrowRight, WhatsAppIcon } from "@/components/Button";
import { VideoCard } from "@/components/VideoCard";
import { placements } from "@/content/placements";
import { contact, location, telLink, waLink } from "@/config/site";

export const metadata: Metadata = {
  title: "Visit the Farm & Inspect the Livestock | Akunnama Farms",
  description:
    "Customers are welcome to visit Akunnama Farms in Isiala Ngwa South, Abia State, inspect the available livestock and speak to the team before buying.",
  alternates: { canonical: "/farm-visits" },
  ...socialCard("farm-visits"),
};

export default function FarmVisitsPage() {
  const p = placements.farmVisits;
  return (
    <>
      <PageHero
        eyebrow="Farm visits"
        title="See Your Livestock Before You Buy"
        lede="You are welcome to come to the farm, look at the animals yourself and talk to us about what you need. Contact us first so we can arrange it."
        imageId={p.hero}
        crumbs={[{ name: "Farm Visits", href: "/farm-visits" }]}
        actions={
          <>
            <Button href={waLink("visit")} variant="primary" external>
              <WhatsAppIcon />
              Arrange a farm visit
            </Button>
            <Button href={telLink} variant="outline" external>
              Call {contact.phone.display}
            </Button>
          </>
        }
      />

      <Section tone="soft" className="py-8 md:py-11">
        <div className="wrap grid items-center gap-10 lg:grid-cols-2 lg:gap-12">
          <div>
            <SectionHead
              eyebrow="Why it matters"
              title="Buying an Animal You Have Actually Seen"
              lede="Plenty of livestock in this country is sold on a photograph that turns out not to be the animal. Our answer is simple: come and look."
            />
            <div className="lede mt-6 space-y-5 text-deep/75">
              <p>
                If you can reach us, you can inspect what you are buying, ask
                about its condition and tell us what you think. If you cannot
                travel, we send pictures and video of the actual animal instead.
              </p>
              <p>
                We are in {location.full}, near {location.landmark}. Message us
                before you set out so we can confirm what is available and make
                sure someone is there to meet you.
              </p>
            </div>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button href={waLink("visit")} variant="primary" external>
                <WhatsAppIcon />
                Arrange a visit
              </Button>
              <Button href="/contact" variant="outline">
                Get directions
                <ArrowRight />
              </Button>
            </div>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {p.supporting.map((id) => (
              <Img
                key={id}
                id={id}
                rise
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="rounded-card shadow-lift"
              />
            ))}
          </div>
        </div>
      </Section>

      <Section tone="ivory" className="py-8 md:py-11">
        <div className="wrap grid items-center gap-10 lg:grid-cols-[1fr_0.7fr] lg:gap-12">
          <div>
            <SectionHead
              eyebrow="Before you come"
              title="How a Visit Works"
            />
            <ol className="mt-7 space-y-4">
              {[
                "Message or call us and tell us roughly what you are looking for.",
                "We confirm a time that works and tell you what is on the farm.",
                "You come to Umuajuju Village and we show you the animals.",
                "If you find what you want, we agree the price and the arrangements there.",
              ].map((line, i) => (
                <li key={line} className="flex gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold font-display text-[0.9rem] font-extrabold text-deep">
                    {i + 1}
                  </span>
                  <span className="pt-1 leading-relaxed text-deep/75">{line}</span>
                </li>
              ))}
            </ol>
            <p className="mt-6 max-w-2xl text-[0.88rem] leading-relaxed text-deep/60">
              Visits are arranged in advance rather than open at all hours. It
              is a working farm, so access depends on what is happening with the
              animals that day.
            </p>
          </div>
          <VideoCard id={p.video} caption="A look around the farm." />
        </div>
      </Section>
    </>
  );
}
