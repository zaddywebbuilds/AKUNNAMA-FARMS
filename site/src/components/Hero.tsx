import { Button, ArrowRight, WhatsAppIcon } from "./Button";
import { asset } from "@/lib/asset";
import { location, waLink } from "@/config/site";

/**
 * Homepage hero, built to the approved design.
 *
 * The livestock composition is the artwork supplied with that design: the
 * cattle, goat and pig on the landscaped grass platform. It is the only
 * illustrated image on the website — every other photograph and video is the
 * farm's own.
 */
export function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-ivory">
      <div className="grid items-center lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1fr)]">
        {/* Copy */}
        <div className="relative z-10 px-5 pb-6 pt-9 md:px-8 lg:py-9 lg:pl-[clamp(1.5rem,5.2vw,6.5rem)] lg:pr-2">
          <div className="relative max-w-[40rem] pl-6">
            <span
              aria-hidden="true"
              className="absolute left-0 top-2 h-[calc(100%-6.5rem)] w-[6px] rounded-full bg-gold"
            />

            <h1 className="text-[clamp(2.6rem,5.75vw,5.85rem)] font-extrabold leading-[0.96] tracking-[-0.03em] text-forest">
              Find the Right
              <br />
              Livestock.
            </h1>

            <p className="mt-5 max-w-[30rem] text-[clamp(1.12rem,1.75vw,1.6rem)] leading-snug text-deep/80">
              Cattle, goats and pigs. Direct from our farm in {location.state}.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <Button href="/marketplace" variant="primary" size="lg">
                Browse Livestock
                <ArrowRight />
              </Button>
              <Button
                href={waLink("general")}
                variant="outline"
                size="lg"
                external
                className="border-forest/15 bg-white"
              >
                <WhatsAppIcon className="text-[#1f8f4e]" />
                WhatsApp Us
              </Button>
            </div>
          </div>
        </div>

        {/* Livestock composition from the approved design */}
        <div className="relative self-start">
          <img
            src={asset("/assets/hero/hero-scene-920.webp")}
            srcSet={`${asset("/assets/hero/hero-scene-640.webp")} 640w, ${asset(
              "/assets/hero/hero-scene-920.webp",
            )} 920w, ${asset("/assets/hero/hero-scene-1380.webp")} 1380w`}
            sizes="(max-width: 1024px) 100vw, 55vw"
            width={920}
            height={415}
            alt="Cattle, a goat and a pig on a landscaped grass platform, representing the livestock sold by Akunnama Farms"
            fetchPriority="high"
            decoding="sync"
            className="h-auto w-full"
          />
        </div>
      </div>
    </section>
  );
}
