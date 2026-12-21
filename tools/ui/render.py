import sys; sys.path.insert(0,"/tmp/bl"); from lib import *
want=sys.argv[1:]
def w(n): return not want or n in want
steel=lambda: mat("steel",(.62,.6,.56),.28,1); brass=lambda: mat("brass",(.78,.55,.24),.32,1)
if w("book"):
    reset(480,600); key(e=330); 
    lea=pbr("Leather030",tint=(1.9,.55,.42),rough=.45,scale=2,box=True,bump=1.2); pap=mat("p",(.82,.76,.62),.9)
    objs=[box(2.0,2.8,.05,lea,.025,loc=(0,0,.19)),box(2.0,2.8,.05,lea,.025,loc=(0,0,-.19)),box(.05,2.8,.42,lea,.024,loc=(-1.0,0,0)),box(1.9,2.66,.33,pap,.01,loc=(-.02,0,0))]
    for i in range(9): objs.append(box(1.905,2.665,.006,mat("e",(.6,.54,.42),.9),0,loc=(-.02,0,-.14+i*.035)))
    objs.append(quad(1.15,.66,mat("l",tex=D+"label.png",rough=.8),loc=(0,.55,.2205)))
    rib=mat("rib",(.55,.03,.03),.5); objs.append(quad(.1,.5,rib,loc=(.3,-1.56,.1),nx=2,ny=16,fn=lambda u,v,x,y:(x+.05*sin(v*4),y,-.22*(1-v)**2)))
    pen=mat("pen",(.6,.06,.05),.35,coat=.6); wood=mat("wo",(.75,.55,.34),.7); lead=mat("le",(.05,.05,.05),.5)
    pp=[cyl(.055,2.1,pen,v=6),cyl(.057,.14,brass(),loc=(0,0,1.1),v=24)]; bpy.ops.mesh.primitive_cone_add(radius1=.055,radius2=.012,depth=.22,location=(0,0,-1.16),rotation=(pi,0,0)); c=bpy.context.object; c.data.materials.append(wood); pp.append(c)
    bpy.ops.mesh.primitive_cone_add(radius1=.014,radius2=.002,depth=.05,location=(0,0,-1.29),rotation=(pi,0,0)); c=bpy.context.object; c.data.materials.append(lead); pp.append(c)
    g2=group(pp,loc=(.35,-.35,.285),rot=(rad(90),0,rad(-38)))
    group(objs+[g2],rot=(0,0,rad(-8))); cam((0,-4.2,9.2),(.02,-.12,0),lens=118); render("book")
if w("key"):
    reset(420,420); key(e=300); st=steel(); ks=[torus(.34,.075,st,loc=(0,.95,0)),cyl(.07,1.5,st,loc=(0,-.1,0),rot=(rad(90),0,0),bev=.01),cyl(.1,.1,st,loc=(0,.56,0),rot=(rad(90),0,0),bev=.02),cyl(.095,.06,st,loc=(0,.4,0),rot=(rad(90),0,0),bev=.02),
      box(.34,.34,.05,st,.012,loc=(.2,-.62,0)),box(.12,.1,.06,st,.01,loc=(.33,-.42,0)),box(.12,.08,.06,st,.01,loc=(.36,-.84,0))]
    k=group(ks,loc=(-.35,.1,.12),rot=(0,0,rad(24)))
    tag=mat("t",tex=D+"tag.png",rough=.85); t=quad(1.15,.58,tag,nx=20,ny=2,fn=lambda u,v,x,y:(x,y,.05*sin(u*3))); b=box(1.15,.58,.02,mat("tb",(.6,.46,.27),.9),0,loc=(0,0,-.03)); 
    ring=torus(.05,.016,brass(),loc=(-.47,0,.02)); tg=group([t,b,ring],loc=(.55,-.35,.08),rot=(rad(6),rad(-8),rad(-34)))
    curve([(-.72,.92,.2),(-.35,.75,.3),(-.02,.35,.25),(.17,-.07,.12)],.014,mat("s",(.7,.62,.45),.95)); curve([(-.72,.92,.12),(-.5,.5,.2),(-.1,.2,.22),(.16,-.1,.1)],.014,mat("s2",(.7,.62,.45),.95))
    cam((0,-4.2,8),(0,-.02,0),lens=112); render("key")
