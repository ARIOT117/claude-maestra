"""Taza de peltre con café, hecha desde cero (sin marca). Uso: python taza.py salida.png [ancho] [muestras]"""
import bpy, math, sys
OUT=sys.argv[1]; W=int(sys.argv[2]) if len(sys.argv)>2 else 500; S=int(sys.argv[3]) if len(sys.argv)>3 else 24
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
def mat(n,**k):
    m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    for a,v in k.items(): b.inputs[a.replace('_',' ')].default_value=v
    return m,b
def torno(perfil,nombre,m,seg=160):
    me=bpy.data.meshes.new(nombre); v=[];f=[]
    for i in range(seg):
        a=2*math.pi*i/seg
        for r,z in perfil: v.append((r*math.cos(a),r*math.sin(a),z))
    k=len(perfil)
    for i in range(seg):
        for j in range(k-1):
            a=i*k+j;b=((i+1)%seg)*k+j; f.append((a,b,b+1,a+1))
    me.from_pydata(v,[],f); o=bpy.data.objects.new(nombre,me); sc.collection.objects.link(o)
    me.materials.append(m); [setattr(p,'use_smooth',True) for p in me.polygons]
    return o
# Esmalte azul con motas
m,b=mat('Esmalte',Roughness=.16,Coat_Weight=.7,Coat_Roughness=.05)
nt=m.node_tree; N=nt.nodes; L=nt.links
tc=N.new('ShaderNodeTexCoord')
def motas(esc,umb,semilla):
    vo=N.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value=esc; vo.inputs['Randomness'].default_value=1
    mp=N.new('ShaderNodeMapping'); mp.inputs['Location'].default_value=(semilla,semilla*1.7,0)
    ns=N.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value=esc*1.7
    ad=N.new('ShaderNodeVectorMath'); ad.operation='MULTIPLY_ADD'; ad.inputs[1].default_value=(.05,.05,.05)
    L.new(tc.outputs['Object'],mp.inputs[0]); L.new(tc.outputs['Object'],ns.inputs['Vector'])
    L.new(ns.outputs['Color'],ad.inputs[0]); L.new(mp.outputs[0],ad.inputs[2]); L.new(ad.outputs[0],vo.inputs['Vector'])
    sep=N.new('ShaderNodeSeparateColor'); L.new(vo.outputs['Color'],sep.inputs[0])
    sz=N.new('ShaderNodeMath'); sz.operation='MULTIPLY'; sz.inputs[1].default_value=umb; L.new(sep.outputs[0],sz.inputs[0])
    lt=N.new('ShaderNodeMath'); lt.operation='LESS_THAN'; L.new(vo.outputs['Distance'],lt.inputs[0]); L.new(sz.outputs[0],lt.inputs[1])
    return lt
m1=motas(9,.27,0); m2=motas(21,.30,4)
mx=N.new('ShaderNodeMath'); mx.operation='MAXIMUM'; L.new(m1.outputs[0],mx.inputs[0]); L.new(m2.outputs[0],mx.inputs[1])
mix=N.new('ShaderNodeMix'); mix.data_type='RGBA'; mix.inputs['A'].default_value=(.012,.065,.215,1); mix.inputs['B'].default_value=(.83,.87,.90,1)
L.new(mx.outputs[0],mix.inputs['Factor']); L.new(mix.outputs['Result'],b.inputs['Base Color'])
negro,_=mat('Borde',Base_Color=(.006,.008,.014,1),Roughness=.14,Coat_Weight=.6)
cafe,cb=mat('Cafe',Base_Color=(.022,.0075,.0025,1),Roughness=.03,Specular_IOR_Level=.6)
R=1.0;H=1.72;g=.028
ext=[(0,.0),(.62,0),(.80,.012),(.885,.05),(.93,.13)]+[(.93+.07*(i/10),.13+(H-.17)*(i/10)) for i in range(1,11)]
inn=[(R-g-.005,H-.05)]+[(.905+.06*(1-i/10),(H-.05)*(1-i/10)+.10*(i/10)) for i in range(1,11)]+[(.8,.05),(0,.045)]
torno(ext,'Fuera',m); torno(inn,'Dentro',m)
# Labio enrollado
bpy.ops.mesh.primitive_torus_add(major_radius=R-.004,minor_radius=.036,major_segments=200,minor_segments=24,location=(0,0,H-.03))
t=bpy.context.object; t.data.materials.append(negro); bpy.ops.object.shade_smooth()
# Café con menisco
rc=.958; zc=H-.27
torno([(0,zc),(.7,zc),(.9,zc),(.935,zc+.006),(rc,zc+.024)],'Liquido',cafe)
esp,eb=mat('Espuma',Base_Color=(.16,.060,.020,1),Roughness=.35)
torno([(.892,zc+.003),(.915,zc+.010),(.94,zc+.017),(rc-.004,zc+.026)],'Aro',esp)
import random; random.seed(5)
for i in range(46):
    a=random.gauss(2.6,.75); rr=random.uniform(.80,.92); s=random.uniform(.007,.021)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=s,segments=16,ring_count=8,location=(rr*math.cos(a),rr*math.sin(a),zc+.002)); o=bpy.context.object
    o.scale.z=.55; o.data.materials.append(esp); bpy.ops.object.shade_smooth()
