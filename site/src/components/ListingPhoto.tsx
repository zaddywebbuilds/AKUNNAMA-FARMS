import { Img } from "./Img";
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
  return (
    <div
      className="relative overflow-hidden bg-neutral-soft"
      style={{ aspectRatio: `${image.w} / ${image.h}` }}
    >
      <img
        src={image.url}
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
