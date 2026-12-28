import bpy, math, sys, json
from math import pi, cos, sin
from mathutils import Vector, Matrix
from bpy_extras.object_utils import world_to_camera_view
T=2*pi
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; C=S.collection

def mat(name,col,rough,metal=1,aniso=0,bump=0,scale=60,coat=0):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree; b=next(x for x in n.nodes if x.type=='BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value=(*col,1); b.inputs['Metallic'].default_value=metal; b.inputs['Roughness'].default_value=rough; b.inputs['Coat Weight'].default_value=coat
    if aniso:
        b.inputs['Anisotropic'].default_value=aniso; t=n.nodes.new('ShaderNodeTangent'); t.direction_type='RADIAL'; t.axis='Z'; n.links.new(t.outputs[0],b.inputs['Tangent'])
    tc=n.nodes.new('ShaderNodeTexCoord'); no=n.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=7; no.inputs['Detail'].default_value=6; n.links.new(tc.outputs['Object'],no.inputs['Vector'])
    r=n.nodes.new('ShaderNodeMapRange'); r.inputs['To Min'].default_value=rough*.82; r.inputs['To Max'].default_value=rough*1.22; n.links.new(no.outputs[0],r.inputs[0]); n.links.new(r.outputs[0],b.inputs['Roughness'])
    if bump:
        n2=n.nodes.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value=scale; n.links.new(tc.outputs['Object'],n2.inputs['Vector']); bp=n.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.004; n.links.new(n2.outputs[0],bp.inputs['Height']); n.links.new(bp.outputs[0],b.inputs['Normal'])
    return m
ALU=mat('alu',(.80,.81,.83),.27,aniso=.55); BLAST=mat('blast',(.70,.72,.75),.40,bump=.35,scale=170)
BLUE=mat('blue',(.014,.12,.52),.27,aniso=.35); STEEL=mat('steel',(.62,.63,.65),.14,aniso=.3); GEAR=mat('gear',(.56,.57,.59),.27)
CHROME=mat('ball',(.86,.87,.89),.045); COPPER=mat('copper',(.86,.34,.14),.2,coat=.6); LAM=mat('lam',(.20,.21,.23),.36,bump=.4,scale=90); BLACK=mat('black',(.018,.02,.024),.36,metal=0,coat=.15); MAG=mat('mag',(.52,.52,.53),.22); BOLT=mat('bolt',(.55,.56,.58),.2)

def link(o,par,m=None,z=0):
    C.objects.link(o); o.parent=par; o.location.z=z
    if m: o.data.materials.append(m)
    return o
def grp(n): e=bpy.data.objects.new(n,None); C.objects.link(e); return e
def ring(n,r,q,a=0): return [(cos(a+i/n*T)*r,sin(a+i/n*T)*r,q) for i in range(n)]
def circ(x,y,r,k=None):
    k=k or max(20,int(150*r**.6)); return [(x+cos(i/k*T)*r,y+sin(i/k*T)*r) for i in range(k)]
def plate(par,outer,holes,d,m,z=0,b=.012,seg=2):   # flat shape with holes, given thickness, real chamfers
    c=bpy.data.curves.new('p','CURVE'); c.dimensions='2D'; c.fill_mode='BOTH'; c.extrude=d/2-b; c.bevel_depth=b; c.bevel_resolution=seg; c.offset=-b
    for pts in [outer]+[circ(*h) if len(h)==3 else h for h in holes]:
        s=c.splines.new('POLY'); s.points.add(len(pts)-1); s.use_cyclic_u=True
        for i,p in enumerate(pts): s.points[i].co=(p[0],p[1],0,1)
    o=bpy.data.objects.new('p',c); C.objects.link(o); dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o)
    o=bpy.data.objects.new('p',me); link(o,par,m,z); smooth(o); return o
def smooth(o,ang=26):
    for p in o.data.polygons: p.use_smooth=True
    o.data.set_sharp_from_angle(angle=math.radians(ang))
