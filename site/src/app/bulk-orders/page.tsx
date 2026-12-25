import type { Metadata } from "next";
import { copy } from "@/content/managed";
import { socialCard } from "@/lib/social";
import { PageHero } from "@/components/PageHero";
import { Img } from "@/components/Img";
import { Section, SectionHead } from "@/components/Section";
import { Button, WhatsAppIcon } from "@/components/Button";
import { VideoCard } from "@/components/VideoCard";
import { EnquiryForm } from "@/components/EnquiryForm";
import { Faq } from "@/components/Faq";
import { FaqSchema } from "@/components/Schema";
import { bulkFaqs } from "@/content/faqs";
import { placements } from "@/content/placements";
import { waLink } from "@/config/site";

export const metadata: Metadata = {
  title: "Bulk Livestock Supply in Abia State",
  description:
    "Bulk livestock supply from Akunnama Farms in Abia State for ceremonies, restaurants, hotels, butchers and traders. Request a quotation for cattle, goats or pigs.",
  alternates: { canonical: "/bulk-orders" },
  ...socialCard("bulk-orders"),
};

export default function BulkSupplyPage() {
  const p = placements.bulk;
  return (
    <>
      <FaqSchema faqs={bulkFaqs} />
      <PageHero
        eyebrow={copy("bulk-orders", "intro", "eyebrow", "Bulk & commercial supply")}
        title={copy("bulk-orders", "intro", "title", "Livestock Supply for Businesses and Occasions")}
        lede="Ceremonies, restaurants, hotels, butchers, meat retailers and traders. Tell us the quantity, the size and the date, and we will quote you."
        imageId={p.hero}
        crumbs={[{ name: "Bulk Supply", href: "/bulk-orders" }]}
        actions={
          <>
            <Button href="#quotation" variant="primary">
              Request a quotation
            </Button>
            <Button href={waLink("bulk")} variant="outline" external>
              <WhatsAppIcon className="text-[#1f8f4e]" />
              Speak with our team
            </Button>
          </>
        }
      />

      <Section tone="soft" className="py-8 md:py-10">
        <div className="wrap">
          <SectionHead
            eyebrow="Who we supply"
            title="Buying More Than One Animal"
            lede="Large orders need planning: the right animals, held for the right date, delivered to the right place. The earlier we know, the better we can serve you."
          />
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              [
                "Ceremonies and events",
                "Burials, weddings, traditional rites and village celebrations where the date is fixed and the numbers are known.",
              ],
              [
                "Restaurants and hotels",
                "Businesses that need predictable supply rather than a one-off purchase.",
              ],
              [
                "Butchers and meat retailers",
                "Buying live animals, or fresh meat supply, on a repeating basis.",
              ],
              [
                "Livestock traders",
                "Buying stock to resell at market or onward to their own customers.",
              ],
              [
                "Family and community buying",
                "Households pooling together for the festive season or a shared occasion.",
              ],
              [
                "Meat supply and delivery",
                "Fresh meat supply, and home delivery of meat portions, arranged with the farm.",
              ],
            ].map(([t, d]) => (
              <div
                key={t}
                className="reveal rounded-card border border-forest/12 bg-white p-6 shadow-lift"
              >
                <h3 className="font-display text-[1.05rem] font-bold text-forest">
                  {t}
                </h3>
                <p className="mt-2.5 text-[0.92rem] leading-relaxed text-deep/70">
                  {d}
                </p>
              </div>
            ))}
          </div>
        </div>
      </Section>

      <Section tone="ivory" className="py-8 md:py-10">
        <div className="wrap grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <SectionHead
              eyebrow="Getting them to you"
              title="Collection and Delivery"
              lede="Live animals are loaded and moved from the farm; meat portions are delivered. What that costs, and how far we can reach, depends on where you are, so we confirm it with you before anything is agreed."
            />
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <Img
                id={p.supply[0]}
                rise
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="rounded-card shadow-lift"
              />
              <Img
                id={p.supply[1]}
                rise
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="rounded-card shadow-lift"
              />
            </div>
          </div>
          <div className="mx-auto w-full max-w-xs">
            <VideoCard
              id={p.video}
              caption="Preparing animals for transport at the farm."
            />
          </div>
        </div>
      </Section>

      <Section tone="soft" className="py-8 md:py-10" id="quotation">
        <div className="wrap grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div>
            <SectionHead
              eyebrow="Request a quotation"
              title="Tell Us What You Need"
              lede="Fill this in and we will come back to you with availability, pricing and how we would get the animals to you."
            />
            <div className="mt-8 rounded-card bg-forest p-6 text-ivory">
              <h3 className="font-display text-[1.05rem] font-bold text-gold">
                Prefer to talk?
              </h3>
              <p className="mt-2.5 text-[0.92rem] leading-relaxed text-ivory/80">
                Send a WhatsApp message instead and we will reply there.
              </p>
              <Button
                href={waLink("bulk")}
                variant="gold"
                external
                className="mt-5"
              >
                <WhatsAppIcon />
                Message the farm
              </Button>
            </div>
          </div>

          <EnquiryForm
            heading="Bulk livestock quotation"
            intro="Required fields are marked with a star. The more detail you give, the more accurate our quotation."
            messageTitle="BULK LIVESTOCK QUOTATION REQUEST (from akunnamafarms.com)"
            submitLabel="Send quotation request"
            fields={[
              { name: "name", label: "Your name", required: true },
              { name: "phone", label: "Phone number", type: "tel", required: true },
              { name: "email", label: "Email address", type: "email" },
              {
                name: "livestock",
                label: "Livestock type",
                type: "select",
                required: true,
                options: ["Cattle", "Goats", "Rams", "Pigs", "Meat supply", "Mixed order"],
              },
              {
                name: "quantity",
                label: "Quantity needed",
                type: "number",
                required: true,
                placeholder: "e.g. 4",
              },
              {
                name: "size",
                label: "Preferred size or weight",
                placeholder: "e.g. medium, or around 200kg",
              },
              { name: "date", label: "Date you need it", type: "date", required: true },
              {
                name: "purpose",
                label: "What it is for",
                placeholder: "e.g. burial ceremony, restaurant supply",
              },
              {
                name: "fulfilment",
                label: "Collection or delivery",
                type: "select",
                options: ["I will collect from the farm", "I would like delivery", "Not sure yet"],
              },
              {
                name: "destination",
                label: "Destination town or city",
                placeholder: "e.g. Aba, Abia State",
                hint: "Only needed if you would like delivery.",
              },
              {
                name: "notes",
                label: "Anything else we should know",
                type: "textarea",
                placeholder: "Budget range, specific requirements, timing…",
              },
            ]}
          />
        </div>
      </Section>

      <Section tone="ivory" className="py-8 md:py-10">
        <div className="wrap grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <SectionHead eyebrow="Questions" title="Bulk Orders, Answered" />
          <Faq items={bulkFaqs} />
        </div>
      </Section>
    </>
  );
}
