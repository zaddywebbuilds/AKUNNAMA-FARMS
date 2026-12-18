import type { Metadata } from "next";
import { socialCard } from "@/lib/social";
import { PageHero } from "@/components/PageHero";
import { ProvenanceNote } from "@/components/ProvenanceNote";
import { Section, SectionHead } from "@/components/Section";
import { Gallery, type GalleryItem } from "@/components/Gallery";
import { Button, WhatsAppIcon } from "@/components/Button";
import { allImages, allVideos } from "@/content/media";
import { placements, usedMedia } from "@/content/placements";
import { listingMedia } from "@/content/listings";
import { waLink } from "@/config/site";
import { mediaEnquiry } from "@/lib/enquiry";

export const metadata: Metadata = {
  title: "Gallery | Photographs & Video from Akunnama Farms",
  description:
    "Photographs and video from Akunnama Farms in Abia State: cattle, goats, pigs, the farm and the people who run it. All original media from the farm.",
  alternates: { canonical: "/gallery" },
  ...socialCard("gallery"),
};

const imageFilter: Record<string, string> = {
  cattle: "cattle",
  market: "cattle",
  goats: "goats",
  pigs: "pigs",
  founder: "people",
  team: "people",
  herd: "farm",
  brand: "people",
  sheep: "farm",
  meat: "farm",
};

function headingFor(category: string) {
  if (category === "cattle" || category === "market" || category === "herd") return "cow";
  if (category === "goats") return "goat";
  if (category === "pigs") return "pig";
  if (category === "sheep") return "ram";
  if (category === "meat") return "fresh meat";
  return "animal";
}

function videoFilter(v: { id: string; context: string }) {
  if (v.id.includes("pig")) return "pigs";
  if (v.id.includes("goat")) return "goats";
  if (v.context === "market") return "cattle";
  return "farm";
}

/**
 * The gallery is assembled from media that is NOT placed anywhere else on the
 * website. That is what guarantees gallery photographs never duplicate the
 * ones used in other sections.
 */
export default function GalleryPage() {
  // Also skip anything a marketplace listing is using, so a photograph the
  // farm picked for an animal it is selling does not turn up here as well.
  const used = new Set([...usedMedia, ...listingMedia]);

  const images: GalleryItem[] = allImages()
    .filter((m) => !used.has(m.id))
    .map((m) => ({
      id: m.id,
      kind: "image" as const,
      src: m.src,
      srcSet: m.srcSet,
      alt: m.alt,
      caption: m.alt,
      filter: imageFilter[m.category] ?? "farm",
      w: m.w,
      h: m.h,
      enquireHref: mediaEnquiry({
        heading: headingFor(m.category),
        caption: m.alt,
        reference: m.id,
        fileUrl: m.src,
      }),
    }));

  const videos: GalleryItem[] = allVideos()
    .filter((v) => !used.has(v.id))
    .map((v) => ({
      id: v.id,
      kind: "video" as const,
      src: v.src,
      poster: v.poster,
      alt: v.alt,
      caption: v.alt,
      filter: videoFilter(v),
      w: v.w,
      h: v.h,
      enquireHref: mediaEnquiry({
        heading: v.id.includes("pig") ? "pig" : "animal",
        caption: v.alt,
        reference: v.id,
        fileUrl: v.poster,
        kind: "video",
      }),
    }));

  // Interleave so the grid does not open with a block of one subject
  const items: GalleryItem[] = [];
  const pools = [
    images.filter((i) => i.filter === "cattle"),
    images.filter((i) => i.filter === "goats"),
    images.filter((i) => i.filter === "pigs"),
    images.filter((i) => i.filter === "people" || i.filter === "farm"),
    videos,
  ];
  let added = true;
  while (added) {
    added = false;
    for (const pool of pools) {
      const next = pool.shift();
      if (next) {
        items.push(next);
        added = true;
      }
    }
  }

  return (
    <>
      <PageHero
        eyebrow="Gallery"
        title="A Closer Look at Our Farm"
        lede="Every photograph and video here was taken at Akunnama Farms or at the markets where we select stock. Tap any image to open it full size."
        imageId={placements.gallery.hero}
        crumbs={[{ name: "Gallery", href: "/gallery" }]}
        actions={
          <Button href={waLink("general")} variant="primary" external>
            <WhatsAppIcon />
            Ask about any animal
          </Button>
        }
      />

      <Section tone="soft" className="py-8 md:py-10">
        <div className="wrap">
          <SectionHead
            eyebrow={`${items.length} items`}
            title="Browse the Collection"
            lede="Filter by what you want to see. Images load as you scroll, so the page stays light on mobile data."
          />
          <ProvenanceNote className="mt-7" />
          <div className="mt-8">
            <Gallery items={items} />
          </div>
        </div>
      </Section>
    </>
  );
}