def lathe(par,prof,m,z=0,n=220,bev=.01):          # turned part: closed profile (r,z)
    v=[];f=[];k=len(prof)
    for i in range(n):
        a=i/n*T; v+= [(r*cos(a),r*sin(a),h) for r,h in prof]
    for i in range(n):
        for j in range(k): f.append((i*k+j,((i+1)%n)*k+j,((i+1)%n)*k+(j+1)%k,i*k+(j+1)%k))
    me=bpy.data.meshes.new('l'); me.from_pydata(v,[],f); me.validate(); o=bpy.data.objects.new('l',me); link(o,par,m,z)
    import bmesh; bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free()
    if bev:
        smooth(o,30); md=o.modifiers.new('b','BEVEL'); md.width=bev; md.segments=2; md.limit_method='ANGLE'; md.angle_limit=math.radians(35); md.harden_normals=True
    smooth(o,30); return o
def tube(par,pts,r,m,cyc=True):
    c=bpy.data.curves.new('t','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=3; s=c.splines.new('POLY'); s.points.add(len(pts)-1); s.use_cyclic_u=cyc
    for i,p in enumerate(pts): s.points[i].co=(*p,1)
    s.use_smooth=True; o=bpy.data.objects.new('t',c); return link(o,par,m)
def gear_pts(n,ro,ri,a0=0):
    P=[]
    for i in range(n):
        a=i/n*T+a0; w=T/n
        for q,f in ((ri,.0),(ri,.16),(ri+(ro-ri)*.5,.27),(ro,.38),(ro,.62),(ri+(ro-ri)*.5,.73),(ri,.84)): P.append((cos(a+f*w)*q,sin(a+f*w)*q))
    return P
def sphere(par,x,y,z,r,m):
    me=bpy.data.meshes.get('sph')
    if not me:
        import bmesh; bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=40,v_segments=24,radius=1); me=bpy.data.meshes.new('sph'); bm.to_mesh(me); bm.free(); me.materials.append(m)
        for p in me.polygons: p.use_smooth=True
    o=bpy.data.objects.new('s',me); link(o,par); o.location=(x,y,z); o.scale=(r,)*3

# +z is the output (front) side
def bolts(n,R,a=0):
    g=grp('bolts')
    for x,y,_ in ring(n,R,0,a):
        e=grp('b'); e.parent=g; e.location=(x,y,0)
        hexa=[(cos(i/6*T+x)*.026,sin(i/6*T+x)*.026) for i in range(6)]
        plate(e,circ(0,0,.052,72),[hexa],.075,BOLT,.0375,.006); lathe(e,[(0,.005),(.045,.005),(.045,.02),(0,.02)],BLACK,0,40,0)
        prof=[(0,.0),(.029,.0)]
        z=-.03
        while z>-.27: prof+=[(.029,z),(.0235,z-.0045),(.029,z-.009)]; z-=.0098
        prof+=[(.022,-.285),(0,-.285)]; lathe(e,prof,BOLT,0,40,0)
    return g
def flange():
    g=grp('flange')
    plate(g,circ(0,0,.78,240),[(0,0,.30)]+ring(8,.68,.034,T/16)+ring(6,.45,.042),.10,BLUE,.05,.011)
    lathe(g,[(.30,.09),(.545,.09),(.545,.135),(.525,.155),(.36,.155),(.36,.13),(.30,.13)],BLUE,0) if 0 else None
    lathe(g,[(.225,-.16),(.225,.150),(.315,.150),(.335,.130),(.335,.09),(.335,-.0),(.40,-.0),(.40,-.16)],BLUE,0)
    lathe(g,[(.585,.095),(.585,.112),(.60,.112),(.60,.095)],BLUE,0,220,.004)
    for x,y,_ in ring(6,.45,0): lathe_ring(g,x,y,.043,.055,.1015,STEEL)
    return g
def lathe_ring(par,x,y,a,b,z,m):
    o=lathe(par,[(a,z-.09),(a,z),(b,z),(b,z-.09)],m,0,48,.003); o.location=(x,y,0)
