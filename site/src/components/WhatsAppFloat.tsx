"use client";

import { useEffect, useState } from "react";
import { waLink } from "@/config/site";
import { WhatsAppIcon } from "./Button";

/**
 * Floating WhatsApp button. It sits clear of the content, hides itself while
 * the page is at the very top on mobile, and never covers the main navigation.
 */
export function WhatsAppFloat() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 420);
    const frame = window.requestAnimationFrame(onScroll);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <a
      href={waLink("general")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Akunnama Farms on WhatsApp"
      className={`fixed bottom-5 right-4 z-40 flex items-center gap-2.5 rounded-full bg-[#1f8f4e] px-4 py-3.5 font-display text-sm font-bold text-white shadow-[0_18px_40px_-14px_rgba(0,0,0,0.6)] transition-all duration-300 hover:bg-[#19793f] md:bottom-7 md:right-7 ${
        show
          ? "pointer-events-auto translate-y-0 opacity-100"
          : "pointer-events-none translate-y-4 opacity-0"
      }`}
    >
      <WhatsAppIcon className="text-[1.3rem]" />
      <span className="hidden sm:inline">Chat with us</span>
    </a>
  );
}
