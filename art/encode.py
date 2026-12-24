import glob,os,json,colorsys
from PIL import Image
out='../site/bg1';os.makedirs(out+'/t',exist_ok=True)
for f in glob.glob(out+'/**/*.*',recursive=True):os.remove(f)
FPS=dict(fire=18,bluefire=18,explosion=14,lightning=14,warp=18,lava=10,waves=12,aurora=9,snow=12,shimmer=9,reef=10,ninja=16)
POST=dict(explosion=4,lightning=26,ninja=16,fire=8,bluefire=8)
tones={};tot=0
for k in sorted({os.path.basename(f).rsplit('_',1)[0] for f in glob.glob('raw/*.png')}):
    fs=sorted(glob.glob(f'raw/{k}_*.png'));live=len(fs)>1
    im=[Image.open(f).convert('RGB') for f in fs];p=im[POST.get(k,len(im)//4) if live else 0]
    if live and k!='ninja':im=[i.resize((480,264),Image.LANCZOS) for i in im];p=p.resize((480,264),Image.LANCZOS)
    p.save(f'{out}/{k}.jpg',quality=86,subsampling=0);p.resize((192,106),Image.LANCZOS).save(f'{out}/t/{k}.jpg',quality=84)
    if live:
        kw=dict(lossless=True) if k=='ninja' else dict(quality=68)
        im[0].save(f'{out}/{k}.webp',save_all=True,append_images=im[1:],duration=round(1000/FPS[k]),loop=0,method=4,**kw)
    r,g,b=[x/255 for x in p.resize((1,1),Image.BOX).getpixel((0,0))];h,l,s=colorsys.rgb_to_hls(r,g,b);l=min(l,.26);tones[k]='#%02x%02x%02x'%tuple(round(x*255) for x in colorsys.hls_to_rgb(h,l,s))
    if live:print(k,len(im),os.path.getsize(f'{out}/{k}.webp')//1024,'KB')
json.dump(tones,open('tones.json','w'))
print('total KB',sum(os.path.getsize(f) for f in glob.glob(out+'/**/*.*',recursive=True))//1024,len(tones))
