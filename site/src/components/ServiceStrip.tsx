import Link from "next/link";
import { asset } from "@/lib/asset";

/**
 * The service bar from the approved design: three ways of buying, each one a
 * link into the part of the site that handles it.
 */
const items = [
  {
    icon: "/assets/ui/icon-bulk.png",
    title: "Bulk Orders",
    copy: "Buy in larger quantities for your business.",
    href: "/bulk-supply",
  },
  {
    icon: "/assets/ui/icon-meat.png",
    title: "Meat Supply",
    copy: "Fresh meat supply from our farm.",
    href: "/bulk-supply",
  },
  {
    icon: "/assets/ui/icon-delivery.png",
    title: "Delivery Enquiries",
    copy: "Talk to us about delivery options and coverage.",
    href: "/contact",
  },
];

export function ServiceStrip() {
  return (
    <div className="rounded-[1.5rem] bg-strip">
      <ul className="grid divide-y divide-forest/15 sm:divide-y-0 lg:grid-cols-3 lg:divide-x">
        {items.map((item) => (
          <li key={item.title}>
            <Link
              href={item.href}
              className="group flex h-full items-center gap-4 px-5 py-4 transition-colors hover:bg-forest/5 lg:px-6 xl:px-8"
            >
              <img
                src={asset(item.icon)}
                alt=""
                width={72}
                height={58}
                className="h-10 w-auto shrink-0 lg:h-12"
              />
              <span>
                <span className="block font-display text-[1.08rem] font-extrabold leading-tight text-forest transition-colors group-hover:text-gold lg:text-[1.22rem]">
                  {item.title}
                </span>
                <span className="mt-1 block text-[0.88rem] leading-snug text-deep/65 lg:text-[0.95rem] xl:whitespace-nowrap">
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
