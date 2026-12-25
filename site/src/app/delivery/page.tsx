import type { Metadata } from "next";
import { copy } from "@/content/managed";
import { socialCard } from "@/lib/social";
import { PageHero } from "@/components/PageHero";
import { Img } from "@/components/Img";
import { Section, SectionHead } from "@/components/Section";
import { VideoCard } from "@/components/VideoCard";
import { Button, ArrowRight, WhatsAppIcon } from "@/components/Button";
import { EnquiryForm } from "@/components/EnquiryForm";
import { Faq } from "@/components/Faq";
import { FaqSchema } from "@/components/Schema";
import { deliveryFaqs } from "@/content/faqs";
import { placements } from "@/content/placements";
import { deliveryAreas, deliveryNote, location, waLink } from "@/config/site";

export const metadata: Metadata = {
  title: "Livestock Delivery, Southeast Nigeria",
  description:
    "Akunnama Farms arranges livestock delivery across Abia, Imo, Anambra, Enugu and Ebonyi states, and to Port Harcourt. Request a delivery quote for your location.",
  alternates: { canonical: "/delivery" },
  ...socialCard("delivery"),
};

export default function DeliveryPage() {
  const p = placements.delivery;
  return (
    <>
      <FaqSchema faqs={deliveryFaqs} />
      <PageHero
        eyebrow={copy("delivery", "intro", "eyebrow", "Regional delivery")}
        title={copy("delivery", "intro", "title", "From Our Farm to Your Destination")}
        lede="You do not have to live near the farm to buy from us. Tell us where you are and we will confirm whether we can deliver and what it would cost."
        imageId={p.hero}
        crumbs={[{ name: "Delivery", href: "/delivery" }]}
        actions={
          <>
            <Button href="#quote" variant="primary">
              Request a delivery quote
            </Button>
            <Button href={waLink("delivery")} variant="outline" external>
              <WhatsAppIcon className="text-[#1f8f4e]" />
              Ask about my area
            </Button>
          </>
        }
      />

      <Section tone="soft" className="py-8 md:py-11">
        <div className="wrap">
          <SectionHead
            eyebrow="Where we deliver"
            title="Our Confirmed Delivery Areas"
            lede={deliveryNote}
          />
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {deliveryAreas.map((area) => (
              <li
                key={area.name}
                className="reveal flex items-center gap-4 rounded-card border border-forest/12 bg-white p-5 shadow-lift"
              >
                <span
                  aria-hidden="true"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-strip text-forest"
                >
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
                    <path
                      d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Z"
                      stroke="currentColor"
                      strokeWidth="1.9"
                    />
                    <circle cx="12" cy="10" r="2.6" stroke="currentColor" strokeWidth="1.9" />
                  </svg>
                </span>
                <span>
                  <span className="block font-display text-[1.05rem] font-bold text-forest">
                    {area.name}
                  </span>
                  {area.note ? (
                    <span className="mt-0.5 block text-[0.85rem] text-deep/60">
                      {area.note}
                    </span>
                  ) : null}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-6 max-w-3xl text-[0.9rem] leading-relaxed text-deep/65">
            Somewhere else? Ask us. These are the destinations we have arranged
            before, so anywhere outside them is something we would look at with
            you rather than promise here. We do not offer free delivery,
            same-day delivery or guaranteed delivery times.
          </p>
        </div>
      </Section>

      <Section tone="ivory" className="py-8 md:py-11">
        <div className="wrap grid items-center gap-10 lg:grid-cols-2 lg:gap-12">
          <Img
            id={p.supporting}
            rise
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="rounded-card shadow-float"
          />
          <div>
            <SectionHead
              eyebrow="How it works"
              title="Agreed Before Anything Moves"
              lede="Delivery is quoted per order, because the cost depends on where you are, what you have bought and how many animals are travelling."
            />
            <ol className="mt-7 space-y-4">
              {[
                "Tell us your destination, the livestock and your preferred date.",
                "We confirm whether we can deliver there and what it will cost.",
                "You confirm the order and the payment arrangement with the farm.",
                "We agree the timing with you and move the animals.",
              ].map((line, i) => (
                <li key={line} className="flex gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold font-display text-[0.9rem] font-extrabold text-deep">
                    {i + 1}
                  </span>
                  <span className="pt-1 leading-relaxed text-deep/75">{line}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Section>

      <Section tone="forest" className="py-8 md:py-11">
        <div className="wrap grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14">
          <div>
            <SectionHead
              tone="light"
              eyebrow="Video from the farm"
              title="Leaving the Farm for a Customer"
              lede="Our own footage of an animal being taken out for a buyer. Nobody has to take our word for how an order leaves here."
            />
          </div>
          <div className="reveal">
            <VideoCard id={p.video} heading="delivery" onDark />
          </div>
        </div>
      </Section>

      <Section tone="soft" className="py-8 md:py-11" id="quote">
        <div className="wrap grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-12">
          <div>
            <SectionHead
              eyebrow="Delivery quote"
              title="Tell Us Where It Is Going"
              lede="Give us the destination and what you are buying, and we will come back with the delivery cost."
            />
            <p className="mt-6 text-[0.9rem] leading-relaxed text-deep/65">
              Collecting from the farm instead? You are welcome to. We are in{" "}
              {location.full}, near {location.landmark}.
            </p>
          </div>
          <EnquiryForm
            heading="Request a delivery quote"
            intro="Required fields are marked with a star."
            messageTitle="DELIVERY QUOTE REQUEST (from the Akunnama Farms website)"
            submitLabel="Request delivery quote"
            fields={[
              { name: "name", label: "Your name", required: true },
              { name: "phone", label: "Phone number", type: "tel", required: true },
              {
                name: "livestock",
                label: "Livestock type",
                type: "select",
                required: true,
                options: ["Cattle", "Goats", "Pigs", "Rams", "Sheep", "Fresh meat", "Mixed order"],
              },
              { name: "quantity", label: "Quantity", required: true, placeholder: "e.g. 2" },
              {
                name: "destinationState",
                label: "Destination state",
                type: "select",
                required: true,
                options: [...deliveryAreas.map((a) => a.name), "Somewhere else"],
              },
              { name: "town", label: "Town or city", required: true, placeholder: "e.g. Aba" },
              { name: "date", label: "Preferred delivery date", type: "date" },
              {
                name: "notes",
                label: "Additional instructions",
                type: "textarea",
                placeholder: "Anything we should know about the destination or timing.",
              },
            ]}
          />
        </div>
      </Section>

      <Section tone="ivory" className="py-8 md:py-11">
        <div className="wrap grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12">
          <SectionHead eyebrow="Questions" title="Delivery, Answered" />
          <Faq items={deliveryFaqs} />
        </div>
      </Section>
    </>
  );
}
