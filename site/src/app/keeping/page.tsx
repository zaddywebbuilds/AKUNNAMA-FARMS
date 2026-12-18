import type { Metadata } from "next";
import { socialCard } from "@/lib/social";
import { PageHero } from "@/components/PageHero";
import { Img } from "@/components/Img";
import { ProvenanceNote } from "@/components/ProvenanceNote";
import { Section, SectionHead } from "@/components/Section";
import { Button, ArrowRight, WhatsAppIcon } from "@/components/Button";
import { EnquiryForm } from "@/components/EnquiryForm";
import { Faq } from "@/components/Faq";
import { FaqSchema } from "@/components/Schema";
import { placements } from "@/content/placements";
import { deliveryAreas, location, payment, waLink } from "@/config/site";

export const metadata: Metadata = {
  title: "Buy Now, Collect Later | We Keep Your Animal at the Farm",
  description:
    "Buy a cow, goat or ram from Akunnama Farms in Abia State and leave it with us. We feed and care for it at the farm until you are ready to collect it or have it delivered.",
  alternates: { canonical: "/keeping" },
  ...socialCard("keeping"),
};

const steps = [
  [
    "Choose the animal",
    "Tell us the size you want. We send pictures of what is available and the price for each one.",
  ],
  [
    "Pay for it, and it is yours",
    "Once payment is settled the animal belongs to you. It is not a share in anything and it is not a promise of a future animal: it is the specific animal you picked.",
  ],
  [
    "We keep it here",
    "It stays in our pens at the farm, fed and watered alongside our own stock, and handled by the same people.",
  ],
  [
    "Come and see it whenever you like",
    "Visitors are welcome. You can check on your animal yourself rather than take our word for it.",
  ],
  [
    "Collect it when you are ready",
    "Tell us the date. Collect it from the farm, have it delivered, or ask us to prepare it as fresh meat.",
  ],
];

const reasons = [
  [
    "Prices climb before the big dates",
    "Demand across the Southeast rises sharply before Christmas, Easter and ceremony season. Buying early fixes your animal and your price before it does.",
  ],
  [
    "You do not need space at home",
    "Most buyers have nowhere to keep a cow or a ram for weeks. We already do.",
  ],
  [
    "It keeps growing",
    "An animal left with us carries on feeding and putting on size until the day you take it.",
  ],
  [
    "Nothing is left to the last minute",
    "The animal is already bought and already here. On your date there is nothing left to find.",
  ],
];

const faqs = [
  {
    q: "What does it cost to keep my animal at the farm?",
    a: "Keeping is agreed with you when you buy, because it depends on the animal and how long you want it kept. Ask us before you pay and we will tell you exactly what it comes to.",
  },
  {
    q: "How long can I leave it?",
    a: "Tell us the date you have in mind and we will tell you whether we can hold it that long. We would rather agree a date with you than publish a rule that does not fit your situation.",
  },
  {
    q: "How do I know which animal is mine?",
    a: "We agree that with you at the point of sale and we keep a record of it. You are welcome to come to the farm and see your own animal at any time.",
  },
  {
    q: "Can I see it while it is with you?",
    a: "Yes. Farm visits are open to buyers and we would rather you came. Message us first so somebody is there to meet you.",
  },
  {
    q: "Is this an investment scheme?",
    a: "No. You are buying one animal and paying us to look after it. We do not take money to invest on your behalf and we do not promise you any return.",
  },
  {
    q: "Can I have it delivered instead of collecting it?",
    a: "Yes. Delivery is quoted separately depending on where you are. Tell us your destination and we will price it.",
  },
];

