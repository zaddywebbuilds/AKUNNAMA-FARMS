import { img } from "@/content/media";
import { asset, assetSrcSet } from "@/lib/asset";

type Props = {
  id: string;
  sizes?: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  alt?: string;
  ratio?: string;
  rise?: boolean;
};

/**
 * Responsive picture element driven by the pre-generated WebP derivatives.
 * Works without a server, so it is safe for a fully static deployment.
 */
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
  return (
    <div
      className={`relative overflow-hidden bg-forest/10 ${className}`}
      style={ratio ? { aspectRatio: ratio } : undefined}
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
        className={`h-full w-full object-cover ${rise ? "img-rise" : ""} ${imgClassName}`}
      />
    </div>
  );
}
