import json, os, slice as s
from PIL import Image
import numpy as np
U="/mnt/user-data/uploads/Custom___Edited_-_Super_Smash_Bros__Customs_-_"
OUT="/tmp/proj/www/sprites"
D={}
kw0={}
CH=[
 ("mario","Mario","01_Mario_-_Mario__1_.png",kw0,dict(idle=[4,5],run=[16,17,18,19,20,21],jump=[37,38],attack=[25,26,27]),False,"melee"),
 ("luigi","Luigi","09_Luigi_-_Luigi__1_.png",dict(minh=14,minw=8,maxh=110,maxw=130),dict(idle=[2,3,4],run=[26,27,28],jump=[26],attack=[22,23]),False,"melee"),
 ("link","Link","03_Link_-_Link__Skyward_Sword_.png",dict(minh=14,minw=8,maxh=110,maxw=130),dict(idle=[0,1,2,3],run=[24,25,26,27,28,29],jump=[24],attack=[19,20,21,22,23]),False,"melee"),
 ("samus","Samus","04_Samus_-_Samus__Mega_Man_Zero-Style_.gif",dict(minh=14,minw=8,maxh=110,maxw=130),dict(idle=[2,3],run=[23,25,26,27],jump=[8],attack=[23]),False,"ranged"),
 ("megaman","Mega Man","46_Mega_Man_-_Mega_Man.png",kw0,dict(idle=[1,2],run=[14,15,16,17,18,19,20,21],jump=[8,9],attack=[40,41,42]),False,"ranged"),
 ("fox","Fox","07_Fox_-_Fox_McCloud__Mega_Man_Zero-Style_.png",dict(minh=10,minw=8,maxh=110,maxw=130,dil=1),dict(idle=[1,2],run=[6,7,8],jump=[7],attack=[0]),False,"melee"),
 ("mewtwo","Mewtwo","24_Mewtwo_-_Mewtwo__1_.png",dict(minh=14,minw=8,maxh=110,maxw=130),dict(idle=[0,1,2,3],run=[28,29,30,31],jump=[40,41],attack=[44,45]),False,"ranged"),
 ("masterhand","Master Hand","Enemies___Bosses_-_Master_Hand__Kirby_s_Adventure-Style_.png",dict(minh=20,maxh=80,maxw=80),dict(idle=[0,3,8],run=[0,3,8],jump=[0],attack=[6,7]),False,"melee"),
]
chars=[]
for cid,name,f,kw,anims,flip,kind in CH:
    a,bs=s.comps(U+f,**kw)
    os.makedirs(f"{OUT}/{cid}",exist_ok=True)
    d={}
    for an,idxs in anims.items():
        d[an]=[]
        for i in idxs:
            y0,x0,y1,x1=bs[i]
            fn=f"{an}_{i}.png"; p=f"{OUT}/{cid}/{fn}"
            if not os.path.exists(p):
                Image.fromarray(a[y0:y1,x0:x1]).save(p)
            d[an].append(f"sprites/{cid}/{fn}")
    hs=[bs[i][2]-bs[i][0] for i in anims["idle"]]
    chars.append(dict(id=cid,name=name,anims=d,idleH=int(np.median(hs)),flip=flip,kind=kind,
                      hp=140 if cid=="masterhand" else 100,dmg=14 if cid=="masterhand" else 8,
                      speed=3.2 if cid not in("masterhand",) else 2.6,
                      height=130 if cid=="masterhand" else 84))
json.dump(chars,open("/tmp/proj/www/characters.json","w"),indent=1,ensure_ascii=False)
print(len(chars),"personajes")
