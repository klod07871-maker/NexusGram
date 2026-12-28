import bpy as b,math as m,mathutils as mu
from math import sin,cos,pi
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene;s.render.engine='CYCLES';s.cycles.samples=15;s.cycles.use_denoising=False;s.render.film_transparent=True;s.render.resolution_percentage=100
s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast'
s.world=b.data.worlds.new('sky');s.world.color=(.6,.54,.8)
def mat(c,met=.32):
 a=b.data.materials.new('silk');a.use_nodes=True;p=a.node_tree.nodes.get("Principled BSDF").inputs;p['Base Color'].default_value=(*c,1);p['Metallic'].default_value=met;p['Roughness'].default_value=.22;p['Coat Weight'].default_value=.6;return a
white=mat((.91,.93,1));purple=mat((.19,.045,.85));blue=mat((.025,.48,.99));dark=mat((.006,.012,.058),.55);pink=mat((1,.025,.16));gold=mat((1,.46,.035),.8);mint=mat((.04,1,.95))
def aim(o):o.rotation_euler=(-o.location).to_track_quat('-Z','Y').to_euler()
b.ops.object.camera_add(location=(0,-10,2.8));cam=b.context.object;aim(cam);cam.data.type='ORTHO';cam.data.ortho_scale=4.55;s.camera=cam
for pos,e,size,c in [((-4,-4,6),720,4,(1,.93,1)),((4,2,3),950,3,(.4,.72,1)),((-3,2,1),540,2,(1,.38,.75)),((2,-4,0),135,2,(.9,.85,1))]:
 b.ops.object.light_add(type='AREA',location=pos);l=b.context.object;l.data.energy=e;l.data.shape='DISK';l.data.size=size;l.data.color=c;aim(l)
def finish(c):
 o=b.context.object;o.data.materials.append(c);o.parent=root;b.ops.object.shade_smooth();return o
def ball(pos,r,c):
 b.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=32,location=pos);o=finish(c);o.scale=(r,r,r) if type(r)!=tuple else r;return o
def ring(pos,r,w,c,rot=(0,0,0)):
 b.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=w,location=pos,rotation=rot,major_segments=80);return finish(c)
def star(x,y,z,r,c):
 for i in range(2):
  o=ball((x,y,z),(r*.27,r*.27,r),c);o.rotation_euler.y=i*pi/2+.25
for k in range(4):
 b.ops.object.empty_add();root=b.context.object
 if k==0:
  ball((0,0,.22),(1.38,1.17,1.29),white)
  ball((0,-.69,.28),(1.23,.73,.97),purple)
  ball((0,-.76,.28),(1.17,.75,.91),dark)
  for i in [-1,1]:
   ball((i*.415,-1.456,.37),(.095,.06,.235),mint)
   ball((i*1.32,0,.18),(.24,.53,.54),purple);ball((i*1.47,0,.18),(.125,.38,.38),blue)
   ball((i*.72,-.4,-1.04),(.33,.34,.46),white).rotation_euler.y=-i*.6
  ball((0,0,-1.08),(.8,.69,.67),purple);ring((0,0,-.85),.76,.102,gold);star(0,-.7,-1.21,.25,gold)
  ball((.85,.1,1.42),(.042,.042,.48),purple);ball((.85,.1,1.85),.186,gold)
  star(-1.46,0,1.4,.35,gold);star(1.69,0,-.68,.26,mint)
 if k==1:
  ball((0,0,0),1.24,purple)
  for i in range(4):ring((0,0,0),1.5+i*.13,.066,[pink,gold,mint,blue][i],(.18,-.48,0))
  ball((-1.29,0,1.23),.34,gold);star(1.37,0,-1.16,.32,white);star(.62,0,1.71,.22,mint)
 if k==2:
  for j in range(3):ring((0,0,-.89+j*.18),1.15,.127,gold)
  for j in range(8):
   a=j*pi/4;x=cos(a);y=sin(a)
   for i in range(14):
    t=i/14;ball((x*(1.1+.37*t),y*(1.1+.37*t),-.46+1.46*t),(.44-.34*t,.44-.34*t,.24),gold)
   ball((x*1.47,y*1.47,1.1),.205,pink if j%2==0 else purple)
   ball((x*1.4,y*1.4,-.29),.21,blue)
 if k==3:
  verts=[];faces=[]
  for j in range(33):
   u=(j/32-.5)*3.12
   for i in range(96):
    a=i*pi/48;verts.append((1.62*sin(a)**3*cos(u),.8*sin(u),(.1*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))+ .2)*cos(u)))
    n=j*96+i;v=j*96+(i+1)%96
    if j:faces.append((n,v,v-96,n-96))
  mesh=b.data.meshes.new('heart');mesh.from_pydata(verts,[],faces);o=b.data.objects.new('heart',mesh);s.collection.objects.link(o);o.parent=root;mesh.materials.append(pink)
  for f in mesh.polygons:f.use_smooth=True
  star(1.44,0,1.4,.36,gold);star(-1.39,0,-.96,.32,gold)
 for f in range(17):
  root.rotation_euler.z=(f%16)*pi/8+.21
  s.render.resolution_x=s.render.resolution_y=300 if f else 650
  s.render.filepath='/tmp/g/%s-%02d.png'%(k,f);b.ops.render.render(write_still=True)
 for o in list(root.children)+[root]:b.data.objects.remove(o,do_unlink=True)
