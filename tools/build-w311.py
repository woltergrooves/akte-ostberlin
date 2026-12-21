# E5: Wartburg 311 (1956–65; 4300 × 1570 × 1450 mm, radstand 2450) als lichte .glb: assets/models/wartburg311.glb
# Voorkant = +x, wielen op y = 0, zelfde opbouw als de andere auto's (materiaal „paint“ + vertexkleuren, knopen PlateF/PlateR).
import numpy as np, json, struct, os, math
P=[];C=[]            # driehoeken van de lak
Q=[];D=[]            # de rest (glas, chroom, banden)
lin=lambda h:[((h>>s&255)/255)**2.2 for s in (16,8,0)]
WHITE=[1,1,1]; GLASS=lin(0x2b353b); CHROME=lin(0xc9c8c2); TYRE=lin(0x1b1b1a); BLACK=lin(0x121211); LAMP=lin(0xf2ecd2); RED=lin(0x9a1f16); CREAM=lin(0xe9e2cc)
def tri(a,b,c,col,paint=False): (P if paint else Q).append([a,b,c]); (C if paint else D).append([col]*3)
def quad(a,b,c,d,col,paint=False): tri(a,b,c,col,paint); tri(a,c,d,col,paint)
def loft(rings,colf,close=(True,True)):
    n=len(rings[0])
    for i in range(len(rings)-1):
        for k in range(n-1):
            a,b,c,d=rings[i][k],rings[i][k+1],rings[i+1][k+1],rings[i+1][k]; col=colf(i,k); quad(a,b,c,d,col,col is WHITE)
    for e,on in ((0,close[0]),(-1,close[1])):
        if not on: continue
        r=rings[e]; m=np.mean(r,0)
        for k in range(n-1): (tri(m,r[k+1],r[k],WHITE,True) if e==0 else tri(m,r[k],r[k+1],WHITE,True))
def sup(t,e): c,s=math.cos(t),math.sin(t); return math.copysign(abs(c)**(2/e),c),math.copysign(abs(s)**(2/e),s)
# romp
ST=[(2.15,.50,.63,.44),(2.11,.63,.73,.36),(2.0,.71,.82,.30),(1.75,.755,.885,.26),(1.4,.775,.92,.25),(1.0,.785,.94,.25),(.3,.785,.955,.25),(-.5,.785,.965,.25),(-1.0,.785,.965,.25),(-1.45,.775,.945,.25),(-1.8,.74,.88,.28),(-2.03,.68,.78,.34),(-2.12,.60,.69,.40),(-2.15,.5,.6,.45)]
N=14; rings=[]
for x,w,t,b in ST:
    r=[]
    for k in range(N+1):
        a=-math.pi/2+2*math.pi*k/N; u,v=sup(a,3.3); r.append(np.array([x,(t+b)/2+v*(t-b)/2,u*w]))
    rings.append(r)
loft(rings,lambda i,k:WHITE)
# kap: ramen en stijlen
CA=[(1.10,.90,.60),(.98,1.0,.665),(.62,1.33,.62),(.50,1.385,.60),(.25,1.43,.585),(-.25,1.45,.58),(-.32,1.45,.58),(-.80,1.43,.58),(-.98,1.38,.585),(-1.12,1.31,.60),(-1.42,1.02,.63),(-1.56,.90,.56)]
rings=[]
for x,t,w in CA:
    pr=[(.84,.735),(1.0,.715),(1.31,.645),(1.385,.585),(1.43,.42),(1.45,.2),(1.45,0)]; half=[]
    for y,z in pr: yy=min(y,t); half.append((yy,min(z,w+ (.03 if y<1.05 else 0)) if y<=t+1e-6 else z*(.96 if y-t<.06 else .94)))
    ys=[np.array([x,y,z]) for y,z in half]+[np.array([x,y,-z]) for y,z in half[-2::-1]]; rings.append(ys)
def cab(i,k):
    m=len(rings[0])-1; kk=min(k,m-1-k)
    if kk==1: return GLASS if i in (2,3,4,6,7) else WHITE
    if i in (1,9) and kk>=2: return GLASS
    return WHITE
loft([r[::-1] for r in rings],lambda i,k:cab(i,k),(True,True))
def disc(c,r,ax,col,n=16,r0=0):
    for k in range(n):
        a,b=2*math.pi*k/n,2*math.pi*(k+1)/n
        def p(t,rr):
            d=[0,math.sin(t)*rr,math.cos(t)*rr] if ax[0] else [math.cos(t)*rr,math.sin(t)*rr,0]; return np.array(c)+np.array(d)
        s=(ax[0] or ax[2]); A,B=(a,b) if (s>0)==(ax[2]!=0) else (b,a)
        if r0: quad(p(A,r0),p(A,r),p(B,r),p(B,r0),col)
        else: tri(np.array(c),p(A,r),p(B,r),col)
def tube(c,r,z0,z1,col,n=16):
    for k in range(n):
        a,b=2*math.pi*k/n,2*math.pi*(k+1)/n; p=lambda t,z:np.array([c[0]+math.cos(t)*r,c[1]+math.sin(t)*r,z]); quad(p(a,z0),p(b,z0),p(b,z1),p(a,z1),col)
