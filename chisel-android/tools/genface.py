import math, random
from PIL import Image, ImageDraw, ImageFilter
W,H=480,640
FR=90
frames=bytearray()
def frame(i):
    random.seed(7)
    img=Image.new('RGB',(W,H))
    d=ImageDraw.Draw(img)
    for y in range(H):
        t=y/H
        d.line([(0,y),(W,y)],fill=(int(52+22*t),int(50+20*t),int(56+18*t)))
    bob=int(round(math.sin(i/9.0)*1.5))
    cx,cy=240,300+bob
    fw,fh=212,268  # face width 212/480=0.44 fill
    skin=(196,150,120); skinD=(172,126,98); skinL=(212,168,138)
    # neck & shoulders
    d.polygon([(cx-46,cy+fh//2-30),(cx+46,cy+fh//2-30),(cx+58,H),(cx-58,H)],fill=skinD)
    d.ellipse([40,H-150,W-40,H+120],fill=(38,38,44))
    # ears
    d.ellipse([cx-fw//2-16,cy-30,cx-fw//2+14,cy+42],fill=skinD)
    d.ellipse([cx+fw//2-14,cy-30,cx+fw//2+16,cy+42],fill=skinD)
    # face
    d.ellipse([cx-fw//2,cy-fh//2,cx+fw//2,cy+fh//2],fill=skin)
    # soft shading right side
    shade=Image.new('L',(W,H),0); sd=ImageDraw.Draw(shade)
    sd.ellipse([cx+10,cy-fh//2,cx+fw//2,cy+fh//2],fill=46)
    shade=shade.filter(ImageFilter.GaussianBlur(30))
    img=Image.composite(Image.new('RGB',(W,H),skinD),img,shade); d=ImageDraw.Draw(img)
    # hair
    d.pieslice([cx-fw//2-6,cy-fh//2-26,cx+fw//2+6,cy+fh//2-60],180,360,fill=(44,32,26))
    # brows (level)
    by=cy-58
    d.arc([cx-82,by-12,cx-22,by+12],180,340,fill=(60,44,34),width=7)
    d.arc([cx+22,by-12,cx+82,by+12],200,360,fill=(60,44,34),width=7)
    # eyes (exactly level)
    ey=cy-30
    blink=1.0 if (i%45)<40 else 0.25
    for ex in (cx-52,cx+52):
        d.ellipse([ex-24,ey-12*blink,ex+24,ey+12*blink],fill=(238,234,228))
        if blink>0.5:
            d.ellipse([ex-9,ey-9,ex+9,ey+9],fill=(84,58,40))
            d.ellipse([ex-4,ey-4,ex+4,ey+4],fill=(22,16,12))
        d.arc([ex-24,ey-14,ex+24,ey+14],180,360,fill=(120,88,66),width=3)
    # nose
    d.line([(cx,cy-16),(cx-6,cy+38)],fill=skinD,width=4)
    d.arc([cx-16,cy+30,cx+2,cy+50],300,80,fill=skinD,width=4)
    d.arc([cx-2,cy+30,cx+16,cy+50],100,240,fill=skinD,width=4)
    # lips
    ly=cy+84
    d.ellipse([cx-34,ly-10,cx+34,ly+12],fill=(158,92,84))
    d.line([(cx-32,ly),(cx+32,ly)],fill=(120,64,58),width=3)
    # subtle noise
    px=img.load()
    for _ in range(900):
        x=random.randrange(W); y=random.randrange(H)
        r,g,b=px[x,y]; n=random.randrange(-5,6)
        px[x,y]=(max(0,min(255,r+n)),max(0,min(255,g+n)),max(0,min(255,b+n)))
    return img.convert('YCbCr')
def yuv(img):
    w,h=img.size; ys=img.tobytes()
    # PIL YCbCr toplanar I420
    y=[];cb=[];cr=[]
    data=img.load()
    out_y=bytearray();out_u=bytearray();out_v=bytearray()
    for yy in range(h):
        for xx in range(w):
            Y,Cb,Cr=data[xx,yy];out_y.append(Y)
            if yy%2==0 and xx%2==0: out_u.append(Cb);out_v.append(Cr)
    return bytes(out_y)+bytes(out_u)+bytes(out_v)
hdr=f'YUV4MPEG2 W{W} H{H} F30:1 Ip A1:1 C420jpeg\n'.encode()
buf=bytearray(hdr)
for i in range(FR):
    buf+=b'FRAME\n'+yuv(frame(i))
open('/tmp/face2.y4m','wb').write(bytes(buf))
print('wrote',len(buf))
