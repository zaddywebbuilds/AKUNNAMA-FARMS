"""
Turns the farm's original clips into the MP4 files and poster images the
website serves, and records each one in src/content/video-manifest.json.

Run from the project root (the folder containing `site/` and `_source/`):

    python site/scripts/build-videos.py

The clip list lives in videos.json beside this file: id, the original it comes
from, where it was filmed, and its description. A clip is only re-encoded when
its MP4 is missing, so re-running this is cheap. Pass --force to redo them all.

`context` decides the caption the website prints under the clip, so it has to
be right: "farm" means filmed at Akunnama Farms, "market" means filmed at a
livestock market, "illustration" means generated artwork rather than footage.

Originals in _source/ are never modified. See site/docs/UPDATING.md.
"""
import os, sys, json, subprocess
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = "site/public/assets/videos"
POOL = "_source/pool/vid"
ILLUSTRATIONS = "_source/illustrations"
FORCE = "--force" in sys.argv

os.makedirs(OUT, exist_ok=True)
table = json.load(open(os.path.join(HERE, "videos.json"), encoding="utf-8"))


def probe(path, *fields):
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-select_streams", "v:0",
         "-show_entries", "stream=" + ",".join(fields),
         "-of", "default=nw=1:nk=1", path],
        capture_output=True, text=True, check=True).stdout.split()
    return out


def original_for(source):
    for folder in (POOL, ILLUSTRATIONS):
        path = os.path.join(folder, source)
        if os.path.exists(path):
            return path
    raise SystemExit("Missing original clip: " + source)


manifest = []
built = 0
for row in table:
    mp4 = os.path.join(OUT, row["id"] + ".mp4")
    poster = os.path.join(OUT, row["id"] + "-poster.webp")
    if FORCE or not os.path.exists(mp4) or not os.path.exists(poster):
        src = original_for(row["source"])
        seconds = float(probe(src, "duration")[0])
        # Most buyers are on a phone on 3G, so a clip is capped at 854px on its
        # long side, and a long clip is compressed harder because its file size
        # grows with every second it runs.
        crf = "31" if seconds > 30 else "28"
        fit = "scale='min(854,iw)':'min(854,ih)':force_original_aspect_ratio=decrease:force_divisible_by=2"
        subprocess.run(
            ["ffmpeg", "-v", "error", "-y", "-i", src,
             "-an",                      # the site plays everything muted
             "-vf", fit,
             "-c:v", "libx264", "-profile:v", "main", "-pix_fmt", "yuv420p",
             "-crf", crf, "-preset", "slow",
             "-movflags", "+faststart",  # so playback starts before the file lands
             mp4], check=True)
        subprocess.run(
            ["ffmpeg", "-v", "error", "-y", "-ss", "0.5", "-i", mp4,
             "-frames:v", "1", "-q:v", "72", poster], check=True)
        built += 1
    w, h, duration = probe(mp4, "width", "height", "duration")
    manifest.append({
        "id": row["id"],
        "src": "/assets/videos/%s.mp4" % row["id"],
        "poster": "/assets/videos/%s-poster.webp" % row["id"],
        "source": row["source"],
        "context": row["context"],
        "duration": round(float(duration), 1),
        "w": int(w), "h": int(h),
        "orientation": "portrait" if int(h) > int(w) else (
            "square" if int(h) == int(w) else "landscape"),
        "bytes": os.path.getsize(mp4),
        "alt": row["alt"],
    })

json.dump(manifest, open("site/src/content/video-manifest.json", "w", encoding="utf-8"), indent=1)
json.dump(manifest, open("_source/video-manifest.json", "w", encoding="utf-8"), indent=1)
print("clips in manifest: %d (newly encoded: %d)" % (len(manifest), built))
