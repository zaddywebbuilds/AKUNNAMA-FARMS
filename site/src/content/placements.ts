/**
 * MEDIA USAGE MANIFEST
 * ---------------------------------------------------------------------------
 * Every major image placement on the website is declared here, once.
 * The assertion at the bottom of this file fails the build if any photograph
 * is used in two different places, which keeps the site free of repeated
 * imagery. The gallery is deliberately built from whatever is left over, so
 * gallery photographs can never duplicate the ones used in other sections.
 *
 * The logo is exempt from the rule (it appears in the header and footer).
 * A gallery thumbnail and its lightbox image count as one placement.
 */

export const placements = {
  home: {
    categoryCattle: "cattle-12",
    categoryGoats: "goat-11",
    categoryPigs: "pig-03",
    intro: "cattle-19",
    introVideo: "farm-herd-palms",
    marketplace: ["cattle-09", "cattle-20", "goat-05", "goat-13", "pig-02", "cattle-22"],
    why: "team-01",
    farmLifeVideos: ["farm-cattle-feeding", "farm-sow-piglets", "farm-cattle-yard"],
    founder: "founder-02",
    bulk: "cattle-31",
    galleryPreview: ["cattle-30", "goat-02", "market-05", "founder-03", "pig-04", "cattle-15"],
    finalCta: "herd-01",
    story: "market-06",
    affordability: "market-07",
    delivery: "market-08",
    reservation: "pig-11",
    farmVisit: "pig-12",
  },
  about: {
    hero: "team-07",
    founder: "founder-01",
    team: "team-02",
    story: "cattle-25",
    care: "cattle-26",
    values: "goat-08",
    video: "farm-cow-browsing",
  },
  livestock: {
    hero: "cattle-27",
    cards: ["cattle-13", "goat-06", "pig-01", "sheep-04"],
  },
  cattle: {
    hero: "market-10",
    intro: "cattle-01",
    gallery: ["cattle-02", "cattle-03", "cattle-04", "cattle-05", "cattle-06", "cattle-07"],
    sourcing: ["market-13", "market-17"],
    videos: ["farm-cattle-pen", "farm-cow-track", "farm-herd-grazing"],
  },
  goats: {
    hero: "goat-03",
    intro: "goat-04",
    gallery: ["goat-07", "goat-09", "goat-10", "goat-12", "goat-14", "goat-15"],
    videos: ["farm-goats-herding", "farm-goats-feeding"],
  },
  pigs: {
    hero: "pig-05",
    intro: "pig-06",
    gallery: ["pig-07", "pig-08", "pig-09"],
    videos: ["farm-pigs-pen", "farm-pig-feeding", "farm-pig-litter"],
  },
  marketplace: {
    hero: "cattle-10",
    cattle: ["cattle-11", "cattle-14", "cattle-16"],
    goats: ["goat-16", "goat-17"],
    pigs: ["pig-10"],
    rams: ["market-09"],
  },
  purchaseSteps: {
    videos: [
      "step-enquiry",
      "step-pictures",
      "step-choose",
      "step-agree",
      "market-clip-37",
    ],
  },
  rams: {
    hero: "sheep-01",
    intro: "sheep-02",
    card: "sheep-03",
    videos: ["farm-sheep-grazing", "farm-sheep-tethered"],
  },
  freshMeat: {
    hero: "market-02",
    supporting: "cattle-08",
    cuts: ["meat-01", "meat-02", "meat-03"],
  },
  delivery: {
    hero: "team-05",
    supporting: "market-04",
    video: "farm-cattle-delivery",
  },
  reservations: {
    hero: "cattle-17",
  },
  keeping: {
    hero: "cattle-24",
    supporting: "team-03",
  },
  farmVisits: {
    hero: "cattle-18",
    supporting: ["team-04", "team-06"],
    video: "farm-water-supply",
  },
  bulk: {
    hero: "cattle-21",
    supply: ["cattle-23", "market-20"],
    video: "farm-loading-cattle",
  },
  farmLife: {
    hero: "cattle-28",
    sections: ["cattle-29", "goat-01", "cattle-32"],
    videos: ["farm-piglets-pen", "farm-pigs-trough", "farm-water-channel", "farm-cattle-road"],
    sourcingVideos: ["market-clip-01", "market-clip-20"],
    filmVideos: ["promo-reel", "farm-cattle-netted-pen", "farm-team-road"],
  },
  gallery: {
    hero: "cattle-34",
  },
  contact: {
    hero: "cattle-33",
  },
} as const;

/* ------------------------------------------------------------------ */
/* Build-time guarantee: no photograph is used twice.                  */
/* ------------------------------------------------------------------ */

function collect(node: unknown, out: string[] = []): string[] {
  if (typeof node === "string") out.push(node);
  else if (Array.isArray(node)) node.forEach((n) => collect(n, out));
  else if (node && typeof node === "object")
    Object.values(node).forEach((n) => collect(n, out));
  return out;
}

export const usedMedia: string[] = collect(placements);

const duplicates = usedMedia.filter((id, i) => usedMedia.indexOf(id) !== i);
if (duplicates.length > 0) {
  throw new Error(
    `Media usage conflict. These assets are placed more than once: ${[...new Set(duplicates)].join(", ")}`,
  );
}
