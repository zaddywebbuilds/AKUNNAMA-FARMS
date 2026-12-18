"""
Turns the client's original photographs into the responsive WebP files the
website serves, and records each one in src/content/media-manifest.json.

Run from the project root (the folder containing `site/` and `_source/`):

    python site/scripts/build-assets.py

Originals in _source/ are never modified. See site/docs/UPDATING.md.
"""
import os, json, shutil, subprocess
from PIL import Image
POOL='_source/pool'; OUT='site/public/assets'
CAT={
 'cattle':[1,2,3,4,5,6,7,8,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,69,70,71],
 'market':[9,19,20,21,47,48,49,50,51,52,53,54,55,56,57,58,60,61,62,63],
 'goats':[22,23,64,65,66,67,68,72,74,75,76,77,78,79,80,81,82],
 'founder':[12,14,16],'team':[13,17,18],'herd':[15],
 # Sheep photographed at the livestock market, and meat butchered for a customer order.
 'sheep':[83,84],'meat':[85,86,87],
}
WIDTHS=[480,960,1600]
# WebP quality for photographs. At 72 a full-size crop is indistinguishable
# from 80 side by side, and every picture on the site is about a sixth
# smaller, which is a sixth less to pull down on a phone on 3G.
QUALITY=72
os.makedirs(OUT,exist_ok=True)
manifest=[]
for cat,ids in CAT.items():
    d=os.path.join(OUT,cat); os.makedirs(d,exist_ok=True)
    for n,i in enumerate(ids,1):
        src=os.path.join(POOL,'img','i%03d.jpg'%i)
        im=Image.open(src).convert('RGB')
        base='%s-%02d'%(cat[:-1] if cat.endswith('s') else cat, n)
        entry={'id':base,'category':cat,'source':'i%03d.jpg'%i,'w':im.width,'h':im.height,
               'orientation':'portrait' if im.height>im.width else ('square' if im.height==im.width else 'landscape'),
               'srcset':[]}
        for w in WIDTHS:
            if w>im.width and w!=WIDTHS[0]:
                if entry['srcset'] and entry['srcset'][-1]['w']>=im.width: continue
            r=im.copy(); r.thumbnail((w,int(w*3)),Image.LANCZOS)
            fn='%s-%d.webp'%(base,r.width)
            r.save(os.path.join(d,fn),'WEBP',quality=QUALITY,method=6)
            entry['srcset'].append({'w':r.width,'h':r.height,'file':'/assets/%s/%s'%(cat,fn)})
        entry['src']=entry['srcset'][-1]['file']
        manifest.append(entry)
# Stills cut from the farm's own video, for subjects we have no photograph of.
# Each one is upscaled and sharpened, because phone video is only 360px wide.
FRAMES=[('pigs','pig-01','v051',1.0),('pigs','pig-02','v052',5.0),('pigs','pig-03','v053',8.0),
        ('pigs','pig-04','v054',5.0),('pigs','pig-05','v008',5.0),('pigs','pig-06','v009',1.0),
        ('sheep','sheep-03','v055',11.0),('sheep','sheep-04','v056',5.0),
        ('sheep','sheep-05','v056',3.0)]
for cat,base,v,t in FRAMES:
    d=os.path.join(OUT,cat); os.makedirs(d,exist_ok=True)
    tmp='_source/pool/candidates/_%s.png'%base
    subprocess.run(['ffmpeg','-v','error','-ss',str(t),'-i','%s/vid/%s.mp4'%(POOL,v),'-frames:v','1','-vf','scale=iw*2.5:ih*2.5:flags=lanczos,unsharp=5:5:0.6',tmp,'-y'],check=True)
    im=Image.open(tmp).convert('RGB')
    entry={'id':base,'category':cat,'source':v+'.mp4 frame','w':im.width,'h':im.height,
           'orientation':'portrait' if im.height>im.width else 'landscape','srcset':[]}
    for w in WIDTHS:
        if w>im.width and entry['srcset']: continue
        r=im.copy(); r.thumbnail((w,int(w*3)),Image.LANCZOS)
        fn='%s-%d.webp'%(base,r.width); r.save(os.path.join(d,fn),'WEBP',quality=QUALITY,method=6)
        entry['srcset'].append({'w':r.width,'h':r.height,'file':'/assets/%s/%s'%(cat,fn)})
    entry['src']=entry['srcset'][-1]['file']; manifest.append(entry); os.remove(tmp)

# Photographs added after a category was already numbered, so each one names its
# own id rather than taking the next number in that category's sequence.
NAMED=[('team','team-07','i088.jpg')]
for cat,base,src in NAMED:
    d=os.path.join(OUT,cat); os.makedirs(d,exist_ok=True)
    im=Image.open(os.path.join(POOL,'img',src)).convert('RGB')
    entry={'id':base,'category':cat,'source':src,'w':im.width,'h':im.height,
           'orientation':'portrait' if im.height>im.width else ('square' if im.height==im.width else 'landscape'),
           'srcset':[]}
    for w in WIDTHS:
        if w>im.width and entry['srcset'] and entry['srcset'][-1]['w']>=im.width: continue
        r=im.copy(); r.thumbnail((w,int(w*3)),Image.LANCZOS)
        fn='%s-%d.webp'%(base,r.width); r.save(os.path.join(d,fn),'WEBP',quality=QUALITY,method=6)
        entry['srcset'].append({'w':r.width,'h':r.height,'file':'/assets/%s/%s'%(cat,fn)})
    entry['src']=entry['srcset'][-1]['file']; manifest.append(entry)

# ---------------------------------------------------------------------------
# Images that were prepared by hand rather than by the loops above: the brand
# flyer, a goat photograph cropped out of a phone screenshot, one extra market
# photograph, and stills cut from the farm's own video for pigs and for the
# team. Their WebP files live in site/public/assets and are committed with the
# repository, so this file records their manifest entries verbatim.
# ---------------------------------------------------------------------------
extras = json.load(open(os.path.join(os.path.dirname(__file__), 'extra-media.json'), encoding='utf-8'))
for e in extras:
    for s in e['srcset']:
        if not os.path.exists('site/public' + s['file']):
            raise SystemExit('Missing hand-prepared asset: ' + s['file'])
manifest.extend(extras)

# ---------------------------------------------------------------------------
# The illustrated icons. Their originals are PNGs with transparency, which is
# a lossless format: together they came to 396 KB for pictures drawn 36 pixels
# tall, and because the browser met them before the hero image they were
# holding up the first thing a visitor sees. As WebP at twice their drawn size
# the same seven come to about 47 KB.
# ---------------------------------------------------------------------------
ICON_SRC = os.path.join(os.path.dirname(__file__), 'ui-icons')
ICON_HEIGHT = 88
d = os.path.join(OUT, 'ui'); os.makedirs(d, exist_ok=True)
icons = 0
for name in sorted(os.listdir(ICON_SRC)):
    if not name.endswith('.png'):
        continue
    im = Image.open(os.path.join(ICON_SRC, name)).convert('RGBA')
    im.thumbnail((im.width * 4, ICON_HEIGHT), Image.LANCZOS)
    im.save(os.path.join(d, name[:-4] + '.webp'), 'WEBP', quality=84, method=6)
    icons += 1

json.dump(manifest,open('_source/media-manifest.json','w'),indent=1)
shutil.copyfile('_source/media-manifest.json','site/src/content/media-manifest.json')
print('images processed:', len(manifest), '| icons:', icons)
