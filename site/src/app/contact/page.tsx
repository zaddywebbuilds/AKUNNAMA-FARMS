import type { Metadata } from "next";
import { copy } from "@/content/managed";
import { socialCard } from "@/lib/social";
import { PageHero } from "@/components/PageHero";
import { Section, SectionHead } from "@/components/Section";
import { Button, WhatsAppIcon, ArrowRight } from "@/components/Button";
import { EnquiryForm } from "@/components/EnquiryForm";
import { SocialLinks } from "@/components/SocialLinks";
import { placements } from "@/content/placements";
import { contact, location, telLink, waLink } from "@/config/site";

export const metadata: Metadata = {
  title: "Contact Us, Livestock Enquiries",
  description:
    "Contact Akunnama Farms in Umuajuju Village, Isiala Ngwa South, Abia State. WhatsApp or call the farm about cattle, goats, pigs, meat supply and bulk orders.",
  alternates: { canonical: "/contact" },
  ...socialCard("contact"),
};

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow={copy("contact", "intro", "eyebrow", "Contact")}
        title={copy("contact", "intro", "title", "Talk to the Farm")}
        lede="Message or call and you reach the people who keep these animals. Tell us what you need and we will tell you what we have."
        imageId={placements.contact.hero}
        crumbs={[{ name: "Contact", href: "/contact" }]}
        actions={
          <>
            <Button href={waLink("general")} variant="primary" external>
              <WhatsAppIcon />
              WhatsApp {contact.whatsapp.display}
            </Button>
            <Button href={telLink} variant="outline" external>
              Call {contact.phone.display}
            </Button>
          </>
        }
      />

      <Section tone="soft" className="py-8 md:py-10">
        <div className="wrap grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div>
            <SectionHead
              eyebrow="How to reach us"
              title="Contact Details"
              lede="WhatsApp is the fastest way to reach the farm. Calls are welcome too."
            />

            <dl className="mt-7 space-y-6">
              <div>
                <dt className="font-display text-[0.8rem] font-bold uppercase tracking-[0.16em] text-gold">
                  WhatsApp
                </dt>
                <dd className="mt-2">
                  <a
                    href={waLink("general")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-display text-xl font-extrabold text-forest underline decoration-gold decoration-2 underline-offset-4"
                  >
                    {contact.whatsapp.display}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="font-display text-[0.8rem] font-bold uppercase tracking-[0.16em] text-gold">
                  Phone
                </dt>
                <dd className="mt-2">
                  <a
                    href={telLink}
                    className="font-display text-xl font-extrabold text-forest underline decoration-gold decoration-2 underline-offset-4"
                  >
                    {contact.phone.display}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="font-display text-[0.8rem] font-bold uppercase tracking-[0.16em] text-gold">
                  Social
                </dt>
                <dd className="mt-3">
                  <SocialLinks tone="dark" showHandles />
                </dd>
              </div>
              <div>
                <dt className="font-display text-[0.8rem] font-bold uppercase tracking-[0.16em] text-gold">
                  Farm location
                </dt>
                <dd className="mt-2 leading-relaxed text-deep/75">
                  {location.village}
                  <br />
                  {location.lga}
                  <br />
                  {location.state}, {location.country}
                </dd>
                <dd className="mt-3 text-[0.88rem] leading-relaxed text-deep/60">
                  Message us before you travel so we can give you directions and
                  make sure someone is there to meet you.
                </dd>
              </div>
            </dl>

            <div className="mt-10 rounded-card border border-gold/40 bg-white p-6">
              <h2 className="font-display text-[1rem] font-bold text-forest">
                A note on payments
              </h2>
              <p className="mt-2.5 text-[0.9rem] leading-relaxed text-deep/70">
                Payment is agreed directly with the farm when you confirm your
                order. If anyone contacts you from a different number claiming
                to be us and asks for money, stop and call the number on this
                page first.
              </p>
            </div>
          </div>

          <div className="space-y-6">
            <EnquiryForm
              heading="Send an enquiry"
              intro="Tell us what you are looking for. Required fields are marked with a star."
              messageTitle="LIVESTOCK ENQUIRY (from akunnamafarms.com)"
              fields={[
                { name: "name", label: "Your name", required: true },
                { name: "phone", label: "Phone number", type: "tel", required: true },
                {
                  name: "interest",
                  label: "What are you interested in?",
                  type: "select",
                  required: true,
                  options: [
                    "Cattle",
                    "Goats",
                    "Rams",
                    "Pigs",
                    "Meat supply",
                    "Home delivery",
                    "Bulk order",
                    "Visiting the farm",
                  ],
                },
                {
                  name: "quantity",
                  label: "How many animals?",
                  placeholder: "e.g. 1, or 5",
                },
                { name: "date", label: "When do you need it?", type: "date" },
                { name: "townCity", label: "Your town or city" },
                {
                  name: "message",
                  label: "Your message",
                  type: "textarea",
                  required: true,
                  placeholder: "Tell us what you need and anything we should know.",
                },
              ]}
            />

            <div className="rounded-card bg-forest p-7 text-ivory">
              <h2 className="h-sub font-display text-gold">
                Want to visit the farm?
              </h2>
              <p className="mt-3 leading-relaxed text-ivory/80">
                If you would like to see the animals in person before buying,
                send us a message and we will tell you what can be arranged.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button href={waLink("visit")} variant="gold" external>
                  <WhatsAppIcon />
                  Request a farm visit
                </Button>
                <Button href="/farm-life" variant="ghost">
                  See the farm first
                  <ArrowRight />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
