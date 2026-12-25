import Link from "next/link";
import {
  contact,
  location,
  services,
  site,
  telLink,
  waLink,
} from "@/config/site";
import { copy } from "@/content/managed";
import { WhatsAppIcon } from "./Button";
import { SocialLinks } from "./SocialLinks";
import { ProvenanceNote } from "./ProvenanceNote";
import { asset } from "@/lib/asset";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="bg-deep text-ivory">
      <div className="wrap pt-9">
        <ProvenanceNote tone="dark" />
      </div>

      <div className="wrap grid gap-12 py-9 md:grid-cols-2 lg:grid-cols-4 lg:py-12">
        <div className="lg:col-span-1">
          <div className="flex items-center gap-3">
            <img
              src={asset("/assets/brand/logo-320.webp")}
              width={320}
              height={320}
              alt=""
              className="h-14 w-14 rounded-full object-cover ring-2 ring-gold/60"
            />
            <div>
              <p className="font-display text-lg font-extrabold uppercase tracking-wide">
                {site.name}
              </p>
              <p className="text-[0.7rem] uppercase tracking-[0.2em] text-gold">
                {copy("footer", "blurb", "title", site.tagline)}
              </p>
            </div>
          </div>
          <p className="mt-5 text-[0.95rem] leading-relaxed text-ivory/70">
            Cattle, goats and pigs sold direct from our farm in {location.lga},{" "}
            {location.state}. Buy one animal or arrange a bulk order for your
            business or ceremony.
          </p>
        </div>

        <div>
          <h2 className="font-display text-sm font-bold uppercase tracking-[0.16em] text-gold">
            Quick links
          </h2>
          <ul className="mt-5 space-y-2.5">
            {[
              { label: "Home", href: "/" },
              { label: "Our Farm", href: "/about" },
              { label: "Livestock", href: "/livestock" },
              { label: "Marketplace", href: "/marketplace" },
              { label: "Farm Life", href: "/farm-life" },
              { label: "Gallery", href: "/gallery" },
              { label: "Contact", href: "/contact" },
            ].map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-[0.95rem] text-ivory/75 transition-colors hover:text-gold"
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/privacy-policy"
                className="text-[0.95rem] text-ivory/75 transition-colors hover:text-gold"
              >
                Privacy Policy
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="font-display text-sm font-bold uppercase tracking-[0.16em] text-gold">
            What we supply
          </h2>
          <ul className="mt-5 space-y-2.5">
            {services.map((s) => (
              <li key={s.id}>
                <Link
                  href={s.href}
                  className="text-[0.95rem] text-ivory/75 transition-colors hover:text-gold"
                >
                  {s.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="font-display text-sm font-bold uppercase tracking-[0.16em] text-gold">
            Contact the farm
          </h2>
          <address className="mt-5 space-y-4 not-italic text-[0.95rem] text-ivory/75">
            <p>{location.full}</p>
            <p className="space-y-1.5">
              <a
                href={waLink("general")}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 font-semibold text-ivory transition-colors hover:text-gold"
              >
                <WhatsAppIcon className="text-gold" />
                {contact.whatsapp.display}
              </a>
              <a
                href={telLink}
                className="flex items-center gap-2 font-semibold text-ivory transition-colors hover:text-gold"
              >
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  className="h-[1.15em] w-[1.15em] text-gold"
                  fill="currentColor"
                >
                  <path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1-9.4 0-17-7.6-17-17 0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.2.2 2.4.6 3.6.1.3 0 .7-.2 1l-2.3 2.2Z" />
                </svg>
                {contact.phone.display}
              </a>
            </p>
          </address>
          <a
            href={waLink("general")}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-gold px-5 py-3 font-display text-[0.9rem] font-bold text-deep transition-colors hover:bg-gold-soft"
          >
            <WhatsAppIcon />
            Chat with us
          </a>

          <h3 className="mt-8 font-display text-sm font-bold uppercase tracking-[0.16em] text-gold">
            Follow the farm
          </h3>
          <SocialLinks className="mt-4" />
        </div>
      </div>

      <div className="border-t border-ivory/10">
        <div className="wrap flex flex-col items-center justify-between gap-3 py-6 text-center text-[0.82rem] text-ivory/55 sm:flex-row sm:text-left">
          <p>
            &copy; {year} {site.legalName}. All rights reserved.
          </p>
          <p>{copy("footer", "blurb", "lede", `${site.strapline}.`)}</p>
        </div>
      </div>
    </footer>
  );
}
