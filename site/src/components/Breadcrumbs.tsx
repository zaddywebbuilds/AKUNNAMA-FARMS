import Link from "next/link";
import { BreadcrumbSchema } from "./Schema";

export function Breadcrumbs({
  items,
}: {
  items: { name: string; href: string }[];
}) {
  const full = [{ name: "Home", href: "/" }, ...items];
  return (
    <>
      <BreadcrumbSchema items={full} />
      <nav aria-label="Breadcrumb" className="wrap pt-6">
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.82rem] text-deep/55">
          {full.map((item, i) => {
            const last = i === full.length - 1;
            return (
              <li key={item.href} className="flex items-center gap-2">
                {last ? (
                  <span aria-current="page" className="font-semibold text-forest">
                    {item.name}
                  </span>
                ) : (
                  <>
                    <Link
                      href={item.href}
                      className="transition-colors hover:text-gold"
                    >
                      {item.name}
                    </Link>
                    <span aria-hidden="true" className="text-gold">
                      /
                    </span>
                  </>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
