import Link from "next/link";
import type { ReactNode } from "react";
import { asset } from "@/lib/asset";

/**
 * The service bar from the approved design, carrying the services the owner
 * confirmed. Each one links to the page that handles it.
 */
const items: {
  icon?: string;
  svg?: ReactNode;
  title: string;
  copy: string;
  href: string;
}[] = [
  {
    icon: "/assets/ui/icon-bulk.webp",
    title: "Bulk Orders",
    copy: "Buy in larger quantities for your business.",
    href: "/bulk-orders",
  },
  {
    icon: "/assets/ui/icon-meat.webp",
    title: "Fresh Meat Supply",
    copy: "Live animals and fresh meat from our farm.",
    href: "/fresh-meat",
  },
  {
    icon: "/assets/ui/icon-delivery.webp",
    title: "Regional Delivery",
    copy: "Across the Southeast and Port Harcourt.",
    href: "/delivery",
  },
  {
    svg: (
      <svg viewBox="0 0 24 24" fill="none" className="h-full w-full" aria-hidden="true">
        <path
          d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Z"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <circle cx="12" cy="10" r="2.6" stroke="currentColor" strokeWidth="1.8" />
      </svg>
    ),
    title: "Farm Visits",
    copy: "Come and inspect the animals yourself.",
    href: "/farm-visits",
  },
];

export function ServiceStrip() {
  return (
    <div className="rounded-[1.5rem] bg-strip">
      <ul className="grid divide-y divide-forest/15 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
        {items.map((item) => (
          <li key={item.title} className="border-forest/15 sm:odd:border-r sm:[&:nth-child(-n+2)]:border-b lg:border-0">
            <Link
              href={item.href}
              className="group flex h-full items-center gap-4 px-5 py-4 transition-colors hover:bg-forest/5 lg:px-5 xl:px-6"
            >
              {item.icon ? (
                <img
                  src={asset(item.icon)}
                  alt=""
                  width={72}
                  height={58}
                  loading="lazy"
                  decoding="async"
                  className="h-10 w-auto shrink-0 lg:h-11"
                />
              ) : (
                <span className="h-10 w-10 shrink-0 text-forest lg:h-11 lg:w-11">
                  {item.svg}
                </span>
              )}
              <span>
                <span className="block font-display text-[1.02rem] font-extrabold leading-tight text-forest transition-colors group-hover:text-gold lg:text-[1.1rem]">
                  {item.title}
                </span>
                <span className="mt-1 block text-[0.85rem] leading-snug text-deep/65">
                  {item.copy}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
