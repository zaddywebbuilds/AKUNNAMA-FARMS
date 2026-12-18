import manifest from "./media-manifest.json";
import videoManifest from "./video-manifest.json";

export type MediaEntry = {
  id: string;
  category: string;
  source: string;
  w: number;
  h: number;
  orientation: string;
  src: string;
  srcset: { w: number; h: number; file: string }[];
};

export type VideoEntry = {
  id: string;
  src: string;
  poster: string;
  source: string;
  /**
   * "farm" = filmed at Akunnama Farms.
   * "market" = filmed at a livestock market.
   * "illustration" = generated artwork showing how buying works, not footage
   * of this farm. Labelled as such wherever it appears.
   * "promo" = the farm's own promotional film, cut from several places, so it
   * is never captioned as a single location.
   */
  context: "farm" | "market" | "illustration" | "promo";
  duration: number;
  w: number;
  h: number;
  orientation: string;
  bytes: number;
  alt: string;
};

const entries = manifest as MediaEntry[];
const videos = videoManifest as VideoEntry[];

const byId = new Map(entries.map((e) => [e.id, e]));
const videoById = new Map(videos.map((v) => [v.id, v]));

/**
 * Accessible descriptions for every production image.
 * All photographs and video are originals supplied by Akunnama Farms.
 */
