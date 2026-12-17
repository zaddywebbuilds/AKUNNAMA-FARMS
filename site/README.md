# Akunnama Farms website

A multi-page marketing and enquiry website for Akunnama Farms, a livestock business in
Umuajuju Village, Isiala Ngwa South, Abia State, Nigeria, founded by Alozie Akudo
Clementina in July 2025.

The site is positioned as a **place to buy livestock**, not as a farming brochure.
Every page answers the four questions a livestock buyer actually asks: what do you
have, what does it cost, can I trust you, and how do I receive it.

The brand story runs through it: the founder speaks Hausa, deals directly with
northern livestock suppliers, and brings those animals to buyers in the Southeast
without a chain of middlemen in between.

**Pages:** home, our farm, livestock hub plus cattle, goats, pigs and rams &
sheep, marketplace, fresh meat, bulk orders, delivery, reservations, farm visits,
farm life, gallery, contact and the privacy policy.

## Stack

| | |
|---|---|
| Framework | Next.js 16 (App Router, React 19, TypeScript) |
| Styling | Tailwind CSS v4, brand tokens defined in `src/app/globals.css` |
| Fonts | Manrope (headings) + Inter (body), self-hosted via `next/font` |
| Output | **Static export**. `next build` writes a plain HTML/CSS/JS site to `out/` |
| Backend | None. Enquiry forms hand off to WhatsApp (see below) |

There is no database, no server and no third-party tracking, so the site can be hosted
anywhere that serves static files.

## Commands

```bash
npm install
npm run dev          # development server
npm run build        # static export into ./out
npm run check        # verify no broken links / missing assets in ./out
npm run build:check  # build, then check
```

## Project layout

```
src/
  config/site.ts          Business details, contact numbers, navigation, WhatsApp messages
  content/
    livestock.ts          The three livestock categories and their copy and FAQs
    faqs.ts               General and bulk-order FAQs
    media.ts              Typed access to all media, plus every alt text
    placements.ts         Which photograph is used where (enforces no repeats)
    media-manifest.json   Generated: all images and their responsive sizes
    video-manifest.json   Generated: all videos, posters and durations
  components/             Header, Footer, Hero, Gallery, forms, video cards, etc.
  app/                    One folder per route
public/assets/            Production images (WebP) and video (MP4) + posters
docs/                     Media inventory, update guide, open questions
scripts/check-build.mjs   Post-build link and asset checker
```

## Confirmed business facts live in one file

`src/config/site.ts` holds the founder, the location and landmark, both phone
numbers, opening hours, the six confirmed delivery destinations, how payment
works and the service list. Change it there and it changes everywhere, including
the structured data Google reads.

Two feature flags live there too. `features.investmentPage` is `false`, because
investment returns cannot be advertised without written terms and a compliance
review. `features.testimonials` is `false` until real customer reviews exist.

## How enquiries work

The site has no backend, so **no form pretends to submit**. Each form validates the
visitor's answers, writes them into a readable message and opens WhatsApp with that
message ready to send. The visitor presses send themselves. The form only reports
success if WhatsApp actually opened, and the page states plainly that nothing is
ordered or reserved until the farm has replied.

If a server-backed form is ever wanted (so enquiries land in an inbox as well),
`EnquiryForm` and `LivestockRequest` are the components to change.

**Tapping any photograph or clip** opens WhatsApp with a message naming that exact
animal, carrying its reference and a link to the picture, so the farm can see which
one the customer means. That lives in `src/lib/enquiry.ts`.

## Media

All photography and video is the farm's own, supplied by the client. See
[`docs/MEDIA-INVENTORY.md`](docs/MEDIA-INVENTORY.md) for every file, where it is
used and what is missing.

Two notes worth knowing:

- **One illustrated image.** The livestock composition in the homepage hero comes
  from the design the client approved, and is the only illustrated artwork on the
  site. The client asked for it specifically. Every other image is a real
  photograph from the farm.
- No pig photographs were supplied, so every pig still on the site is a frame taken
  from the farm's own pig videos.

## Before launch

Read [`docs/OPEN-QUESTIONS.md`](docs/OPEN-QUESTIONS.md). It lists everything the site
deliberately does not claim because the owner has not confirmed it yet, including her
name, business hours, email address, delivery coverage and payment methods.

## Deployment

See [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md).
