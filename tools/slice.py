import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
from collections import Counter
def load(path):
    im=Image.open(path).convert('RGBA'); a=np.array(im)
    if (a[...,3]<250).mean()>0.2:
        mask=a[...,3]>10
    else:
        rgb=a[...,:3].reshape(-1,3)
        bg=Counter(map(tuple,rgb[::7])).most_common(1)[0][0]
        mask=np.any(np.abs(a[...,:3].astype(int)-np.array(bg))>12,axis=2)
        a[...,3]=np.where(mask,255,0)
    return a,mask
def comps(path,dil=2,minh=18,maxh=90,minw=10,maxw=110):
    a,mask=load(path)
    lab,n=ndi.label(ndi.binary_dilation(mask,iterations=dil))
    out=[]
    for i,sl in enumerate(ndi.find_objects(lab)):
        y,x=sl; h=y.stop-y.start; w=x.stop-x.start
        if minh<=h<=maxh and minw<=w<=maxw:
            out.append((y.start,x.start,y.stop,x.stop))
    out.sort(key=lambda b:(b[0]//30,b[1]))
    return a,out
def contact(path,outp,scale=2,**kw):
    from PIL import ImageDraw
    a,bs=comps(path,**kw)
    cols=14;cell=(70*scale//1);rows=(len(bs)+cols-1)//cols
    sheet=Image.new('RGBA',(cols*cell,max(1,rows)*cell),(60,60,80,255)); d=ImageDraw.Draw(sheet)
    for k,(y0,x0,y1,x1) in enumerate(bs):
        im=Image.fromarray(a[y0:y1,x0:x1]).resize(((x1-x0)*scale,(y1-y0)*scale),Image.NEAREST)
        cx=(k%cols)*cell;cy=(k//cols)*cell
        sheet.paste(im,(cx,cy),im); d.text((cx+1,cy+1),str(k),fill=(255,255,0,255))
    sheet.save(outp); print(path[-40:],len(bs))
if __name__=='__main__':
    contact(sys.argv[1],sys.argv[2])
