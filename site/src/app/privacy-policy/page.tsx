import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Section } from "@/components/Section";
import { analyticsOn, contact, location, site } from "@/config/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Akunnama Farms handles the information you send through this website.",
  alternates: { canonical: "/privacy-policy" },
  robots: { index: true, follow: true },
};

export default function PrivacyPage() {
  return (
    <>
      <Breadcrumbs items={[{ name: "Privacy Policy", href: "/privacy-policy" }]} />
      <Section tone="ivory" className="py-8 md:py-10">
        <div className="wrap max-w-3xl">
          <h1 className="h-section text-forest">Privacy Policy</h1>
          <p className="mt-4 text-[0.9rem] text-deep/55">
            This policy describes how {site.name} handles information in
            connection with this website.
          </p>

          <div className="mt-10 space-y-8 leading-relaxed text-deep/78">
            <section>
              <h2 className="h-sub font-display text-forest">
                What this website collects
              </h2>
              <p className="mt-3">
                This website does not run accounts, does not take payments and
                does not store your details on a server. It sets no cookies and
                carries no advertising.
              </p>
              {analyticsOn ? (
                <p className="mt-3">
                  We do count visits, so that we know which pages people find
                  useful. The counting is done by Cloudflare Web Analytics,
                  which records the page visited, roughly where in the world the
                  visit came from and what kind of device it was. It stores no
                  cookie, keeps no identifier for you, and cannot recognise you
                  again on this website or follow you to any other one. There is
                  nothing in it that could be traced back to a person, which is
                  why you are not being asked to agree to anything.
                </p>
              ) : (
                <p className="mt-3">
                  There is no analytics or advertising tracking on this website
                  at all.
                </p>
              )}
            </section>

            <section>
              <h2 className="h-sub font-display text-forest">
                The enquiry forms
              </h2>
              <p className="mt-3">
                The enquiry and quotation forms do not send anything by
                themselves. When you press the send button, the answers you
                typed are assembled into a WhatsApp message and WhatsApp opens
                with that message ready. You send it yourself, and nothing
                reaches us until you do.
              </p>
              <p className="mt-3">
                Because the message travels through WhatsApp, WhatsApp&apos;s own
                privacy terms apply to it in addition to this policy.
              </p>
            </section>

            <section>
              <h2 className="h-sub font-display text-forest">
                What we do with what you send
              </h2>
              <p className="mt-3">
                We use the details in your message, meaning your name, phone number and
                what you are looking for, to answer your enquiry and, if you go
                ahead, to arrange your order. We do not sell your details and we
                do not pass them to anyone who is not involved in supplying your
                order.
              </p>
            </section>

            <section>
              <h2 className="h-sub font-display text-forest">
                Media on this website
              </h2>
              <p className="mt-3">
                The photographs and video on this website are our own, taken at
                the farm and at the markets where we select stock. Please do not
                reuse them without asking us.
              </p>
            </section>

            <section>
              <h2 className="h-sub font-display text-forest">Contacting us</h2>
              <p className="mt-3">
                If you want us to delete a message you sent us, or you have a
                question about this policy, contact us on WhatsApp at{" "}
                <a
                  href={`https://wa.me/${contact.whatsapp.e164}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-forest underline decoration-gold underline-offset-4"
                >
                  {contact.whatsapp.display}
                </a>{" "}
                or by phone on{" "}
                <a
                  href={`tel:+${contact.phone.e164}`}
                  className="font-semibold text-forest underline decoration-gold underline-offset-4"
                >
                  {contact.phone.display}
                </a>
                .
              </p>
              <p className="mt-3">
                {site.legalName}, {location.full}.
              </p>
            </section>
          </div>
        </div>
      </Section>
    </>
  );
}
