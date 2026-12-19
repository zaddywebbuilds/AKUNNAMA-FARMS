"use client";

import { useState } from "react";
import Link from "next/link";
import { ListingPhoto } from "./ListingPhoto";
import { WhatsAppIcon, ArrowRight } from "./Button";
import { contact } from "@/config/site";
import { priceLabel, updatedLabel, type Listing } from "@/content/listings";
import { useLiveListings } from "@/lib/live";

const FILTERS = ["All", "Cattle", "Goats", "Pigs", "Rams & Sheep"] as const;

const statusStyles: Record<Listing["status"], string> = {
  Available: "bg-[#1f8f4e] text-white",
  "Available on Preorder": "bg-gold text-deep",
  Reserved: "bg-bark text-ivory",
  Sold: "bg-deep/70 text-ivory",
};

/**
 * The marketplace.
 *
 * A price is shown only where the farm has entered one. Where none has been
 * entered the card says "on enquiry" and sends the buyer to WhatsApp, which
 * is what every card did before prices were possible at all. Nothing here
 * invents a figure, and a price carries the day it was last checked, so an
 * old one is visibly old rather than quietly wrong.
 */
export function Marketplace({ listings: built }: { listings: Listing[] }) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  // What was built into the page, replaced by the editor's feed if the farm
  // has changed anything since the last rebuild.
  const listings = useLiveListings(built);
  const shown =
    filter === "All" ? listings : listings.filter((l) => l.category === filter);

  return (
    <div>
      <div className="mb-10 flex flex-wrap items-center gap-2" role="group" aria-label="Filter livestock">
        {FILTERS.map((f) => {
          const on = filter === f;
          return (
            <button
              key={f}
              type="button"
              aria-pressed={on}
              onClick={() => setFilter(f)}
              className={`min-h-11 rounded-full px-5 py-2.5 font-display text-[0.9rem] font-bold transition-colors ${
                on
                  ? "bg-forest text-ivory"
                  : "border-2 border-forest/15 bg-white text-forest hover:border-forest/40"
              }`}
            >
              {f}
            </button>
          );
        })}
        <p className="ml-auto text-[0.85rem] text-deep/55">
          Showing {shown.length} of {listings.length}
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((l) => (
          <article
            key={l.id}
            className="group flex flex-col overflow-hidden rounded-card border border-forest/12 bg-white shadow-lift transition-transform duration-500 hover:-translate-y-1.5"
          >
            <div className="relative overflow-hidden">
              <ListingPhoto
                image={l.image}
                sizes="(max-width: 768px) 100vw, 33vw"
                imgClassName="transition-transform duration-[900ms] group-hover:scale-[1.07]"
              />
              <span className="absolute left-4 top-4 rounded-full bg-forest/92 px-3.5 py-1.5 font-display text-[0.75rem] font-bold uppercase tracking-wider text-gold">
                {l.category}
              </span>
              <span
                className={`absolute right-4 top-4 rounded-full px-3 py-1.5 font-display text-[0.72rem] font-bold ${statusStyles[l.status]}`}
              >
                {l.status}
              </span>
            </div>
            <div className="flex flex-1 flex-col p-6">
              <h3 className="font-display text-[1.15rem] font-bold text-forest">
                {l.title}
              </h3>
              <p className="mt-2 flex-1 text-[0.92rem] leading-relaxed text-deep/70">
                {l.note}
              </p>

              <dl className="mt-5 space-y-2 border-t border-forest/10 pt-4 text-[0.85rem]">
                {l.breed ? (
                  <div className="flex justify-between gap-4">
                    <dt className="text-deep/55">Breed</dt>
                    <dd className="font-semibold text-forest">{l.breed}</dd>
                  </div>
                ) : null}
                {l.size ? (
                  <div className="flex justify-between gap-4">
                    <dt className="text-deep/55">Size</dt>
                    <dd className="font-semibold text-forest">{l.size}</dd>
                  </div>
                ) : null}
                <div className="flex justify-between gap-4">
                  <dt className="text-deep/55">Price</dt>
                  <dd
                    className={
                      l.price === null
                        ? "font-semibold text-forest"
                        : "font-display text-[1.05rem] font-extrabold text-forest"
                    }
                  >
                    {priceLabel(l)}
                  </dd>
                </div>
                {l.price !== null && updatedLabel(l) ? (
                  <div className="flex justify-between gap-4">
                    <dt className="text-deep/55">Price checked</dt>
                    <dd className="text-deep/60">{updatedLabel(l)}</dd>
                  </div>
                ) : null}
                <div className="flex justify-between gap-4">
                  <dt className="text-deep/55">Availability</dt>
                  <dd className="font-semibold text-forest">{l.status}</dd>
                </div>
              </dl>

              <div className="mt-6 flex flex-col gap-2.5">
                <a
                  href={`https://wa.me/${contact.whatsapp.e164}?text=${encodeURIComponent(
                    `Hello Akunnama Farms, I saw livestock listing ${l.id} (${l.title}) on your website, shown at ${priceLabel(l)}. Please confirm its current availability and the purchase arrangements.`,
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#1f8f4e] px-5 py-2.5 font-display text-[0.88rem] font-bold text-white transition-colors hover:bg-[#19793f]"
                >
                  <WhatsAppIcon />
                  Enquire about this
                </a>
                <Link
                  href={`/livestock/${l.slug}`}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border-2 border-forest/15 px-5 py-2.5 font-display text-[0.88rem] font-bold text-forest transition-colors hover:border-forest/45"
                >
                  More about {l.category.toLowerCase()}
                  <ArrowRight />
                </Link>
              </div>
              <p className="mt-3 text-center text-[0.72rem] text-deep/45">
                Reference {l.id}
              </p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