export const alt: Record<string, string> = {
  "cattle-01": "White Fulani cow standing in the farm compound at Akunnama Farms",
  "cattle-02": "Two cattle resting beside the farm building in Umuajuju Village",
  "cattle-03": "Grey cow standing in the shade at the farm",
  "cattle-04": "White cattle with long horns among the banana trees on the farm",
  "cattle-05": "Branded white cow feeding beside a water bowl at the farm",
  "cattle-06": "Farm worker moving among the cattle in the compound",
  "cattle-07": "Tethered cow on the red earth track beside the farm",
  "cattle-08": "White cow standing near the farm buildings",
  "cattle-09": "White Fulani cow with long horns on the farm",
  "cattle-10": "Black and white cow under the farm shelter",
  "cattle-11": "Dark grey cow drinking from a bowl in the farm yard",
  "cattle-12": "Portrait of a white Fulani cow at Akunnama Farms",
  "cattle-13": "White cow standing in the open yard at the farm",
  "cattle-14": "Cow standing beside the farmhouse wall",
  "cattle-15": "Cow grazing beside the bush at the edge of the farm",
  "cattle-16": "Cattle standing together in the farm compound",
  "cattle-17": "Dark cow among the herd in the farm yard",
  "cattle-18": "Black cow standing on the farm track",
  "cattle-19": "Group of cattle in the compound at Akunnama Farms",
  "cattle-20": "White cow in profile at the farm",
  "cattle-21": "White cow standing on the red earth at the farm",
  "cattle-22": "Head and horns of a white Fulani cow",
  "cattle-23": "White cow standing in the bush beside the farm",
  "cattle-24": "Herd of cattle gathered beside the farm buildings",
  "cattle-25": "Cattle standing together in the farm compound",
  "cattle-26": "Cattle feeding from a bowl in the farm yard",
  "cattle-27": "Group of white cattle in the compound",
  "cattle-28": "Dark cow drinking water in the farm yard",
  "cattle-29": "Black and white cow under the farm shelter with a worker",
  "cattle-30": "Spotted cow standing beside the banana trees",
  "cattle-31": "Cattle beside a transport lorry, ready for loading",
  "cattle-32": "Black cow standing in the farm compound",
  "cattle-33": "White cow with a worker in the background at the farm",
  "cattle-34": "Two white cattle resting in the farm compound",
  "market-01": "Cattle at a livestock market where Akunnama Farms sources stock",
  "market-02": "Large white bull at the livestock market",
  "market-03": "Marked bull beside a transport lorry at the cattle market",
  "market-04": "Cattle tethered at the livestock market",
  "market-05": "Heavy long-horned bull at the cattle market",
  "market-06": "Bull tethered to a post at the livestock market",
  "market-07": "Marked bull standing at the cattle market",
  "market-08": "Bull with market markings beside the loading lorry",
  "market-09": "Long-horned bull at the livestock market",
  "market-10": "Cattle gathered at the market before transport",
  "market-11": "White bull with spotted markings at the market",
  "market-12": "Bull being inspected at the livestock market",
  "market-13": "Cattle and traders at the livestock market",
  "market-14": "Marked white bull standing in the market yard",
  "market-15": "Cattle at the market ready for selection",
  "market-16": "Bull with painted markings at the cattle market",
  "market-17": "Spotted bull standing in the open market ground",
  "market-18": "Long-horned bull in the market yard",
  "market-19": "Cattle and buyers at the livestock market",
  "market-20": "Bull standing among the herd at the market",
  "market-21": "Cattle being moved at the livestock market",
  "brand-flyer": "The Akunnama Farms promotional flyer listing cow sales, ram and goat sales, home delivery, meat supply, bulk supply and investment opportunities",
  "goat-01": "Brown goats feeding together in the pen at Akunnama Farms",
  "goat-02": "Brown goat tethered among green foliage on the farm",
  "goat-03": "Young brown goat standing in the farm bush",
  "goat-04": "Brown goat in the bamboo pen at the farm",
  "goat-05": "Brown goat standing in the goat pen",
  "goat-06": "Goat browsing on the farm land",
  "goat-07": "Brown goat inside the bamboo-fenced pen",
  "goat-08": "Goats standing together in the farm pen",
  "goat-09": "Goat grazing alongside cattle on the farm",
  "goat-10": "Young goat standing on the grass at the farm",
  "goat-11": "Brown goat standing on the grass in the farm compound",
  "goat-12": "Goat feeding in the farm yard",
  "goat-13": "Brown and white goat on the farm grass",
  "goat-14": "Black goat standing beside the compound wall",
  "goat-15": "Goat standing in the farm pen",
  "goat-16": "Brown goat inside the bamboo pen at the farm",
  "goat-17": "Goats feeding in the bedding of the farm pen",
  "goat-18": "Brown goat browsing in the green undergrowth on the farm",
  "pig-01": "Sow with her piglets in the pen at Akunnama Farms",
  "pig-02": "Pig at the feeding trough in the farm pen",
  "pig-03": "Pig at the water trough in the concrete pen",
  "pig-04": "Sow nursing a litter of piglets in the pen",
  "pig-05": "Piglets in the farm pen at Akunnama Farms",
  "pig-06": "Sow resting in the concrete pig pen",
  "pig-07": "Piglets feeding beside the sow in the pen",
  "pig-08": "Pig drinking at the trough in the farm pen",
  "pig-09": "Piglets together in the bedding of the pig pen",
  "pig-10": "Pigs in the concrete pen at Akunnama Farms",
  "pig-11": "Sow and piglets together in the farm pen",
  "pig-12": "Pig at the edge of the trough in the pen",
  "pig-13": "Pigs in the pen at Akunnama Farms",
  "pig-14": "Piglets feeding in the pig pen",
  "sheep-01": "Sheep in the pens at the livestock market where Akunnama Farms sources rams",
  "sheep-02": "A single sheep standing in the market pen before selection",
  "sheep-03": "A ram browsing in the green bush",
  "sheep-04": "A sheep feeding in the undergrowth on open land",
  "sheep-05": "A sheep standing on open land at the farm",
  "meat-01": "Fresh meat cut and laid out on the butchering table",
  "meat-02": "Fresh meat on the butchering table beside banana leaves",
  "meat-03": "Close view of fresh cuts ready for a customer order",
  "founder-01": "The CEO of Akunnama Farms in branded farm uniform",
  "founder-02": "The CEO of Akunnama Farms standing with the cattle herd",
  "founder-03": "The CEO of Akunnama Farms with the herd on the farm track",
  "team-01": "The Akunnama Farms team with cattle on the farm road",
  "team-02": "Akunnama Farms workers in branded shirts at the farm shelter",
  "team-03": "The Akunnama Farms team together with the herd",
  "team-07": "The Akunnama Farms team in branded shirts and caps with the farm's delivery tricycle",
  "team-04": "Farm hands loading cattle for a customer order",
  "team-05": "Preparing cattle for transport from the farm",
  "team-06": "Handling cattle at the livestock market",
  "herd-01": "Branded cattle moving together along the farm track",
  logo: "Akunnama Farms logo",
  flyer: "Akunnama Farms promotional flyer listing the farm's services and contact numbers",
};

export function img(id: string) {
  const e = byId.get(id);
  if (!e) throw new Error(`Unknown image id: ${id}`);
  return {
    ...e,
    alt: alt[id] ?? `${site_fallback(id)} at Akunnama Farms`,
    srcSet: e.srcset.map((s) => `${s.file} ${s.w}w`).join(", "),
  };
}

export function video(id: string) {
  const v = videoById.get(id);
  if (!v) throw new Error(`Unknown video id: ${id}`);
  return v;
}

/** Caption line under a clip. Market footage is never called farm footage. */
export function videoContext(id: string) {
  const c = video(id).context;
  if (c === "market") return "filmed at the livestock market";
  if (c === "illustration") return "illustration, not farm footage";
  if (c === "promo") return "the farm's own promotional film";
  return "filmed at the farm";
}

function site_fallback(id: string) {
  return id.replace(/-\d+$/, "").replace(/-/g, " ");
}

export function imagesIn(category: string) {
  return entries.filter((e) => e.category === category).map((e) => img(e.id));
}

export function allImages() {
  return entries.map((e) => img(e.id));
}

export function allVideos() {
  return videos.map((v) => video(v.id));
}