# Asa: cinta doblada
cu=bpy.data.curves.new('Asa','CURVE'); cu.dimensions='3D'; cu.resolution_u=24
sp=cu.splines.new('BEZIER'); pts=[((.965,0,1.46),(.18,0,.10)),((1.52,0,1.30),(.10,0,-.18)),((1.44,0,.72),(-.10,0,-.18)),((.945,0,.44),(-.16,0,-.05))]
sp.bezier_points.add(len(pts)-1)
for p,(c,d) in zip(sp.bezier_points,pts):
    p.co=c; p.handle_left=[c[i]-d[i] for i in range(3)]; p.handle_right=[c[i]+d[i] for i in range(3)]
per=bpy.data.curves.new('Perfil','CURVE'); per.dimensions='2D'; ps=per.splines.new('BEZIER'); ps.use_cyclic_u=True; ps.bezier_points.add(3)
for p,(x,y) in zip(ps.bezier_points,[(.034,0),(0,.125),(-.034,0),(0,-.125)]): p.co=(x,y,0); p.handle_left_type=p.handle_right_type='AUTO'
po=bpy.data.objects.new('Perfil',per); sc.collection.objects.link(po); po.hide_render=True
cu.bevel_mode='OBJECT'; cu.bevel_object=po; cu.use_fill_caps=True
ao=bpy.data.objects.new('Asa',cu); sc.collection.objects.link(ao); cu.materials.append(m)
giro=bpy.data.objects.new('Giro',None); sc.collection.objects.link(giro)
for o in list(sc.objects):
    if o.type in('MESH','CURVE') and o is not po: o.parent=giro
giro.rotation_euler=(0,0,math.radians(-28))
# Luces
def area(loc,size,e,col,to=(0,0,1)):
    l=bpy.data.lights.new('L','AREA'); l.shape='RECTANGLE'; l.size,l.size_y=size; l.energy=e; l.color=col
    o=bpy.data.objects.new('L',l); sc.collection.objects.link(o); o.location=loc
    from mathutils import Vector; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
area((-4.2,-2.2,3.6),(1.5,3.6),430,(1,.86,.68)); area((3.6,1.6,3.2),(.7,3.2),210,(.62,.80,1)); area((-.9,5.2,4.6),(1.3,.5),95,(1,.86,.70)); area((0,3.5,6.5),(3,2),150,(1,.88,.74)); area((1.5,-5,1.2),(3,1.6),34,(.75,.85,1))
w=bpy.data.worlds.new('W'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.20,.075,.05,1); w.node_tree.nodes['Background'].inputs[1].default_value=.55
cam=bpy.data.cameras.new('C'); cam.lens=84; co=bpy.data.objects.new('C',cam); sc.collection.objects.link(co); co.location=(0,-6.5,5.0)
from mathutils import Vector; co.rotation_euler=(Vector((.24,0,.86))-co.location).to_track_quat('-Z','Y').to_euler(); sc.camera=co
r=sc.render; r.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=S; sc.cycles.use_denoising=True; sc.cycles.max_bounces=6
r.film_transparent=True; r.resolution_x=W; r.resolution_y=int(W*.94); r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'
sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; r.filepath=OUT
bpy.ops.render.render(write_still=True)