def bearing():
    g=grp('bearing'); h=.085; ro,ri=.775,.545; rm=(ro+ri)/2
    arc=lambda c,s:[(c+s*.052*cos(t),.052*sin(t)) for t in [i/10*pi/1-pi/2 for i in range(11)]]
    lathe(g,[(ro,-h),(ro,h),(ro-.062,h),(ro-.062,.052)]+[(ro-.062+.022*cos(t),.052*sin(t)) for t in [pi/2-i/10*pi for i in range(11)]]+[(ro-.062,-.052),(ro-.062,-h)],STEEL)
    lathe(g,[(ri,-h),(ri,h),(ri+.062,h),(ri+.062,.052)]+[(ri+.062-.022*cos(t),.052*sin(t)) for t in [pi/2-i/10*pi for i in range(11)]]+[(ri+.062,-.052),(ri+.062,-h)],STEEL)
    N=26
    for x,y,_ in ring(N,rm,0): sphere(g,x,y,0,.064,CHROME)
    brass=mat('brass',(.75,.48,.16),.25); lathe(g,[(rm-.014,-.045),(rm-.014,.045),(rm+.014,.045),(rm+.014,-.045)],brass,0,220,.004)
    return g
def gears():
    g=grp('gears'); inner=gear_pts(72,.665,.605)
    plate(g,circ(0,0,.775,240),[inner]+ring(8,.722,.018),.20,GEAR,0,.007)
    for i,(x,y,_) in enumerate(ring(3,.40,0,.5)):
        e=grp('pl'); e.parent=g; e.location=(x,y,0); plate(e,gear_pts(26,.242,.192,i*.13),[(0,0,.085)]+ring(5,.137,.026),.17,STEEL,0,.006)
        lathe(e,[(.045,-.12),(.045,.12),(.083,.12),(.083,-.12)],CHROME,0,80,.006)
    plate(g,gear_pts(19,.182,.132,.1),[(0,0,.07)],.26,STEEL,0,.006)
    return g
def motor():
    g=grp('motor'); n=12; D=.36
    # stator teeth pointing inwards
    P=[]; w=T/n
    for i in range(n):
        a=i*w
        for r,f in ((.69,.0),(.69,.30),(.49,.36),(.475,.12),(.435,.12)): 
            pass
        for r,f in ((.70,.0),(.70,.34),(.50,.36),(.475,.10),(.435,.08),(.435,.92),(.475,.90),(.50,.64),(.70,.66)): P.append((cos(a+f*w)*r,sin(a+f*w)*r))
    # fill direction: slot -> tooth
    Q=[]
    for i in range(n):
        a=i*w
        for r,f in ((.435,-.44),(.435,.44),(.475,.40),(.50,.17),(.695,.12),(.70,.5),(.695,.88),(.50,.83),(.475,.60)): Q.append((cos(a+f*w)*r,sin(a+f*w)*r))
    for k in range(18): plate(g,circ(0,0,.775,200),[Q],D/18*.93,LAM,-D/2+(k+.5)*D/18,.002,0)
    for i in range(n):
        e=grp('c'); e.parent=g; e.rotation_euler.z=i*w
        for layer in range(3):
            pts=[]; turns=9
            for t in range(turns if layer%2==0 else turns):
                r=.515+t*.0195+(layer%2)*.0098; hy=.052+layer*.0168; hz=D/2+.028+layer*.0168
                for q in range(28):
                    u=q/28*T; sx=cos(u); sy=sin(u); 
                    pts.append((r+q/28*.0195,hy*math.copysign(abs(sx)**.45,sx),hz*math.copysign(abs(sy)**.28,sy)))
            tube(e,pts,.0092,COPPER,False)
    return g
