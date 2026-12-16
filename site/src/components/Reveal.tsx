"use client";

import { useEffect } from "react";

/**
 * Adds scroll-triggered reveals to any element carrying `.reveal`
 * or `data-reveal="img"`. Honours prefers-reduced-motion by doing nothing.
 */
export function RevealProvider() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const targets = () =>
      document.querySelectorAll<HTMLElement>(".reveal, [data-reveal='img'] img");

    if (reduce) {
      targets().forEach((el) => el.setAttribute("data-shown", "true"));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.setAttribute("data-shown", "true");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );

    targets().forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return null;
}
