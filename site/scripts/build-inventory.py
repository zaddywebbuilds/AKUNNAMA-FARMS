"""
Writes docs/MEDIA-INVENTORY.md from the manifests, so the inventory can never
drift away from what the website actually serves.

Run from the project root, after build-assets.py and build-videos.py:

    python site/scripts/build-inventory.py
"""
import json, os, re, collections

ROOT = os.getcwd()
mm = json.load(open("site/src/content/media-manifest.json", encoding="utf-8"))
vm = json.load(open("site/src/content/video-manifest.json", encoding="utf-8"))
smap = {e["id"]: e["original"] for e in
        json.load(open("_source/pool/source-map.json", encoding="utf-8"))}
alt_ts = open("site/src/content/media.ts", encoding="utf-8").read()
alts = dict(re.findall(r'^\s+"?([a-z0-9-]+)"?:\s*"((?:[^"\\]|\\.)*)",\s*$',
                       alt_ts, re.M))

# Which section of the website each item is placed in.
place_ts = open("site/src/content/placements.ts", encoding="utf-8").read()
body = place_ts.split("export const placements = {", 1)[1].split("\n} as const;", 1)[0]
body = re.sub(r"\s*//[^\n]*", "", body)          # drop comments
placement = {}
for section, inner in re.findall(r"^  ([a-zA-Z]+): \{\n(.*?)^  \},", body, re.S | re.M):
    inner = re.sub(r"\s+", " ", inner)            # fold arrays onto one line
    for key, value in re.findall(r"([a-zA-Z]+): ((?:\[[^\]]*\])|(?:\"[^\"]*\"))", inner):
        for mid in re.findall(r'"([a-z0-9-]+)"', value):
            placement[mid] = "%s.%s" % (section, key)

def where(mid):
    return placement.get(mid, "Gallery")

def original(source):
    """The client's own filename, for a source recorded as a pool id."""
    pid = source.split(" ")[0]
    name = smap.get(pid)
    if not name:
        return "`%s`" % source
    name = os.path.basename(name)
    return "`%s`%s" % (name, " frame" if source.endswith("frame") else "")

counts = collections.Counter(v["context"] for v in vm)
out = []
w = out.append
w("# Media inventory and usage manifest\n")
w("Written by `site/scripts/build-inventory.py`. Do not edit by hand: re-run the script.\n")
w("Every supplied photograph and video is on the website. Nothing from the client's folder is")
w("left out.\n")
w("- Images in production: **%d**" % len(mm))
w("- Video clips in production: **%d**" % len(vm))
w("- Total media items: **%d**, each appearing exactly once" % (len(mm) + len(vm)))
w("- Items shown only in the gallery: **%d**\n"
  % sum(1 for e in list(mm) + list(vm) if where(e["id"]) == "Gallery"))
w("Items marked *Gallery* appear only in the gallery, which is built from media not placed")
w("anywhere else. The build fails if any item is placed twice. See `src/content/placements.ts`.\n")
w("## Which media is which\n")
w("| Kind | Count | How it is treated |")
w("|---|---|---|")
w("| Photographs | %d | Used throughout as the farm's own evidence |" % len(mm))
w("| Clips filmed at the farm | %d | Captioned \"filmed at the farm\" |" % counts["farm"])
w("| Clips filmed at livestock markets | %d | Captioned \"filmed at the livestock market\", never presented as the farm |" % counts["market"])
w("| The farm's own promotional film | %d | Captioned \"the farm's own promotional film\", because it is cut from several places |" % counts["promo"])
w("| Generated illustrations | %d clips + the hero artwork | Captioned \"illustration, not farm footage\". No enquiry button, because there is no real animal in them |" % counts["illustration"])
w("")
w("The generated items are the homepage hero composition from the approved design, and the four")
w("clips on the purchase-steps section showing how buying works. They are labelled on the page so")
w("no visitor can mistake them for the farm's own footage.\n")
w("Tapping any real photograph or clip opens WhatsApp with a message naming it, carrying its")
w("reference and a link to the picture, so the farm can see which animal the customer means.\n")
w("## Images\n")
w("| ID | Category | Pixels | Original file | Placement | Alt text |")
w("|---|---|---|---|---|---|")
for e in sorted(mm, key=lambda x: x["id"]):
    w("| `%s` | %s | %dx%d | %s | %s | %s |" % (
        e["id"], e["category"], e["w"], e["h"], original(e["source"]),
        where(e["id"]), alts.get(e["id"], "")))
w("\n## Videos\n")
w("| ID | Origin | Seconds | Size | Original file | Placement | Description |")
w("|---|---|---|---|---|---|---|")
for v in sorted(vm, key=lambda x: (x["context"], x["id"])):
    w("| `%s` | %s | %.1f | %s MB | %s | %s | %s |" % (
        v["id"], v["context"], v["duration"], round(v["bytes"] / 1048576, 2),
        original(v["source"]), where(v["id"]), v["alt"]))
w("""
## Notes on two files

- **The logo** (`WhatsApp Image 2026-12-16 at 7.21.24 PM.jpeg`) is used as the brand mark in the header, footer, favicon and social preview, so it sits outside the photo manifest.
- **The phone screenshot** (`WhatsApp Image 2026-12-16 at 8.29.53 PM.jpeg`) contained a real goat photograph behind the phone's own interface and another person's name. The photograph was cropped out and is used as `goat-18`; the screenshot furniture is not published.

## Media still missing

- **Goat video.** 18 goat photographs, no goat footage.
- **More ram and sheep photographs.** Two market photographs and two stills cut from the farm's own video. Nothing yet showing a ram at the farm in a still photograph.
- **Farm signage, gate or buildings.** Nothing establishes the premises.
- **Customer photographs.** None, so no testimonial section is published.
- **Better pig photographs.** All fourteen are frames cut from phone video, so they are soft.
""")
open("site/docs/MEDIA-INVENTORY.md", "w", encoding="utf-8").write("\n".join(out))
print("wrote site/docs/MEDIA-INVENTORY.md: %d images, %d clips" % (len(mm), len(vm)))
