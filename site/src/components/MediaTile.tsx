import { img } from "@/content/media";
import { mediaEnquiry } from "@/lib/enquiry";
import { Img } from "./Img";
import { WhatsAppIcon } from "./Button";

/**
 * A photograph that opens WhatsApp with a message naming it, carrying its
 * reference and a link to the picture itself, so the farm can see at a glance
 * which animal the customer means.
 */
export function MediaTile({
  id,
  heading,
  note,
  ratio = "3 / 4",
  sizes = "(max-width: 768px) 50vw, 20vw",
  focal = "object-center",
  className = "",
}: {
  id: string;
  heading: string;
  note?: string;
  ratio?: string;
  sizes?: string;
  focal?: string;
  className?: string;
}) {
  const m = img(id);
  return (
    <a
      href={mediaEnquiry({
        heading,
        caption: m.alt,
        reference: m.id,
        fileUrl: m.src,
      })}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Ask about this ${heading.toLowerCase()} on WhatsApp: ${m.alt}`}
      className={`group relative block overflow-hidden rounded-2xl bg-white shadow-lift transition-transform duration-500 hover:-translate-y-1 ${className}`}
    >
      <Img
        id={id}
        ratio={ratio}
        sizes={sizes}
        imgClassName={`${focal} transition-transform duration-700 group-hover:scale-[1.07]`}
      />
      <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-deep/90 to-transparent p-3 pt-10">
        <span className="block font-display text-[0.82rem] font-bold text-ivory">
          {heading}
        </span>
        <span className="mt-0.5 flex items-center gap-1.5 text-[0.72rem] text-gold">
          <WhatsAppIcon className="text-[0.85rem]" />
          {note ?? "Ask about this one"}
        </span>
      </span>
    </a>
  );
}
