import type { Metadata } from "next";
import { socialCard } from "@/lib/social";
import Link from "next/link";
import { Hero } from "@/components/Hero";
import { Img } from "@/components/Img";
import { MediaTile } from "@/components/MediaTile";
import { Button, ArrowRight, WhatsAppIcon } from "@/components/Button";
import { ProvenanceNote } from "@/components/ProvenanceNote";
import { Section, SectionHead, Curve } from "@/components/Section";
import { CategoryCard } from "@/components/CategoryCard";
import { ServiceStrip } from "@/components/ServiceStrip";
import { VideoCard } from "@/components/VideoCard";
import { PurchaseSteps } from "@/components/PurchaseSteps";
import { LivestockRequest } from "@/components/LivestockRequest";
import { Faq } from "@/components/Faq";
import { FaqSchema } from "@/components/Schema";
import { categories, stockCategories, categoryBySlug } from "@/content/livestock";
import { generalFaqs } from "@/content/faqs";
import { placements } from "@/content/placements";
import { asset } from "@/lib/asset";
import { copy, shown } from "@/content/managed";
import {
  contact,
  deliveryAreas,
  deliveryNote,
  founder,
  location,
  site,
  telLink,
  waLink,
} from "@/config/site";

export const metadata: Metadata = {
  title: "Akunnama Farms | Livestock for Sale in Abia State",
  description:
    "Explore cattle, goats, pigs and fresh meat at Akunnama Farms in Abia State. Enquire about affordable livestock, bulk orders, reservations and regional delivery.",
  alternates: { canonical: "/" },
  ...socialCard("home"),
};