if w("map"):
    reset(560,480); key(e=330); m=mat("m",tex=D+"map.png",rough=.8,nrm=D+"Paper001/Paper001_1K-JPG_NormalGL.jpg",bump=.5)
    def fold(u,v,x,y):
        k=u*4; i=int(min(3,k)); f=k-i; z=.24*(f if i%2==0 else 1-f); q=abs(v-.5); return (x*.93,y,z+ .05*(1-min(1,q*22))*-1)
    o=quad(3.2,2.2,m,nx=64,ny=44,fn=fold); so=o.modifiers.new("s",'SOLIDIFY'); so.thickness=.012; o.rotation_euler=(0,0,rad(9)); cam((0,-5,7),(0,-.05,.05),lens=78); render("map")
if w("watch"):
    reset(560,560); key(loc=(-3,3,6),e=260); st=steel(); dl=mat("d",tex=D+"dial.png",rough=.5); lea=pbr("Leather030",tint=(1.5,1.0,.75),rough=.55,scale=2,box=True)
    cyl(1.0,.3,st,bev=.09); torus(.93,.055,st,loc=(0,0,.15)); quad(1.80,1.80,dl,loc=(0,0,.158),nx=40,ny=40,fn=lambda u,v,x,y:(lambda a,b:(.90*a*math.sqrt(1-b*b/2),.90*b*math.sqrt(1-a*a/2),0))(2*u-1,2*v-1))
    q0=bpy.context.scene.objects[-1]
    d0=[o for o in bpy.data.objects if o.name.startswith('q')][0].data
    for p in d0.polygons:
        for li in p.loop_indices: c=d0.vertices[d0.loops[li].vertex_index].co; d0.uv_layers[0].data[li].uv=(c.x/1.9+.5,c.y/1.9+.5)
    cyl(.13,.16,st,loc=(1.06,0,0),rot=(0,rad(90),0),bev=.02,v=20)
    for s in (1,-1):
        def strap(u,v,x,y,s=s): return (x*(1-.16*v),s*(.86+v*1.3),.1-.55*v*v)
        q=quad(1.0,1.0,lea,nx=12,ny=24,fn=strap); m=q.modifiers.new("s",'SOLIDIFY'); m.thickness=.09; m.offset=0; b=q.modifiers.new("b",'BEVEL'); b.width=.02
        for x in (-.56,.56): box(.13,.5,.18,st,.05,loc=(x,s*.9,0),rot=(rad(-14*s),0,0))
        for x in (-.4,.4):
            for i in range(9): v=.12+i*.1; X,Y,Z=strap(0,v,x,0); box(.018,.075,.02,mat("st",(.75,.68,.5),.9),0,loc=(X,Y,Z+.05),rot=(rad(-s*56*v),0,0))
    cam((0,0,10),(0,0,0),ortho=3.0); render("watch")
if w("cal"):
    reset(520,560); key(loc=(-3,3,5),e=300); pg=mat("p",(.86,.81,.69),.9,nrm=D+"Paper001/Paper001_1K-JPG_NormalGL.jpg",bump=.4); ed=mat("e",(.7,.64,.5),.95); red=pbr("Fabric030",tint=(1.3,.16,.12),rough=.7,scale=1,box=True)
    for i in range(7): o=box(2.0,2.12-i*.006,.02,ed if i%2 else pg,.002,loc=(.006*(i%3),-.1-.007*i,-.02-.028*i),rot=(0,0,rad((i%3-1)*.35)))
    quad(2.0,2.1,pg,loc=(0,-.1,.005),nx=30,ny=30,fn=lambda u,v,x,y:(x-.1*max(0,(u-v-.55))**1.2,y+.1*max(0,(u-v-.55))**1.2,.9*max(0,u-v-.55)**2))
    box(2.1,.32,.3,red,.03,loc=(0,1.08,-.04)); 
    for x in (-.6,.6): cyl(.05,.03,steel(),loc=(x,1.08,.12),bev=.01,v=32)
    cam((0,0,10),(0,0,0),ortho=2.62); render("cal")

gold=lambda: mat("gold",(.86,.62,.2),.3,1); sil=lambda: mat("sil",(.72,.71,.68),.42,1)
def star(m,s=1,loc=(0,0,0)):
    vs=[(0,0,.09)];n=8
    # vierkante ster (Dienstgradstern): kussen met ribbels
    b=box(.36*s,.36*s,.07,m,.02,loc=loc,rot=(0,0,rad(45))); 
    for k in range(4):
        c=box(.24*s-.05*k*s,.24*s-.05*k*s,.05,m,.008,loc=(loc[0],loc[1],loc[2]+.03+.018*k),rot=(0,0,rad(45*(k%2))))
    return b
