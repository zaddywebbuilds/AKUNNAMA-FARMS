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
    categoryPigs: "pig-01",
    intro: "cattle-19",
    introVideo: "farm-herd-palms",
    marketplace: ["cattle-09", "cattle-20", "goat-05", "goat-13", "pig-02", "cattle-22"],
    why: "team-01",
    farmLifeVideos: ["farm-cattle-feeding", "farm-sow-piglets", "farm-cattle-yard"],
    founder: "founder-02",
    bulk: "cattle-31",
    galleryPreview: ["cattle-30", "goat-02", "market-05", "founder-03", "pig-04", "cattle-15"],
    finalCta: "herd-01",
  },
  about: {
    hero: "team-03",
    founder: "founder-01",
    team: "team-02",
    story: "cattle-25",
    care: "cattle-26",
    values: "goat-08",
    video: "farm-cow-browsing",
  },
  livestock: {
    hero: "cattle-27",
    cards: ["cattle-13", "goat-06", "pig-03"],
  },
  cattle: {
    hero: "market-10",
    intro: "cattle-01",
    gallery: ["cattle-02", "cattle-03", "cattle-04", "cattle-05", "cattle-06", "cattle-07"],
    sourcing: ["market-13", "market-17"],
    videos: ["farm-cattle-pen", "farm-cow-track"],
  },
  goats: {
    hero: "goat-03",
    intro: "goat-04",
    gallery: ["goat-07", "goat-09", "goat-10", "goat-12", "goat-14", "goat-15"],
    // No goat video was supplied by the farm — see docs/OPEN-QUESTIONS.md
    videos: [] as string[],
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
  },
  bulk: {
    hero: "cattle-21",
    supply: ["cattle-23", "market-20"],
    video: "farm-loading-cattle",
  },
  farmLife: {
    hero: "cattle-28",
    sections: ["cattle-29", "goat-01", "cattle-32"],
    videos: ["farm-piglets-pen", "farm-pigs-trough", "farm-water-channel"],
    sourcingVideos: ["market-clip-01", "market-clip-20"],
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
    `Media usage conflict — these assets are placed more than once: ${[...new Set(duplicates)].join(", ")}`,
  );
}
