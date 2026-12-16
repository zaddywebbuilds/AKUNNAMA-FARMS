"use client";

import { useEffect, useRef } from "react";
import { Button, ArrowRight, WhatsAppIcon } from "./Button";
import { location, waLink } from "@/config/site";
import { asset } from "@/lib/asset";

/**
 * Homepage hero.
 *
 * The livestock composition is built from genuine Akunnama Farms photographs:
 * each animal is a cut-out of a real animal on the farm, layered over a
 * designed grass platform with its own contact shadow. Pointer movement adds
 * depth on pointer-capable devices; motion is skipped entirely when the
 * visitor prefers reduced motion, and on touch devices.
 */
export function Hero() {
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(pointer: fine)").matches;
    if (reduce || !fine) return;

    let frame = 0;
    const onMove = (e: PointerEvent) => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        el.style.setProperty("--px", x.toFixed(4));
        el.style.setProperty("--py", y.toFixed(4));
      });
    };
    const onLeave = () => {
      el.style.setProperty("--px", "0");
      el.style.setProperty("--py", "0");
    };

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section className="relative isolate overflow-hidden bg-ivory">
      {/* Clean ivory stage — no background photography, as approved.
          Only flat brand shapes sit behind the content. */}
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <div className="absolute -left-32 -top-24 h-[28rem] w-[28rem] rounded-full bg-natural/10 blur-[90px]" />
        <svg
          viewBox="0 0 600 420"
          preserveAspectRatio="none"
          className="absolute bottom-0 left-0 h-[55%] w-[46%]"
        >
          <path d="M0 140C120 150 210 232 250 330c14 34 20 64 22 90H0Z" fill="#85a64c" fillOpacity="0.16" />
          <path d="M0 196c104 10 180 78 214 164 8 22 13 42 15 60H0Z" fill="#0b3018" fillOpacity="0.07" />
        </svg>
      </div>

      <div className="wrap grid items-center gap-6 pb-2 pt-8 md:pt-10 lg:grid-cols-[1.02fr_1.18fr] lg:gap-6 lg:pb-4 lg:pt-12">
        {/* Copy */}
        <div className="relative z-10 max-w-xl">
          <div className="mb-6 flex items-center gap-3">
            <span className="h-[3px] w-10 rounded-full bg-gold" />
            <p className="eyebrow">Livestock sales · {location.state}</p>
          </div>

          <div className="relative pl-5">
            <span
              aria-hidden="true"
              className="absolute left-0 top-1.5 h-[calc(100%-0.75rem)] w-[5px] rounded-full bg-gold"
            />
            <h1 className="h-display text-forest">
              Find the Right
              <br />
              Livestock.
            </h1>
          </div>

          <p className="lede mt-6 max-w-lg text-deep/80">
            Cattle, goats and pigs. Direct from our farm in {location.state} —
            buy a single animal or order in bulk for your business, ceremony or
            celebration.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Button href="/marketplace" variant="primary">
              Browse Livestock
              <ArrowRight />
            </Button>
            <Button href={waLink("general")} variant="outline" external>
              <WhatsAppIcon className="text-[#1f8f4e]" />
              WhatsApp Us
            </Button>
          </div>

          <dl className="mt-7 flex flex-wrap gap-x-8 gap-y-4 border-t border-forest/10 pt-5">
            {[
              ["Cattle", "/livestock/cattle"],
              ["Goats", "/livestock/goats"],
              ["Pigs", "/livestock/pigs"],
            ].map(([label, href]) => (
              <div key={label}>
                <dt className="sr-only">Livestock category</dt>
                <dd>
                  <a
                    href={href}
                    className="font-display text-[0.95rem] font-bold text-forest underline decoration-gold decoration-2 underline-offset-4 transition-colors hover:text-gold"
                  >
                    {label}
                  </a>
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Livestock composition */}
        <div
          ref={stage}
          className="relative z-0 aspect-[4/3.2] w-full select-none [--px:0] [--py:0] sm:aspect-[4/3] lg:aspect-[4/3.05]"
        >
          {/* Platform */}
          <div
            aria-hidden="true"
            className="absolute inset-x-[-2%] bottom-[2%] h-[40%] transition-transform duration-500 ease-out"
            style={{
              transform:
                "translate3d(calc(var(--px) * 10px), calc(var(--py) * 6px), 0)",
            }}
          >
            <svg viewBox="0 0 600 190" className="h-full w-full">
              <defs>
                <linearGradient id="turf" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#9ec45c" />
                  <stop offset="55%" stopColor="#6d9a3e" />
                  <stop offset="100%" stopColor="#2f5a22" />
                </linearGradient>
                <linearGradient id="turfSide" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3f6b27" />
                  <stop offset="100%" stopColor="#14361a" />
                </linearGradient>
                <radialGradient id="turfLight" cx="50%" cy="22%" r="62%">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.5" />
                  <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                </radialGradient>
              </defs>
              <path
                d="M40 118c60-42 180-56 262-54 86 2 206 20 258 62 26 21 18 44-14 54-70 22-186 30-268 29-92-1-198-12-250-36-30-14-34-39 12-55Z"
                fill="url(#turfSide)"
              />
              <ellipse cx="300" cy="104" rx="268" ry="72" fill="url(#turf)" />
              <ellipse cx="300" cy="104" rx="268" ry="72" fill="url(#turfLight)" />
              <ellipse
                cx="300"
                cy="104"
                rx="268"
                ry="72"
                fill="none"
                stroke="#dda520"
                strokeOpacity="0.35"
                strokeWidth="2"
              />
            </svg>
          </div>

          {/* Goat — back left */}
          <AnimalLayer
            src="/assets/hero/hero-goat.png"
            alt="A goat from the Akunnama Farms herd"
            className="left-[1%] bottom-[22%] w-[29%] sm:w-[27%]"
            depth={6}
            shadow="w-[78%] h-[9%] left-[11%] -bottom-[4%]"
          />

          {/* Cow — hero centrepiece */}
          <AnimalLayer
            src="/assets/hero/hero-cow.png"
            alt="A White Fulani cow from the Akunnama Farms herd"
            className="left-[17%] bottom-[17%] w-[60%]"
            depth={16}
            priority
            shadow="w-[80%] h-[10%] left-[10%] -bottom-[4%]"
          />

          {/* Pig — front right */}
          <AnimalLayer
            src="/assets/hero/hero-pig.png"
            alt="A pig from the Akunnama Farms pens"
            className="right-[-1%] bottom-[13%] w-[34%] sm:w-[32%]"
            depth={24}
            shadow="w-[66%] h-[7%] left-[17%] -bottom-[1%]"
          />

          {/* Foliage accents */}
          <Leaf className="left-[4%] bottom-[12%] w-[12%] -scale-x-100" depth={30} />
          <Leaf className="right-[4%] bottom-[7%] w-[14%]" depth={34} />
          <Leaf className="left-[42%] bottom-[6%] w-[9%]" depth={38} />
        </div>
      </div>
    </section>
  );
}

