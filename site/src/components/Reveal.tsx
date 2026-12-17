"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Adds scroll-triggered reveals to any element carrying `.reveal` or
 * `data-reveal="img"`.
 *
 * It re-runs on every route change, because client-side navigation swaps the
 * page content without remounting this component. Without that, sections on
 * any page reached by clicking a link were never observed and stayed hidden.
 *
 * A timer also reveals everything after a few seconds, so a missed observer
 * can never leave content invisible. Motion is skipped entirely when the
 * visitor prefers reduced motion.
 */
export function RevealProvider() {
  const pathname = usePathname();

  useEffect(() => {
    const show = (el: Element) => el.setAttribute("data-shown", "true");
    const targets = () =>
      Array.from(
        document.querySelectorAll<HTMLElement>(
          ".reveal:not([data-shown]), [data-reveal='img'] img:not([data-shown])",
        ),
      );

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      targets().forEach(show);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            show(entry.target);
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "200px 0px 0px 0px", threshold: 0.01 },
    );

    // Observe after paint, so the new route's markup is in the document.
    const frame = window.requestAnimationFrame(() => {
      targets().forEach((el) => io.observe(el));
    });

    // Safety net: nothing stays invisible, whatever happens above.
    const failsafe = window.setTimeout(() => targets().forEach(show), 2500);

    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(failsafe);
      io.disconnect();
    };
  }, [pathname]);

  return null;
}
