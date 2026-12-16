import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { Img } from "@/components/Img";
import { Section, SectionHead } from "@/components/Section";
import { Button, ArrowRight, WhatsAppIcon } from "@/components/Button";
import { VideoCard } from "@/components/VideoCard";
import { placements } from "@/content/placements";
import { founder, location, site, waLink } from "@/config/site";

export const metadata: Metadata = {
  title: "Our Farm | Livestock Farm in Isiala Ngwa South, Abia State",
  description:
    "Akunnama Farms is a livestock farm in Umuajuju Village, Isiala Ngwa South, Abia State, selling cattle, goats and pigs direct to buyers. Meet the farm and the people who run it.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  const p = placements.about;
  return (
    <>
      <PageHero
        eyebrow="Our farm"
        title="The Farm Behind Every Animal We Sell"
        lede={`Akunnama Farms is in ${location.full}. We keep cattle, goats and pigs, and we sell them direct to the people who buy them.`}
        imageId={p.hero}
        crumbs={[{ name: "Our Farm", href: "/about" }]}
        actions={
          <>
            <Button href="/marketplace" variant="primary">
              See our livestock
              <ArrowRight />
            </Button>
            <Button href={waLink("visit")} variant="outline" external>
              <WhatsAppIcon className="text-[#1f8f4e]" />
              Ask about visiting
            </Button>
          </>
        }
      />

      <Section tone="soft" className="py-12 md:py-10">
        <div className="wrap grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <SectionHead eyebrow="Our story" title="A Farm That Sells Direct" />
            <div className="lede mt-6 space-y-5 text-deep/75">
              <p>
                Most people buying livestock buy blind. They are sent a
                photograph that may not be the animal, through someone who never
                saw it, at a price with several hands in it.
              </p>
              <p>
                {site.name} works the other way round. The animals are here, on
                our land in {location.village}. When you ask what we have, we
                tell you what is actually standing in the pen, and we show it to
                you.
              </p>
              <p>
                That is the whole business: keep good animals, show them
                honestly, price them fairly and get them to the buyer.
              </p>
            </div>
          </div>
          <Img
            id={p.story}
            ratio="4 / 3.2"
            rise
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="rounded-card shadow-float"
          />
        </div>
      </Section>

      <Section tone="ivory" className="py-12 md:py-10">
        <div className="wrap grid items-center gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
          <Img
            id={p.founder}
            ratio="4 / 4.6"
            rise
            sizes="(max-width: 1024px) 100vw, 45vw"
            className="rounded-card shadow-float"
          />
          <div>
            <SectionHead
              eyebrow="Leadership"
              title="Meet the Woman Behind Akunnama Farms"
            />
            <div className="lede mt-6 space-y-5 text-deep/75">
              <p>
                The farm is led by its {founder.role}, who built {site.name}{" "}
                into a livestock business serving households, ceremonies,
                traders and food businesses in {location.state}.
              </p>
              <p>
                She is the woman in the farm shirt in these photographs,
                standing with the herd she keeps. When buyers message this farm,
                they reach her team directly.
              </p>
              <p>
                It matters because livestock is a trust business. Knowing who is
                behind the animal you are paying for changes the transaction
                entirely.
              </p>
            </div>
            <div className="mt-8">
              <Button href="/contact" variant="primary">
                Talk to the farm
                <ArrowRight />
              </Button>
            </div>
          </div>
        </div>
      </Section>

      <Section tone="forest" className="py-12 md:py-10">
        <div className="wrap">
          <SectionHead
            tone="light"
            eyebrow="What we stand for"
            title="How We Work"
            lede="Four commitments that shape how this farm deals with buyers."
          />
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[
              [
                "Show the real animal",
                "You see photographs or video of the animal being offered to you, not a stand-in.",
              ],
              [
                "One price, no layers",
                "You buy from the farm that keeps the animal, so there is no chain of margins in between.",
              ],
              [
                "Care for the stock",
                "The animals are fed, watered and handled daily by the same people who sell them.",
              ],
              [
                "Say what we can do",
                "If we cannot meet a date, a size or a location, we tell you instead of promising it.",
              ],
            ].map(([t, d]) => (
              <div
                key={t}
                className="reveal rounded-card border border-ivory/15 bg-ivory/5 p-6"
              >
                <h3 className="font-display text-[1.1rem] font-bold text-gold">
                  {t}
                </h3>
                <p className="mt-2.5 text-[0.92rem] leading-relaxed text-ivory/75">
                  {d}
                </p>
              </div>
            ))}
          </div>
        </div>
      </Section>

      <Section tone="soft" className="py-12 md:py-10">
        <div className="wrap grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <SectionHead
              eyebrow="Our people"
              title="The Team on the Ground"
              lede="Feeding, watering, handling, loading. The work behind every order is done by the people in these pictures."
            />
            <div className="mt-8">
              <Img
                id={p.team}
                ratio="4 / 3"
                rise
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="rounded-card shadow-float"
              />
            </div>
          </div>
          <div>
            <SectionHead
              eyebrow="Animal care"
              title="How the Animals Are Kept"
              lede="Cattle are kept at the farm compound and grazed on the land around it. Goats are penned and browse the farm. Pigs are housed in concrete pens where the sows farrow and the litters are raised."
            />
            <div className="mt-8 grid gap-6 sm:grid-cols-2">
              <Img
                id={p.care}
                ratio="4 / 3"
                rise
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="rounded-card shadow-lift"
              />
              <Img
                id={p.values}
                ratio="4 / 3"
                rise
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="rounded-card shadow-lift"
              />
            </div>
          </div>
        </div>
      </Section>

      <Section tone="ivory" className="py-12 md:py-10">
        <div className="wrap grid items-center gap-12 lg:grid-cols-[1fr_0.7fr] lg:gap-16">
          <div>
            <SectionHead
              eyebrow="See for yourself"
              title="A Day at the Farm"
              lede="No narration and no staging — just the yard as it is on an ordinary day."
            />
            <div className="mt-8">
              <Button href="/farm-life" variant="primary">
                More farm footage
                <ArrowRight />
              </Button>
            </div>
          </div>
          <VideoCard id={p.video} />
        </div>
      </Section>
    </>
  );
}
