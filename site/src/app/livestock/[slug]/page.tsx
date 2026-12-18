import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { socialCard } from "@/lib/social";
import { PageHero } from "@/components/PageHero";
import { Img } from "@/components/Img";
import { MediaTile } from "@/components/MediaTile";
import { ProvenanceNote } from "@/components/ProvenanceNote";
import { Section, SectionHead } from "@/components/Section";
import { Button, ArrowRight, WhatsAppIcon } from "@/components/Button";
import { VideoCard } from "@/components/VideoCard";
import { Faq } from "@/components/Faq";
import { FaqSchema } from "@/components/Schema";
import { categories, categoryBySlug } from "@/content/livestock";
import { placements } from "@/content/placements";
import { asset } from "@/lib/asset";
import { telLink, waLink, contact } from "@/config/site";

export function generateStaticParams() {
  return categories.map((c) => ({ slug: c.slug }));
}

const meta: Record<string, { title: string; description: string }> = {
  cattle: {
    title: "Cattle & Cows for Sale in Abia State",
    description:
      "Cows and bulls for sale from Akunnama Farms in Isiala Ngwa South, Abia State. Buy a single cow or order cattle in bulk for ceremonies and businesses.",
  },
  goats: {
    title: "Goats & Rams for Sale in Abia State",
    description:
      "Goats and rams for sale from Akunnama Farms in Abia State, for consumption, ceremonies and resale. Message the farm for current availability and prices.",
  },
  pigs: {
    title: "Pigs for Sale in Abia State | Pig Farm in Isiala Ngwa South",
    description:
      "Pigs raised at Akunnama Farms in Abia State. See our pens, ask about available pigs and piglets, and buy direct from the farm.",
  },
  "rams-and-sheep": {
    title: "Rams & Sheep to Preorder in Abia State",
    description:
      "Rams and sheep sourced to order by Akunnama Farms in Abia State, for ceremonies, festive dates and resale. Tell us your date and the size you need.",
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const m = meta[slug];
  if (!m) return {};
  return {
    title: m.title,
    description: m.description,
    alternates: { canonical: `/livestock/${slug}` },
    ...socialCard(`livestock-${slug}`),
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!categories.some((c) => c.slug === slug)) notFound();
  const c = categoryBySlug(slug);
  const others = categories.filter((x) => x.slug !== c.slug);

  return (
    <>
      <FaqSchema faqs={c.faqs} />
      <PageHero
        eyebrow={`${c.name} · Abia State`}
        title={c.headline}
        lede={c.lede}
        imageId={c.heroImage}
        crumbs={[
          { name: "Livestock", href: "/livestock" },
          { name: c.name, href: `/livestock/${c.slug}` },
        ]}
        actions={
          <>
            <Button href={waLink(c.waKey)} variant="primary" external>
              <WhatsAppIcon />
              Check availability
            </Button>
            <Button href="/bulk-orders" variant="outline">
              Bulk quotation
              <ArrowRight />
            </Button>
          </>
        }
      />

      {/* Introduction */}
      <Section tone="soft" className="py-8 md:py-10">
        <div className="wrap grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <div>
            <SectionHead eyebrow="About our stock" title={`Our ${c.name}`} />
            <div className="lede mt-6 space-y-5 text-deep/75">
              {c.intro.map((para) => (
                <p key={para.slice(0, 32)}>{para}</p>
              ))}
            </div>
            <ProvenanceNote className="mt-6" />
          </div>
          <Img
            id={c.introImage}
            rise
            sizes="(max-width: 1024px) 100vw, 45vw"
            className="rounded-card shadow-float"
          />
        </div>
      </Section>

      {/* Who buys */}
      <Section tone="ivory" className="py-8 md:py-10">
        <div className="wrap grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <SectionHead
            eyebrow="Who buys from us"
            title={`Who Our ${c.name} Go To`}
            lede={`Every ${c.singular} we sell goes to someone with a specific need. Tell us which of these you are and the conversation gets a lot shorter.`}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            {c.buyers.map((b) => (
              <div
                key={b}
                className="reveal rounded-2xl border border-forest/12 bg-white p-5 shadow-lift"
              >
                <p className="font-display text-[0.98rem] font-bold text-forest">
                  {b}
                </p>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* Photo evidence. Hidden for a category we have no photograph set for. */}
      {c.gallery.length > 0 ? (
      <Section tone="soft" className="py-8 md:py-10">
        <div className="wrap">
          <SectionHead
            eyebrow="Our own photographs"
            title={`${c.name} at Akunnama Farms`}
            lede="Taken on the farm. Nothing here is a stock photograph."
          />
          <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-6">
            {c.gallery.map((id) => (
              <MediaTile
                key={id}
                id={id}
                heading={c.singular}
                note="Ask about this one"
                sizes="(max-width: 768px) 50vw, 16vw"
                className="reveal"
              />
            ))}
          </div>
          <div className="mt-8">
            <Button href="/gallery" variant="outline">
              See the full gallery
              <ArrowRight />
            </Button>
          </div>
        </div>
      </Section>
      ) : null}

      {/* Video */}
      {c.videos.length > 0 ? (
        <Section tone="forest" className="py-8 md:py-10">
          <div className="wrap">
            <SectionHead
              tone="light"
              eyebrow="Video from the farm"
              title={`See Our ${c.name}`}
              lede="Filmed at the farm. Clips play as you scroll, and load only when they reach the screen."
            />
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {c.videos.map((v) => (
                <div key={v} className="reveal">
                  <VideoCard id={v} heading={c.singular} onDark />
                </div>
              ))}
            </div>
          </div>
        </Section>
      ) : null}

      {/* Buying routes */}
      <Section tone="ivory" className="py-8 md:py-10">
        <div className="wrap grid gap-6 md:grid-cols-2">
          <div className="reveal rounded-card border border-forest/12 bg-white p-8 shadow-lift">
            <h2 className="h-sub font-display text-forest">
              Buying one {c.singular}
            </h2>
            <p className="mt-4 leading-relaxed text-deep/72">
              Tell us the size you want and when you need it. We will send you
              what we have, with photographs or video of the actual animal, and
              the price for it.
            </p>
            <Button
              href={waLink(c.waKey)}
              variant="primary"
              external
              className="mt-6"
            >
              <WhatsAppIcon />
              Ask what&apos;s available
            </Button>
          </div>
          <div className="reveal rounded-card border border-gold/35 bg-forest p-8 text-ivory shadow-lift">
            <h2 className="h-sub font-display text-gold">
              Buying for a business or event
            </h2>
            <p className="mt-4 leading-relaxed text-ivory/80">
              Send the quantity, the size range, your date and your location.
              We will come back with availability, pricing and how we would get
              them to you.
            </p>
            <Button href="/bulk-orders" variant="gold" className="mt-6">
              Request a quotation
              <ArrowRight />
            </Button>
          </div>
        </div>
      </Section>

      {/* FAQs */}
      <Section tone="soft" className="py-8 md:py-10">
        <div className="wrap grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <SectionHead
              eyebrow="Questions"
              title={`Buying ${c.name}, Answered`}
            />
            <p className="mt-6 leading-relaxed text-deep/70">
              Something not covered here? Call the farm on{" "}
              <a
                href={telLink}
                className="font-bold text-forest underline decoration-gold underline-offset-4"
              >
                {contact.phone.display}
              </a>{" "}
              or send a message.
            </p>
          </div>
          <Faq items={c.faqs} />
        </div>
      </Section>

      {/* Related categories */}
      <Section tone="ivory" className="py-8 md:py-10">
        <div className="wrap">
          <h2 className="eyebrow mb-6">Other livestock</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            {others.map((o) => (
              <Link
                key={o.slug}
                href={`/livestock/${o.slug}`}
                className="group flex items-center gap-5 rounded-card border border-forest/12 bg-white p-4 shadow-lift transition-transform duration-300 hover:-translate-y-1"
              >
                {o.cardImage ? (
                  <Img
                    id={o.cardImage}
                    ratio="1 / 1"
                    sizes="100px"
                    imgClassName={o.cardFocal}
                    className="w-24 shrink-0 rounded-xl"
                  />
                ) : (
                  <span className="flex h-24 w-24 shrink-0 items-center justify-center rounded-xl bg-card">
                    <img
                      src={asset(o.icon)}
                      alt=""
                      width={120}
                      height={60}
                      loading="lazy"
                      decoding="async"
                      className="h-9 w-auto"
                    />
                  </span>
                )}
                <span className="flex-1">
                  <span className="block font-display text-xl font-extrabold text-forest">
                    {o.name}
                  </span>
                  <span className="mt-1 block text-[0.9rem] text-deep/65">
                    {o.cardCopy}
                  </span>
                </span>
                <ArrowRight className="mr-2 text-gold transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            ))}
          </div>
        </div>
      </Section>
    </>
  );
}
