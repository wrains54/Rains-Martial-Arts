import glob,sys
from PIL import Image,ImageDraw
ks=sorted({f.split('/')[1].rsplit('_',1)[0] for f in glob.glob('raw/*.png')})
if len(sys.argv)>1: ks=sys.argv[1].split(',')
c=5;w,h=320,176;W=Image.new('RGB',(c*(w+8),((len(ks)+c-1)//c)*(h+24)),'white');d=ImageDraw.Draw(W)
for i,k in enumerate(ks):
    f=sorted(glob.glob(f'raw/{k}_*.png'));m=Image.open(f[len(f)//5 if len(f)>1 else 0]).convert('RGB').resize((w,h),Image.LANCZOS);x,y=(i%c)*(w+8),(i//c)*(h+24);W.paste(m,(x,y+18));d.text((x+3,y+3),k,fill='black')
W.save('/tmp/art.png')
