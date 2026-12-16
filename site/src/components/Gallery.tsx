"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { asset, assetSrcSet } from "@/lib/asset";

export type GalleryItem = {
  id: string;
  kind: "image" | "video";
  src: string;
  srcSet?: string;
  poster?: string;
  alt: string;
  caption: string;
  filter: string;
  w: number;
  h: number;
};

const FILTERS = [
  { id: "all", label: "All Media" },
  { id: "cattle", label: "Cattle" },
  { id: "goats", label: "Goats" },
  { id: "pigs", label: "Pigs" },
  { id: "farm", label: "Farm Life" },
  { id: "people", label: "People" },
  { id: "video", label: "Videos" },
];

export function Gallery({ items }: { items: GalleryItem[] }) {
  const [filter, setFilter] = useState("all");
  const [index, setIndex] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const touchX = useRef<number | null>(null);

  const shown = items.filter(
    (i) => filter === "all" || i.filter === filter || (filter === "video" && i.kind === "video"),
  );

  const close = useCallback(() => {
    setIndex(null);
    opener.current?.focus();
  }, []);

  const step = useCallback(
    (dir: number) => {
      setIndex((i) => {
        if (i === null) return i;
        return (i + dir + shown.length) % shown.length;
      });
    },
    [shown.length],
  );

  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
      else if (e.key === "Tab") {
        e.preventDefault();
        closeRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [index, close, step]);

  const active = index === null ? null : shown[index];

  return (
    <div>
      {/* Filters */}
      <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Filter gallery">
        {FILTERS.map((f) => {
          const on = filter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              aria-pressed={on}
              onClick={() => {
                setFilter(f.id);
                setIndex(null);
              }}
              className={`min-h-10 rounded-full px-4 py-2 font-display text-[0.85rem] font-bold transition-colors ${
                on
                  ? "bg-forest text-ivory"
                  : "border-2 border-forest/15 text-forest hover:border-forest/40"
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      {/* Masonry */}
      <div className="columns-2 gap-3 md:columns-3 md:gap-4 lg:columns-4">
        {shown.map((item, i) => (
          <button
            key={item.id}
            type="button"
            onClick={(e) => {
              opener.current = e.currentTarget;
              setIndex(i);
            }}
            className="group mb-3 block w-full overflow-hidden rounded-xl bg-forest/10 md:mb-4"
            aria-label={`Open: ${item.caption}`}
          >
            <span className="relative block">
              <img
                src={asset(item.kind === "video" ? (item.poster as string) : item.src)}
                srcSet={
                  item.kind === "video" ? undefined : assetSrcSet(item.srcSet ?? "")
                }
                sizes="(max-width: 768px) 50vw, 25vw"
                width={item.w}
                height={item.h}
                alt={item.alt}
                loading="lazy"
                decoding="async"
                className="w-full transition-transform duration-700 group-hover:scale-[1.06]"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-deep/80 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              <span className="absolute inset-x-0 bottom-0 translate-y-2 p-3 text-left text-[0.8rem] font-semibold leading-snug text-ivory opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                {item.caption}
              </span>
              {item.kind === "video" ? (
                <span className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-gold/95">
                  <svg viewBox="0 0 24 24" className="ml-0.5 h-5 w-5 text-deep" fill="currentColor">
                    <path d="M8 5.5v13a1 1 0 0 0 1.52.85l10.5-6.5a1 1 0 0 0 0-1.7L9.52 4.65A1 1 0 0 0 8 5.5Z" />
                  </svg>
                </span>
              ) : null}
            </span>
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <p className="py-12 text-center text-deep/60">
          Nothing in this category yet.
        </p>
      ) : null}

      {/* Lightbox */}
      {active ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={active.caption}
          className="fixed inset-0 z-[60] flex flex-col bg-deep/96 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) close();
          }}
          onTouchStart={(e) => {
            touchX.current = e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            if (touchX.current === null) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            if (Math.abs(dx) > 55) step(dx > 0 ? -1 : 1);
            touchX.current = null;
          }}
        >
          <div className="flex items-center justify-between gap-4 px-4 py-4 md:px-8">
            <p className="text-[0.82rem] text-ivory/60">
              {index !== null ? index + 1 : 0} of {shown.length}
            </p>
            <button
              ref={closeRef}
              type="button"
              onClick={close}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-ivory/25 text-ivory transition-colors hover:border-gold hover:text-gold"
              aria-label="Close"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
                <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          <div className="flex flex-1 items-center justify-center px-3 pb-3">
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous"
              className="mr-2 hidden h-12 w-12 shrink-0 items-center justify-center rounded-full border border-ivory/25 text-ivory transition-colors hover:border-gold hover:text-gold sm:flex"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
                <path d="m14 6-6 6 6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>

            {active.kind === "video" ? (
              <video
                key={active.id}
                src={asset(active.src)}
                poster={asset(active.poster ?? "")}
                controls
                autoPlay
                muted
                playsInline
                className="max-h-[72svh] w-auto max-w-full rounded-xl"
                aria-label={active.alt}
              />
            ) : (
              <img
                key={active.id}
                src={asset(active.src)}
                srcSet={assetSrcSet(active.srcSet ?? "")}
                sizes="92vw"
                alt={active.alt}
                className="max-h-[72svh] w-auto max-w-full rounded-xl object-contain"
              />
            )}

            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next"
              className="ml-2 hidden h-12 w-12 shrink-0 items-center justify-center rounded-full border border-ivory/25 text-ivory transition-colors hover:border-gold hover:text-gold sm:flex"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
                <path d="m10 6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>

          <div className="px-5 pb-8 text-center">
            <p className="mx-auto max-w-2xl text-[0.92rem] text-ivory/85">
              {active.caption}
            </p>
            <div className="mt-4 flex justify-center gap-3 sm:hidden">
              <button type="button" onClick={() => step(-1)} className="rounded-full border border-ivory/25 px-5 py-2.5 text-sm font-bold text-ivory">
                Previous
              </button>
              <button type="button" onClick={() => step(1)} className="rounded-full border border-ivory/25 px-5 py-2.5 text-sm font-bold text-ivory">
                Next
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
