"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { nav, location, site, waLink } from "@/config/site";
import { WhatsAppIcon } from "./Button";
import { asset } from "@/lib/asset";

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [openDrop, setOpenDrop] = useState<string | null>(null);
  const dropTimer = useRef<number | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    // Read the initial position on the next frame rather than synchronously,
    // which would trigger a cascading render.
    const frame = window.requestAnimationFrame(onScroll);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setOpenDrop(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        scrolled
          ? "bg-forest/97 shadow-[0_10px_30px_-18px_rgba(0,0,0,0.8)] backdrop-blur-md"
          : "bg-forest"
      }`}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-full focus:bg-gold focus:px-4 focus:py-2 focus:font-bold focus:text-deep"
      >
        Skip to content
      </a>

      <div className="mx-auto flex w-full max-w-[108rem] items-center justify-between gap-4 px-[clamp(1rem,3.2vw,3.5rem)] py-3">
        {/* Brand */}
        <Link href="/" className="flex shrink-0 items-center gap-3">
          <img
            src={asset("/assets/brand/logo-320.webp")}
            width={320}
            height={320}
            alt=""
            className="h-11 w-11 rounded-full object-cover ring-2 ring-gold/70 md:h-16 md:w-16"
          />
          <span className="border-l border-ivory/20 pl-3">
            <span className="block font-display text-[1.05rem] font-extrabold uppercase leading-none tracking-[0.06em] text-ivory md:text-[1.6rem]">
              {site.name}
            </span>
            <span className="mt-1.5 hidden text-[0.62rem] uppercase tracking-[0.2em] text-gold/90 sm:block md:text-[0.74rem]">
              <span className="hidden 2xl:inline">{location.full}</span>
              <span className="2xl:hidden">
                {location.village}, {location.state}
              </span>
            </span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Main" className="hidden items-center gap-0.5 xl:flex 2xl:gap-1.5">
          {nav.map((item) =>
            "children" in item && item.children ? (
              <div
                key={item.href}
                className="relative"
                onMouseEnter={() => {
                  if (dropTimer.current) window.clearTimeout(dropTimer.current);
                  setOpenDrop(item.href);
                }}
                onMouseLeave={() => {
                  dropTimer.current = window.setTimeout(
                    () => setOpenDrop(null),
                    140,
                  );
                }}
              >
                <Link
                  href={item.href}
                  aria-expanded={openDrop === item.href}
                  aria-haspopup="true"
                  onFocus={() => setOpenDrop(item.href)}
                  className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-2 text-[0.96rem] font-semibold 2xl:px-3.5 2xl:text-[1.02rem] transition-colors ${
                    isActive(item.href)
                      ? "text-gold"
                      : "text-ivory/90 hover:text-gold"
                  }`}
                >
                  {item.label}
                  <svg
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    className={`h-3.5 w-3.5 transition-transform ${
                      openDrop === item.href ? "rotate-180" : ""
                    }`}
                  >
                    <path
                      d="m6 9 6 6 6-6"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                  </svg>
                </Link>
                <div
                  className={`absolute left-0 top-full w-56 pt-3 transition-all duration-200 ${
                    openDrop === item.href
                      ? "visible translate-y-0 opacity-100"
                      : "invisible -translate-y-1 opacity-0"
                  }`}
                >
                  <ul
                    onClick={() => setOpenDrop(null)}
                    className="overflow-hidden rounded-2xl border border-gold/25 bg-ivory p-2 shadow-[0_24px_50px_-20px_rgba(0,0,0,0.6)]"
                  >
                    {item.children.map((c) => (
                      <li key={c.href}>
                        <Link
                          href={c.href}
                          className={`block rounded-xl px-4 py-2.5 text-[0.92rem] font-semibold transition-colors ${
                            pathname === c.href
                              ? "bg-forest text-ivory"
                              : "text-forest hover:bg-forest/8"
                          }`}
                        >
                          {c.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={`relative whitespace-nowrap rounded-full px-3 py-2 text-[0.96rem] font-semibold 2xl:px-3.5 2xl:text-[1.02rem] transition-colors ${
                  isActive(item.href)
                    ? "text-gold"
                    : "text-ivory/90 hover:text-gold"
                }`}
              >
                {item.label}
                {isActive(item.href) ? (
                  <span className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-gold" />
                ) : null}
              </Link>
            ),
          )}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={waLink("general")}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-2 whitespace-nowrap rounded-full bg-gold px-6 py-3 font-display text-[0.98rem] font-bold text-deep transition-colors hover:bg-gold-soft lg:inline-flex"
          >
            <WhatsAppIcon />
            WhatsApp Enquiry
          </a>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-ivory/25 text-ivory transition-colors hover:border-gold hover:text-gold xl:hidden"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
              {open ? (
                <path
                  d="m6 6 12 12M18 6 6 18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              ) : (
                <path
                  d="M4 7h16M4 12h16M4 17h16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      <div
        id="mobile-nav"
        hidden={!open}
        className="border-t border-ivory/10 bg-forest xl:hidden"
      >
        <nav
          aria-label="Mobile"
          onClick={() => setOpen(false)}
          className="wrap max-h-[75svh] overflow-y-auto py-4"
        >
          <ul className="space-y-1">
            {nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`block rounded-xl px-4 py-3 font-display text-lg font-bold ${
                    isActive(item.href)
                      ? "bg-ivory/10 text-gold"
                      : "text-ivory hover:bg-ivory/5"
                  }`}
                >
                  {item.label}
                </Link>
                {"children" in item && item.children ? (
                  <ul className="ml-4 mt-1 space-y-1 border-l border-gold/30 pl-3">
                    {item.children.map((c) => (
                      <li key={c.href}>
                        <Link
                          href={c.href}
                          className={`block rounded-lg px-3 py-2.5 text-[0.95rem] font-semibold ${
                            pathname === c.href
                              ? "text-gold"
                              : "text-ivory/80 hover:text-gold"
                          }`}
                        >
                          {c.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            ))}
          </ul>
          <a
            href={waLink("general")}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-gold px-5 py-3.5 font-display font-bold text-deep"
          >
            <WhatsAppIcon />
            WhatsApp Enquiry
          </a>
        </nav>
      </div>
    </header>
  );
}
