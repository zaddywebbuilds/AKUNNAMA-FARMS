import type { Metadata } from "next";
import { copy } from "@/content/managed";
import { socialCard } from "@/lib/social";
import { PageHero } from "@/components/PageHero";
import { Section, SectionHead } from "@/components/Section";
import { CategoryCard } from "@/components/CategoryCard";
import { Button, ArrowRight, WhatsAppIcon } from "@/components/Button";
import { categories } from "@/content/livestock";
import { placements } from "@/content/placements";
import { waLink } from "@/config/site";

export const metadata: Metadata = {
  title: "Livestock for Sale in Abia State",
  description:
    "Cattle, goats and pigs for sale from Akunnama Farms in Abia State. Choose a category, see our animals and ask the farm for current availability and prices.",
  alternates: { canonical: "/livestock" },
  ...socialCard("livestock"),
};

export default function LivestockPage() {
  return (
    <>
      <PageHero
        eyebrow={copy("livestock", "intro", "eyebrow", "Livestock")}
        title={copy("livestock", "intro", "title", "What We Sell")}
        lede="Three categories, one way of buying: tell us what you need, see the actual animal, agree the price with the farm."
        imageId={placements.livestock.hero}
        crumbs={[{ name: "Livestock", href: "/livestock" }]}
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
            align="center"
            eyebrow="Choose a category"
            title="Cattle, Goats, Pigs and Rams"
            lede="Each category page shows our own animals and answers the questions buyers ask most about that kind of stock."
          />
          <div className="mt-7 grid gap-6 sm:grid-cols-2">
            {categories.map((c, i) => (
              <div key={c.slug} className="reveal">
                <CategoryCard
                  name={c.name}
                  copy={c.cardCopy}
                  href={`/livestock/${c.slug}`}
                  imageId={placements.livestock.cards[i]}
                  icon={c.icon}
                  label={`Explore ${c.name}`}
                />
              </div>
            ))}
          </div>
        </div>
      </Section>

      <Section tone="ivory" className="py-8 md:py-10">
        <div className="wrap grid gap-10 lg:grid-cols-[1fr_1fr] lg:gap-16">
          <SectionHead
            eyebrow="Not sure what you need?"
            title="Tell Us the Job, Not the Animal"
            lede="Buyers often know the occasion but not the size of animal it calls for. Tell us what the animal is for, how many people it needs to serve and your budget, and we will tell you what fits."
          />
          <div className="rounded-card border border-forest/12 bg-white p-7 shadow-lift">
            <ul className="space-y-4">
              {[
                "A burial or wedding with a set guest count",
                "A household buying for the festive season",
                "A butchery or restaurant needing regular supply",
                "A trader buying stock to resell",
                "A buyer building up their own herd",
              ].map((x) => (
                <li key={x} className="flex gap-3">
                  <span
                    aria-hidden="true"
                    className="mt-2 h-2 w-2 shrink-0 rounded-full bg-gold"
                  />
                  <span className="text-[0.96rem] leading-relaxed text-deep/75">
                    {x}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button href={waLink("general")} variant="primary" external>
                <WhatsAppIcon />
                Describe what you need
              </Button>
              <Button href="/bulk-orders" variant="outline">
                Bulk orders
                <ArrowRight />
              </Button>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
