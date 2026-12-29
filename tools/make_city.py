import random,math
from PIL import Image,ImageDraw,ImageFilter,ImageChops
import numpy as np
W,H=2400,1500
def mix(a,b,t): return tuple(int(a[k]*(1-t)+b[k]*t) for k in range(3))
PAL={'night':dict(top=(7,5,20),hz=(120,18,96),far=(38,16,66),near=(9,7,22),s=[(255,46,136),(34,226,240),(255,196,72)],win=(255,206,140)),
'acid':dict(top=(3,11,12),hz=(18,104,74),far=(12,44,44),near=(4,12,14),s=[(182,255,60),(38,232,190),(255,240,150)],win=(214,255,170)),
'ember':dict(top=(14,6,8),hz=(158,54,22),far=(62,22,26),near=(16,7,9),s=[(255,122,40),(255,58,74),(120,214,255)],win=(255,214,150))}
for name,p in PAL.items():
    random.seed(35);hor=int(H*.72)
    im=Image.new('RGB',(W,H));d=ImageDraw.Draw(im)
    for y in range(hor): d.line([(0,y),(W,y)],fill=mix(p['top'],p['hz'],(y/hor)**2.6))
    glow=Image.new('RGB',(W,H));g=ImageDraw.Draw(glow)
    for L in range(5):
        c=mix(p['far'],p['near'],L/4);x=-40
        while x<W:
            bw=random.randint(46,120)+L*22;edge=abs((x+bw/2)/W-.5)*2
            bh=int((random.randint(150,420)+L*24)*(.55+.95*edge)*(1.25-L*.08)) 
            t=hor-bh;d.rectangle([x,t,x+bw,hor],fill=c)
            k=random.random()
            if k<.3: d.rectangle([x+bw*.2,t-34,x+bw*.7,t],fill=c)
            elif k<.5: d.polygon([(x,t),(x+bw,t),(x+bw,t-50)],fill=c)
            if k>.7:
                d.line([(x+bw//2,t),(x+bw//2,t-90)],fill=c,width=4);g.ellipse([x+bw//2-4,t-96,x+bw//2+4,t-88],fill=p['s'][0])
            if L>0:
                st=9+L*2;dens=random.choice([.08,.16,.3])
                for wy in range(t+16,hor-8,st+7):
                    if random.random()<.12: 
                        d.line([(x+8,wy),(x+bw-8,wy)],fill=mix(c,p['s'][1],.35),width=2);continue
                    for wx in range(x+9,x+bw-10,st+3):
                        if random.random()<dens: d.rectangle([wx,wy,wx+st-5,wy+st-4],fill=mix(c,random.choice([p['win']]*4+p['s']),random.uniform(.25,.75)))
            if L>=2 and random.random()<.34:
                s=random.choice(p['s']);sx=x+random.randint(8,max(9,bw-30));sy=t+random.randint(30,110);sh=random.randint(90,190)
                g.rounded_rectangle([sx,sy,sx+22,sy+sh],4,outline=s,width=3)
                for q in range(sy+12,sy+sh-12,20):
                    r=random.random()
                    if r<.4:g.line([(sx+6,q),(sx+16,q)],fill=s,width=3);g.line([(sx+11,q),(sx+11,q+10)],fill=s,width=3)
                    elif r<.7:g.rectangle([sx+6,q,sx+16,q+9],outline=s,width=3)
                    else:g.line([(sx+6,q+9),(sx+11,q),(sx+16,q+9)],fill=s,width=3)
            x+=bw+random.randint(-6,16)
        if L<4:
            fog=Image.new('RGB',(W,H),p['hz']);m=Image.new('L',(W,H));md=ImageDraw.Draw(m)
            for y in range(hor-420,hor): md.line([(0,y),(W,y)],fill=int(70*((y-hor+420)/420)**1.6))
            im=Image.composite(fog,im,m);d=ImageDraw.Draw(im)
    # flying traffic: thin light trails
    for i in range(3):
        y=hor-430+i*70
        for _ in range(26):
            x=random.randint(0,W);l=random.randint(10,60);yy=y+math.sin(x/300+i)*18
            g.line([(x,yy),(x+l,yy-1)],fill=p['s'][i%2],width=2)
    def add(a,b): return ImageChops.add(a,b)
    im=add(add(add(im,glow),glow.filter(ImageFilter.GaussianBlur(10))),glow.filter(ImageFilter.GaussianBlur(40)).point(lambda v:min(255,int(v*2))))
    # wet ground reflection
    top=im.crop((0,2*hor-H,W,hor)).transpose(Image.FLIP_TOP_BOTTOM)
    a=np.asarray(top.resize((W,H-hor)).filter(ImageFilter.GaussianBlur(3))).astype(float)
    out=np.zeros_like(a);rng=np.random.default_rng(3)
    for y in range(a.shape[0]): out[y]=np.roll(a[y],int((3+y*.05)*math.sin(y*.55)+rng.integers(-3,4)),axis=0)
    fade=np.linspace(.8,.25,a.shape[0])[:,None,None]
    out=out*fade+np.array(p['near'])*(1-fade)*.8
    im.paste(Image.fromarray(out.clip(0,255).astype('uint8')).filter(ImageFilter.BoxBlur(1)),(0,hor))
    r=Image.new('L',(W,H));rd=ImageDraw.Draw(r)
    for _ in range(900):
        x=random.randint(0,W);y=random.randint(-50,H);l=random.randint(18,70);rd.line([(x,y),(x-l*.16,y+l)],fill=random.randint(14,48))
    im=add(im,Image.merge('RGB',[r]*3))
    im.save(f'src/images/city-{name}.webp',quality=70,method=6)
