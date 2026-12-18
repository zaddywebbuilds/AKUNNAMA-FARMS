# Deployment

`npm run build` produces a completely static site in `out/`. There is no server, no
database and no environment variables, so it can be hosted anywhere.

Before the first deploy, set the real domain in `src/config/site.ts`:

```ts
export const site = { url: "https://your-domain.com", ... }
```

That value is used for canonical URLs, the sitemap and social sharing previews, so
getting it right matters for SEO.

## Option A: GitHub Pages (already set up)

The workflow at `.github/workflows/deploy.yml` builds and deploys on every push
to `main`. **One manual step is needed once:** in the repository settings, set
**Pages → Source** to *GitHub Actions*. The first deploy runs automatically
after that.

The site is served from **akunnamafarms.com**, at the root of its own domain,
so the workflow sets only `NEXT_PUBLIC_SITE_URL` and no base path.

Its DNS, at the registrar, is four `A` records on the root pointing at
`185.199.108.153`, `185.199.109.153`, `185.199.110.153` and `185.199.111.153`,
and a `CNAME` on `www` pointing at `zaddywebbuilds.github.io`. The domain
itself is set under the repository's **Settings, Pages, Custom domain**, which
is what tells GitHub which repository answers for it.

If the site ever has to move back under a sub-folder, put
`NEXT_PUBLIC_BASE_PATH` back in the workflow's `env:` block and set
`NEXT_PUBLIC_SITE_URL` to match. Every link, asset, sitemap entry, link
preview and WhatsApp picture link reads from those two values, so nothing else
needs touching.

<details>
<summary>The workflow, for reference</summary>

```yaml
name: Deploy
on:
  push:
    branches: [main]
permissions:
  contents: read
  pages: write
  id-token: write
concurrency:
  group: pages
  cancel-in-progress: true
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm run build
      - run: npm run check
      - uses: actions/upload-pages-artifact@v3
        with:
          path: out
  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
    steps:
      - uses: actions/deploy-pages@v4
```

</details>

### Serving from a sub-folder

Raw `<img>` and `<video>` tags are not rewritten by Next.js, so the site reads
`NEXT_PUBLIC_BASE_PATH` through `src/lib/asset.ts` and prefixes every media URL
itself. Set that variable and everything lines up: pages, images, video, posters and the
sitemap. Leave it unset for a custom domain or a root deployment.

## Option B: Netlify or Cloudflare Pages

- Build command: `npm run build`
- Publish directory: `out`

## Option C: Vercel

Import the repository; Vercel detects Next.js automatically. The static export works
unchanged.

## Option D: Any shared host or cPanel

Run `npm run build` locally and upload the contents of `out/` to the web root. No Node.js
is needed on the server.

## After deploying

1. Open the live site and check the WhatsApp button opens a chat with the right number.
2. Submit the bulk quotation form and confirm the message arrives readable.
3. Submit `https://your-domain.com/sitemap.xml` in Google Search Console.
4. Create or claim the Google Business Profile for the farm and link the website. For a
   local livestock business this usually drives more enquiries than anything else on the
   page.

## Performance notes

- Images are pre-generated as WebP at three widths and served with `srcset`, so phones
  download the small one.
- Video never downloads until the visitor presses play; only a poster image loads.
- Total video weight is about 45 MB across 21 clips, but no page loads more than a few
  posters, which matters on Nigerian mobile data.