export default function KeepingPage() {
  const p = placements.keeping;
  return (
    <>
      <FaqSchema faqs={faqs} />
      <PageHero
        eyebrow="Buy now, collect later"
        title="Buy Your Animal Now. We Will Keep It for You."
        lede="Pick your animal and pay for it today. It stays here at the farm, fed and cared for by us, until the day you want it."
        imageId={p.hero}
        crumbs={[{ name: "Buy Now, Collect Later", href: "/keeping" }]}
        actions={
          <>
            <Button href={waLink("keeping")} variant="primary" external>
              <WhatsAppIcon />
              Ask how it works
            </Button>
            <Button href="#enquire" variant="outline">
              Send the details
              <ArrowRight />
            </Button>
          </>
        }
      />

      <Section tone="soft" className="py-8 md:py-11">
        <div className="wrap grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          <div>
            <SectionHead
              eyebrow="How it works"
              title="Yours From the Day You Pay"
              lede="Buyers have been doing this with us for a while. You buy the animal, we keep it, and you take it when it suits you."
            />
            <ol className="mt-7 space-y-5">
              {steps.map(([t, d], i) => (
                <li key={t} className="reveal flex gap-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold font-display text-[0.95rem] font-extrabold text-deep">
                    {i + 1}
                  </span>
                  <span>
                    <span className="block font-display text-[1.02rem] font-bold text-forest">
                      {t}
                    </span>
                    <span className="mt-1.5 block leading-relaxed text-deep/72">
                      {d}
                    </span>
                  </span>
                </li>
              ))}
            </ol>
            <ProvenanceNote className="mt-7" />
          </div>
          <Img
            id={p.supporting}
            rise
            sizes="(max-width: 1024px) 100vw, 45vw"
            className="rounded-card shadow-float"
          />
        </div>
      </Section>

      <Section tone="ivory" className="py-8 md:py-11">
        <div className="wrap">
          <SectionHead
            eyebrow="Why buyers do it"
            title="Buy Early, Collect Late"
          />
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {reasons.map(([t, d]) => (
              <div
                key={t}
                className="reveal rounded-card border border-forest/12 bg-white p-6 shadow-lift"
              >
                <h3 className="font-display text-[1rem] font-bold text-forest">
                  {t}
                </h3>
                <p className="mt-2.5 text-[0.9rem] leading-relaxed text-deep/70">
                  {d}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-8 rounded-card border border-gold/45 bg-white p-7">
            <h3 className="font-display text-[1.05rem] font-bold text-forest">
              What we agree with you, not on this page
            </h3>
            <p className="mt-3 leading-relaxed text-deep/72">
              What the keeping costs, how long we hold the animal, how yours is
              identified and what happens if anything goes wrong are all settled
              with you when you buy. We would rather agree those with you
              directly than publish terms we cannot promise for every animal.
              Ask us before you pay. {payment.note}
            </p>
          </div>
        </div>
      </Section>

      <Section tone="soft" className="py-8 md:py-11">
        <div className="wrap grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <SectionHead eyebrow="Questions" title="Keeping, Answered" />
            <p className="mt-6 leading-relaxed text-deep/70">
              The farm is at {location.full}. You are welcome to come and see
              your animal while it is with us.
            </p>
            <Button href="/farm-visits" variant="outline" className="mt-6">
              Plan a farm visit
              <ArrowRight />
            </Button>
          </div>
          <Faq items={faqs} />
        </div>
      </Section>

      <Section tone="ivory" className="py-8 md:py-11" id="enquire">
        <div className="wrap grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12">
          <SectionHead
            eyebrow="Keeping enquiry"
            title="Tell Us What You Want Kept"
            lede="We will reply with what is available, the price for the animal and what the keeping would cost you."
          />
          <EnquiryForm
            heading="Buy now, collect later"
            intro="Required fields are marked with a star. This is an enquiry. Nothing is bought or held until we have confirmed it with you."
            messageTitle="BUY NOW, COLLECT LATER ENQUIRY (from the Akunnama Farms website)"
            submitLabel="Send keeping enquiry"
            fields={[
              { name: "name", label: "Your name", required: true },
              { name: "phone", label: "Phone number", type: "tel", required: true },
              {
                name: "livestock",
                label: "Livestock category",
                type: "select",
                required: true,
                options: ["Cattle", "Goats", "Pigs", "Rams", "Sheep", "Mixed order"],
              },
              {
                name: "size",
                label: "Preferred size",
                type: "select",
                options: ["Small", "Medium", "Large", "Extra large", "I would like your advice"],
              },
              { name: "quantity", label: "Quantity", required: true, placeholder: "e.g. 1" },
              {
                name: "date",
                label: "When you expect to collect it",
                type: "date",
                required: true,
              },
              {
                name: "fulfilment",
                label: "Collection or delivery",
                type: "select",
                options: ["I will collect from the farm", "Delivery", "Not sure yet"],
              },
              {
                name: "destination",
                label: "Destination, if delivering",
                type: "select",
                options: [...deliveryAreas.map((a) => a.name), "Somewhere else"],
              },
              {
                name: "notes",
                label: "Additional information",
                type: "textarea",
                placeholder: "The occasion, how long you want it kept, anything else we should know.",
              },
            ]}
          />
        </div>
      </Section>
    </>
  );
}
