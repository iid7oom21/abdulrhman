"""Original field recorder still. blender -b -t 2 -P tools/recordings/render_cover.py -- /tmp/recordings-cover.webp"""
import math,sys
from pathlib import Path
import bpy
from mathutils import Vector
from PIL import Image,ImageFilter

bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.engine='CYCLES';scene.cycles.samples=24;scene.cycles.use_denoising=False
scene.world=bpy.data.worlds.new('Evening');scene.world.use_nodes=True
scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.16,.22,.28,1)
scene.world.node_tree.nodes['Background'].inputs[1].default_value=.42
def material(name,color,rough,metal=0,grained=False):
    m=bpy.data.materials.new(name);m.use_nodes=True
    t=m.node_tree;b=t.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value=(*color,1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    if grained:
        noise=t.nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=28
        bump=t.nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.15;bump.inputs['Distance'].default_value=.019
        t.links.new(noise.outputs['Fac'],bump.inputs['Height']);t.links.new(bump.outputs['Normal'],b.inputs['Normal'])
    return m
wood=material('waxed timber',(.105,.046,.025),.45,0,True)
paper=material('aged stock',(.62,.47,.29),.76,0,True)
cream=material('bone enamel',(.53,.46,.30),.37,.17)
iron=material('blue iron',(.038,.059,.066),.35,.65,True)
black=material('wound brown tape',(.028,.019,.016),.37)
silver=material('brushed steel',(.45,.43,.36),.27,.72)
amber=material('oxide red',(.37,.067,.031),.48)
brass=material('brass',(.53,.31,.10),.25,.69)
def slab(name,xyz,size,mat,bevel=.025):
    bpy.ops.mesh.primitive_cube_add(size=1,location=xyz);o=bpy.context.object;o.name=name;o.dimensions=size
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(mat)
    if bevel:
        effect=o.modifiers.new('turned edges','BEVEL');effect.width=bevel;effect.segments=3
        o.modifiers.new('weighted edges','WEIGHTED_NORMAL')
    return o
def disc(name,x,y,z,r,depth,mat):
    bpy.ops.mesh.primitive_cylinder_add(vertices=80,radius=r,depth=depth,location=(x,y,z))
    o=bpy.context.object;o.name=name;o.data.materials.append(mat)
    effect=o.modifiers.new('machined edges','BEVEL');effect.width=.011;effect.segments=3
def light(xyz,aim,power,color,size):
    data=bpy.data.lights.new('practical','AREA');data.energy=power;data.color=color;data.shape='DISK';data.size=size
    o=bpy.data.objects.new('lamp',data);scene.collection.objects.link(o);o.location=xyz
    o.rotation_euler=(Vector(aim)-o.location).to_track_quat('-Z','Y').to_euler()
slab('table',(0,0,-.16),(14,9,.26),wood)
for j in range(5):
    leaf=slab('shift notes',(2.60,.0+j*.009,.03+j*.012),(1.44,2.15,.012),paper,.006)
    leaf.rotation_euler.z=-.08+j*.013
for j in range(7):
    slab('pencil mark',(2.60,.55-j*.12,.099),(.72-(j%3)*.09,.012,.006),wood,0).rotation_euler.z=-.04
slab('case',(0,0,.20),(3.92,2.64,.42),iron,.13)
slab('deck plate',(0,.05,.43),(3.67,2.32,.10),cream,.06)
slab('fader bank',(0,-.83,.496),(3.38,.52,.05),iron)
for i in range(7):
    key=slab('transport lever',(-1.27+i*.296,-.83,.565),(.22,.36,.10),silver if i not in [1,4] else amber)
for i in range(5):slab('speaker slots',(1.17+i*.08,-.84,.530),(.026,.32,.01),black,.006)
for x,r in [(-.84,.70),(.88,.67)]:
    y=.32
    disc('tape wound on spool',x,y,.545,r,.10,black)
    disc('spool flange',x,y,.62,r+.015,.058,silver)
    for i in range(5):
        a=2*math.pi*i/5+.2
        disc('spool aperture',x+.435*math.cos(a),y+.435*math.sin(a),.656,.115,.009,black)
    disc('locking hub',x,y,.672,.18,.055,iron)
    disc('brass pin',x,y,.716,.057,.036,brass)
for x in [-1.70,1.70]:
    for y in [-1.01,1.03]:disc('fixing',x,y,.498,.036,.016,silver)
light((-3,-2,4),(0,0,.25),335,(1,.65,.33),3)
light((1,3,3),(0,0,.4),248,(.46,.67,.9),3)
light((3,-3,2),(.8,0,.25),82,(1,.79,.48),1.7)
cam=bpy.data.cameras.new('Macro');o=bpy.data.objects.new('Inspection',cam);scene.collection.objects.link(o);scene.camera=o
o.location=(1.0,-4.3,5.45);o.rotation_euler=(Vector((.16,.01,.38))-o.location).to_track_quat('-Z','Y').to_euler()
cam.type='ORTHO';cam.ortho_scale=5.55
scene.render.resolution_x=720;scene.render.resolution_y=450;scene.render.resolution_percentage=100
output=Path(sys.argv[sys.argv.index('--')+1])
scene.render.filepath=str(output.with_suffix('.png'))
bpy.ops.render.render(write_still=True)
with Image.open(scene.render.filepath) as img:
    rgb=img.convert('RGB')
    Image.blend(rgb.filter(ImageFilter.MedianFilter(3)),rgb,.25).save(output,'WEBP',quality=83,method=6)
