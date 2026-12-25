import type { Metadata } from "next";
import { copy } from "@/content/managed";
import { socialCard } from "@/lib/social";
import { PageHero } from "@/components/PageHero";
import { Img } from "@/components/Img";
import { Section, SectionHead } from "@/components/Section";
import { Button, ArrowRight, WhatsAppIcon } from "@/components/Button";
import { VideoCard } from "@/components/VideoCard";
import { placements } from "@/content/placements";
import { founder, location, site, waLink } from "@/config/site";

export const metadata: Metadata = {
  title: "Our Story, a Livestock Farm in Abia State",
  description:
    "Akunnama Farms was founded in July 2025 by Alozie Akudo Clementina to connect northern livestock sources with buyers across southeastern Nigeria.",
  alternates: { canonical: "/about" },
  ...socialCard("about"),
};

const values = [
  [
    "Affordability",
    "Customers should have access to livestock that suits their requirements and their budget.",
  ],
  [
    "Transparency",
    "Discuss what you need, see the animals available and understand the pricing before you buy.",
  ],
  [
    "Customer commitment",
    "We work with individual and commercial buyers to understand what they actually need.",
  ],
  [
    "Responsible farming",
    "Appropriate feeding, daily care and sensible livestock management.",
  ],
  [
    "Accessibility",
    "Direct communication, farm visits, reservations and delivery arrangements.",
  ],
];

