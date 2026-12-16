import Link from "next/link";
import { Img } from "./Img";
import { ArrowRight } from "./Button";

export function CategoryCard({
  name,
  copy,
  href,
  imageId,
  label,
}: {
  name: string;
  copy: string;
  href: string;
  imageId: string;
  label: string;
}) {
  return (
    <Link
      href={href}
      className="group relative flex flex-col overflow-hidden rounded-card border border-gold/25 bg-white shadow-lift transition-all duration-500 hover:-translate-y-1.5 hover:shadow-float"
    >
      <div className="relative overflow-hidden">
        <Img
          id={imageId}
          ratio="4 / 3"
          sizes="(max-width: 768px) 100vw, 33vw"
          imgClassName="transition-transform duration-[900ms] group-hover:scale-[1.08]"
        />
        <span className="absolute inset-0 bg-gradient-to-t from-deep/55 via-transparent to-transparent" />
      </div>
      <div className="flex flex-1 flex-col items-center p-6 text-center">
        <h3 className="font-display text-2xl font-extrabold text-forest">
          {name}
        </h3>
        <span className="my-3 block h-[3px] w-12 rounded-full bg-gold" />
        <p className="flex-1 text-[0.93rem] leading-relaxed text-deep/70">
          {copy}
        </p>
        <span className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-forest px-5 py-2.5 font-display text-[0.88rem] font-bold text-ivory transition-colors group-hover:bg-gold group-hover:text-deep">
          {label}
          <ArrowRight className="transition-transform duration-300 group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}
