import type { Metadata } from "next";
import { socialCard } from "@/lib/social";
import { PageHero } from "@/components/PageHero";
import { Img } from "@/components/Img";
import { Section, SectionHead } from "@/components/Section";
import { Button, ArrowRight, WhatsAppIcon } from "@/components/Button";
import { VideoCard } from "@/components/VideoCard";
import { placements } from "@/content/placements";
import { location, waLink } from "@/config/site";

export const metadata: Metadata = {
  title: "Farm Life | Inside Akunnama Farms, Abia State",
  description:
    "Inside Akunnama Farms in Umuajuju Village, Abia State: feeding, pens, water, handling and loading, filmed and photographed on the farm.",
  alternates: { canonical: "/farm-life" },
  ...socialCard("farm-life"),
};

export default function FarmLifePage() {
  const p = placements.farmLife;
  return (
    <>
      <PageHero
        eyebrow="Farm life"
        title="Inside the Farm You Are Buying From"
        lede={`The yard, the pens and the people at ${location.village}. This is the evidence behind every animal we sell. Our own footage, nothing borrowed.`}
        imageId={p.hero}
        crumbs={[{ name: "Farm Life", href: "/farm-life" }]}
        actions={
          <Button href={waLink("visit")} variant="primary" external>
            <WhatsAppIcon />
            Ask about visiting the farm
          </Button>
        }
      />

      <Section tone="soft" className="py-8 md:py-10">
        <div className="wrap">
          <SectionHead
            eyebrow="A day at the farm"
            title="Feeding, Water and Daily Handling"
            lede="Livestock work is routine work: animals fed and watered, pens checked, stock moved, handled and selected. Every clip below is our own, and each one says where it was filmed."
          />
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {p.videos.map((v) => (
              <div key={v} className="reveal">
                <VideoCard id={v} />
              </div>
            ))}
            {p.sourcingVideos.map((v) => (
              <div key={v} className="reveal">
                <VideoCard id={v} />
              </div>
            ))}
          </div>
          <p className="mt-6 max-w-3xl text-[0.9rem] leading-relaxed text-deep/60">
            The last two clips are filmed at the livestock market, not at our
            farm. Alongside the stock we keep ourselves, we select cattle at
            market on behalf of buyers, so you know exactly where each animal
            you are offered has come from.
          </p>
        </div>
      </Section>

      <Section tone="forest" className="py-8 md:py-10">
        <div className="wrap">
          <SectionHead
            tone="light"
            eyebrow="The farm on film"
            title="Our Animals, Our Team, Our Road"
            lede="Longer footage from the farm itself, including the film the farm shot of its own work."
          />
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {p.filmVideos.map((v) => (
              <div key={v} className="reveal">
                <VideoCard id={v} onDark />
              </div>
            ))}
          </div>
        </div>
      </Section>

      <Section tone="ivory" className="py-8 md:py-10">
        <div className="wrap space-y-9 md:space-y-12">
          {[
            {
              eyebrow: "Cattle",
              title: "The Herd",
              body: [
                "Our cattle are kept at the farm compound and grazed on the land around it. They are fed, watered and checked daily by the same people who sell them.",
                "Most of the herd are the light-coated White Fulani-type cattle you see throughout this website. Markings on their coats are the ordinary identification marks used on working cattle.",
              ],
              image: p.sections[0],
              href: "/livestock/cattle",
              cta: "See cattle",
            },
            {
              eyebrow: "Goats",
              title: "The Goat Pens",
              body: [
                "Goats are kept in pens at the farm and browse the land around them. They are the quickest stock to turn around, and the most commonly bought for ceremonies and household use.",
                "Our farm sells rams alongside goats for consumption, ceremonies and resale.",
              ],
              image: p.sections[1],
              href: "/livestock/goats",
              cta: "See goats",
            },
            {
              eyebrow: "Pigs",
              title: "The Pig Unit",
              body: [
                "Pigs are housed in concrete pens, where sows farrow and the litters are raised on site. The pig footage on this page is filmed in those pens.",
                "Pig buyers are usually buying on weight, for meat or for resale. Message us for what is in the pens.",
              ],
              image: p.sections[2],
              href: "/livestock/pigs",
              cta: "See pigs",
            },
          ].map((s, i) => (
            <div
              key={s.title}
              className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16"
            >
              <div className={i % 2 === 1 ? "lg:order-2" : ""}>
                <SectionHead eyebrow={s.eyebrow} title={s.title} />
                <div className="lede mt-6 space-y-5 text-deep/75">
                  {s.body.map((b) => (
                    <p key={b.slice(0, 24)}>{b}</p>
                  ))}
                </div>
                <Button href={s.href} variant="primary" className="mt-8">
                  {s.cta}
                  <ArrowRight />
                </Button>
              </div>
              <Img
                id={s.image}
                rise
                sizes="(max-width: 1024px) 100vw, 50vw"
                className={`rounded-card shadow-float ${i % 2 === 1 ? "lg:order-1" : ""}`}
              />
            </div>
          ))}
        </div>
      </Section>

      <Section tone="forest" className="py-8 md:py-10">
        <div className="wrap grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <SectionHead
              tone="light"
              eyebrow="Come and see"
              title="Want to See It in Person?"
              lede="If you would like to inspect animals at the farm before buying, message us first. We will tell you what can be arranged and make sure someone is on site to meet you."
            />
          </div>
          <div className="flex flex-wrap gap-3">
            <Button href={waLink("visit")} variant="gold" external>
              <WhatsAppIcon />
              Enquire about a farm visit
            </Button>
            <Button href="/gallery" variant="ghost">
              Browse the gallery
              <ArrowRight />
            </Button>
          </div>
        </div>
      </Section>
    </>
  );
}
