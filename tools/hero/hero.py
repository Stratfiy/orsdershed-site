exec(open('/home/claude/r/joint.py').read())
bg.inputs[0].default_value=(.035,.06,.11,1); bg.inputs[1].default_value=.55
area((-2,-3,7.5),(9,2.2),620); area((3,-8,3.0),(5,1.0),230,(1,.96,.90)); area((6,5,4),(3,5),420,(.55,.72,1)); area((-9,2.6,1.6),(3.2,5),900,(.86,.93,1),(-1,0,0)); area((-9,-3.6,2.6),(2.4,4.5),420,(.8,.9,1),(-1,0,0)); area((0,-6,-5),(9,1.4),90,(.45,.6,1))
cam.data.lens=85; cam.location=(0,-17.5,2.6); cam.rotation_euler=(Vector((0,0,0))-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.dof.use_dof=True; cam.data.dof.aperture_fstop=2.4; cam.data.dof.focus_distance=17.0
A={'screws':(0,.68,.05),'flange':(0,-.78,.05),'bearing':(0,.775,0),'gears':(0,-.775,0),'motor':(0,.775,0),'housing':(0,-1.0,-.5)}
def pose(t):
    e=ease(t)
    for k,(o,a,b) in PARTS.items(): o.location.z=a+(b-a)*e
    PARTS['screws'][0].rotation_euler.z=0
    for b in PARTS['screws'][0].children: b.rotation_euler.z=e*9
    PARTS['gears'][0].rotation_euler.z=e*.5; PARTS['rotor'][0].rotation_euler.z=e*1.1
    yaw=math.radians(-34-22*e); 
    # part axis (+z) points to the left and toward the camera
    M=Matrix.Rotation(math.radians(-4-5*e),4,'Y')@Matrix.Rotation(yaw+pi*0,4,'Z')@Matrix.Rotation(pi/2,4,'X')
    mid=(-.5)*(1-e)+(.72)*e; s=1.42*(1-e)+1.0*e
    ROOT.matrix_world=Matrix.Scale(s,4)@M@Matrix.Translation((0,0,-mid)); bpy.context.view_layer.update()
def anchors():
    r={}
    for k,p in A.items():
        o=PARTS[k][0]; q=o.matrix_world.translation; up=Vector((0,0,1)) if p[1]>0 else Vector((0,0,-1)); 
        w=o.matrix_world@Vector((0,0,p[2])); w=w+up*abs(p[1])*ROOT.matrix_world.to_scale()[0]; v=world_to_camera_view(S,cam,w); r[k]=[round(v.x,4),round(1-v.y,4)]
    return r
if __name__=='__main__':
    a=sys.argv[1:]; mode=a[0]; w=int(a[1]); spp=int(a[2]); S.render.resolution_x=w; S.render.resolution_y=int(w*9/20); S.cycles.samples=spp
    fr=[float(x) for x in a[3].split(',')] if mode=='test' else [i/(int(a[3])-1) for i in range(int(a[3]))]
    import time
    for i,t in enumerate(fr):
        pose(t); t0=time.time(); S.render.filepath=f'/home/claude/r/{mode}/{i:03d}.png'
        if mode!='test' and __import__('os').path.exists(S.render.filepath): continue
        bpy.ops.render.render(write_still=True); print('FRAME',i,t,round(time.time()-t0,1),flush=True)
