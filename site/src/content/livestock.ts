import { placements } from "./placements";

/**
 * Livestock categories.
 *
 * Breeds are the ones the owner confirmed: Fulani White cattle and Hausa
 * (Dankasa) goats. Pig breeds have not been confirmed, so none is stated.
 * No weights, ages or prices are invented anywhere.
 */
export type Category = {
  slug: "cattle" | "goats" | "pigs" | "rams-and-sheep";
  name: string;
  shortName: string;
  singular: string;
  /** Rams and sheep are preorder only, so they are shown differently. */
  preorderOnly?: boolean;
  breed?: string;
  headline: string;
  lede: string;
  intro: string[];
  buyers: string[];
  waKey: "cattle" | "goats" | "pigs" | "rams";
  heroImage: string;
  heroFocal: string;
  introImage: string;
  gallery: string[];
  videos: string[];
  cardImage?: string;
  cardCopy: string;
  cardFocal: string;
  icon: string;
  evidence: string;
  faqs: { q: string; a: string }[];
};

export const categories: Category[] = [
  {
    slug: "cattle",
    name: "Cattle",
    shortName: "Cattle",
    singular: "cow",
    breed: "Fulani White",
    headline: "Find Cattle for Your Next Purchase",
    lede: "Fulani White cattle, young and mature, for households, ceremonies, traders and businesses. Priced on the size of the animal you choose.",
    intro: [
      "We keep Fulani White cattle, the light coated cattle you can see throughout this website. We sell both young and mature animals, so tell us the size you have in mind rather than a figure you have been quoted elsewhere.",
      "Our founder speaks Hausa, and that is how we buy well. It lets us deal directly with northern cattle suppliers, agree a fair price and pass the benefit on to buyers here in the Southeast.",
      "Prices depend on the size of the animal. Message us with what you need and we will send pictures of what is available, with the price for each one.",
    ],
    buyers: [
      "Families buying for home or a celebration",
      "Weddings, funerals and traditional ceremonies",
      "Butchers and meat retailers",
      "Restaurants, hotels and caterers",
      "Livestock traders buying to resell",
      "Buyers rearing or breeding their own stock",
    ],
    waKey: "cattle",
    heroImage: placements.cattle.hero,
    heroFocal: "object-[50%_40%]",
    introImage: placements.cattle.intro,
    gallery: [...placements.cattle.gallery],
    videos: [...placements.cattle.videos],
    cardImage: placements.home.categoryCattle,
    cardFocal: "object-[38%_42%]",
    icon: "/assets/ui/icon-cattle.webp",
    cardCopy: "Fulani White cattle, young and mature, for homes and businesses.",
    evidence:
      "Every cow on this page was photographed at our own farm or selected by us at market.",
    faqs: [
      {
        q: "What type of cattle do you sell?",
        a: "Fulani White cattle. We sell young and mature animals, so tell us the size you are looking for and we will tell you what we have.",
      },
      {
        q: "How much does a cow cost at Akunnama Farms?",
        a: "Pricing is based on the size of the animal, so we quote per cow rather than publishing a list that goes out of date. Send us the size you want on WhatsApp and we will reply with pictures and prices.",
      },
      {
        q: "Can I buy just one cow?",
        a: "Yes. We sell to individuals and families buying a single animal, as well as to businesses and traders buying several.",
      },
      {
        q: "Can I see the cow before I pay?",
        a: "Yes. We send pictures or video of the actual animal, and you are welcome to come to the farm and inspect it in person. Contact us first so we can arrange it.",
      },
      {
        q: "Do you supply cattle for weddings and funerals?",
        a: "Yes, and it is one of the main reasons people buy from us. Tell us your date early so we can plan with you, and ask about reserving the animal with a deposit.",
      },
    ],
  },
  {
    slug: "goats",
    name: "Goats",
    shortName: "Goats",
    singular: "goat",
    breed: "Hausa (Dankasa)",
    headline: "Explore Goats From Akunnama Farms",
    lede: "Hausa goats, known as Dankasa, young and mature, for consumption, ceremonies and resale.",
    intro: [
      "Our goats are Hausa goats, which the trade here calls Dankasa. We keep them in pens at the farm and they browse the land around it.",
      "Goats are the quickest purchase we handle. Most buyers already know roughly the size they want and the date it is for, so the conversation is short: what size, how many, and when.",
      "As with our cattle, price follows the size of the animal. Tell us what you need and we will send you what is in the pens.",
    ],
    buyers: [
      "Families buying for home consumption",
      "Traditional ceremonies and introductions",
      "Christmas, Easter and festive buying",
      "Traders buying to resell",
      "Restaurants, caterers and food businesses",
    ],
    waKey: "goats",
    heroImage: placements.goats.hero,
    heroFocal: "object-[50%_18%]",
    introImage: placements.goats.intro,
    gallery: [...placements.goats.gallery],
    videos: [...placements.goats.videos],
    cardImage: placements.home.categoryGoats,
    cardFocal: "object-[50%_45%]",
    icon: "/assets/ui/icon-goats.webp",
    cardCopy: "Hausa (Dankasa) goats for your household, ceremony or business.",
    evidence:
      "These are the goats in our pens at Umuajuju Village, photographed on the farm.",
    faqs: [
      {
        q: "What breed of goat do you sell?",
        a: "Hausa goats, known locally as Dankasa. We have young and mature animals, and what is in the pens changes through the year.",
      },
      {
        q: "How much is a goat?",
        a: "Goat prices follow the size of the animal, so we give you a price for the actual goat rather than a fixed list. Message us with the size you want.",
      },
      {
        q: "Can I buy several goats at once?",
        a: "Yes. Tell us how many you need and the date you need them, and we will confirm what we can put together for you.",
      },
      {
        q: "Can you hold a goat for a date later in the year?",
        a: "Yes. We reserve animals against an agreed deposit. Tell us your date and we will explain how it works.",
      },
    ],
  },
  {
    slug: "pigs",
    name: "Pigs",
    shortName: "Pigs",
    singular: "pig",
    headline: "Explore Our Pig Farming Operation",
    lede: "Pigs raised in our own pens in Abia State, for consumption, for resale and for buyers building their own stock.",
    intro: [
      "Our pigs are kept in concrete pens at the farm, where the sows farrow and the litters are raised on site. The video on this page is filmed in those pens.",
      "Pig buyers usually want to know the size they are getting and when they can collect. Message us and we will tell you what is in the pens, and send pictures.",
      "We have not published pig breeds, because we would rather confirm that with you directly than guess on a website.",
    ],
    buyers: [
      "Families buying for home consumption",
      "Butchers and meat retailers",
      "Restaurants and food businesses",
      "Buyers building their own stock",
      "Traders buying to resell",
    ],
    waKey: "pigs",
    heroImage: placements.pigs.hero,
    heroFocal: "object-[50%_45%]",
    introImage: placements.pigs.intro,
    gallery: [...placements.pigs.gallery],
    videos: [...placements.pigs.videos],
    cardImage: placements.home.categoryPigs,
    cardFocal: "object-[55%_72%]",
    icon: "/assets/ui/icon-pigs.webp",
    cardCopy: "Pigs raised in our own pens, young and mature.",
    evidence: "Our pig pens, filmed at the farm: sows, litters and feeding.",
    faqs: [
      {
        q: "What size of pig can I buy?",
        a: "Tell us the size you are looking for and we will tell you what is in the pens. We send pictures or video of the actual animal before you commit.",
      },
      {
        q: "Do you sell piglets?",
        a: "Our sows farrow at the farm, so litters are raised here. Message us to ask what is available, as this changes through the year.",
      },
      {
        q: "How much do pigs cost?",
        a: "Pigs are priced by size, so we quote per animal. Send us what you need on WhatsApp for a current price.",
      },
      {
        q: "Can I order several pigs for my business?",
        a: "Yes. Tell us the quantity and how often you need supply, and we will discuss what we can commit to.",
      },
    ],
  },
  {
    slug: "rams-and-sheep",
    name: "Rams & Sheep",
    shortName: "Rams & Sheep",
    singular: "ram",
    preorderOnly: true,
    headline: "Preorder Rams and Sheep",
    lede: "Rams and sheep are available to preorder. Tell us your date and the size you want, and we will source it for you.",
    intro: [
      "Rams and sheep are not kept as standing stock at the farm. We source them to order, which is why they are preorder only. The animals you can see on this page are the kind we buy for our customers.",
      "That suits the way most people buy them. A ram is usually bought for a fixed date: a ceremony, a festival, a family occasion. Tell us the date and the size you have in mind, and we work backwards from there.",
      "The earlier you ask, the better we can do on both availability and price. Speak to us as soon as your date is set.",
    ],
    buyers: [
      "Religious and festive celebrations",
      "Traditional ceremonies",
      "Families buying for a fixed date",
      "Traders buying to resell",
      "Event planners and caterers",
    ],
    waKey: "rams",
    heroImage: placements.rams.hero,
    heroFocal: "object-[50%_40%]",
    introImage: placements.rams.intro,
    gallery: [],
    videos: [...placements.rams.videos],
    cardImage: placements.rams.card,
    cardFocal: "object-center",
    icon: "/assets/ui/icon-goats.webp",
    cardCopy: "Rams and sheep, sourced to order for your date.",
    evidence:
      "The sheep on this page were photographed at the market where we buy, and the video was filmed on our own land. We tell you where every picture was taken rather than letting you assume.",
    faqs: [
      {
        q: "Do you have rams available right now?",
        a: "Rams and sheep are preorder only. We source them against your order rather than keeping them standing at the farm, so nothing here is offered as in stock.",
      },
      {
        q: "How far ahead should I preorder?",
        a: "As early as your date is fixed, and earlier still around festive periods when demand across the region is high.",
      },
      {
        q: "How does a preorder work?",
        a: "Tell us the size, the quantity and the date. We confirm what we can source and the price, and the animal is held against an agreed deposit.",
      },
      {
        q: "Can I see the ram before I pay in full?",
        a: "Yes. We send pictures once we have sourced the animal, and you are welcome to come to the farm to see it.",
      },
    ],
  },
];

/** The three categories kept as standing stock. */
export const stockCategories = categories.filter((c) => !c.preorderOnly);

export function categoryBySlug(slug: string) {
  const c = categories.find((x) => x.slug === slug);
  if (!c) throw new Error(`Unknown category: ${slug}`);
  return c;
}