export default function AboutPage() {
  const p = placements.about;
  return (
    <>
      <PageHero
        eyebrow={copy("about", "intro", "eyebrow", "Our farm")}
        title={copy("about", "intro", "title", "Born From an Opportunity to Bring People and Livestock Together")}
        lede={`Founded by ${founder.name} in ${site.established}, Akunnama Farms connects northern livestock sources with buyers across southeastern Nigeria.`}
        imageId={p.hero}
        crumbs={[{ name: "Our Farm", href: "/about" }]}
        actions={
          <>
            <Button href="/marketplace" variant="primary">
              See our livestock
              <ArrowRight />
            </Button>
            <Button href="/farm-visits" variant="outline">
              Visit the farm
            </Button>
          </>
        }
      />

      <Section tone="soft" className="py-8 md:py-11">
        <div className="wrap grid items-center gap-10 lg:grid-cols-2 lg:gap-12">
          <div>
            <SectionHead eyebrow="Our story" title="A Gap Worth Closing" />
            <div className="lede mt-6 space-y-5 text-deep/75">
              <p>
                Akunnama Farms began with a simple observation. Plenty of
                buyers in southeastern Nigeria want good animals at a fair
                price from a seller they can actually talk to. Reaching the
                suppliers who have those animals is the hard part.
              </p>
              <p>
                {founder.name} saw that at first hand. Speaking Hausa fluently,
                she could deal directly with northern livestock suppliers,
                follow how the trade really works, and bring animals south
                without a chain of middlemen taking a cut along the way.
              </p>
              <p>
                In {site.established} she established Akunnama Farms in{" "}
                {location.full}.
              </p>
              <p>
                Today the farm sells cattle, goats, pigs and fresh meat to
                households, families, traders and businesses. From a single
                animal to a bulk order for a major occasion, the aim is to make
                buying livestock straightforward, accessible and affordable.
              </p>
              <p className="font-semibold text-forest">
                Quality livestock, greater value, and a better buying
                experience.
              </p>
            </div>
          </div>
          <Img
            id={p.story}
            rise
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="rounded-card shadow-float"
          />
        </div>
      </Section>

      <Section tone="ivory" className="py-8 md:py-11">
        <div className="wrap grid items-center gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-12">
          <Img
            id={p.founder}
            rise
            sizes="(max-width: 1024px) 100vw, 45vw"
            className="rounded-card shadow-float"
          />
          <div>
            <SectionHead
              eyebrow="Founder"
              title="Meet the Woman Behind Akunnama Farms"
            />
            <div className="lede mt-6 space-y-5 text-deep/75">
              <p>
                {founder.name} is the founder of Akunnama Farms. She is the
                woman in the farm shirt in these photographs, standing with the
                herd she keeps.
              </p>
              <p>
                Her advantage is language and relationships. Being able to
                negotiate in Hausa with the people who supply cattle is not a
                small thing in this trade. It is the difference between buying
                well and being quoted a stranger&apos;s price.
              </p>
              <p>
                When buyers message this farm, they reach her team directly,
                not a call centre.
              </p>
            </div>
            <div className="mt-7">
              <Button href="/contact" variant="primary">
                Talk to the farm
                <ArrowRight />
              </Button>
            </div>
          </div>
        </div>
      </Section>

      <Section tone="forest" className="py-8 md:py-11">
        <div className="wrap grid gap-10 lg:grid-cols-2 lg:gap-12">
          <div>
            <SectionHead
              tone="light"
              eyebrow="Mission"
              title="What We Are Here to Do"
            />
            <p className="lede mt-5 text-ivory/80">
              To make quality livestock accessible to individuals and
              businesses through affordable pricing, dependable sourcing and a
              buying experience built around the customer.
            </p>
            <h3 className="mt-8 font-display text-sm font-bold uppercase tracking-[0.16em] text-gold">
              Vision
            </h3>
            <p className="mt-3 leading-relaxed text-ivory/75">
              To become a trusted livestock sourcing and agricultural business
              serving customers across southeastern Nigeria and beyond as we
              grow.
            </p>
          </div>
          <div>
            <h2 className="eyebrow">What we value</h2>
            <dl className="mt-5 space-y-5">
              {values.map(([t, d]) => (
                <div key={t} className="reveal border-l-2 border-gold/50 pl-5">
                  <dt className="font-display text-[1.05rem] font-bold text-gold">
                    {t}
                  </dt>
                  <dd className="mt-1.5 leading-relaxed text-ivory/75">{d}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </Section>

      <Section tone="soft" className="py-8 md:py-11">
        <div className="wrap grid gap-10 lg:grid-cols-2 lg:gap-12">
          <div>
            <SectionHead
              eyebrow="Animal care"
              title="Care That Starts With How We Feed Our Livestock"
              lede="Feeding and daily care are a large part of livestock management here. Our animals graze, and the feeding routines follow what suits the animals in our care."
            />
            <p className="mt-5 leading-relaxed text-deep/70">
              We have not claimed certified organic status, hormone-free meat or
              guaranteed disease-free animals anywhere on this website, because
              those are claims that need paperwork behind them. What we can
              show you is the farm itself.
            </p>
            <div className="mt-7">
              <Button href="/farm-life" variant="primary">
                See life at the farm
                <ArrowRight />
              </Button>
            </div>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <Img
                id={p.care}
                rise
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="rounded-card shadow-lift"
              />
              <Img
                id={p.values}
                rise
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="rounded-card shadow-lift"
              />
            </div>
          </div>
          <div>
            <SectionHead
              eyebrow="Our people"
              title="The Team on the Ground"
              lede="Feeding, watering, handling, loading. The work behind every order is done by the people in these pictures."
            />
            <div className="mt-7">
              <Img
                id={p.team}
                rise
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="rounded-card shadow-float"
              />
            </div>
            <div className="mt-6 max-w-xs">
              <VideoCard
                id={p.video}
                caption="An ordinary day in the yard."
                heading="animal"
              />
            </div>
          </div>
        </div>
      </Section>

      <Section tone="ivory" className="py-8 md:py-11">
        <div className="wrap rounded-card bg-forest px-7 py-9 md:px-10">
          <div className="flex flex-wrap items-center gap-6">
            <div className="flex-1">
              <h2 className="h-sub font-display text-ivory">
                Ready to talk about what you need?
              </h2>
              <p className="mt-2.5 text-ivory/75">
                Tell us the animal, the size and the date. We will take it from
                there.
              </p>
            </div>
            <Button href={waLink("general")} variant="gold" external>
              <WhatsAppIcon />
              Message the farm
            </Button>
          </div>
        </div>
      </Section>
    </>
  );
}