def rotor():
    g=grp('rotor'); lathe(g,[(.30,-.18),(.30,.18),(.385,.18),(.385,-.18)],GEAR)
    plate(g,circ(0,0,.31,160),[(0,0,.075)]+ring(6,.2,.05),.05,ALU,0,.008)
    for i in range(14):
        a0=i/14*T; k=10; W=T/14*.86; A=[(cos(a0+W*j/k)*.424,sin(a0+W*j/k)*.424) for j in range(k+1)]+[(cos(a0+W*j/k)*.387,sin(a0+W*j/k)*.387) for j in range(k,-1,-1)]
        plate(g,A,[],.34,MAG,0,.005)
    lathe(g,[(0,-.42),(.05,-.42),(.068,-.405),(.068,.36),(.055,.375),(0,.375)],STEEL,0,120,.004)
    return g
HL=1.02
def housing():
    g=grp('housing'); R=.80
    # fins run along the body
    n=60; P=[]
    for i in range(n):
        a=i/n*T; w=T/n; flat=(i%15 in (0,1,14))
        for r,f in ((.862,.0),(.862,.26),(.862 if flat else .962,.31),(.862 if flat else .962,.69),(.862,.74)): P.append((cos(a+f*w)*r,sin(a+f*w)*r))
    plate(g,P,[(0,0,R)],HL-.30,BLAST,-HL/2-.02,.008)
    for z,d in ((-.09,.16),): 
        k=[]; 
        plate(g,circ(0,0,.985,260),[(0,0,R)]+ring(8,.885,.03,T/16),d,ALU,z+.0,.014)
    # rear mounting plate with four ears
    ear=[]; 
    for i in range(240):
        a=i/240*T; c=abs(cos(2*(a-pi/4))); r=.985+.27*max(0,(c-.80)/.20)**.6*(1 if cos(4*(a-pi/4))>0 else 0); ear.append((cos(a)*r,sin(a)*r))
    plate(g,ear,[(0,0,.30)]+ring(4,1.10,.062,pi/4)+ring(6,.5,.035),.15,ALU,-HL+.07,.014)
    lathe(g,[(R-.09,-HL+.13),(R-.09,-HL+.2),(R+.01,-HL+.2),(R+.01,-HL+.13)],ALU)
    lathe(g,[(.16,-HL-.05),(.16,-HL+.12),(.32,-HL+.12),(.32,-HL-.05)],ALU)
    return g
PARTS={ # name:(object, assembled z, open z, label anchor local)
 'screws':(bolts(8,.68,T/16),.105,3.30), 'flange':(flange(),0,2.42), 'bearing':(bearing(),-.12,1.52), 'gears':(gears(),-.29,.66),
 'rotor':(rotor(),-.62,-.30), 'motor':(motor(),-.62,-1.12), 'housing':(housing(),0,-1.72)}
ROOT=grp('root')
for o,_,_ in PARTS.values(): o.parent=ROOT

# light: big soft boxes in a dark studio
def area(loc,size,power,col=(1,1,1),aim=(0,0,0)):
    l=bpy.data.lights.new('a','AREA'); l.shape='RECTANGLE'; l.size,l.size_y=size; l.energy=power; l.color=col; o=bpy.data.objects.new('a',l); C.objects.link(o); o.location=loc; o.rotation_euler=(Vector(aim)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False; return o
S.render.engine='CYCLES'; S.cycles.device='CPU'; S.cycles.use_denoising=True; S.cycles.denoiser='OPENIMAGEDENOISE'; S.cycles.max_bounces=7; S.cycles.caustics_reflective=False; S.cycles.caustics_refractive=False; S.cycles.sample_clamp_indirect=6
S.cycles.adaptive_threshold=.03; S.render.film_transparent=True; S.render.threads_mode='AUTO'; S.render.use_persistent_data=True
S.view_settings.view_transform='AgX'
try: S.view_settings.look='AgX - Medium High Contrast'
except Exception as e: print(e)
S.render.image_settings.file_format='PNG'; S.render.image_settings.color_mode='RGBA'
W=bpy.data.worlds.new('w'); S.world=W; W.use_nodes=True; bg=next(x for x in W.node_tree.nodes if x.type=='BACKGROUND')
cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam')); C.objects.link(cam); S.camera=cam
def ease(t): return t*t*t*(t*(6*t-15)+10)
