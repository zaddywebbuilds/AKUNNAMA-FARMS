# Information needed from the owner before launch

The website is deliberately built so that nothing is invented. Where a fact had not been
confirmed, the site either stays silent or tells the visitor to ask. This is the list of
what to confirm, and exactly what changes once you have the answer.

## 1. Must be answered before launch

| # | Question | Why it matters | What to change |
|---|---|---|---|
| 1 | **The owner's full name.** The flyer says "CEO" but gives no name. | The founder section currently says "its Chief Executive Officer" rather than naming her, which is weaker than it should be. | `src/config/site.ts` → `founder.name`, then use it in the About and homepage founder sections. |
| 2 | **Business hours.** | Buyers want to know when they can call, and local-business SEO uses it. | `src/config/site.ts` → `contact.hours`. |
| 3 | **Email address**, if the business has one. | Currently no email is published anywhere. | `src/config/site.ts` → `contact.email`. |
| 4 | **Exact farm address or map location.** | The site names the village and LGA but publishes no map, because no coordinates were confirmed. | `src/config/site.ts` → `location`, then add a map embed to the contact page. |
| 5 | **Social media profiles** (Facebook, Instagram, TikTok). | None are linked today. | `src/config/site.ts` → `contact.social`. |
| 6 | **Website domain.** | `site.url` is set to `https://akunnamafarms.com` as a placeholder. Canonical URLs, the sitemap and Open Graph tags all depend on it. | `src/config/site.ts` → `site.url`. |

## 2. Claims the site currently softens

Each of these is written as "ask us" rather than a promise. Confirm the policy and the
wording can become a firm, selling commitment.

| # | Question | Where it appears |
|---|---|---|
| 7 | **Can buyers visit the farm to inspect animals before paying?** The site says "ask us what can be arranged". | Farm Life, Contact, FAQs, cattle FAQs |
| 8 | **How far do you deliver, and what does it cost?** The flyer advertises home delivery, so the site says delivery is offered but that coverage and cost are confirmed per order. | FAQs, Bulk Supply, homepage |
| 9 | **What payment methods do you accept, and do you take a deposit to hold an animal?** | FAQs, How-to-buy section, Contact |
| 10 | **Can an animal be reserved for a future date, and on what terms?** | FAQs |
| 11 | **Do you supply regularly to restaurants, hotels or butchers today?** The site says this is agreed case by case. | Bulk Supply |
| 12 | **What does "investment opportunities" on your flyer mean in practice?** It is listed as a service and links to the contact page, with no detail, because none was given. | Footer, services strip, contact form |

## 3. Things the site does not publish at all

| # | Item | Reason |
|---|---|---|
| 13 | **Prices.** | None were supplied. The site explains that prices are quoted per animal, which is honest and avoids going stale. If you want price ranges published, supply them. |
| 14 | **Stock counts and individual animal listings.** | No inventory data was supplied. The marketplace shows category-level cards instead of invented listings, with no fake stock numbers or countdowns. |
| 15 | **Customer testimonials.** | None supplied. The testimonial section is written but intentionally left out of the build until real, verified reviews exist. Do not publish invented ones. |
| 16 | **Breeds, ages and weights.** | Not confirmed. The cattle are described as "White Fulani-type", which matches what is visible in the photographs; confirm before stating it as fact. |
| 17 | **Years in business, herd size, customers served.** | No figures were supplied, so no statistics appear anywhere on the site. |

## 4. Media gaps

| # | Missing media | Effect |
|---|---|---|
| 18 | **Ram / sheep photographs.** | Your flyer advertises ram sales and the site says so in words, but there is not a single ram image to show. This is the biggest gap. |
| 18b | **Goat video.** There are 17 goat photographs but no goat footage, so the goats page has no video section while cattle and pigs do. |
| 19 | **Meat supply and home delivery photographs.** | Two advertised services with no visual evidence, while cattle have more than fifty images. |
| 20 | **Farm entrance, signage or buildings.** | Nothing establishes the premises, which would strengthen trust. |
| 21 | **A clean side-on pig photograph.** | All pig footage is shot from above the pen wall. |
| 22 | **Photographs of completed sales or deliveries** (with the customer's permission). | Would be the strongest trust evidence on the site. |

## 5. A note on the hero image

The livestock composition in the homepage hero is illustrated artwork from the
approved design, not a photograph of this farm's animals. The client asked for it
to be kept, and it is the only illustrated image on the site. It is used purely as
a banner: it is never captioned or presented as a picture of the farm, and no claim
about the farm's facilities or stock rests on it. If you would prefer a real
photograph there instead, it is a one-line change in `src/components/Hero.tsx`.

## 6. A note on the market photographs

Roughly twenty supplied photographs are of cattle at a large livestock market, not at the
farm. They are used on the site as **sourcing and trading** imagery and are never described
as the farm's own premises. The cattle page states that animals are "photographed at our own
farm or selected by us at market". Please confirm that is an accurate description of how the
business works.