export default function HomePage() {
  const p = placements.home;
  const rams = categoryBySlug("rams-and-sheep");

  return (
    <>
      <FaqSchema faqs={generalFaqs} />

      {/* A. Hero */}
      <Hero />
      <Curve from="var(--color-ivory)" />

      {/* B + C. Livestock categories and the service bar */}
      {shown("home", "categories") && (
      <Section tone="ivory" className="pb-8 pt-5 md:pb-11">
        <div className="wrap-wide">
          <div className="flex items-center justify-center gap-4 md:gap-6">
            <span aria-hidden="true" className="h-px max-w-[9rem] flex-1 bg-gold/60" />
            <h2 className="text-center font-display text-[clamp(1.9rem,3.6vw,3rem)] font-extrabold leading-none text-forest">
              {copy("home", "categories", "title", "Explore Our Livestock")}
            </h2>
            <span aria-hidden="true" className="h-px max-w-[9rem] flex-1 bg-gold/60" />
          </div>
          <p className="mx-auto mt-4 max-w-2xl text-center text-[0.98rem] leading-relaxed text-deep/70">
            {copy(
              "home",
              "categories",
              "lede",
              "From a single animal to a bulk order, find livestock for your household, your special occasion or your business.",
            )}
          </p>

          <div className="mt-6 grid gap-5 md:mt-10 lg:grid-cols-3">
            {stockCategories.map((c) => (
              <div key={c.slug} className="reveal">
                <CategoryCard
                  name={c.name}
                  copy={c.cardCopy}
                  href={`/livestock/${c.slug}`}
                  imageId={c.cardImage}
                  icon={c.icon}
                />
              </div>
            ))}
          </div>

          {/* Rams and sheep, preorder only */}
          <div className="reveal mt-5 flex flex-col items-center gap-5 rounded-[1.5rem] border border-gold/45 bg-card px-6 py-6 text-center md:flex-row md:text-left">
            <img
              src={asset(rams.icon)}
              alt=""
              width={120}
              height={60}
              className="h-11 w-auto"
            />
            <div className="flex-1">
              <h3 className="font-display text-[1.25rem] font-extrabold text-forest">
                Planning ahead? Preorder rams and sheep
              </h3>
              <p className="mt-1.5 text-[0.93rem] leading-relaxed text-deep/70">
                Rams and sheep are sourced to order rather than kept at the
                farm. Tell us your date and the size you want.
              </p>
            </div>
            <Button href="/livestock/rams-and-sheep" variant="primary">
              Request a preorder
              <ArrowRight />
            </Button>
          </div>

          <div className="reveal mt-5">
            <ServiceStrip />
          </div>
        </div>
      </Section>
      )}

      {/* D. Brand story */}
      {shown("home", "story") && (
      <Section tone="soft" className="py-8 md:py-11">
        <div className="wrap grid items-center gap-10 lg:grid-cols-2 lg:gap-12">
          <div className="reveal">
            <SectionHead
              eyebrow={copy("home", "story", "eyebrow", "Our story")}
              title={copy("home", "story", "title", "Bridging the Gap. Delivering Greater Value.")}
            />
            <div className="lede mt-6 space-y-5 text-deep/75">
              <p>
                Founded by {founder.name} in {site.established}, Akunnama Farms
                was created to connect northern livestock sources with customers
                here in southeastern Nigeria.
              </p>
              <p>
                Our founder speaks Hausa fluently and understands how the
                northern livestock trade works. That is what makes the
                difference: she can deal directly with suppliers, agree a fair
                price, and pass that value on to buyers in the Southeast.
              </p>
              <p>
                Today Akunnama Farms serves individual and commercial customers
                from its farm in {location.village}, {location.state}.
              </p>
            </div>
            <div className="mt-7">
              <Button href="/about" variant="primary">
                Discover our story
                <ArrowRight />
              </Button>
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
      )}

      {/* E. What is available */}
      {shown("home", "available") && (
      <Section tone="ivory" className="py-8 md:py-11">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHead
              eyebrow={copy("home", "available", "eyebrow", "Available livestock")}
              title={copy("home", "available", "title", "Looking for Something Specific?")}
              lede="Tell us the type, size and quantity you need. We will send pictures of what we have and the price for each one."
            />
            <Button href="/marketplace" variant="outline" className="shrink-0">
              Open the marketplace
              <ArrowRight />
            </Button>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
            {p.marketplace.map((id) => {
              const kind = id.startsWith("cattle")
                ? "Cow"
                : id.startsWith("goat")
                  ? "Goat"
                  : "Pig";
              return (
                <MediaTile
                  key={id}
                  id={id}
                  heading={kind}
                  note="Ask for today&apos;s price"
                  className="reveal"
                />
              );
            })}
          </div>

          <ProvenanceNote className="mt-7" />

          <p className="mt-5 text-[0.85rem] text-deep/55">
            Tap any animal to ask about it on WhatsApp. We do not publish fixed
            prices or stock counts, because both change.
          </p>
        </div>
      </Section>
      )}

      {/* F. Affordability */}
      {shown("home", "pricing") && (
      <Section tone="forest" className="py-8 md:py-11">
        <div className="wrap grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
          <div>
            <SectionHead
              tone="light"
              eyebrow={copy("home", "pricing", "eyebrow", "Pricing")}
              title={copy("home", "pricing", "title", "Quality Livestock. Prices That Make Sense.")}
              lede="Buying livestock should not mean paying more than you need to. Our pricing is based on the size of the animal you choose."
            />
            <p className="mt-5 leading-relaxed text-ivory/75">
              Tell us your budget along with what you need. We will show you the
              options that fit it, and say so honestly if what you want costs
              more than you had in mind.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button href={waLink("price")} variant="gold" external>
                <WhatsAppIcon />
                Request current prices
              </Button>
              <Button href="#request" variant="ghost">
                Tell us your budget
                <ArrowRight />
              </Button>
            </div>
          </div>
          <Img
            id={p.affordability}
            rise
            sizes="(max-width: 1024px) 100vw, 45vw"
            className="rounded-card shadow-float ring-1 ring-gold/25"
          />
        </div>
      </Section>
      )}

      {/* G. Why buy here */}
      {shown("home", "why") && (
      <Section tone="ivory" className="py-8 md:py-11">
        <div className="wrap">
          <SectionHead
            align="center"
            eyebrow={copy("home", "why", "eyebrow", "Why buy from us")}
            title={copy("home", "why", "title", "Make Your Next Livestock Purchase With Confidence")}
            lede="These are the things buyers ask us before they pay, and where each one stands."
          />
          <div className="mt-7 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[
              [
                "Competitive pricing",
                "Priced on the size of the animal, with your budget taken into account.",
              ],
              [
                "Direct communication",
                "You deal with the farm that keeps the animal, not a chain of middlemen.",
              ],
              [
                "See before you buy",
                "Visit the farm and inspect the animals, or ask us for pictures and video.",
              ],
              [
                "Flexible ordering",
                "Buy a single animal, or discuss a larger quantity for your business.",
              ],
              [
                "Advance reservations",
                "Hold an animal for a future date against an agreed deposit.",
              ],
              [
                "Regional delivery",
                "Delivery across five states and Port Harcourt, quoted for your location.",
              ],
            ].map(([t, d]) => (
              <div
                key={t}
                className="reveal rounded-card border border-forest/10 bg-neutral-soft p-6"
              >
                <h3 className="font-display text-[1.08rem] font-bold text-forest">
                  {t}
                </h3>
                <p className="mt-2.5 leading-relaxed text-deep/72">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </Section>
      )}

      {/* H. Purchase process */}
      {shown("home", "steps") && (
      <Section tone="soft" className="py-8 md:py-11">
        <div className="wrap">
          <SectionHead
            eyebrow={copy("home", "steps", "eyebrow", "How it works")}
            title={copy("home", "steps", "title", "Buying From Akunnama Farms Is Simple")}
            lede="Five steps, exactly as our customers buy today."
          />
          <div className="mt-9">
            <PurchaseSteps tone="soft" />
          </div>
        </div>
      </Section>
      )}

      {/* I. Founder */}
      {shown("home", "founder") && (
      <Section tone="ivory" className="py-8 md:py-11">
        <div className="wrap grid items-center gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
          <div className="reveal">
            <SectionHead
              eyebrow={copy("home", "founder", "eyebrow", "Leadership")}
              title={copy("home", "founder", "title", "Meet the Woman Behind Akunnama Farms")}
            />
            <div className="lede mt-6 space-y-5 text-deep/75">
              <p>
                {founder.name} founded Akunnama Farms in {site.established},
                after seeing how hard it was for buyers in the Southeast to
                reach northern livestock suppliers directly.
              </p>
              <p>
                Speaking Hausa fluently, she could do what most buyers here
                cannot: deal with those suppliers herself, understand the trade,
                and bring the animals south at a price that works.
              </p>
              <p>
                When you message this farm, you reach her team. The same people
                who feed these animals, select them and load them for delivery.
              </p>
            </div>
            <div className="mt-7">
              <Button href="/about" variant="primary">
                Get to know our farm
                <ArrowRight />
              </Button>
            </div>
          </div>
          <Img
            id={p.founder}
            rise
            sizes="(max-width: 1024px) 100vw, 45vw"
            className="rounded-card shadow-float"
          />
        </div>
      </Section>
      )}

      {/* J. Farm life */}
      {shown("home", "farmLife") && (
      <Section tone="forest" className="py-8 md:py-11">
        <div className="wrap">
          <SectionHead
            tone="light"
            eyebrow={copy("home", "farmLife", "eyebrow", "Our own footage")}
            title={copy("home", "farmLife", "title", "Real Animals. Real People. Real Farm Life.")}
            lede="Feeding, pens, handling and loading, filmed at the farm. Clips play as you reach them, and you can tap to ask about what you see."
          />
          <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {p.farmLifeVideos.map((v) => (
              <div key={v} className="reveal">
                <VideoCard id={v} heading="animal" onDark />
              </div>
            ))}
          </div>
          <div className="mt-8">
            <Button href="/farm-life" variant="ghost">
              Experience farm life
              <ArrowRight />
            </Button>
          </div>
        </div>
      </Section>
      )}

      {/* K. Reservations */}
      {shown("home", "reservations") && (
      <Section tone="ivory" className="py-8 md:py-11">
        <div className="wrap grid items-center gap-10 lg:grid-cols-2 lg:gap-12">
          <Img
            id={p.reservation}
            rise
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="order-2 rounded-card shadow-float lg:order-1"
          />
          <div className="order-1 lg:order-2">
            <SectionHead
              eyebrow={copy("home", "reservations", "eyebrow", "Reservations")}
              title={copy("home", "reservations", "title", "Planning a Special Occasion? Don't Leave It Until the Last Minute.")}
              lede="Weddings, funerals, traditional ceremonies, Christmas, Easter and business orders. If your date is fixed, reserve the animal now."
            />
            <p className="mt-5 leading-relaxed text-deep/72">
              We hold livestock against an agreed deposit, confirmed with you
              directly. Sending an enquiry does not reserve an animal by itself.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button href="/reservations" variant="primary">
                Arrange a reservation
                <ArrowRight />
              </Button>
              <Button href={waLink("reserve")} variant="outline" external>
                <WhatsAppIcon className="text-[#1f8f4e]" />
                Ask how it works
              </Button>
            </div>
          </div>
        </div>
      </Section>
      )}

      {/* L. Delivery */}
      {shown("home", "delivery") && (
      <Section tone="soft" className="py-8 md:py-11">
        <div className="wrap grid items-center gap-10 lg:grid-cols-[1fr_0.9fr] lg:gap-12">
          <div>
            <SectionHead
              eyebrow={copy("home", "delivery", "eyebrow", "Delivery")}
              title={copy("home", "delivery", "title", "Serving Customers Across Southeastern Nigeria and Port Harcourt")}
              lede={deliveryNote}
            />
            <ul className="mt-7 flex flex-wrap gap-2.5">
              {deliveryAreas.map((a) => (
                <li
                  key={a.name}
                  className="rounded-full border border-forest/15 bg-white px-4 py-2 text-[0.88rem] font-semibold text-forest"
                >
                  {a.name}
                </li>
              ))}
            </ul>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button href="/delivery" variant="primary">
                Request delivery information
                <ArrowRight />
              </Button>
              <Button href="/bulk-orders" variant="outline">
                Bulk orders
              </Button>
            </div>
          </div>
          <Img
            id={p.delivery}
            rise
            sizes="(max-width: 1024px) 100vw, 45vw"
            className="rounded-card shadow-float"
          />
        </div>
      </Section>
      )}

      {/*
        Customer testimonials.
        Deliberately not published: no verified customer reviews have been
        supplied yet. The section stays out of the build until real ones exist.
      */}

      {/* M. Livestock request tool */}
      {shown("home", "request") && (
      <Section tone="ivory" className="py-8 md:py-11" id="request">
        <div className="wrap grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12">
          <div>
            <SectionHead
              eyebrow={copy("home", "request", "eyebrow", "Start here")}
              title={copy("home", "request", "title", "Tell Us What You're Looking For")}
              lede="One short form. We reply with pictures of what we have and what it costs."
            />
            <div className="mt-7 rounded-card bg-neutral-soft p-6">
              <p className="text-[0.92rem] leading-relaxed text-deep/70">
                Prefer to talk it through? Call the farm on{" "}
                <a
                  href={telLink}
                  className="font-bold text-forest underline decoration-gold underline-offset-4"
                >
                  {contact.phone.display}
                </a>
                . We take enquiries at any hour, any day.
              </p>
            </div>
          </div>
          <LivestockRequest />
        </div>
      </Section>
      )}

      {/* N. Gallery preview */}
      {shown("home", "gallery") && (
      <Section tone="soft" className="py-8 md:py-11">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHead
              eyebrow={copy("home", "gallery", "eyebrow", "Gallery")}
              title={copy("home", "gallery", "title", "A Closer Look at Our Farm")}
              lede="Our animals, our people and our land, photographed where they are."
            />
            <Button href="/gallery" variant="outline" className="shrink-0">
              Explore the full gallery
              <ArrowRight />
            </Button>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
            {p.galleryPreview.map((id) => (
              <Link
                key={id}
                href="/gallery"
                className="group reveal overflow-hidden rounded-2xl shadow-lift"
              >
                <Img
                  id={id}
                  sizes="(max-width: 768px) 50vw, 25vw"
                  imgClassName="transition-transform duration-[900ms] group-hover:scale-[1.07]"
                />
              </Link>
            ))}
          </div>
        </div>
      </Section>
      )}

      {/* O. FAQ */}
      {shown("home", "faqs") && (
      <Section tone="ivory" className="py-8 md:py-11">
        <div className="wrap grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-12">
          <div>
            <SectionHead
              eyebrow={copy("home", "faqs", "eyebrow", "Questions")}
              title={copy("home", "faqs", "title", "Before You Buy")}
              lede="The things buyers ask us most often, answered plainly."
            />
            <div className="mt-7 rounded-card bg-neutral-soft p-6">
              <p className="text-[0.92rem] leading-relaxed text-deep/70">
                Still unsure about something? Ask us directly. We would rather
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
      )}

      {/* P. Final conversion */}
      <Section tone="forest" className="py-8 md:py-11">
        <div className="wrap grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
          <div>
            <h2 className="h-section text-ivory">
              Let&apos;s Help You Find the Right Livestock.
            </h2>
            <p className="lede mt-5 text-ivory/80">
              Whether you are buying one animal, planning a celebration or
              sourcing livestock for your business, we are ready to discuss what
              you need.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button href={waLink("general")} variant="gold" external>
                <WhatsAppIcon />
                Chat on WhatsApp
              </Button>
              <Button href="/bulk-orders" variant="ghost">
                Request a quotation
              </Button>
              <Button href="/farm-visits" variant="ghost">
                Arrange a farm visit
              </Button>
            </div>
            <p className="mt-7 text-[0.9rem] text-ivory/60">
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
              rise
              sizes="(max-width: 1024px) 100vw, 45vw"
              className="rounded-card shadow-float ring-1 ring-gold/25"
            />
          </div>
        </div>
      </Section>

      {/* Q. Location */}
      <Section tone="soft" className="py-10">
        <div className="wrap grid gap-8 md:grid-cols-3">
          <div>
            <h2 className="eyebrow">Find us</h2>
            <p className="mt-3 font-display text-[1.15rem] font-bold text-forest">
              {site.name}
            </p>
            <p className="mt-2 leading-relaxed text-deep/70">{location.full}</p>
            <p className="mt-2 text-[0.9rem] text-deep/60">
              Near {location.landmark}
            </p>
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
            <p className="mt-2 text-[0.9rem] text-deep/60">
              {contact.hours.text}
            </p>
          </div>
          <div>
            <h2 className="eyebrow">Visiting the farm</h2>
            <p className="mt-3 leading-relaxed text-deep/70">
              You are welcome to come and see the animals. Message us first so
              we can confirm directions and that someone is on site to meet you.
            </p>
            <Button href="/farm-visits" variant="outline" className="mt-4">
              Arrange a visit
              <ArrowRight />
            </Button>
          </div>
        </div>
      </Section>
    </>
  );
}