def bx(x0,x1,y0,y1,z0,z1,col):
    v=lambda i,j,k:np.array([(x0,x1)[i],(y0,y1)[j],(z0,z1)[k]])
    for f in (((1,0,0),(1,1,0),(1,1,1),(1,0,1)),((0,0,1),(0,1,1),(0,1,0),(0,0,0)),((0,1,0),(0,1,1),(1,1,1),(1,1,0)),((0,0,1),(0,0,0),(1,0,0),(1,0,1)),((0,0,1),(1,0,1),(1,1,1),(0,1,1)),((1,0,0),(0,0,0),(0,1,0),(1,1,0))): quad(*[v(*q) for q in f],col)
for sx in (1.25,-1.2):
    for sz in (1,-1):
        disc((sx,.37,.787*sz),.40,(0,0,sz),BLACK); tube((sx,.325),.325,*( (.60,.80) if sz>0 else (-.80,-.60)),TYRE); disc((sx,.325,.80*sz),.325,(0,0,sz),TYRE); disc((sx,.325,.806*sz),.215,(0,0,sz),CREAM); disc((sx,.325,.812*sz),.12,(0,0,sz),CHROME)
def ball(c,r,col,n=8):
    for i in range(n):
        for j in range(n):
            f=lambda i,j:np.array(c)+r*np.array([math.cos(math.pi*(i/n-.5)),math.sin(math.pi*(i/n-.5))*math.cos(2*math.pi*j/n),math.sin(math.pi*(i/n-.5))*math.sin(2*math.pi*j/n)]) if False else np.array(c)+r*np.array([math.sin(math.pi/2*i/n)*0+math.cos(math.pi/2*(1-i/n))*0+math.sin(math.pi/2*(1-i/n)),math.cos(math.pi/2*(1-i/n))*math.cos(2*math.pi*j/n),math.cos(math.pi/2*(1-i/n))*math.sin(2*math.pi*j/n)])
            quad(f(i,j),f(i+1,j),f(i+1,j+1),f(i,j+1),col)
for sz in (1,-1):
    ball((2.045,.70,.56*sz),.115,LAMP); disc((2.05,.70,.56*sz),.135,(1,0,0),CHROME,16,.105); bx(-2.16,-2.09,.62,.74,.52*sz-.05,.52*sz+.05,RED)
    bx(-1.75,1.72,.735,.755,.784*sz-.012,.784*sz+.012,CHROME)
for y in (.50,.56,.62): bx(2.10,2.165,y-.012,y+.012,-.36,.36,CHROME)
bx(2.145,2.158,.475,.645,-.38,.38,BLACK)
for x0,x1 in ((2.16,2.24),(-2.24,-2.14)): bx(x0,x1,.36,.46,-.74,.74,CHROME)
bx(2.07,2.18,.36,.46,.68,.76,CHROME); bx(2.07,2.18,.36,.46,-.76,-.68,CHROME)
def norm(T): T=np.array(T,np.float32); n=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]); n/=np.maximum(1e-9,np.linalg.norm(n,axis=1,keepdims=True)); return T.reshape(-1,3),np.repeat(n,3,0).astype(np.float32)
buf=b"";views=[];acc=[]
def add(a,typ="VEC3"):
    global buf; a=np.asarray(a,np.float32); views.append({"buffer":0,"byteOffset":len(buf),"byteLength":a.nbytes,"target":34962}); d={"bufferView":len(views)-1,"componentType":5126,"count":len(a),"type":typ}
    if typ=="VEC3": d["min"]=a.min(0).tolist(); d["max"]=a.max(0).tolist()
    acc.append(d); buf+=a.tobytes(); return len(acc)-1
def prim(T,Cc,m=None):
    p,n=norm(T); d={"attributes":{"POSITION":add(p),"NORMAL":add(n),"COLOR_0":add(np.array(Cc).reshape(-1,3))}}
    if m is not None: d["material"]=m
    return d
body=[prim(P,C,0),prim(Q,D)]
def plate(x,y,s):
    global Q,D; Q,D=[],[]; bx(-.006,.006,-.055,.055,-.24,.24,WHITE); return {"primitives":[prim(Q,D)]}
nb=(len(P),len(np.array(D)))
meshes=[{"primitives":body},plate(0,0,1),plate(0,0,-1)]
g={"asset":{"version":"2.0","generator":"build-w311.py"},"scene":0,"scenes":[{"nodes":[0]}],"nodes":[{"name":"wartburg311","children":[1,2,3]},{"name":"Body","mesh":0},{"name":"PlateF","mesh":1,"translation":[2.246,.32,0]},{"name":"PlateR","mesh":2,"translation":[-2.17,.52,0]}],"materials":[{"name":"paint"}],"meshes":meshes,"accessors":acc,"bufferViews":views,"buffers":[{"byteLength":len(buf)}]}
j=json.dumps(g).encode(); j+=b" "*(-len(j)%4); out=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","assets","models","wartburg311.glb")
open(out,"wb").write(struct.pack("<4sII",b"glTF",2,28+len(j)+len(buf))+struct.pack("<I4s",len(j),b"JSON")+j+struct.pack("<I4s",len(buf),b"BIN\0")+buf); print("wartburg311",len(P),"lak",os.path.getsize(out)//1024,"kB")
