import { img } from "@/content/media";
import { asset, assetSrcSet } from "@/lib/asset";

type Props = {
  id: string;
  sizes?: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  alt?: string;
  /**
   * Leave this out and the frame takes the photograph's own shape, so the
   * picture fills it edge to edge with nothing cut off and no empty bars.
   * Give a ratio only where a row of tiles has to line up; the picture is
   * then scaled down to fit inside it, never cropped.
   */
  ratio?: string;
  rise?: boolean;
};

export function Img({
  id,
  sizes = "(max-width: 768px) 100vw, 50vw",
  className = "",
  imgClassName = "",
  priority = false,
  alt,
  ratio,
  rise = false,
}: Props) {
  const m = img(id);
  // No ratio given: follow the photograph's own proportions.
  const frameRatio = ratio ?? `${m.w} / ${m.h}`;
  const fits = ratio ? "object-contain" : "object-cover";

  return (
    <div
      className={`relative overflow-hidden bg-neutral-soft ${className}`}
      style={{ aspectRatio: frameRatio }}
      {...(rise ? { "data-reveal": "img" } : {})}
    >
      <img
        src={asset(m.src)}
        srcSet={assetSrcSet(m.srcSet)}
        sizes={sizes}
        width={m.w}
        height={m.h}
        alt={alt ?? m.alt}
        loading={priority ? "eager" : "lazy"}
        decoding={priority ? "sync" : "async"}
        fetchPriority={priority ? "high" : "auto"}
        className={`h-full w-full ${fits} ${rise ? "img-rise" : ""} ${imgClassName}`}
      />
    </div>
  );
}
