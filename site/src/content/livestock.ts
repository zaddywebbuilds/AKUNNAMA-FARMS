import { placements } from "./placements";

/**
 * Livestock categories.
 *
 * Breeds, weights, ages and prices are deliberately absent: none have been
 * confirmed by the farm. Every card leads to an enquiry rather than a
 * checkout, and no stock counts are shown.
 */
export type Category = {
  slug: "cattle" | "goats" | "pigs";
  name: string;
  singular: string;
  headline: string;
  lede: string;
  intro: string[];
  buyers: string[];
  waKey: "cattle" | "goats" | "pigs";
  heroImage: string;
  /** Framing for the page hero photograph. */
  heroFocal: string;
  introImage: string;
  gallery: string[];
  videos: string[];
  cardImage: string;
  cardCopy: string;
  /** Gold livestock mark from the approved design. */
  icon: string;
  /** Focal point for the card photograph, so the animal is framed well. */
  cardFocal: string;
  evidence: string;
  faqs: { q: string; a: string }[];
};

export const categories: Category[] = [
  {
    slug: "cattle",
    name: "Cattle",
    singular: "cow",
    headline: "Find Cattle for Your Next Purchase",
    lede: "Cows and bulls for households, ceremonies, traders and businesses — selected, kept and sold by our own farm in Abia State.",
    intro: [
      "Buying a cow is a serious purchase, and most buyers want the same three things: to see the animal, to know what it costs today, and to know how it will reach them. That is how we sell.",
      "Our cattle are kept at our farm in Umuajuju Village, Isiala Ngwa South. You can see them in the photographs and videos on this page — these are our own animals, filmed on the farm, not stock pictures.",
      "Tell us the size of animal you need, what it is for and when you need it. We will tell you what we have, what it costs and how to collect or receive it.",
    ],
    buyers: [
      "Families buying for home or a celebration",
      "Burials, weddings and village ceremonies",
      "Butchers and meat retailers",
      "Restaurants and hotels",
      "Livestock traders buying to resell",
    ],
    waKey: "cattle",
    heroImage: placements.cattle.hero,
    heroFocal: "object-[50%_40%]",
    introImage: placements.cattle.intro,
    gallery: [...placements.cattle.gallery],
    videos: [...placements.cattle.videos],
    icon: "/assets/ui/icon-cattle.png",
    cardFocal: "object-[38%_42%]",
    cardImage: placements.home.categoryCattle,
    cardCopy:
      "Cows and bulls for individuals, businesses and special occasions.",
    evidence:
      "Every cow on this page was photographed at our own farm or selected by us at market.",
    faqs: [
      {
        q: "How much does a cow cost at Akunnama Farms?",
        a: "The price depends on the size and weight of the animal and on what the market is doing that week, so we quote per animal rather than publishing a fixed price list. Send us the size you have in mind on WhatsApp and we will reply with what we have available and what it costs today.",
      },
      {
        q: "Can I buy just one cow?",
        a: "Yes. We sell to individuals and families buying a single animal, as well as to businesses and traders buying several.",
      },
      {
        q: "Can I see the cow before I pay?",
        a: "We will send you photographs and video of the actual animal we are offering you. If you would like to inspect the animal in person before buying, ask us when you message and we will tell you what can be arranged.",
      },
      {
        q: "Do you supply cattle for burials and weddings?",
        a: "Yes. Ceremony supply is one of the main reasons people buy from us. Tell us the date of your event and how many animals you need so we can plan ahead with you.",
      },
    ],
  },
  {
    slug: "goats",
    name: "Goats",
    singular: "goat",
    headline: "Explore Goats From Akunnama Farms",
    lede: "Goats and rams for consumption, ceremonies and resale — bought one at a time or by the lot.",
    intro: [
      "Goats are the quickest purchase we handle. Most buyers know roughly the size they want and need it for a date that is already fixed, so the conversation is short: what size, how many, and when.",
      "Our goats are kept in pens at the farm and browse the land around it. The photographs on this page are of our own animals.",
      "Our farm also sells rams alongside goats for ceremonies and resale. Message us for what is in the pens at the moment.",
    ],
    buyers: [
      "Families buying for home consumption",
      "Traditional ceremonies and introductions",
      "Festive-season buying",
      "Traders buying to resell",
      "Restaurants and food businesses",
    ],
    waKey: "goats",
    heroImage: placements.goats.hero,
    heroFocal: "object-[50%_18%]",
    introImage: placements.goats.intro,
    gallery: [...placements.goats.gallery],
    videos: [...placements.goats.videos],
    icon: "/assets/ui/icon-goats.png",
    cardFocal: "object-[50%_45%]",
    cardImage: placements.home.categoryGoats,
    cardCopy:
      "Goats and rams for your household, your ceremony or your business.",
    evidence:
      "These are the goats in our pens at Umuajuju Village, photographed on the farm.",
    faqs: [
      {
        q: "How much is a goat?",
        a: "Goat prices move with size and with the season, so we give you a price for the actual animal rather than a fixed list. Message us with the size you want and we will send you what we have.",
      },
      {
        q: "Do you sell rams as well as goats?",
        a: "Yes. Our farm sells rams and goats for consumption, ceremonies and resale. Ask us what is available when you message.",
      },
      {
        q: "Can I buy several goats at once?",
        a: "Yes. Tell us how many you need and the date you need them, and we will confirm what we can put together for you.",
      },
      {
        q: "Can you keep a goat for a date later in the year?",
        a: "Ask us. Tell us your date when you message and we will tell you what we can arrange and what we would need from you to hold it.",
      },
    ],
  },
  {
    slug: "pigs",
    name: "Pigs",
    singular: "pig",
    headline: "Explore Our Pig Farming Operation",
    lede: "Pigs raised in our own pens in Abia State — for consumption, for resale and for buyers building their own stock.",
    intro: [
      "Our pigs are kept in concrete pens at the farm, where sows farrow and the litters are raised on site. The video on this page is filmed in those pens.",
      "Pig buyers usually want to know the weight they are getting and when they can collect. Message us with what you need and we will tell you what is in the pens.",
      "If you are buying to build your own stock rather than for meat, say so when you contact us so we can talk about the right animals for that.",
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
    icon: "/assets/ui/icon-pigs.png",
    cardFocal: "object-[55%_72%]",
    cardImage: placements.home.categoryPigs,
    cardCopy: "Pigs and piglets raised in our own pens at the farm.",
    evidence:
      "Our pig pens, filmed at the farm — sows, litters and feeding.",
    faqs: [
      {
        q: "What size of pig can I buy?",
        a: "Tell us the weight or size you are looking for and we will tell you what is in the pens at the moment. We will send you photographs or video of the actual animal before you commit.",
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
];

export function categoryBySlug(slug: string) {
  const c = categories.find((x) => x.slug === slug);
  if (!c) throw new Error(`Unknown category: ${slug}`);
  return c;
}
