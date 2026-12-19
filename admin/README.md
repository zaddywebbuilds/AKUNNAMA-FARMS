# The Akunnama Farms editor

A small Cloudflare Worker that lets the farm change her own marketplace:
prices, availability, descriptions, and new photographs and video, from a
phone, without sending anything to a developer.

It is deliberately plain. One Worker, one database, one bucket, and a few
hundred lines of browser JavaScript with no framework and no build step, so
whoever looks after it next can read the whole thing in an afternoon.

## How a change reaches the website

Saving an edit does two things at once, because they answer two different
needs.

1. **The feed, in seconds.** The Worker writes the current listings to
   `feed/listings.json` in R2. The marketplace page fetches it in the
   browser, so she sees her own change on the live site almost immediately.
2. **A rebuild, in about two minutes.** The Worker asks GitHub to rebuild
   the site, which bakes the new prices into the HTML itself. That is what
   Google, WhatsApp link previews and anyone without JavaScript will read.

If the rebuild never happens the site is still correct, just reliant on the
fetch. If the feed is unreachable the page keeps the prices it was built
with. Neither failure empties the marketplace.

Rebuilds are limited to one every three minutes, so a run of quick edits
does not queue up a dozen builds.

## What it costs

Nothing, on Cloudflare's free tiers, with a lot of room to spare.

| | Free allowance | What this uses |
|---|---|---|
| Workers | 100,000 requests a day | a handful |
| Workers CPU | 10 ms per request | see the note on passwords |
| D1 | 5 GB, 100,000 writes a day | a few kilobytes, a few writes |
| R2 | 10 GB, free egress | the uploads, and nothing to serve them |

## The one unusual decision: where passwords are stretched

A Worker on the free plan gets **ten milliseconds of processor time per
request**. Stretching a password properly takes far longer than that, so
doing it on the server would simply fail.

So the browser does it: PBKDF2-SHA256, 310,000 rounds, salted with the
user's own email address. The server salts the result again with a random
value and stores a plain SHA-256 of that, which costs almost nothing to
check.

This is not weaker than the usual arrangement. Anyone who steals the
database still has to run 310,000 rounds per guess, which is the entire
point of stretching. Only the machine doing the work has changed. The
server refuses a plain password outright, so there is no quiet fallback to
a weaker path.

## Setting it up

From this folder, signed in to **her** Cloudflare account:

```
npx wrangler login
npx wrangler d1 create akunnama          # paste the id into wrangler.jsonc
npx wrangler r2 bucket create akunnama-media
npm run db:schema
npm run seed                             # loads the seven existing listings
npm run deploy
```

Then create her account. The password is printed once and stored nowhere:

```
node scripts/add-user.mjs her@email.example "Alozie Akudo Clementina"
```

### Secrets

```
npx wrangler secret put GITHUB_TOKEN   # fine-grained, Contents: read and write
npx wrangler secret put HOOK_SECRET    # any long random string
```

Without `GITHUB_TOKEN` everything still works; the site just waits for its
next ordinary build instead of being rebuilt on each save.

### On the GitHub side

Repository **variable**:

- `ADMIN_URL` the deployed Worker's address, e.g.
  `https://akunnama-admin.<account>.workers.dev`

Repository **secrets**, only needed for video:

- `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`
- `ADMIN_URL`, `HOOK_SECRET`

## Pictures and video

Photographs are resized **in the browser** before anything is sent: three
WebP files at 480, 960 and 1600 pixels, quality 72, which is what every
other photograph on the site uses. A four megabyte camera picture leaves the
phone as a few hundred kilobytes. Nothing is cropped, ever, which is the
rule the rest of the site follows.

Video cannot be done that way. The original goes to R2 and a GitHub Action
converts it with the same settings as the rest of the site's clips, capped
at 854 pixels, CRF 28 under thirty seconds and 31 over. Until it finishes
the clip shows as "being prepared" rather than as a broken player.

## Running it locally

```
npx wrangler d1 execute akunnama --local --file=./schema.sql
node scripts/add-user.mjs you@example.com "You" --local
node scripts/seed-listings.mjs --local
npm run dev
```
