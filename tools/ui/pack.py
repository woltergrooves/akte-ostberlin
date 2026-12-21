from PIL import Image,ImageChops,ImageOps,ImageEnhance
import os
O="/home/claude/akte-ostberlin/assets/ui/ding/"; os.makedirs(O,exist_ok=True)
def crop(n):
    x=Image.open(f"out/{n}.png").convert("RGBA"); a=x.split()[3].point(lambda v:255 if v>6 else 0); return x.crop(a.getbbox())
def out(x,n,w,q=86): h=round(x.height*w/x.width); x.resize((w,h),Image.LANCZOS).save(O+n+".webp",quality=q,method=6); print(n,(w,h),os.path.getsize(O+n+".webp"))
for n,w in (("book",300),("map",330),("key",250),("watch",300),("cal",270),("sb1",132),("sb2",132),("star",54),("pclip",66)): out(crop(n),n,w)
c=Image.open("out/clip.png").convert("RGBA"); print(c.size,c.getbbox()); c.save("/tmp/bl/clipfull.png")
l=Image.open("Leather030/Leather030_1K-JPG_Color.jpg").convert("RGB").resize((384,384),Image.LANCZOS); l=ImageOps.colorize(ImageOps.autocontrast(l.convert("L"),cutoff=1),(38,9,8),(112,36,30)); l.save(O+"leather.webp",quality=70); 
from PIL import ImageDraw,ImageFilter
c=Image.open("/tmp/bl/clipfull.png").convert("RGBA")
# merknaam op de klem weg: strook van eronder erover, licht vervaagd
p=c.crop((372,268,526,300)).filter(ImageFilter.GaussianBlur(2)).resize((160,38)); m=Image.new("L",p.size,0); ImageDraw.Draw(m).rectangle([5,5,154,32],fill=255); c.paste(p,(370,228),m.filter(ImageFilter.GaussianBlur(3)))
P=[(402,135),(412,92),(430,70),(450,64),(470,70),(490,92),(500,135),(548,143),(648,200),(656,245),(645,254),(562,258),(562,264),(640,266),(700,280),(738,322),(738,338),(163,338),(163,318),(205,278),(262,266),(338,264),(338,256),(252,252),(246,205),(352,143)]
M=Image.new("L",(1800,1800),0); ImageDraw.Draw(M).polygon([(x*2,y*2) for x,y in P],fill=255); M=M.resize((900,900),Image.LANCZOS)
M=ImageChops.multiply(M,c.split()[3]); k=c.copy(); k.putalpha(M); k=k.crop((150,58,750,345)); out(k,"clip",420)
b=c.crop((120,420,820,860)).convert("RGB").resize((512,322)); t=Image.new("RGB",(512,644)); t.paste(b,(0,0)); t.paste(ImageOps.flip(b),(0,322)); t.save(O+"board.webp",quality=68); print(os.path.getsize(O+"board.webp"))
