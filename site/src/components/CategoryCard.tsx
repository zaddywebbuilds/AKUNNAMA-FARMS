import Link from "next/link";
import { Img } from "./Img";
import { ArrowRight } from "./Button";
import { asset } from "@/lib/asset";

/**
 * Livestock category card, built to the approved design: the animal's
 * photograph on one side, and on the other a gold mark, the category name, a
 * gold rule with a leaf, and the enquiry button.
 *
 * The photograph is one of the farm's own.
 */
export function CategoryCard({
  name,
  copy,
  href,
  imageId,
  icon,
  label = "Enquire Now",
}: {
  name: string;
  copy: string;
  href: string;
  imageId?: string;
  icon: string;
  label?: string;
}) {
  return (
    <Link
      href={href}
      aria-label={`${name}: ${copy}`}
      className={`group grid overflow-hidden ${imageId ? "grid-cols-[1.18fr_1fr]" : "grid-cols-1"} rounded-[1.5rem] border border-gold/45 bg-card shadow-lift transition-all duration-500 hover:-translate-y-1 hover:shadow-float`}
    >
      {imageId ? (
        <div className="relative overflow-hidden">
          <Img
            id={imageId}
            ratio="1 / 1"
            sizes="(max-width: 768px) 50vw, 20vw"
            className="h-full bg-card"
            imgClassName={`transition-transform duration-[900ms] group-hover:scale-[1.07]`}
          />
        </div>
      ) : null}

      <div className="flex flex-col items-center justify-center gap-2 px-3 py-5 text-center sm:px-4">
        <img
          src={asset(icon)}
          alt=""
          width={120}
          height={60}
          loading="lazy"
          decoding="async"
          className="h-9 w-auto sm:h-11"
        />
        <h3 className="font-display text-[clamp(1.45rem,2.6vw,2.2rem)] font-extrabold leading-none text-forest">
          {name}
        </h3>

        <span aria-hidden="true" className="flex w-full max-w-[11rem] items-center justify-center gap-2">
          <span className="h-px flex-1 bg-gold/75" />
          <img
            src={asset("/assets/ui/ornament-leaf.webp")}
            alt=""
            width={30}
            height={24}
            loading="lazy"
            decoding="async"
            className="h-4 w-auto"
          />
          <span className="h-px flex-1 bg-gold/75" />
        </span>

        <span className="mt-1 inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-full bg-forest px-3.5 py-2 font-display text-[0.78rem] font-bold text-ivory transition-colors group-hover:bg-gold group-hover:text-deep sm:gap-2 sm:px-4 sm:text-[0.92rem]">
          {label}
          <ArrowRight className="text-gold transition-all duration-300 group-hover:translate-x-1 group-hover:text-deep" />
        </span>
        <span className="sr-only">{copy}</span>
      </div>
    </Link>
  );
}
