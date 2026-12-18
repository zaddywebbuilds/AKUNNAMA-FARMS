# Information still needed before launch

Most of the business is now confirmed and published. This is what is still
outstanding, and exactly what changes once you have the answer.

Nothing on the website is invented. Where a fact is missing, the page either
stays silent or tells the visitor to ask.

## 1. Needed before launch

| # | Question | Why it matters | What to change |
|---|---|---|---|
| 1 | **Official phone and WhatsApp numbers.** The site currently uses the two numbers printed on the farm's own promotional flyer: WhatsApp 0916 946 7048 and phone 0813 897 4395. Confirm these are the right ones. | Every button on the website dials or messages these numbers. If they are wrong, every enquiry is lost. | `src/config/site.ts` → `contact` |
| 2 | **Email address**, if the business has one. | No email is published anywhere today. | `src/config/site.ts` → `contact.email` |
| 3 | **A Facebook Page for the business.** Facebook, Instagram and TikTok are all linked. Two of the three are the founder's personal accounts: the Facebook profile and Instagram @alozie.akudo. Only TikTok uses a farm handle, @akunnama_farms. A Facebook Page and an Instagram account under the farm's name would give reviews, opening hours, a call button and a presence in local search. | A personal profile cannot carry business features, and Google treats a Page as a business signal. | `src/config/site.ts` → `contact.social` |
| 4 | **The website domain.** `site.url` falls back to `https://akunnamafarms.com`. | Canonical URLs, the sitemap, social previews and the picture links inside WhatsApp enquiries all use it. | `src/config/site.ts` → `site.url` |
| 5 | **Exact farm location for a map.** We publish the village, LGA and the Nkwo Okpa Market landmark, but no map, because no coordinates were confirmed. | Buyers travelling to the farm need it, and it helps local search. | `src/config/site.ts` → `location`, then add a map to the contact page |
| 6 | **CAC registration number.** The owner states the business is registered. | Registration is a real trust signal, but we do not publish a number we cannot quote. | `src/config/site.ts` → `site.registration` |

## 2. Wording we deliberately softened

| # | Question | Where it appears |
|---|---|---|
| 7 | **Does "24 hours, Monday to Sunday" mean she answers calls through the night, or that messages are received at any time?** The site says "enquiries 24 hours", which covers both. | Contact page, footer, FAQs |
| 8 | **Pig breeds.** None are stated, because none were confirmed. | Pigs page, marketplace |
| 9 | **"Verona doctors".** We believe this means veterinary doctors, but we did not publish it. Once confirmed, we can add a proper animal health section. | Would go on About and Farm Life |
| 10 | **What "organic" means here in practice.** The site says the animals graze and that feeding follows what suits them. It does **not** claim certified organic, hormone free, antibiotic free or disease free, which all need evidence. | About, Farm Life |
| 11 | **Reservation deposit, cancellation and refund terms.** The site says animals are held against an agreed deposit, confirmed directly. No amounts, deadlines or refund rules are stated. | Reservations page, FAQs |
| 12 | **Spelling and classification of the goat breed.** We publish "Hausa goats (Dankasa)", using your own wording. | Goats page, marketplace, FAQs |

## 3. Not published at all, on purpose

| # | Item | Reason |
|---|---|---|
| 13 | **Investment opportunities.** | You mentioned contributions with percentage payouts after one month or eight weeks. Publishing returns like that is financial promotion, and it needs written terms, risk disclosure and a compliance review first. The feature flag `features.investmentPage` in `src/config/site.ts` is set to `false` and no page exists. Before switching it on, we need the investment structure, eligibility, contractual terms, risks, withdrawal conditions and the regulatory position in writing. |
| 14 | **Prices.** | Pricing is based on the size of the animal, so the site says exactly that and routes buyers to an enquiry. A published price list would be wrong within weeks. |
| 15 | **Stock counts and individual animal listings.** | No live inventory was supplied. The marketplace shows category listings with honest availability labels rather than invented animals. |
| 16 | **Customer testimonials.** | None supplied yet. The section is written but kept out of the build. `features.testimonials` is `false`. Send real ones and it goes live. |
| 17 | **Bank account details.** | Never published on a website. The contact page warns buyers to confirm payment details with the farm directly and to be wary of anyone messaging from a different number. |

## 4. Media still missing

| # | Missing media | Effect |
|---|---|---|
| 18 | **Customer reviews.** | The only real gap left. No testimonial section is published because there is nothing truthful to put in it. Written reviews, or screenshots of messages from buyers who are happy for them to be used, would be the strongest trust evidence on the site. The section is already switched off behind `features.testimonials` in `src/config/site.ts`. |
| 19 | **Farm entrance, signage or buildings.** | Nothing establishes the premises for a first-time visitor. |
| 20 | **A ram photographed at the farm.** | Supplied 18 December: two photographs of sheep at the livestock market and clips filmed on the farm's own land. Still no still photograph of a ram at the farm itself. |
| 21 | **Better pig photographs.** | All fourteen pig images are frames cut from phone video, so they are soft beside the real photographs. |

## 4b. The buy now, collect later service

Confirmed 18 December, and all of it is now published on `/keeping`:

| Term | Confirmed answer |
|---|---|
| What keeping costs | **Nothing.** No daily rate, no monthly charge, nothing on collection. |
| How long | **Up to twelve months.** |
| How a buyer's animal is identified | Marked with paint, photographed, the picture sent to the buyer, and written into the farm's book. |
| If an animal falls sick or dies | The farm replaces it with another of the same size, at its own cost. The loss is the farm's, not the buyer's. |

Two things to keep an eye on rather than questions still open:

- **The replacement promise is the strongest claim on the site**, and it is one
  the farm has to be able to honour in a bad season as well as a good one. It is
  worth confirming periodically that it still holds.
- **Nothing records a sale and its keeping terms** beyond the farm's own book
  and the photograph sent on WhatsApp. A one-page receipt naming the animal, its
  marking, the date bought and the collect-by date would protect both sides, and
  would cost nothing to start doing.

## 5. A note on the hero image

The livestock composition in the homepage hero is illustrated artwork from the
approved design, not a photograph of this farm's animals. You asked for it to
be kept, and it is the only illustrated image on the site. It is used purely as
a banner: it is never captioned or presented as a picture of the farm, and no
claim about facilities or stock rests on it.

## 6. A note on the market photographs

Roughly twenty photographs and 38 clips are of cattle at livestock markets, not
at the farm. They are used as sourcing and trading imagery, never described as
the farm's own premises, and each clip says where it was filmed. Given that
buying well in the north is central to the business story, this material is an
asset rather than a problem.
