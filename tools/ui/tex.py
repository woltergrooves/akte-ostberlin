# tekent de losse texturen: wijzerplaat, plattegrond, etiket
from PIL import Image,ImageDraw,ImageFont,ImageFilter
import math,random,glob
random.seed(4)
F="/tmp/fonts/"; 
def font(n,s):
    from fontTools.ttLib import TTFont; import os
    p=f"/tmp/bl/{n}.ttf"
    if not os.path.exists(p): t=TTFont(glob.glob(f"/tmp/fonts/node_modules/@fontsource/{n.split('|')[0]}/files/{n.split('|')[0]}-latin-{n.split('|')[1]}-normal.woff2")[0]); t.flavor=None; t.save(p)
    return ImageFont.truetype(p,s)
# wijzerplaat
S=1024; d=Image.new("RGB",(S,S),(226,218,196)); g=ImageDraw.Draw(d); c=S/2
for i in range(60):
    a=math.radians(i*6); r0=.44*S if i%5 else .40*S; r1=.465*S; w=4 if i%5 else 14
    g.line([(c+math.sin(a)*r0,c-math.cos(a)*r0),(c+math.sin(a)*r1,c-math.cos(a)*r1)],fill=(40,36,30),width=w)
f=font("oswald|500",104)
for h in range(1,13):
    a=math.radians(h*30); g.text((c+math.sin(a)*.325*S,c-math.cos(a)*.325*S),str(h),font=f,fill=(38,34,28),anchor="mm")
g.text((c,c+.13*S),"17 RUBIS",font=font("oswald|400",34),fill=(90,80,64),anchor="mm")
g.ellipse([c-.47*S,c-.47*S,c+.47*S,c+.47*S],outline=(120,108,88),width=3); d.save("dial.png")
# plattegrond (vrij getekend, geen echte kaart)
W,H=1200,900; m=Image.new("RGB",(W,H),(233,224,196)); g=ImageDraw.Draw(m)
def rot(x,y,a=math.radians(-17)): x-=W/2;y-=H/2; return (W/2+x*math.cos(a)-y*math.sin(a),H/2+x*math.sin(a)+y*math.cos(a))
xs=list(range(-300,1600,118)); ys=list(range(-300,1300,92))
for i,x in enumerate(xs[:-1]):
    for j,y in enumerate(ys[:-1]):
        col=(205,150,116) if random.random()<.75 else (214,176,136)
        if (i,j) in ((7,6),(8,6),(4,9),(11,4)): col=(166,184,128)
        p=13; q=[rot(*v) for v in [(x+p,y+p),(xs[i+1]-p,y+p),(xs[i+1]-p,ys[j+1]-p),(x+p,ys[j+1]-p)]]; g.polygon(q,fill=col,outline=(140,100,74))
for k in (3,9): x=xs[k]; g.line([rot(x,-400),rot(x,1400)],fill=(236,196,92),width=30); 
g.line([rot(-400,ys[7]),rot(1700,ys[7]+260)],fill=(236,196,92),width=30); g.line([rot(-400,ys[4]),rot(1700,ys[4]-160)],fill=(120,124,132),width=9)
for k in range(0,60): 
    a=rot(-400+k*40,ys[4]-k*3); g.line([a,(a[0]+4,a[1]+16)],fill=(120,124,132),width=4)
g.line([(0,40),(330,120),(420,300),(260,520),(300,900)],fill=(190,40,34),width=13)
m.save("map.png")
# etiket
e=Image.new("RGB",(900,520),(236,228,204)); g=ImageDraw.Draw(e); g.rectangle([26,26,874,494],outline=(60,54,44),width=5); g.rectangle([42,42,858,478],outline=(60,54,44),width=2)
g.text((450,170),"DIENSTBUCH",font=font("oswald|500",128),fill=(44,38,32),anchor="mm")
for y in (300,390): g.line([(110,y),(790,y)],fill=(110,100,84),width=3)
e.save("label.png")
t=Image.new("RGB",(600,300),(214,190,140)); g=ImageDraw.Draw(t); g.text((340,150),"DIENST",font=font("oswald|500",120),fill=(60,44,26),anchor="mm"); t.save("tag.png")
