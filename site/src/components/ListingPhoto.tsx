import { Img } from "./Img";
import { asset } from "@/lib/asset";
import type { ListingImage } from "@/content/listings";

/**
 * A listing's photograph, whether it came with the site or was uploaded
 * through the editor. An uploaded one carries its own size so the card keeps
 * its shape while the picture is still loading.
 */
export function ListingPhoto({
  image,
  sizes,
  imgClassName = "",
}: {
  image: ListingImage;
  sizes: string;
  imgClassName?: string;
}) {
  if (image.kind === "library") {
    return <Img id={image.id} sizes={sizes} imgClassName={imgClassName} />;
  }
  // The build copies uploads into the site, leaving a local path that needs
  // the deployment's base path. One that is still being served from the
  // editor is already absolute, and asset() leaves it alone.
  // Smaller copies where the editor made them, so a phone on 3G pulls down
  // a 480 pixel file rather than the full size one.
  const srcSet = (image.srcset ?? [])
    .map((entry) => `${asset(entry.file)} ${entry.w}w`)
    .join(", ");

  return (
    <div
      className="relative overflow-hidden bg-neutral-soft"
      style={{ aspectRatio: `${image.w} / ${image.h}` }}
    >
      <img
        src={asset(image.url)}
        {...(srcSet ? { srcSet } : {})}
        alt={image.alt}
        width={image.w}
        height={image.h}
        loading="lazy"
        decoding="async"
        sizes={sizes}
        className={`absolute inset-0 h-full w-full object-cover ${imgClassName}`}
      />
    </div>
  );
}
