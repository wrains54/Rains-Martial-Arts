# original pixel ninja: 160x88, 48 frames, seamless
import math,random,os
from PIL import Image,ImageDraw
W,H,N=160,88,48;os.makedirs('raw',exist_ok=True);random.seed(4)
def layer(w,seed,lo,hi,col,win=None,gap=0):
    r=random.Random(seed);im=Image.new('RGBA',(w,H));d=ImageDraw.Draw(im);x=0
    while x<w:
        bw=min(r.randint(12,26),w-x);h=r.randint(lo,hi);d.rectangle([x,H-h,x+bw-1,H],fill=col)
        if r.random()<.4 and bw>8:d.line([x+bw//2,H-h-5,x+bw//2,H-h],fill=col)
        if win:
            for yy in range(H-h+4,H,5):
                for xx in range(x+3,x+bw-3,4):
                    if r.random()<.35:d.rectangle([xx,yy,xx+1,yy+1],fill=win)
        x+=bw
    return im
far=layer(160,1,46,62,(47,32,84,255));mid=layer(160,2,36,52,(31,22,62,255),(255,196,92,255))
G=49;ground=Image.new('RGBA',(384,H));d=ImageDraw.Draw(ground)      # pagoda roofs with two gaps
roofs=[(6,170),(204,362)]
for a,b in roofs:
    d.rectangle([a+5,G+6,b-5,H],fill=(58,20,38,255))
    for x in range(a+12,b-12,14):d.rectangle([x,G+10,x+7,H],fill=(255,186,84,255));d.line([x+3,G+10,x+3,H],fill=(58,20,38,255))
    d.rectangle([a,G+1,b,G+5],fill=(150,28,40,255));d.line([a,G,b,G],fill=(222,58,62,255));d.line([a,G+6,b,G+6],fill=(84,14,28,255))
    for x in range(a,b,6):d.line([x,G+1,x,G+5],fill=(106,18,32,255))
    for i in range(5):d.point([(a-i,G-i),(a-i,G-i+1),(b+i,G-i),(b+i,G-i+1)],fill=(222,58,62,255))
sky=Image.new('RGB',(W,H));p=sky.load()
bands=[(16,12,44),(24,16,58),(36,20,72),(56,26,86),(84,34,96),(120,44,98)]
for y in range(H):
    for x in range(W):
        t=y/70*5;i=min(int(t),5);f=t-int(t);j=min(i+(1 if f>.5 and (x+y)%2==0 else 0),5);p[x,y]=bands[j]
d=ImageDraw.Draw(sky)
for _ in range(38):d.point((random.randrange(W),random.randrange(46)),fill=random.choice([(255,255,255),(170,170,220)]))
d.ellipse([112,8,136,32],fill=(255,240,200));d.ellipse([118,13,122,17],fill=(238,216,172));d.ellipse([126,20,131,25],fill=(238,216,172))
def paste(f,l,off):
    w=l.width;o=int(off)%w
    for x in range(-o,W,w):f.alpha_composite(l,(max(x,0),0),(max(-x,0),0)) if x<W and -x<w else None
K=(18,18,26);HI=(52,54,74);RED=(230,40,46);SK=(246,196,150)
px0=34
def leg(d,hx,hy,ph,c):
    a=math.sin(ph)*.95;k=max(0,math.cos(ph))*1.35+.15
    kx,ky=hx+math.sin(a)*6,hy+math.cos(a)*6;fx,fy=kx+math.sin(a-k)*6,ky+math.cos(a-k)*6
    d.line([hx,hy,kx,ky],fill=c,width=3);d.line([kx,ky,fx,fy],fill=c,width=3);d.line([fx,fy+1,fx+2,fy+1],fill=c)
def air(sx):                                                   # jump height at scroll sx
    w=(px0+sx)%384
    for c in (187,373):
        u=(w-c+30)/60
        if 0<u<1:return 4*u*(1-u)*13,u
    if w<19:
        u=(w+384-373+30)/60
        if 0<u<1:return 4*u*(1-u)*13,u
    return 0,None
for i in range(N):
    sx=384*i/N;f=sky.convert('RGBA');paste(f,far,160*i/N*1);paste(f,mid,320*i/N);paste(f,ground,sx)
    d=ImageDraw.Draw(f);h,u=air(sx);ph=2*math.pi*(i/N*6);bob=abs(math.sin(ph))*1.6 if u is None else 0;x,y=px0,G-13-h-bob
    for s in range(2):                                          # headband tails
        pts=[(x+3-j*3,y-16+s*2+math.sin(2*math.pi*(i/N*8)-j*.9+s)*min(j,4)*.7+j*.3) for j in range(7)];d.line(pts,fill=RED if s==0 else (160,20,30),width=2)
    if u is None:leg(d,x,y,ph+math.pi,HI)
    else:d.line([x,y,x-7,y+3],fill=HI,width=3);d.line([x-7,y+3,x-11,y+1],fill=HI,width=3)
    d.line([x+2,y-9,x-9,y-17],fill=(150,156,176),width=1);d.line([x-7,y-16,x-10,y-18],fill=(190,140,60),width=2)   # sword
    d.line([x,y,x+3,y-9],fill=K,width=7);d.line([x-3,y-1,x+4,y-1],fill=RED,width=2)
    a=math.sin(ph)*1.1
    if u is None:
        leg(d,x,y,ph,K);ex,ey=x+3+math.sin(a)*5,y-8+math.cos(a)*5;d.line([x+3,y-8,ex,ey],fill=HI,width=3);d.line([ex,ey,ex+5,ey-2],fill=HI,width=3)
    else:d.line([x,y,x+7,y+1],fill=K,width=3);d.line([x+7,y+1,x+6,y+7],fill=K,width=3);d.line([x+3,y-8,x+10,y-12],fill=HI,width=3)
    X,Y=round(x),round(y);d.ellipse([X,Y-20,X+9,Y-10],fill=K);d.rectangle([X+4,Y-16,X+9,Y-14],fill=SK);d.point([(X+7,Y-15),(X+7,Y-16)],fill=(0,0,0));d.line([X,Y-18,X+9,Y-18],fill=RED,width=2)
    f.convert('RGB').resize((W*3,H*3),Image.NEAREST).save(f'raw/ninja_{i:03d}.png')
