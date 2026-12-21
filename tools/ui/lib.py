import bpy,math,glob,os,mathutils
from math import radians as rad, sin, cos, pi
D="/tmp/bl/"
def reset(w=512,h=512,samples=96,hdr=.55):
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene
    s.render.engine='CYCLES'; s.cycles.samples=samples; s.cycles.use_denoising=True; s.cycles.device='CPU'
    s.render.film_transparent=True; s.render.resolution_x=w; s.render.resolution_y=h; s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'
    s.view_settings.view_transform='Standard'; s.view_settings.look='None'
    wd=bpy.data.worlds.new("w"); s.world=wd; wd.use_nodes=True; n=wd.node_tree; e=n.nodes.new('ShaderNodeTexEnvironment'); e.image=bpy.data.images.load(D+"studio.hdr"); bg=n.nodes['Background'] if 'Background' in n.nodes else n.nodes.new('ShaderNodeBackground'); n.links.new(e.outputs[0],bg.inputs[0]); bg.inputs[1].default_value=hdr
    out=[x for x in n.nodes if x.type=='OUTPUT_WORLD']; o=out[0] if out else n.nodes.new('ShaderNodeOutputWorld'); n.links.new(bg.outputs[0],o.inputs[0])
    return s
def key(loc=(-3,-2,6),e=260,size=1.6,col=(1,.93,.8)):
    l=bpy.data.lights.new("k",'AREA'); l.energy=e; l.size=size; l.color=col; o=bpy.data.objects.new("k",l); bpy.context.collection.objects.link(o); o.location=loc; aim(o,(0,0,0)); return o
def aim(o,t): o.rotation_euler=(mathutils.Vector(t)-o.location).to_track_quat('-Z','Y').to_euler()
def cam(loc,t=(0,0,0),ortho=None,lens=60):
    c=bpy.data.cameras.new("c"); o=bpy.data.objects.new("c",c); bpy.context.collection.objects.link(o); o.location=loc; aim(o,t); bpy.context.scene.camera=o
    if ortho: c.type='ORTHO'; c.ortho_scale=ortho
    else: c.lens=lens
    return o
def mat(name,color=(.8,.8,.8),rough=.6,metal=0,tex=None,nrm=None,tint=None,scale=1,bump=1,box=False,coat=0):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree; b=[x for x in n.nodes if x.type=='BSDF_PRINCIPLED'][0]
    b.inputs['Base Color'].default_value=(*color,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    if coat: b.inputs['Coat Weight'].default_value=coat
    if tex or nrm:
        tc=n.nodes.new('ShaderNodeTexCoord'); mp=n.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(scale,)*3; n.links.new(tc.outputs['Object' if box else 'UV'],mp.inputs[0])
        def im(p,data=False):
            t=n.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(p)
            if data: t.image.colorspace_settings.name='Non-Color'
            if box: t.projection='BOX'; t.projection_blend=.2
            n.links.new(mp.outputs[0],t.inputs[0]); return t
        if tex:
            t=im(tex); last=t.outputs[0]
            if tint: 
                x=n.nodes.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type='MULTIPLY'; x.inputs[0].default_value=1; n.links.new(last,x.inputs[6]); x.inputs[7].default_value=(*tint,1); last=x.outputs[2]
            n.links.new(last,b.inputs['Base Color'])
        if nrm:
            t=im(nrm,True); k=n.nodes.new('ShaderNodeNormalMap'); k.inputs[0].default_value=bump; n.links.new(t.outputs[0],k.inputs[1]); n.links.new(k.outputs[0],b.inputs['Normal'])
    return m
def pbr(n,**k): return mat(n,tex=f"{D}{n}/{n}_1K-JPG_Color.jpg",nrm=f"{D}{n}/{n}_1K-JPG_NormalGL.jpg",**k)
def link(me,name,m=None,smooth=True):
    o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o)
    if m: me.materials.append(m)
    if smooth:
        for p in me.polygons: p.use_smooth=True
    return o
def box(x,y,z,m=None,bev=.02,seg=4,loc=(0,0,0),rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc,rotation=rot); o=bpy.context.object; o.scale=(x,y,z); bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bev: b=o.modifiers.new("b",'BEVEL'); b.width=bev; b.segments=seg
    if m: o.data.materials.append(m)
    for p in o.data.polygons: p.use_smooth=True
    if bev: o.modifiers.new("w",'WEIGHTED_NORMAL')
    return o
def cyl(r,h,m=None,loc=(0,0,0),rot=(0,0,0),bev=0,v=96):
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,vertices=v,location=loc,rotation=rot); o=bpy.context.object
    if bev: b=o.modifiers.new("b",'BEVEL'); b.width=bev; b.segments=4
    if m: o.data.materials.append(m)
    bpy.ops.object.shade_auto_smooth(angle=.7) if bev or v>12 else None
    return o
def torus(R,r,m=None,loc=(0,0,0),rot=(0,0,0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,major_segments=96,minor_segments=20,location=loc,rotation=rot); o=bpy.context.object
    for p in o.data.polygons: p.use_smooth=True
    if m: o.data.materials.append(m)
    return o
def quad(w,h,m,loc=(0,0,0),rot=(0,0,0),nx=1,ny=1,fn=None):
    vs=[];fs=[];uv=[]
    for j in range(ny+1):
        for i in range(nx+1):
            u,v=i/nx,j/ny; x,y,z=(u-.5)*w,(v-.5)*h,0
            if fn: x,y,z=fn(u,v,x,y)
            vs.append((x,y,z)); uv.append((u,v))
    for j in range(ny):
        for i in range(nx): a=j*(nx+1)+i; fs.append((a,a+1,a+nx+2,a+nx+1))
    me=bpy.data.meshes.new("q"); me.from_pydata(vs,[],fs); l=me.uv_layers.new()
    for p in me.polygons:
        for li in p.loop_indices: l.data[li].uv=uv[me.loops[li].vertex_index]
    o=link(me,"q",m); o.location=loc; o.rotation_euler=rot; return o
def curve(pts,r,m,cyclic=False,res=12):
    c=bpy.data.curves.new("c",'CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=6; c.resolution_u=res; s=c.splines.new('BEZIER'); s.bezier_points.add(len(pts)-1); s.use_cyclic_u=cyclic
    for b,p in zip(s.bezier_points,pts): b.co=p; b.handle_left_type=b.handle_right_type='AUTO'
    o=bpy.data.objects.new("c",c); bpy.context.collection.objects.link(o); c.materials.append(m); return o
def gltf(a):
    before=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f"{D}{a}/{a}.gltf"); return [o for o in bpy.data.objects if o not in before]
def group(objs,loc=(0,0,0),rot=(0,0,0),s=1):
    e=bpy.data.objects.new("g",None); bpy.context.collection.objects.link(e)
    for o in objs:
        if o.parent is None: o.parent=e
    e.location=loc; e.rotation_euler=rot; e.scale=(s,)*3; return e
def render(n): bpy.context.scene.render.filepath=D+"out/"+n+".png"; bpy.ops.render.render(write_still=True)
