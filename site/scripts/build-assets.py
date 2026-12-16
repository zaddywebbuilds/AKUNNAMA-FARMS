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
}
WIDTHS=[480,960,1600]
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
            r.save(os.path.join(d,fn),'WEBP',quality=80,method=6)
            entry['srcset'].append({'w':r.width,'h':r.height,'file':'/assets/%s/%s'%(cat,fn)})
        entry['src']=entry['srcset'][-1]['file']
        manifest.append(entry)
# pigs from video frames
d=os.path.join(OUT,'pigs'); os.makedirs(d,exist_ok=True)
PIGF=[('pig-01','v051',1.0),('pig-02','v052',5.0),('pig-03','v053',8.0),('pig-04','v054',5.0),('pig-05','v008',5.0),('pig-06','v009',1.0)]
for base,v,t in PIGF:
    tmp='_source/pool/candidates/_%s.png'%base
    subprocess.run(['ffmpeg','-v','error','-ss',str(t),'-i','%s/vid/%s.mp4'%(POOL,v),'-frames:v','1','-vf','scale=iw*2.5:ih*2.5:flags=lanczos,unsharp=5:5:0.6',tmp,'-y'],check=True)
    im=Image.open(tmp).convert('RGB')
    entry={'id':base,'category':'pigs','source':v+'.mp4 frame','w':im.width,'h':im.height,
           'orientation':'portrait' if im.height>im.width else 'landscape','srcset':[]}
    for w in WIDTHS:
        if w>im.width and entry['srcset']: continue
        r=im.copy(); r.thumbnail((w,int(w*3)),Image.LANCZOS)
        fn='%s-%d.webp'%(base,r.width); r.save(os.path.join(d,fn),'WEBP',quality=80,method=6)
        entry['srcset'].append({'w':r.width,'h':r.height,'file':'/assets/pigs/%s'%fn})
    entry['src']=entry['srcset'][-1]['file']; manifest.append(entry); os.remove(tmp)
json.dump(manifest,open('_source/media-manifest.json','w'),indent=1)
print('images processed:',len(manifest))
