# The Akunnama Farms editor

A small Cloudflare Worker that lets the farm change her own marketplace:
prices, availability, descriptions and photographs, from a phone, without
sending anything to a developer.

It is deliberately plain. One Worker, one database, and a few hundred
lines of browser JavaScript with no framework and no build step, so
whoever looks after it next can read the whole thing in an afternoon.

**There is no R2 and no object storage, on purpose.** Enabling R2 puts a
payment card on the farm's Cloudflare account and starts a renewing
subscription with no spending cap. Nothing here needs one: the pictures
live in the database and the build copies them into the site. The whole
arrangement runs on free tiers that never ask for a card.

## How a change reaches the website

Saving an edit does two things at once, because they answer two different
needs.

1. **The feed, in seconds.** The Worker writes the current listings into
   the database and serves them at `/feed/listings.json`. The marketplace
   page fetches it in the browser, so she sees her own change on the live
   site almost immediately.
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
| D1 storage | 500 MB a database | roughly 2,000 photographs |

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
npm run provision
```

That creates the database, writes its id into `wrangler.jsonc`, builds the
tables, loads the seven existing listings and deploys. It needs
`CLOUDFLARE_API_TOKEN` in the environment, from a token with three account
permissions: Workers Scripts Edit, D1 Edit and Account Settings Read. An
R2 permission does no harm but is not used. Every step checks whether it has already been done,
so a failure halfway through is fixed by running it again.

Then create her account. The password is printed once and stored nowhere:

```
node scripts/add-user.mjs her@email.example "Alozie Akudo Clementina"
```

### Secrets

```
npx wrangler secret put GITHUB_TOKEN   # fine-grained, Contents: read and write
```

Without `GITHUB_TOKEN` everything still works; the site just waits for its
next ordinary build instead of being rebuilt on each save.

### On the GitHub side

Repository **variable**:

- `ADMIN_URL` the deployed Worker's address, e.g.
  `https://akunnama-admin.<account>.workers.dev`

## Pictures

Photographs are resized **in the browser** before anything is sent: three
WebP files at 480, 960 and 1600 pixels, quality 72, which is what every
other photograph on the site uses. A four megabyte camera picture leaves the
phone as a few hundred kilobytes. Nothing is cropped, ever, which is the
rule the rest of the site follows.

The bytes go into the database, and the build copies every upload into
`site/public/assets/uploads` so the deployed site serves them from GitHub's
network like every other photograph. The Worker only serves a picture in
the couple of minutes between an upload and the next build.

**Video is not in the editor.** Turning a phone recording into something
that will play over 3G needs ffmpeg, and there is nowhere free to run it
without object storage to stage the file in. So clips still come through
the developer, which is also a check on a 50 MB upload reaching the site
untouched. If R2 is ever enabled, that is the piece to add.

## Running it locally

```
npx wrangler d1 execute akunnama --local --file=./schema.sql
node scripts/add-user.mjs you@example.com "You" --local
node scripts/seed-listings.mjs --local
npm run dev
```