function AnimalLayer({
  src,
  alt,
  className,
  depth,
  shadow,
  priority = false,
}: {
  src: string;
  alt: string;
  className: string;
  depth: number;
  shadow: string;
  priority?: boolean;
}) {
  return (
    <div
      className={`absolute transition-transform duration-500 ease-out ${className}`}
      style={{
        transform: `translate3d(calc(var(--px) * ${depth}px), calc(var(--py) * ${depth * 0.45}px), 0)`,
      }}
    >
      <div
        aria-hidden="true"
        className={`absolute rounded-[50%] bg-deep/30 blur-xl ${shadow}`}
      />
      <img
        src={asset(src)}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        className="relative h-auto w-full drop-shadow-[0_18px_22px_rgba(16,31,18,0.28)]"
      />
    </div>
  );
}

function Leaf({ className, depth }: { className: string; depth: number }) {
  return (
    <div
      aria-hidden="true"
      className={`absolute transition-transform duration-500 ease-out ${className}`}
      style={{
        transform: `translate3d(calc(var(--px) * ${depth}px), calc(var(--py) * ${depth * 0.3}px), 0)`,
      }}
    >
      <svg viewBox="0 0 120 90" className="h-auto w-full">
        <path
          d="M8 86C6 52 26 24 62 10c-6 14-6 24-2 33 10-10 24-13 40-9-16 8-24 18-28 30-4 12-14 20-30 22H8Z"
          fill="#2f5a22"
        />
        <path
          d="M14 86C14 58 32 34 60 20"
          stroke="#9ec45c"
          strokeWidth="2.5"
          fill="none"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
