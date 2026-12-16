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
- `e164` is the international form with no `+` or spaces — this is what WhatsApp and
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
publish a price that is not current — an out-of-date price costs more trust than no price.

## 5. Add new photographs or videos

New media must be processed into web-ready sizes first. The farm's originals stay
untouched in `_source/`.

1. Put the new files in the project's `_source/` folder.
2. Run the asset build script to generate the WebP sizes and record the file in
   `src/content/media-manifest.json`:

   ```bash
   python site/scripts/build-assets.py
   ```
3. Add an alt text for it in `src/content/media.ts` — this is what screen readers and
   Google read, so describe what is actually in the picture.
4. If it should appear in a specific section, add its ID to `src/content/placements.ts`.
   If you do not, it automatically appears in the gallery.

**The no-repeats rule is enforced by the code.** If you place the same photograph in two
sections, the build fails with a message naming the duplicate. Remove one of them.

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
