import type { Metadata } from "next";
import Link from "next/link";
import { Hero } from "@/components/Hero";
import { Img } from "@/components/Img";
import { Button, ArrowRight, WhatsAppIcon } from "@/components/Button";
import { Section, SectionHead, Curve } from "@/components/Section";
import { CategoryCard } from "@/components/CategoryCard";
import { VideoCard } from "@/components/VideoCard";
import { Faq } from "@/components/Faq";
import { FaqSchema } from "@/components/Schema";
import { categories } from "@/content/livestock";
import { generalFaqs } from "@/content/faqs";
import { placements } from "@/content/placements";
import { img } from "@/content/media";
import {
  contact,
  founder,
  location,
  services,
  site,
  telLink,
  waLink,
} from "@/config/site";

export const metadata: Metadata = {
  title: "Akunnama Farms | Cattle, Goats & Pigs in Abia State",
  description:
    "Explore cattle, goats and pigs at Akunnama Farms in Isiala Ngwa South, Abia State. Contact our farm for livestock availability, prices and bulk enquiries.",
  alternates: { canonical: "/" },
};

export default function HomePage() {
  const p = placements.home;

  return (
    <>
      <FaqSchema faqs={generalFaqs} />

      {/* A — Hero */}
      <Hero />
      <Curve from="var(--color-neutral-soft)" />

      {/* B — Explore our livestock */}
      <Section tone="soft" className="pb-12 pt-4 md:pb-16">
        <div className="wrap">
          <SectionHead
            align="center"
            eyebrow="Explore our livestock"
            title="Find Exactly What You Need"
            lede="Whether you're buying for your household, a ceremony, resale or your business, choose a category and speak directly with our farm about what you need."
          />
          <div className="mt-9 grid gap-6 md:grid-cols-3">
            {categories.map((c) => (
              <div key={c.slug} className="reveal">
                <CategoryCard
                  name={c.name}
                  copy={c.cardCopy}
                  href={`/livestock/${c.slug}`}
                  imageId={c.cardImage}
                  label={`Explore ${c.name}`}
                />
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* C — Service strip */}
      <Section tone="forest" className="py-10">
        <div className="wrap">
          <div className="grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((s) => (
              <Link
                key={s.id}
                href={s.href}
                className="group flex items-start gap-4 border-l-2 border-gold/30 pl-4 transition-colors hover:border-gold"
              >
                <div>
                  <h3 className="font-display text-[1.05rem] font-bold text-ivory transition-colors group-hover:text-gold">
                    {s.title}
                  </h3>
                  <p className="mt-1 text-[0.88rem] leading-relaxed text-ivory/65">
                    {s.detail}
                  </p>
                </div>
                <ArrowRight className="mt-1 shrink-0 text-gold opacity-0 transition-all duration-300 group-hover:translate-x-1 group-hover:opacity-100" />
              </Link>
            ))}
          </div>
        </div>
      </Section>

      {/* D — Who you are buying from */}
      <Section tone="ivory" className="py-12 md:py-10">
        <div className="wrap grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="reveal">
            <SectionHead
              eyebrow="Who you are buying from"
              title="More Than Livestock. A Farm You Can Get to Know."
            />
            <div className="lede mt-6 space-y-5 text-deep/75">
              <p>
                Akunnama Farms is in {location.village}, {location.lga},{" "}
                {location.state}. We keep cattle, goats and pigs, and we sell
                them direct — no middleman between you and the animal you are
                paying for.
              </p>
              <p>
                Buying livestock is a decision people take seriously, and most
                buyers want the same things before they part with money: to see
                the animal, to know who is selling it, and to know how it will
                reach them. Everything on this website is built to answer that.
              </p>
              <p>
                The photographs and videos here are ours. They were taken on
                this farm, with these animals, by the people who run it.
              </p>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button href="/about" variant="primary">
                Discover Our Farm
                <ArrowRight />
              </Button>
              <Button href="/farm-life" variant="outline">
                Watch Farm Life
              </Button>
            </div>
          </div>

          <div className="relative reveal">
            <Img
              id={p.intro}
              ratio="4 / 3.2"
              rise
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="rounded-card shadow-float"
            />
            <div className="absolute -bottom-8 -left-4 w-40 overflow-hidden rounded-card border-4 border-ivory shadow-float sm:-left-8 sm:w-52">
              <VideoCard id={p.introVideo} ratio="3 / 4" />
            </div>
            <div className="absolute -right-3 -top-5 hidden rounded-2xl bg-gold px-5 py-3.5 text-center shadow-float sm:block">
              <p className="font-display text-[0.72rem] font-bold uppercase tracking-[0.14em] text-deep/70">
                Our own animals
              </p>
              <p className="font-display text-[0.95rem] font-extrabold text-deep">
                Filmed on the farm
              </p>
            </div>
          </div>
        </div>
      </Section>

      {/* E — Marketplace preview */}
      <Curve from="var(--color-neutral-soft)" />
      <Section tone="soft" className="pb-12 pt-3 md:pb-16">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHead
              eyebrow="Marketplace"
              title="Explore Our Livestock Marketplace"
              lede="A look at the animals we keep. Availability changes week to week, so every listing goes straight to a conversation with the farm rather than a checkout."
            />
            <Button href="/marketplace" variant="outline" className="shrink-0">
              Open the marketplace
              <ArrowRight />
            </Button>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
            {p.marketplace.map((id, i) => {
              const m = img(id);
              const kind = id.startsWith("cattle")
                ? "Cattle"
                : id.startsWith("goat")
                  ? "Goat"
                  : "Pig";
              const href = `/livestock/${
                kind === "Cattle" ? "cattle" : kind === "Goat" ? "goats" : "pigs"
              }`;
              return (
                <Link
                  key={id}
                  href={href}
                  className="group reveal relative overflow-hidden rounded-2xl bg-white shadow-lift transition-transform duration-500 hover:-translate-y-1"
                  style={{ transitionDelay: `${i * 40}ms` }}
                >
                  <Img
                    id={id}
                    ratio="3 / 4"
                    sizes="(max-width: 768px) 50vw, 16vw"
                    imgClassName="transition-transform duration-700 group-hover:scale-[1.07]"
                  />
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-deep/90 to-transparent p-3 pt-10">
                    <span className="block font-display text-[0.8rem] font-bold text-ivory">
                      {kind}
                    </span>
                    <span className="mt-0.5 block text-[0.7rem] text-gold">
                      Ask for today's price
                    </span>
                  </span>
                  <span className="sr-only">{m.alt}</span>
                </Link>
              );
            })}
          </div>

          <p className="mt-6 text-[0.85rem] text-deep/55">
            We do not publish fixed prices or stock counts, because both change.
            Message the farm for what is available today.
          </p>
        </div>
      </Section>

      {/* F — Why buy here */}
      <Section tone="ivory" className="py-12 md:py-10">
        <div className="wrap grid gap-14 lg:grid-cols-[1fr_1.15fr] lg:gap-20">
          <div className="reveal">
            <Img
              id={p.why}
              ratio="4 / 4.4"
              rise
              sizes="(max-width: 1024px) 100vw, 45vw"
              className="rounded-card shadow-float"
            />
          </div>
          <div>
            <SectionHead
              eyebrow="Buy with confidence"
              title="Make Your Next Livestock Purchase With Confidence"
              lede="These are the questions buyers ask us before they pay. Here is where each one stands."
            />
            <dl className="mt-7 space-y-6">
              {[
                [
                  "Can I see the animal first?",
                  "Yes. Before you commit, we send you photographs or video of the actual animal we are offering you — not a picture of something similar.",
                ],
                [
                  "Am I buying direct from the farm?",
                  "Yes. You deal with the farm that keeps the animal. There is no middleman adding a margin between you and us.",
                ],
                [
                  "Can I discuss the size and type I need?",
                  "Yes. Tell us what the animal is for and the size you have in mind, and we match it to what we have rather than pushing you to whatever is nearest to hand.",
                ],
                [
                  "Can I arrange a bulk order?",
                  "Yes. Events, ceremonies, restaurants, hotels, butchers and traders all buy from us in quantity. Send us your numbers and your date.",
                ],
                [
                  "What happens after I enquire?",
                  "We reply on WhatsApp or by phone with what we have and what it costs. Nothing is confirmed until you and the farm have agreed it together.",
                ],
                [
                  "How does the animal reach me?",
                  "We arrange transport for live animals and deliver meat portions. Tell us where you are and we will confirm what is possible and what it costs before you commit.",
                ],
              ].map(([q, a]) => (
                <div key={q} className="reveal border-l-2 border-gold/40 pl-5">
                  <dt className="font-display text-[1.08rem] font-bold text-forest">
                    {q}
                  </dt>
                  <dd className="mt-2 leading-relaxed text-deep/72">{a}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </Section>

      {/* G — Farm footage */}
      <Section tone="forest" className="py-12 md:py-10">
        <div className="wrap">
          <SectionHead
            tone="light"
            eyebrow="Real footage, not stock video"
            title="See Life at Akunnama Farms"
            lede="Feeding, pens, handling and loading — filmed at the farm. Videos start muted and only load when you press play."
          />
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {p.farmLifeVideos.map((v) => (
              <div key={v} className="reveal">
                <VideoCard id={v} />
              </div>
            ))}
          </div>
          <div className="mt-10">
            <Button href="/farm-life" variant="ghost">
              See more from the farm
              <ArrowRight />
            </Button>
          </div>
        </div>
      </Section>

      {/* H — Founder */}
      <Section tone="ivory" className="py-12 md:py-10">
        <div className="wrap grid items-center gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <div className="reveal">
            <SectionHead
              eyebrow="Leadership"
              title="Meet the Woman Behind Akunnama Farms"
            />
            <div className="lede mt-6 space-y-5 text-deep/75">
              <p>
                Akunnama Farms is led by its {founder.role}, who runs the farm at{" "}
                {location.village} and deals with buyers herself.
              </p>
              <p>
                When you message this farm, you are not writing to a call
                centre. You are reaching the people who feed these animals,
                select them and load them for delivery — the same people in the
                photographs and videos on this website.
              </p>
              <p>
                That matters when you are buying an animal you have not yet
                seen. You know exactly who you are dealing with.
              </p>
            </div>
            <div className="mt-8">
              <Button href="/about" variant="primary">
                Get to Know Our Farm
                <ArrowRight />
              </Button>
            </div>
          </div>
          <div className="reveal">
            <Img
              id={p.founder}
              ratio="4 / 4.6"
              rise
              sizes="(max-width: 1024px) 100vw, 45vw"
              className="rounded-card shadow-float"
            />
          </div>
        </div>
      </Section>

      {/* I — Bulk and commercial */}
      <Section tone="soft" className="py-12 md:py-10">
        <div className="wrap grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="reveal order-2 lg:order-1">
            <Img
              id={p.bulk}
              ratio="4 / 3"
              rise
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="rounded-card shadow-float"
            />
          </div>
          <div className="order-1 lg:order-2">
            <SectionHead
              eyebrow="Bulk & commercial"
              title="Need Livestock for Your Business or Special Occasion?"
              lede="Planning a ceremony or sourcing for your business? Tell us what you need, how many and the date. We will come back to you on availability, pricing and arrangements."
            />
            <ul className="mt-8 flex flex-wrap gap-2.5">
              {[
                "Families",
                "Event organisers",
                "Restaurants",
                "Hotels",
                "Butchers",
                "Meat retailers",
                "Livestock traders",
              ].map((b) => (
                <li
                  key={b}
                  className="rounded-full border border-forest/15 bg-white px-4 py-2 text-[0.85rem] font-semibold text-forest"
                >
                  {b}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button href="/bulk-supply" variant="primary">
                Request a Bulk Quotation
                <ArrowRight />
              </Button>
              <Button href={waLink("bulk")} variant="outline" external>
                <WhatsAppIcon className="text-[#1f8f4e]" />
                Speak With Our Team
              </Button>
            </div>
          </div>
        </div>
      </Section>

      {/* J — How to buy */}
      <Section tone="ivory" className="py-12 md:py-10">
        <div className="wrap">
          <SectionHead
            align="center"
            eyebrow="How it works"
            title="Buying From Akunnama Farms Is Simple"
            lede="Four steps from first message to collection or delivery."
          />
          <ol className="mt-9 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[
              [
                "Choose your livestock",
                "Look through cattle, goats and pigs and decide roughly what you are after.",
              ],
              [
                "Tell us what you need",
                "Send the animal type, quantity, size, budget and the date you need it.",
              ],
              [
                "Confirm availability and price",
                "We reply with what we have, send you photographs or video of it, and give you the price.",
              ],
              [
                "Complete your purchase",
                "Payment, collection or delivery are agreed directly with the farm. Your order is confirmed only once we have agreed it together.",
              ],
            ].map(([title, body], i) => (
              <li
                key={title}
                className="reveal relative overflow-hidden rounded-card border border-forest/10 bg-white p-7 shadow-lift"
              >
                <span className="font-display text-5xl font-extrabold text-gold/35">
                  0{i + 1}
                </span>
                <h3 className="mt-3 font-display text-[1.15rem] font-bold text-forest">
                  {title}
                </h3>
                <p className="mt-2.5 text-[0.92rem] leading-relaxed text-deep/70">
                  {body}
                </p>
              </li>
            ))}
          </ol>
          <div className="mt-12 flex flex-wrap items-center gap-4 rounded-card bg-forest px-7 py-7 md:px-10">
            <p className="flex-1 font-display text-[1.1rem] font-bold text-ivory">
              Ready to start? Send one message and we will take it from there.
            </p>
            <Button href={waLink("price")} variant="gold" external>
              <WhatsAppIcon />
              Ask for today's prices
            </Button>
          </div>
        </div>
      </Section>

      {/*
        K — Customer testimonials.
        Intentionally not published: no verified customer reviews have been
        supplied. This section stays out of production until real ones exist.
      */}

      {/* L — Gallery preview */}
      <Section tone="soft" className="py-12 md:py-10">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHead
              eyebrow="Gallery"
              title="A Closer Look at Our Farm"
              lede="Our animals, our people and our land — photographed where they are."
            />
            <Button href="/gallery" variant="outline" className="shrink-0">
              Explore the Full Gallery
              <ArrowRight />
            </Button>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
            {p.galleryPreview.map((id, i) => (
              <Link
                key={id}
                href="/gallery"
                className={`group reveal overflow-hidden rounded-2xl shadow-lift ${
                  i === 0 ? "col-span-2 row-span-2" : ""
                }`}
              >
                <Img
                  id={id}
                  ratio={i === 0 ? "1 / 1" : "4 / 3"}
                  sizes="(max-width: 768px) 50vw, 25vw"
                  imgClassName="transition-transform duration-[900ms] group-hover:scale-[1.07]"
                />
              </Link>
            ))}
          </div>
        </div>
      </Section>

      {/* M — FAQ */}
      <Section tone="ivory" className="py-12 md:py-10">
        <div className="wrap grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div>
            <SectionHead
              eyebrow="Questions"
              title="Before You Buy"
              lede="The things buyers ask us most often, answered plainly."
            />
            <div className="mt-8 rounded-card bg-neutral-soft p-6">
              <p className="text-[0.92rem] leading-relaxed text-deep/70">
                Still unsure about something? Ask us directly — we would rather
                answer a question than have you guess.
              </p>
              <Button
                href={waLink("general")}
                variant="primary"
                external
                className="mt-5"
              >
                <WhatsAppIcon />
                Ask the farm
              </Button>
            </div>
          </div>
          <Faq items={generalFaqs} />
        </div>
      </Section>

      {/* N — Final conversion */}
      <Section tone="forest" className="py-12 md:py-10">
        <div className="wrap grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <div>
            <h2 className="h-section text-ivory">
              Your Next Livestock Purchase Starts Here.
            </h2>
            <p className="lede mt-6 text-ivory/80">
              Tell us what you are looking for. Whether you need one animal or
              want to discuss a larger order, we are ready to hear from you.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Button href={waLink("general")} variant="gold" external>
                <WhatsAppIcon />
                Chat With Us on WhatsApp
              </Button>
              <Button href="/bulk-supply" variant="ghost">
                Request a Quotation
                <ArrowRight />
              </Button>
            </div>
            <p className="mt-8 text-[0.9rem] text-ivory/60">
              Or call the farm on{" "}
              <a
                href={telLink}
                className="font-bold text-gold underline underline-offset-4"
              >
                {contact.phone.display}
              </a>
            </p>
          </div>
          <div className="reveal">
            <Img
              id={p.finalCta}
              ratio="4 / 3.4"
              rise
              sizes="(max-width: 1024px) 100vw, 45vw"
              className="rounded-card shadow-float ring-1 ring-gold/25"
            />
          </div>
        </div>
      </Section>

      {/* O — Location */}
      <Section tone="soft" className="py-10">
        <div className="wrap grid gap-8 md:grid-cols-3">
          <div>
            <h2 className="eyebrow">Find us</h2>
            <p className="mt-3 font-display text-[1.15rem] font-bold text-forest">
              {site.name}
            </p>
            <p className="mt-2 leading-relaxed text-deep/70">{location.full}</p>
          </div>
          <div>
            <h2 className="eyebrow">Talk to us</h2>
            <p className="mt-3 leading-relaxed text-deep/70">
              WhatsApp{" "}
              <a
                href={waLink("general")}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-forest underline decoration-gold underline-offset-4"
              >
                {contact.whatsapp.display}
              </a>
              <br />
              Phone{" "}
              <a
                href={telLink}
                className="font-bold text-forest underline decoration-gold underline-offset-4"
              >
                {contact.phone.display}
              </a>
            </p>
          </div>
          <div>
            <h2 className="eyebrow">Visiting the farm</h2>
            <p className="mt-3 leading-relaxed text-deep/70">
              Message us before you travel so we can confirm directions and that
              someone is on site to meet you.
            </p>
          </div>
        </div>
      </Section>
    </>
  );
}
