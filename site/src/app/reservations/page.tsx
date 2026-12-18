import type { Metadata } from "next";
import { socialCard } from "@/lib/social";
import { PageHero } from "@/components/PageHero";
import { Section, SectionHead } from "@/components/Section";
import { Button, ArrowRight, WhatsAppIcon } from "@/components/Button";
import { EnquiryForm } from "@/components/EnquiryForm";
import { placements } from "@/content/placements";
import { deliveryAreas, payment, waLink } from "@/config/site";

export const metadata: Metadata = {
  title: "Reserve Livestock in Advance | Akunnama Farms",
  description:
    "Reserve cattle, goats, pigs, rams or sheep for a wedding, funeral, ceremony or festive date. Akunnama Farms holds livestock against an agreed deposit.",
  alternates: { canonical: "/reservations" },
  ...socialCard("reservations"),
};

const occasions = [
  "Weddings",
  "Funerals and burials",
  "Traditional ceremonies",
  "Christmas",
  "Easter",
  "Religious celebrations",
  "Community events",
  "Business and bulk orders",
];

export default function ReservationsPage() {
  return (
    <>
      <PageHero
        eyebrow="Livestock reservations"
        title="Secure Your Livestock Before Your Special Day"
        lede="If your date is already fixed, do not leave the animal until the last minute. We hold livestock against an agreed deposit."
        imageId={placements.reservations.hero}
        crumbs={[{ name: "Reservations", href: "/reservations" }]}
        actions={
          <>
            <Button href="#reserve" variant="primary">
              Reserve your livestock
            </Button>
            <Button href={waLink("reserve")} variant="outline" external>
              <WhatsAppIcon className="text-[#1f8f4e]" />
              Ask how it works
            </Button>
          </>
        }
      />

      <Section tone="soft" className="py-8 md:py-11">
        <div className="wrap grid gap-10 lg:grid-cols-2 lg:gap-12">
          <div>
            <SectionHead
              eyebrow="Why reserve"
              title="Dates Do Not Move. Prices and Supply Do."
              lede="Around ceremony season and the festive period, demand across the Southeast rises sharply. Reserving early protects both your animal and your price."
            />
            <div className="lede mt-6 space-y-5 text-deep/75">
              <p>
                Tell us the animal, the size and the date. Once we have agreed
                the arrangement and received the deposit, the animal is held for
                you until your date.
              </p>
              <p>
                We have not published a minimum deposit, a cancellation policy
                or a maximum reservation period on this page, because those are
                agreed with you directly rather than set as blanket rules.
              </p>
            </div>
            <div className="mt-7 rounded-card border border-gold/40 bg-white p-6">
              <h3 className="font-display text-[1rem] font-bold text-forest">
                Important
              </h3>
              <p className="mt-2.5 text-[0.9rem] leading-relaxed text-deep/70">
                Sending the form below does not reserve an animal by itself. A
                reservation exists once we have confirmed it with you and the
                agreed deposit has been received. {payment.note}
              </p>
            </div>
          </div>

          <div>
            <h2 className="eyebrow">What people reserve for</h2>
            <ul className="mt-5 flex flex-wrap gap-2.5">
              {occasions.map((o) => (
                <li
                  key={o}
                  className="rounded-full border border-forest/15 bg-white px-4 py-2 text-[0.88rem] font-semibold text-forest"
                >
                  {o}
                </li>
              ))}
            </ul>
            <div className="mt-8 rounded-card bg-forest p-6 text-ivory">
              <h3 className="font-display text-[1.05rem] font-bold text-gold">
                Buying a lot at once?
              </h3>
              <p className="mt-2.5 text-[0.92rem] leading-relaxed text-ivory/80">
                Large orders for a fixed date are normally reserved the same
                way. Send us the numbers and we will quote and hold together.
              </p>
              <Button href="/bulk-orders" variant="gold" className="mt-5">
                Bulk orders
                <ArrowRight />
              </Button>
            </div>
          </div>
        </div>
      </Section>

      <Section tone="ivory" className="py-8 md:py-11" id="reserve">
        <div className="wrap grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12">
          <SectionHead
            eyebrow="Reservation enquiry"
            title="Tell Us What to Hold"
            lede="We will reply with what we can reserve, the price and what the deposit arrangement would be."
          />
          <EnquiryForm
            heading="Reserve your livestock"
            intro="Required fields are marked with a star. This is an enquiry, not a confirmed reservation."
            messageTitle="LIVESTOCK RESERVATION ENQUIRY (from the Akunnama Farms website)"
            submitLabel="Send reservation enquiry"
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
              { name: "date", label: "Date you need it", type: "date", required: true },
              {
                name: "budget",
                label: "Approximate budget",
                placeholder: "e.g. ₦400,000",
                hint: "Helps us show you suitable animals. It does not guarantee one at that price.",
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
                placeholder: "The occasion, guest numbers, anything else we should know.",
              },
            ]}
          />
        </div>
      </Section>
    </>
  );
}
