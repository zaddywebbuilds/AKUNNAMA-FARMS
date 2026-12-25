import type { Metadata } from "next";
import { copy } from "@/content/managed";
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
  title: "Buy Now, Collect Later",
  description:
    "Buy a cow, goat or ram from Akunnama Farms in Abia State and leave it with us. We feed and keep it free for up to twelve months, at no cost to you.",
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
    "We mark it as yours",
    "We mark your animal with paint, photograph it, send you the picture and write it in our book. You can see which one is yours, and so can we.",
  ],
  [
    "We keep it, free, for up to twelve months",
    "It stays in our pens at the farm, fed and watered alongside our own stock and handled by the same people. There is no keeping charge.",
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
    "Keeping costs you nothing",
    "No daily rate, no monthly charge, nothing on collection. We feed your animal for up to twelve months at our own expense.",
  ],
  [
    "Prices climb before the big dates",
    "Demand across the Southeast rises sharply before Christmas, Easter and ceremony season. Buying early fixes your animal and your price before it does.",
  ],
  [
    "If anything happens, we replace it",
    "If your animal falls sick or dies while it is with us, we replace it with another of the same size. The loss is ours, not yours.",
  ],
  [
    "You do not need space at home",
    "Most buyers have nowhere to keep a cow or a ram for months. We already do, and it keeps growing while it is here.",
  ],
];

const faqs = [
  {
    q: "What does it cost to keep my animal at the farm?",
    a: "Nothing. There is no keeping charge, no daily rate and nothing to settle when you collect. You pay for the animal and we feed it.",
  },
  {
    q: "How long can I leave it?",
    a: "Up to twelve months. If you need longer than that, speak to us and we will tell you what is possible.",
  },
  {
    q: "How do I know which animal is mine?",
    a: "We mark it with paint, photograph it, send you the picture and record it in our book. If you come to the farm we will show you the same animal in the same marking.",
  },
  {
    q: "What happens if my animal falls sick or dies while you are keeping it?",
    a: "We replace it with another animal of the same size, at our own cost. The loss is ours rather than yours. That is the whole point of leaving it with us.",
  },
  {
    q: "Can I see it while it is with you?",
    a: "Yes. Farm visits are open to buyers and we would rather you came. Message us first so somebody is there to meet you.",
  },
  {
    q: "Is this an investment scheme?",
    a: "No. You are buying one animal and we look after it for you until you want it. We do not take money to invest on your behalf and we do not promise you any profit.",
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
        eyebrow={copy("keeping", "intro", "eyebrow", "Buy now, collect later")}
        title={copy("keeping", "intro", "title", "Buy Your Animal Now. We Will Keep It for You.")}
        lede="Pick your animal and pay for it today. We keep it here, fed and cared for, free of charge for up to twelve months, until the day you want it."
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
              lede="Buyers have been doing this with us for a while. You buy the animal, we keep it and feed it for nothing, and you take it when it suits you."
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
              The terms, in plain words
            </h3>
            <ul className="mt-4 list-disc space-y-2.5 pl-5 leading-relaxed text-deep/75 marker:text-gold">
              <li>Keeping is free. There is no charge for it at any point.</li>
              <li>We will keep an animal for up to twelve months.</li>
              <li>
                Your animal is marked with paint, photographed for you and
                written into our book.
              </li>
              <li>
                If it falls sick or dies with us, we replace it with one of the
                same size at our own cost.
              </li>
            </ul>
            <p className="mt-4 text-[0.92rem] leading-relaxed text-deep/65">
              Confirm all of it with us before you pay, so you have it from us
              directly as well as from this page. {payment.note}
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
            lede="We will reply with what is available and the price for the animal. The keeping itself costs you nothing."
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
