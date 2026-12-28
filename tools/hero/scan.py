import sys
FLAT=sys.argv[1]=='line'
src=open('/home/claude/r/joint.py').read()
if FLAT: src=src.replace("    c=bpy.data.curves.new('p','CURVE'); c.dimensions='2D'","    b=0\n    c=bpy.data.curves.new('p','CURVE'); c.dimensions='2D'").replace("    if bev:","    if 0:")
exec(src)
for k,(o,a,b) in PARTS.items():
    if k!='housing':
        for q in [o]+list(o.children_recursive): q.hide_render=True
H=PARTS['housing'][0]
if FLAT:
    white=bpy.data.materials.new('w'); white.use_nodes=True; n=white.node_tree; n.nodes.clear(); e=n.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value=(1,1,1,1); u=n.nodes.new('ShaderNodeOutputMaterial'); n.links.new(e.outputs[0],u.inputs[0])
    ink=white.copy(); next(x for x in ink.node_tree.nodes if x.type=='EMISSION').inputs[0].default_value=(.012,.06,.22,1)
    import bmesh
    for o in list(H.children):
        bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5)
        c=bpy.data.curves.new('i','CURVE'); c.dimensions='3D'; c.bevel_depth=.0042; c.bevel_resolution=1
        for ed in bm.edges:
            if len(ed.link_faces)!=2 or ed.calc_face_angle(0)>math.radians(30):
                s=c.splines.new('POLY'); s.points.add(1); s.points[0].co=(*ed.verts[0].co,1); s.points[1].co=(*ed.verts[1].co,1)
        q=bpy.data.objects.new('i',c); C.objects.link(q); q.parent=H; q.location=o.location; c.materials.append(ink)
        o.data.materials.clear(); o.data.materials.append(white)
    S.view_settings.view_transform='Standard'; S.view_settings.look='None'; bg.inputs[1].default_value=0
else:
    bg.inputs[0].default_value=(.035,.06,.11,1); bg.inputs[1].default_value=.6
    area((-2,-3,7.5),(9,2.2),620); area((3,-8,3.0),(5,1.0),260,(1,.96,.90)); area((6,5,4),(3,5),420,(.55,.72,1)); area((-9,2.6,1.6),(3.2,5),900,(.86,.93,1),(-1,0,0)); area((-9,-3.6,2.6),(2.4,4.5),420,(.8,.9,1),(-1,0,0))
ROOT.matrix_world=Matrix.Scale(1.0,4)@Matrix.Rotation(math.radians(-8),4,'Y')@Matrix.Rotation(math.radians(-40),4,'Z')@Matrix.Rotation(pi/2,4,'X')@Matrix.Translation((0,0,.45))
cam.data.lens=85; cam.location=(0,-10.2,1.9); cam.rotation_euler=(Vector((0,0,0))-cam.location).to_track_quat('-Z','Y').to_euler()
S.render.resolution_x=1300; S.render.resolution_y=1100; S.cycles.samples=int(sys.argv[2]); S.render.filepath=f'/home/claude/r/scan_{sys.argv[1]}.png'; bpy.ops.render.render(write_still=True)