def under(col):
    f=pbr("Fabric030",tint=col,rough=.95,scale=1.2,box=True); box(1.22,2.9,.06,f,.03,loc=(0,-.1,0)); cyl(.61,.05,f,loc=(0,1.35,-.012),bev=.02)
if w("sb1"):
    reset(300,640); key(loc=(-3,3,6),e=300); under((.9,.07,.12)); s=sil()
    # platsnoer: naast elkaar liggende koorden met een lus bovenaan
    for i in range(4):
        x=.13+i*.125; r=.062
        curve([(x,-1.5,.06),(x,-.6,.06),(x,.3,.06),(x,1.2,.06),(x*.72,1.2+x*.66,.06),(0,1.24+x*.92,.06),(-x*.72,1.2+x*.66,.06),(-x,1.2,.06),(-x,.3,.06),(-x,-.6,.06),(-x,-1.5,.06)],r,s)
    curve([(.03,-1.5,.05),(.03,1.2,.05)],.04,s); curve([(-.03,-1.5,.05),(-.03,1.2,.05)],.04,s)
    cyl(.17,.1,gold(),loc=(0,1.22,.13),bev=.03); cam((0,0,10),(0,.22,0),ortho=3.75); render("sb1")
if w("sb2"):
    reset(300,640); key(loc=(-3,3,6),e=300); under((.9,.07,.12)); s=sil()
    for ph in range(2):
        for k in (-.09,0,.09):
            pts=[]
            for i in range(25):
                t=i/24*pi*5+ph*pi; y=-1.45+i/24*2.62; pts.append((cos(t)*(.47)+k*(1 if abs(sin(t))>.4 else .7),y+k*.8,.08+.05*sin(t*2+ph*pi)))
            curve(pts,.052,s,res=6)
    for k in (.0,.1): 
        curve([(-.44+k,.75,.05),(-.52+k,1.1,.09),(-.42+k*.8,1.5,.07),(0,1.78-k,.07),(.42-k*.8,1.5,.07),(.52-k,1.1,.09),(.44-k,.75,.05)],.052,s)
    cyl(.17,.1,gold(),loc=(0,1.3,.17),bev=.03); cam((0,0,10),(0,.22,0),ortho=3.75); render("sb2")
if w("star"):
    reset(128,128); key(loc=(-3,3,6),e=300); star(gold(),1.0); cam((0,0,10),(0,0,0),ortho=.62); render("star")
if w("clip"):
    reset(560,300); key(loc=(-3,3,6),e=300); os_=gltf("clipboard"); 
    import mathutils as mu
    bb=[o.matrix_world@mu.Vector(c) for o in os_ if o.type=='MESH' for c in o.bound_box]; mn=[min(v[i] for v in bb) for i in range(3)]; mx=[max(v[i] for v in bb) for i in range(3)]; print("BB",mn,mx,[o.name for o in os_])
    for o in os_:
        if o.type=='MESH': print("OBJ",o.name,o.location[:],o.dimensions[:],len(o.data.materials))
    s=2/(mx[0]-mn[0]); g=group([o for o in os_ if o.parent is None],s=s,loc=(-(mn[0]+mx[0])/2*s,-(mn[1]+mx[1])/2*s,-(mn[2]+mx[2])/2*s)); cam((0,0,10),(0,0,0),ortho=2.0); bpy.context.scene.camera.location.y=.62; bpy.context.scene.render.resolution_x=900; bpy.context.scene.render.resolution_y=900; bpy.context.scene.camera.data.ortho_scale=2.0; render("clip")
if w("pclip"):
    reset(120,260); key(loc=(-3,3,6),e=300); curve([(-.16,.55,0),(-.16,-.5,0),(-.0,-.72,0),(.16,-.5,0),(.16,.6,.02),(.02,.8,.02),(-.1,.62,.02),(-.1,-.3,.02),(.02,-.46,.02),(.1,-.3,.02),(.1,.45,.02)],.026,steel()); cam((0,0,10),(0,.03,0),ortho=1.75); render("pclip")
