# How to update the website

Everything a non-developer usually needs to change lives in two files.
No change below requires touching page layouts.

## 1. Change contact details, phone numbers or WhatsApp number

Open `src/config/site.ts`.

```ts
export const contact = {
  whatsapp: { display: "0916 946 7048", e164: "2349169467048", confirmed: true },
  phone:    { display: "0813 897 4395", e164: "2348138974395", confirmed: true },
  ...
}
```

- `display` is what visitors read.
- `e164` is the international form with no `+` or spaces. This is what WhatsApp and
  click-to-call links use. A Nigerian number starting `0803…` becomes `234803…`.

Change it once here and it updates in the header, footer, contact page, every WhatsApp
button and the structured data for Google.

The farm address, the business name, the tagline and the navigation menu are all in the
same file.

## 2. Change the WhatsApp message that gets pre-filled

Also in `src/config/site.ts`, under `whatsappMessages`. Each key is used by a different
button, so the farm can tell at a glance which page an enquiry came from.

## 3. Update livestock information

Open `src/content/livestock.ts`. Each of cattle, goats and pigs has its headline,
introduction paragraphs, the list of who buys them, and that category's FAQs.

## 4. Change what the marketplace shows

Open `src/app/marketplace/page.tsx` and edit the `listings` array. Each entry needs a
reference code, a photograph ID, a category and a short note.

**When real prices and stock exist**, add them to each listing and show them in
`src/components/Marketplace.tsx`, where the card currently reads "On enquiry". Do not
publish a price that is not current. An out-of-date price costs more trust than no price.

## 5. Add new photographs or videos

New media must be processed into web-ready sizes first. The farm's originals stay
untouched in `_source/`.

1. Copy the new file into `_source/pool/img/` as the next free `iNNN.jpg`, or into
   `_source/pool/vid/` as the next free `vNNN.mp4`, and add a line for it in
   `_source/pool/source-map.json` recording the client's own filename and its MD5. The
   MD5 is how we tell a genuinely new file from a copy WhatsApp has sent twice.
2. For a photograph, add its number to the right category in `site/scripts/build-assets.py`.
   For a clip, add a row to `site/scripts/videos.json` giving it an id, its source file,
   where it was filmed (`farm`, `market` or `illustration`) and a description.
3. Run the build scripts:

   ```bash
   python site/scripts/build-assets.py
   python site/scripts/build-videos.py
   python site/scripts/build-inventory.py
   ```

   The first two write the WebP sizes, the MP4s and the posters, and record everything in
   `src/content/media-manifest.json` and `src/content/video-manifest.json`. A clip is only
   re-encoded when its MP4 is missing, so re-running is quick. The third rewrites
   `docs/MEDIA-INVENTORY.md`.
4. Add an alt text for a photograph in `src/content/media.ts`. This is what screen readers
   and Google read, so describe what is actually in the picture.
5. If it should appear in a specific section, add its ID to `src/content/placements.ts`.
   If you do not, it automatically appears in the gallery.

**Say where a clip was filmed, honestly.** The `context` in `videos.json` decides the
caption printed under it: footage from a livestock market is never captioned as the farm's
own.

**The no-repeats rule is enforced by the code.** If you place the same photograph in two
sections, the build fails with a message naming the duplicate. Remove one of them.

## 5b. Change the picture that shows when a link is shared

What Facebook, WhatsApp, Instagram, TikTok and X show when somebody pastes a link
is a separate 1200x630 JPEG per page, in `public/assets/social`. They are built
by a script, so do not edit them by hand:

```bash
python site/scripts/build-social.py
```

The list of cards is at the top of that script: for each one, the photograph it
uses and the line printed on it. Change a photograph there and re-run it.

A page names its card with `socialCard("<name>")` in `src/lib/social.ts`. The
title and the description underneath the picture are the page's own, so there is
nothing extra to write for those.

Two traps worth knowing, because both have bitten this site:

- **WhatsApp and Facebook do not read WebP**, which is what the site serves for
  everything else. A preview picture has to be JPEG or PNG.
- **These platforms cache what they fetched the first time.** After changing a
  card, an old preview can keep appearing for days. Facebook's Sharing Debugger
  at `developers.facebook.com/tools/debug` has a "Scrape Again" button that
  clears it, and WhatsApp follows Facebook. On WhatsApp alone, adding `?v=2` to
  the end of the link forces a fresh look.

`npm run build:check` fails if any page has no preview picture, or points at one
that is missing or is not a JPEG or PNG.

## 5c. Turn on visit counting

Nothing is measured until you switch it on, and nothing is loaded in the
meantime. Two separate things are worth having, and both are free.

### Cloudflare Web Analytics: how many people visit, and which pages

It counts visits without cookies, without following anyone between websites and
without anything that could be traced back to a person, which is why the site
needs no consent banner. The script is about 5 KB and loads after the page has
drawn, so it costs almost nothing on a slow connection.

1. Make a free account at `dash.cloudflare.com`. You do not have to move the
   website to Cloudflare or change anything about how it is hosted.
2. In the sidebar choose **Analytics & Logs**, then **Web Analytics**, then
   **Add a site**.
3. Enter the website's address. It gives you a snippet of HTML with a long
   token in it, something like `data-cf-beacon='{"token":"abc123..."}'`. Copy
   only the token, the part between the last pair of quotes.
4. Paste it into `CLOUDFLARE_TOKEN` near the bottom of `src/config/site.ts`,
   then build and deploy as usual.

Figures start appearing within a few minutes of the first visit. The privacy
policy updates itself: with a token set it explains what is counted, and
without one it says there is no tracking at all.

**While the site is on the GitHub address**, Cloudflare groups everything by
hostname, so the figures will include any other project published under
`zaddywebbuilds.github.io`. Filter by path in the dashboard to see this site
alone. A proper domain fixes it properly.

### Google Search Console: what people typed to find the farm

This is the more useful of the two for growing the business. It shows the
actual searches that led people here, which pages Google shows, and anything
Google cannot read.

1. Go to `search.google.com/search-console` and add a **URL prefix** property
   using the website's full address.
2. Choose the **HTML tag** verification method. It gives you a tag containing a
   code, like `content="AbC123..."`. Copy the code only.
3. Paste it into `GOOGLE_VERIFICATION` in `src/config/site.ts`, build, deploy,
   then press Verify.
4. Afterwards, submit the sitemap at `/sitemap.xml` so Google finds every page.

That code verifies ownership and measures nothing, so it does not change the
privacy policy.

If you would rather not edit code at all, both values can be set as repository
variables on GitHub instead, under Settings, Secrets and variables, Actions,
Variables, named `CF_ANALYTICS_TOKEN` and `GOOGLE_VERIFICATION`.

### What this will not tell you

Neither one records a tap on a WhatsApp button, because the visitor leaves the
website at that moment. You already have something better for that: every
WhatsApp button fills in a different opening message depending on the page it
was pressed on, so the enquiry itself says where it came from.

## 6. Change FAQ answers

`src/content/faqs.ts` for the general and bulk FAQs; `src/content/livestock.ts` for the
per-animal ones. These also feed the FAQ structured data that Google reads, so keep the
answers truthful and specific.

## 7. Publish the changes

```bash
npm run build:check
```

This rebuilds the site into `out/` and then verifies there are no broken links and no
missing images. If it reports a problem, fix it before uploading. Then deploy `out/` as
described in `DEPLOYMENT.md`.
