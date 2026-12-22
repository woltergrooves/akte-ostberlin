# E5: maakt de grondtexturen van het spel uit CC0-foto's van Poly Haven (tools/ui/get-tex.py haalt ze op)
import cv2,numpy as np,os
O=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","..","assets","tex","")
def R(n,s=None): 
    x=cv2.imread(f"{n}.jpg"); return cv2.resize(x,(s,s),interpolation=cv2.INTER_AREA) if s else x
def W(n,x,q): cv2.imwrite(O+n+".webp",x,[cv2.IMWRITE_WEBP_QUALITY,q]); print(n,x.shape,os.path.getsize(O+n+".webp"))
def grade(x,mean,con=1,sat=1):
    f=x.astype(np.float32); g=f.mean(2,keepdims=True); f=g+(f-g)*sat; m=f.mean((0,1)); f=(f-m)*con+np.array(mean[::-1],np.float32); return np.clip(f,0,255).astype(np.uint8)
def ao(x,n,k=.7):
    a=R(n+"_a",x.shape[0]).astype(np.float32)/255; return np.clip(x*(1-k+k*a),0,255).astype(np.uint8)
# rijbaan
s=512; c=ao(R("cobblestone_floor_08_c",s),"cobblestone_floor_08",.8); W("street_c",grade(c,(92,90,86),1.0,.45),76); W("street_n",R("cobblestone_floor_08_n",s),74)
# stoep: mozaiek langs beide kanten, vier granietplaten in het midden (zelfde indeling als de oude getekende textuur)
S=768; m=ao(R("patterned_cobblestone_c",1024),"patterned_cobblestone",.7); mn=R("patterned_cobblestone_n",1024)
m=cv2.resize(m,(S//2,S//2),interpolation=cv2.INTER_AREA); mn=cv2.resize(mn,(S//2,S//2),interpolation=cv2.INTER_AREA); m=np.tile(grade(m,(118,115,107),1.0,.5),(2,2,1)); mn=np.tile(mn,(2,2,1))
g=R("granular_concrete_c",1024); gn=R("granular_concrete_n",1024); rs=np.random.RandomState(4)
x0,x1=int(S*80/256),int(S*177/256); h=S//4
for k in range(4):
    y=k*h; oy,ox=rs.randint(0,1024-h),rs.randint(0,1024-(x1-x0)); t=grade(g[oy:oy+h,ox:ox+x1-x0],[v+rs.randint(-9,9) for v in (158,154,144)],1.15,.5); n=gn[oy:oy+h,ox:ox+x1-x0].copy()
    m[y:y+h,x0:x1]=t; mn[y:y+h,x0:x1]=n
    j=5; m[y+h-j:y+h,x0:x1]=(52,56,60); m[y:y+h,x0:x0+j]=(56,60,64); m[y:y+h,x1-j:x1]=(56,60,64)
    e=6; mn[y:y+e,x0:x1]=(200,215,128); mn[y+h-j-e:y+h-j,x0:x1]=(200,40,128); mn[y:y+h,x0+j:x0+j+e]=(200,128,40); mn[y:y+h,x1-j-e:x1-j]=(200,128,215)
W("walk_c",m,72); W("walk_n",mn,70)
# dakpannen, pleister (alleen reliëf en vlekken rond grijs), hout
s=512; W("roof_c",grade(ao(R("clay_roof_tiles_03_c",s),"clay_roof_tiles_03",.7),(104,70,58),.85,.6),72); W("roof_n",R("clay_roof_tiles_03_n",s),70)
p=cv2.cvtColor(R("grey_plaster_02_c",s),cv2.COLOR_BGR2GRAY).astype(np.float32); lo=cv2.GaussianBlur(np.tile(p,(3,3)),(0,0),90)[s:2*s,s:2*s]; p=np.clip((p-lo*.75-p.mean()*.25)*1.0+128,40,215).astype(np.uint8); W("plaster_d",cv2.merge([p,p,p]),62); W("plaster_n",R("plastered_wall_n",s),66)
W("desk_c",grade(R("walnut_veneer_02_c",768),(98,58,34),1.0,1.5),76); W("boards_c",grade(R("wood_floor_worn_c",s),(128,88,58),1.0,.75),74); W("boards_n",R("wood_floor_worn_n",s),66)
# E7: binnenruimtes en verre plekken (old_linoleum_flooring_01 linoleum_brown terrazzo_tiles floor_tiles_06 rectangular_parquet concrete_floor_worn_001 red_bricks_04 wooden_panels long_white_tiles sparse_grass gravel_floor_02 concrete_pavement_02 asphalt_02)
def T(out,src,s,mean,con,sat,q,k=.6,n=0):
    if not os.path.exists(src+"_c.jpg"): return
    W(out+"_c",grade(ao(R(src+"_c",s),src,k),mean,con,sat),q)
    if n: W(out+"_n",R(src+"_n",n),66)
T("lino","old_linoleum_flooring_01",512,(136,104,70),.55,.6,70)
T("linob","linoleum_brown",256,(116,86,60),1.0,.8,66)
T("terr","terrazzo_tiles",512,(142,132,120),1.05,.5,68)
T("check","floor_tiles_06",512,(112,106,98),.85,.6,72)
T("parq","rectangular_parquet",512,(150,112,68),.9,.9,70)
T("conc","concrete_floor_worn_001",512,(112,108,100),1.5,.7,66)
T("brick","red_bricks_04",512,(128,96,82),.8,.42,72,.7,256)
T("panel","wooden_panels",512,(88,58,38),.9,.75,76,.8,512)
T("wtile","long_white_tiles",512,(206,202,188),.9,.6,72,.7)
T("grass","sparse_grass",512,(92,98,56),1.0,.75,66)
T("gravel","gravel_floor_02",512,(150,142,126),.8,.8,60)
T("pave","concrete_pavement_02",512,(150,146,136),1.1,.6,70,.7,256)
T("asph","asphalt_02",512,(84,84,82),.7,.6,66)
T("hout","walnut_veneer_02",512,(142,104,72),1.15,.75,74)
