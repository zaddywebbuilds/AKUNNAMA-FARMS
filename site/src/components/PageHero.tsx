import type { ReactNode } from "react";
import { Img } from "./Img";
import { Breadcrumbs } from "./Breadcrumbs";
import { Curve } from "./Section";

/**
 * Inner-page hero. The photograph is always presented clearly beside the
 * copy — never faded behind text — so the farm's own imagery stays sharp.
 */
export function PageHero({
  eyebrow,
  title,
  lede,
  imageId,
  crumbs,
  actions,
  focal = "object-center",
}: {
  eyebrow: string;
  title: string;
  lede: string;
  imageId: string;
  crumbs: { name: string; href: string }[];
  actions?: ReactNode;
  /** Framing for the photograph, so the animal is not cropped badly. */
  focal?: string;
}) {
  return (
    <>
      <div className="bg-ivory">
        <Breadcrumbs items={crumbs} />
        <div className="wrap grid items-center gap-8 pb-10 pt-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 lg:pb-12">
          <div className="relative pl-5">
            <span
              aria-hidden="true"
              className="absolute left-0 top-2 h-[calc(100%-1rem)] w-[5px] rounded-full bg-gold"
            />
            <p className="eyebrow mb-3">{eyebrow}</p>
            <h1 className="text-forest" style={{ fontSize: "clamp(2.1rem,4.6vw,3.6rem)", lineHeight: 1.03 }}>
              {title}
            </h1>
            <p className="lede mt-5 max-w-xl text-deep/75">{lede}</p>
            {actions ? <div className="mt-8 flex flex-wrap gap-3">{actions}</div> : null}
          </div>
          <Img
            id={imageId}
            ratio="4 / 3.1"
            priority
            rise
            sizes="(max-width: 1024px) 100vw, 48vw"
            className="rounded-card shadow-float"
            imgClassName={focal}
          />
        </div>
      </div>
      <Curve from="var(--color-neutral-soft)" />
    </>
  );
}
