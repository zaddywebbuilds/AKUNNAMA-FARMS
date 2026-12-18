"""
Builds the link preview card for every page: the picture Facebook, WhatsApp,
Instagram, TikTok, X and LinkedIn show when somebody pastes a link.

Run from the project root:

    python site/scripts/build-social.py

Each card is written to public/assets/social/, and the page names it through
the socialCard() helper in src/lib/social.ts. Next's file-based
opengraph-image.jpg convention is deliberately not used: under a base path,
such as the one GitHub Pages project pages need, Next writes the base path
into the URL on top of the one metadataBase already carries, and the preview
then points at an address that does not exist.

Three rules those platforms impose, and why this script exists:
  * JPEG or PNG only. None of them reads WebP, which is what the website
    itself serves, so the cards cannot simply reuse the site's own images.
  * 1200x630. A square picture is shown as a small thumbnail rather than the
    wide card.
  * Comfortably under a megabyte, or WhatsApp quietly drops the picture.

No photograph is cropped: each is fitted whole onto the farm's green, which is
also why the cards read well against both light and dark chat backgrounds.
The type is the website's own Manrope, converted to TTF in scripts/fonts
because Pillow cannot read the WOFF2 files the site serves. Manrope is under
the SIL Open Font License.
"""
import os, json
from PIL import Image, ImageDraw, ImageFont

W, H = 1200, 630
FOREST = (11, 48, 24)
CREAM = (251, 243, 227)
GOLD = (221, 165, 32)
ROOT = "site"
APP = os.path.join(ROOT, "src", "app")
FONTS = os.path.join(ROOT, "scripts", "fonts")

manifest = {e["id"]: e for e in
            json.load(open(os.path.join(ROOT, "src/content/media-manifest.json"), encoding="utf-8"))}
logo = Image.open(os.path.join(ROOT, "public/assets/brand/logo-1080.webp")).convert("RGB")
display = lambda s: ImageFont.truetype(os.path.join(FONTS, "Manrope-ExtraBold.ttf"), s)
body = lambda s: ImageFont.truetype(os.path.join(FONTS, "Manrope-Medium.ttf"), s)

FOOT = "Umuajuju Village, Abia State  ·  0916 946 7048"

# card name -> the picture that page leads with, and the line printed on it.
# "home" uses the hero artwork; every other card uses one of the farm's own
# photographs. The names match the argument passed to socialCard().
CARDS = {
    "home":                     ("HERO",       "Livestock for Sale in Abia State"),
    "about":                    ("team-07",    "The Farm and the People Behind It"),
    "livestock":                ("cattle-27",  "Cattle, Goats, Pigs and Rams"),
    "livestock-cattle":         ("cattle-13",  "Cattle and Cows for Sale"),
    "livestock-goats":          ("goat-06",    "Goats for Sale in Abia State"),
    "livestock-pigs":           ("pig-01",     "Pigs Raised in Our Own Pens"),
    "livestock-rams-and-sheep": ("sheep-03",   "Rams and Sheep to Preorder"),
    "marketplace":              ("cattle-10",  "See What Is Available Now"),
    "keeping":                  ("cattle-24",  "We Keep It Free Until You Collect"),
    "fresh-meat":               ("meat-01",    "Fresh Meat Supply"),
    "bulk-orders":              ("cattle-19",  "Bulk Orders and Quotations"),
    "delivery":                 ("cattle-31",  "Delivery Across the Southeast"),
    "reservations":             ("cattle-17",  "Reserve Livestock in Advance"),
    "farm-visits":              ("cattle-18",  "Come and See the Animals"),
    "farm-life":                ("cattle-28",  "Inside Akunnama Farms"),
    "gallery":                  ("cattle-34",  "Photographs and Video"),
    "contact":                  ("cattle-33",  "Talk to the Farm"),
}


def rounded(im, radius):
    mask = Image.new("L", im.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, im.width - 1, im.height - 1], radius, fill=255)
    return mask


def place(card, im, xy, radius=26):
    card.paste(im, xy, rounded(im, radius))


def panel(im, box_w, box_h):
    """The picture whole, at its own shape. Nothing is cropped or padded."""
    fitted = im.copy()
    fitted.thumbnail((box_w, box_h), Image.LANCZOS)
    return fitted


def wrap(draw, text, font, width):
    lines, line = [], ""
    for word in text.split():
        trial = (line + " " + word).strip()
        if draw.textlength(trial, font=font) <= width or not line:
            line = trial
        else:
            lines.append(line)
            line = word
    if line:
        lines.append(line)
    return lines


def source_image(key):
    if key == "HERO":
        hero = Image.open(os.path.join(ROOT, "public/assets/hero/hero-scene-1380.webp")).convert("RGBA")
        flat = Image.new("RGB", hero.size, CREAM)
        flat.paste(hero, (0, 0), hero)
        return flat
    return Image.open(os.path.join(ROOT, "public", manifest[key]["src"].lstrip("/"))).convert("RGB")


def build(key, heading):
    card = Image.new("RGB", (W, H), FOREST)
    draw = ImageDraw.Draw(card)
    im = source_image(key)

    if im.width / im.height > 1.45:
        # A wide picture spans the card, with the mark and the line above it.
        mark = logo.resize((80, 80), Image.LANCZOS)
        place(card, mark, (56, 36), 40)
        f = display(38)
        draw.text((156, 76), heading, font=f, fill=CREAM, anchor="lm")
        rule = min(340, int(draw.textlength(heading, font=f)))
        draw.rounded_rectangle([156, 112, 156 + rule, 117], 3, fill=GOLD)
        box = panel(im, W - 112, H - 150 - 76)
        place(card, box, ((W - box.width) // 2, 150))
        draw.text((W // 2, H - 30), FOOT, font=body(20), fill=CREAM, anchor="ms")
    else:
        # A tall picture sits beside the mark, which is given room to read.
        box = panel(im, 420, H - 88)
        place(card, box, (W - 60 - box.width, (H - box.height) // 2))
        left = W - 60 - box.width
        mark = logo.resize((104, 104), Image.LANCZOS)
        place(card, mark, (64, 96), 52)
        f = display(52)
        lines = wrap(draw, heading, f, left - 124)
        y = 248
        for line in lines:
            draw.text((64, y), line, font=f, fill=CREAM)
            y += 64
        draw.rounded_rectangle([64, y + 16, 64 + 220, y + 22], 3, fill=GOLD)
        draw.text((64, H - 60), FOOT, font=body(21), fill=CREAM, anchor="ls")
    return card


SOCIAL_DIR = os.path.join(ROOT, "public", "assets", "social")
os.makedirs(SOCIAL_DIR, exist_ok=True)

for name, (key, heading) in CARDS.items():
    dest = os.path.join(SOCIAL_DIR, name + ".jpg")
    build(key, heading).save(dest, "JPEG", quality=84, optimize=True, progressive=True)
    size = os.path.getsize(dest)
    if size > 900_000:
        raise SystemExit("Card too heavy for WhatsApp: %s (%d bytes)" % (dest, size))
    print("%-26s %5.0f KB  %s" % (name, size / 1024, key))
print("cards written:", len(CARDS))
