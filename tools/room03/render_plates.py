"""Build the original projection booth and render its three standing points in Blender 4.
Run: blender -b -t 3 -P tools/room03/render_plates.py -- /tmp/room03-plates
The optional RAVEN_ROOM_SCALE percentage is for framing proofs.
"""
from pathlib import Path
import json
import math
import os
import random
import sys
import bpy
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view

random.seed(301)
out = Path(sys.argv[sys.argv.index('--') + 1])
out.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = 32
scene.cycles.use_denoising = False
scene.cycles.max_bounces = 4
scene.world = bpy.data.worlds.new('Harbour twilight')
scene.world.use_nodes = True
scene.world.node_tree.nodes['Background'].inputs[0].default_value = (.11,.17,.24,1)
scene.world.node_tree.nodes['Background'].inputs[1].default_value = .38
scene.render.resolution_x, scene.render.resolution_y = 1120, 630
scene.render.resolution_percentage = int(os.getenv('RAVEN_ROOM_SCALE','100'))
scene.render.image_settings.file_format = 'PNG'

def material(name, color, rough=.6, metal=0, emission=0, grain=None):
    m = bpy.data.materials.new(name); m.use_nodes = True
    tree=m.node_tree
    shader=tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value=(*color,1)
    shader.inputs['Roughness'].default_value=rough
    shader.inputs['Metallic'].default_value=metal
    if emission:
        shader.inputs['Emission Color'].default_value=(*color,1)
        shader.inputs['Emission Strength'].default_value=emission
    if grain:
        coords=tree.nodes.new('ShaderNodeTexCoord')
        mapping=tree.nodes.new('ShaderNodeVectorMath'); mapping.operation='MULTIPLY'
        mapping.inputs[1].default_value=grain
        tree.links.new(coords.outputs['Generated'],mapping.inputs[0])
        noise=tree.nodes.new('ShaderNodeTexNoise'); noise.inputs['Scale'].default_value=4
        tree.links.new(mapping.outputs[0],noise.inputs[0])
        ramp=tree.nodes.new('ShaderNodeValToRGB')
        for element,factor in zip(ramp.color_ramp.elements,(.38,1.4)):
            element.color=(*[min(1,c*factor) for c in color],1)
        tree.links.new(noise.outputs['Fac'],ramp.inputs[0])
        tree.links.new(ramp.outputs[0],shader.inputs['Base Color'])
        bump=tree.nodes.new('ShaderNodeBump'); bump.inputs['Strength'].default_value=.14; bump.inputs['Distance'].default_value=.025
        tree.links.new(noise.outputs['Fac'],bump.inputs['Height'])
        tree.links.new(bump.outputs['Normal'],shader.inputs['Normal'])
    return m

def cube(label,xyz,size,mat,bevel=.012):
    bpy.ops.mesh.primitive_cube_add(size=1,location=xyz)
    obj=bpy.context.object; obj.name=label;obj.dimensions=size
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bevel:
        mod=obj.modifiers.new('Worn rim','BEVEL');mod.width=bevel;mod.segments=2
        obj.modifiers.new('Face normals','WEIGHTED_NORMAL')
    obj.data.materials.append(mat);return obj

def cylinder(label,xyz,radius,depth,mat,axis=(0,0,1),vertices=32):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices,radius=radius,depth=depth,location=xyz)
    o=bpy.context.object;o.name=label;o.rotation_euler=Vector(axis).to_track_quat('Z','Y').to_euler()
    o.data.materials.append(mat)
    edge=o.modifiers.new('Turned edge','BEVEL');edge.width=min(depth/6,.009);edge.segments=2
    o.modifiers.new('Face normals','WEIGHTED_NORMAL')
    return o

def bar(label,start,end,width,mat):
    a,b=Vector(start),Vector(end)
    return cylinder(label,(a+b)/2,width,(a-b).length,mat,b-a,12)

def lit(label,xyz,aim,power,color,size):
    light=bpy.data.lights.new(label,'AREA');light.energy=power;light.color=color;light.shape='DISK';light.size=size
    obj=bpy.data.objects.new(label,light);bpy.context.collection.objects.link(obj);obj.location=xyz
    obj.rotation_euler=(Vector(aim)-obj.location).to_track_quat('-Z','Y').to_euler()
    return obj

def letters(label,body,xyz,size,mat,rot=(math.pi/2,0,0)):
    c=bpy.data.curves.new(label,'FONT');c.body=body;c.align_x='CENTER';c.align_y='CENTER';c.size=size;c.extrude=.0006
    o=bpy.data.objects.new(label,c);bpy.context.collection.objects.link(o);o.location=xyz;o.rotation_euler=rot;c.materials.append(mat);return o

wood=material('waxed walnut',(.25,.109,.045),.47,grain=(.55,17,4))
darkwood=material('old teak',(.102,.042,.023),.52,grain=(.45,13,3))
paint=material('sea green plaster',(.20,.31,.315),.91,grain=(2,2,2))
dark=material('blued iron',(.047,.069,.077),.41,.65)
brass=material('aged brass',(.43,.243,.091),.35,.67)
sage=material('enamel',(.105,.245,.23),.37,.35)
paper=material('archive cream',(.73,.62,.44),.88,grain=(2,1,1))
umber=material('aged card',(.35,.22,.125),.77)
red=material('oxblood fabric',(.235,.045,.028),.74,grain=(2,4,6))
stone=material('salt concrete',(.33,.32,.28),.9,grain=(3,4,2))
bright=material('warm glass',(1,.53,.19),.23,emission=3.8)
cool=material('harbour air',(.102,.28,.46),1,emission=.72)
night=material('harbour skyline',(.045,.087,.12),.86)
water=material('open water',(.12,.27,.33),.32,grain=(.2,8,.8))
rivet=material('dull nickel',(.31,.34,.32),.38,.68)
screenmat=material('retracted canvas',(.63,.61,.52),.86)
# North wall openings preserve the view to the water.
cube('Floor joists',(0,0,-.12),(5.65,4.8,.20),darkwood,0)
for i in range(19):
    x=-2.68+i*.292
    joint=random.uniform(-1.7,1.7)
    for a,b in [(-2.4,joint-.006),(joint+.006,2.4)]:
        cube('Floor board',(x,(a+b)/2,-.017),(.286,b-a,.049),wood if i%4 else darkwood,.003)
cube('West wall',(-2.83,0,1.65),(.15,4.85,3.3),paint)
cube('East wall',(2.83,0,1.65),(.15,4.85,3.3),paint)
cube('North sill wall',(0,2.39,.62),(5.7,.18,1.24),paint)
cube('North lintel',(0,2.39,2.93),(5.7,.18,.81),paint)
for x,w in [(-2.49,.65),(1.85,1.95)]:cube('Window return',(x,2.39,1.89),(w,.18,1.36),paint)
cube('Ceiling',(0,0,3.35),(5.8,4.92,.13),stone)
for x in [-2.4,-.7,1,2.6]:cube('Ceiling timber',(x,0,3.23),(.12,4.8,.18),darkwood)
for z,h in [(.10,.19),(.89,.066)]:
    cube('North skirting rail',(0,2.29,z),(5.58,.075,h),darkwood)
    for x in [-1.67,1.67]:
        cube('South skirting return',(x,-2.30,z),(2.19,.075,h),darkwood)
for x in [-2.73,2.73]:
    for z,h in [(.10,.19),(.89,.066)]:cube('Skirting rail',(x,0,z),(.075,4.66,h),darkwood)
for x in [-2.16,-1.12,-.1,.86]:cube('Window mullion',(x,2.29,1.89),(.069,.122,1.35),darkwood)
for z in [1.24,2.05,2.55]:cube('Window crossrail',(-.65,2.28,z),(3.08,.125,.062),darkwood)
cube('Window shelf',(-.65,2.24,1.23),(3.17,.28,.08),wood)
cube('Beyond the pier',(0,6.3,2.45),(16,.2,8.0),cool,0)
cube('Harbour water',(0,4.3,.96),(16,4.7,.10),water,0)
for i in range(23):
    x=-6+i*.57;h=random.uniform(.12,.52)
    cube('Far quay buildings',(x,5.7,1.05+h/2),(.58,.27,h),night,.02)
    for j in range(4):
        if random.random()>.68:
            cube('Quayside lit window',(x-.19+j*.095,5.548,1.10+h*.61),(.032,.012,.037),bright,.003)
    if i%2:cube('Harbour lamp',(x,5.5,1.19),(.035,.018,.045),bright)
for x in [-2.2,.3,2.9]:
    bar('Dock crane',(x,5.25,1.0),(x,5.25,2.15),.026,night)
    bar('Dock crane jib',(x-.36,5.25,1.89),(x+.74,5.25,2.36),.018,night)
    bar('Hauling line',(x+.65,5.25,1.69),(x+.65,5.25,2.32),.008,night)
for x,y,s in [(-1.6,4.38,.77),(-.6,4.69,.48),(.41,4.94,.52)]:
    cube('Harbour tug hull',(x,y,1.05),(s,.14,.08),night,.035)
    cube('Pilot house',(x+.08,y,1.13),(.26,.15,.13),night)
    cube('Pilot house window',(x+.09,y-.082,1.15),(.063,.008,.04),bright)
    bar('Mast',(x-.17,y,1.07),(x-.17,y,1.46),.012,night)
for i in range(58):
    x=random.uniform(-2.09,.80);z=random.uniform(1.29,2.49)
    bar('Rain trail',(x,2.34,z),(x+.009,2.34,z+random.uniform(.028,.12)),.0015,rivet)
# Archive desk, drawers, writing tools, paper and chair.
cube('Writing desk',(-.97,1.65,.93),(2.03,.82,.105),wood,.035)
for x in [-1.82,-.1]:
    for y in [1.35,1.98]:cube('Desk leg',(x,y,.46),(.088,.092,.90),darkwood)
cube('Drawer carcase',(-.47,1.70,.70),(.79,.64,.37),darkwood)
drawer=cube('Desk drawer',(-.47,1.35,.70),(.73,.11,.31),wood)
drawer_contents=[
    cube('Drawer base',(-.47,1.58,.553),(.67,.49,.035),wood),
    cube('Drawer side',(-.793,1.58,.638),(.026,.49,.18),wood),
    cube('Drawer side',(-.147,1.58,.638),(.026,.49,.18),wood),
    cube('Drawer manual',(-.53,1.46,.585),(.30,.23,.033),paper)]
pull=bar('Drawer handle',(-.56,1.268,.72),(-.38,1.268,.72),.017,brass)
for i in range(4):
    card=cube('Ticket stub',(-1.25+i*.115,1.47+.046*(i%2),.99+i*.003),(.135,.26,.009),paper if i%2 else umber)
    card.rotation_euler.z=.14*(i-2)
    for j in range(2):
        line=cube('Ticket printing',(-1.25+i*.115,1.475+j*.066+.046*(i%2),1.001+i*.003),(.090,.007,.002),red,0);line.rotation_euler.z=card.rotation_euler.z
cube('Stationery ledger',(-.67,1.85,1),(0.55,.36,.057),red,.01)
for x,y in [(-1.52,1.93),(-1.47,1.91)]:bar('Pencil',(x,y,.991),(x+.235,y-.068,.997),.006,brass)
cylinder('Lamp foot',(-1.75,1.72,1.007),.16,.045,brass)
bar('Lamp arm',(-1.75,1.72,1.03),(-1.75,1.72,1.47),.018,brass)
bar('Lamp arm',(-1.75,1.72,1.47),(-1.49,1.69,1.62),.018,brass)
bpy.ops.mesh.primitive_cone_add(vertices=48,radius1=.18,radius2=.055,depth=.13,location=(-1.47,1.68,1.57))
bpy.context.object.data.materials.append(sage)
cylinder('Lamp diffuser',(-1.47,1.68,1.506),.16,.011,bright)
lit('Desk lamp',(-1.47,1.65,1.47),(-1.10,1.34,.86),31,(1,.62,.28),.30)
cube('Chair cushion',(-1.96,.61,.49),(.47,.45,.09),red,.07)
for x in [-2.12,-1.8]:
    for y in [.46,.75]:cube('Chair rail',(x,y,.24),(.052,.052,.47),wood)
cube('Chair back',(-1.96,.40,.85),(.45,.057,.40),wood,.04)
for x in [-2.12,-1.8]:bar('Chair spindle',(x,.42,.48),(x,.40,1),.024,wood)
# Tall numbered archive cabinet.
cube('Cabinet case',(1.62,1.91,1.02),(1.04,.64,2.04),sage,.04)
for i in range(5):
    z=.27+i*.357
    cube('Cabinet front',(1.62,1.575,z),(.93,.063,.32),sage,.022)
    cube('Card frame',(1.62,1.533,z+.067),(.205,.021,.069),brass)
    cube('Index slip',(1.62,1.519,z+.067),(.148,.013,.041),paper)
    bar('Index pull',(1.54,1.493,z-.060),(1.70,1.493,z-.060),.013,dark)
cube('Cabinet cap',(1.62,1.90,2.065),(1.11,.70,.058),wood)
for j in range(2):cylinder('Film tin',(1.74,1.85,2.12+j*.048),.17,.042,rivet)
# South wall, old metal door and brass jamb. The open state looks into an amber foyer.
cube('Door lintel',(0,-2.39,2.88),(5.68,.18,.86),paint)
for x,w in [(-1.70,2.23),(1.70,2.23)]:cube('Door surround',(x,-2.39,1.20),(w,.18,2.48),paint)
cube('Corridor floor',(0,-3.48,-.03),(2.55,2.8,.09),wood)
cube('Foyer wall',(0,-4.53,1.30),(3.1,.14,3.2),umber)
for i in range(6):cube('Corridor panelling',(-1+i*.40,-4.40,1.21),(.31,.055,1.62),darkwood,.014)
cylinder('Foyer light',(0,-4.34,2.03),.12,.035,bright,(0,1,0))
lit('Light through doorway',(0,-3,2.2),(0,-4.4,.8),65,(1,.62,.28),.9)
for x in [-.54,.54]:cube('Doorframe',(x,-2.265,1.19),(.094,.16,2.38),brass)
cube('Doorframe head',(0,-2.265,2.37),(1.17,.17,.10),brass)
door_pivot=bpy.data.objects.new('Door hinge',None);bpy.context.collection.objects.link(door_pivot);door_pivot.location=(-.49,-2.29,0)
def on_door(o):
    loc=o.location.copy();o.parent=door_pivot;o.location=loc-door_pivot.location
on_door(cube('Door slab',(0,-2.29,1.15),(.98,.083,2.30),dark))
for z in [.67,1.56]:on_door(cube('Door raised panel',(0,-2.23,z),(.77,.025,.70),sage,.03))
on_door(cube('Door number plate',(0,-2.195,1.64),(.34,.025,.183),brass))
on_door(letters('Room number','03',(0,-2.169,1.64),.144,paper,rot=(math.pi/2,0,math.pi)))
on_door(bar('Door lever',(.37,-2.17,.92),(.19,-2.17,.92),.024,brass))
cube('Maintenance console',(1.36,-2.22,1.37),(.76,.15,.74),dark,.036)
cube('Maintenance fascia',(1.36,-2.13,1.37),(.68,.044,.66),sage)
for i in range(5):cylinder('Indicator',(1.13+.115*i,-2.091,1.50),.031,.025,paper,(0,1,0))
for i in range(4):cylinder('Switch',(1.16+.13*i,-2.089,1.29),.04,.033,dark,(0,1,0))
for x in [-1.99,-1.32]:
    for y in [-2.10,-1.69]:cube('Inspection bench leg',(x,y,.40),(.07,.07,.78),dark)
cube('Inspection bench',(-1.65,-1.9,.84),(1.03,.68,.09),wood)
cube('Mechanism chest',(-1.65,-1.89,1.04),(.63,.42,.33),brass,.03)
for i in range(3):
    for j in range(3):cube('Enamel slider',(-1.85+.2*i,-1.70, .95+j*.103),(.17,.055,.082),sage if (i+j)%2 else dark)
# Projector, glass objective, pair of sheet-steel reels, and sprung projection screen.
cube('Rolling projector stand',(.87,-.11,.72),(.72,.59,.10),wood)
for x in [.57,1.17]:
    for y in [-.36,.12]:cube('Projector cart',(x,y,.35),(.042,.042,.68),dark)
cube('Projector housing',(.86,-.12,.97),(.54,.33,.43),dark,.045)
for i in range(11):cube('Cooling slot',(.65+.039*i,-.291,1.02),(.012,.016,.12),rivet)
cylinder('Lens turret',(1.18,-.14,1.02),.10,.20,brass,(1,0,0))
cylinder('Optical glass',(1.291,-.14,1.02),.066,.018,sage,(1,0,0))
for x,z in [(.58,1.39),(1.07,1.46)]:
    bar('Reel arm',(x+.07,-.08,1.10),(x,-.08,z),.034,brass)
    cylinder('Black film spool',(x,-.10,z),.21,.083,dark,(0,1,0))
    for side in [-.157,-.044]:
        cylinder('Reel outer plate',(x,side,z),.214,.019,rivet,(0,1,0))
        for i in range(6):
            a=2*math.pi*i/6
            cylinder('Reel aperture',(x+.123*math.cos(a),side-.012,z+.123*math.sin(a)),.055,.009,dark,(0,1,0))
        cylinder('Reel hub',(x,side-.02,z),.045,.025,brass,(0,1,0))
cube('Screen pelmet',(2.66,-.45,2.60),(.14,1.83,.12),dark)
rolled=cube('Rolled fabric',(2.57,-.45,2.52),(.059,1.68,.082),screenmat)
screen=cube('Projection canvas',(2.595,-.45,1.85),(.042,1.68,1.33),screenmat);screen.hide_render=True
projection_lamp=lit('Projector light',(1.34,-.17,1.17),(2.6,-.44,1.82),110,(1,.86,.60),.09)
projection_lamp.hide_render=True
cube('Wall registration board',(2.672,1.16,1.67),(.084,.73,.93),wood)
cube('Chart paper',(2.620,1.16,1.67),(.014,.61,.81),paper)
for i in range(5):
    for j in range(6):
        cylinder('Printed registration dot',(2.605,.91+i*.124,1.38+j*.11),.014 if (i+j)%3 else .021,.007,dark,(1,0,0),16)
# Clock and rack at the perimeter.
cylinder('Clock case',(-2.7,.32,2.22),.26,.08,dark,(1,0,0))
cylinder('Clock dial',(-2.65,.32,2.22),.234,.017,paper,(1,0,0))
bar('Clock hand',(-2.63,.32,2.22),(-2.63,.34,2.37),.008,dark)
bar('Clock hand',(-2.63,.32,2.22),(-2.63,.19,2.20),.011,dark)
for index in range(3):
    z=.6+index*.46
    cube('West film shelf',(-2.47,-.68,z),(.49,1.22,.054),wood)
    for j in range(4):cylinder('Spare film can',(-2.42,-1+j*.25,z+.071),.12,.073,rivet)
lit('Cold window',(-.7,2.15,2.08),(0,-1.1,.80),250,(.45,.72,1),2.25)
lit('Ceiling practical',(1.3,-1.01,2.96),(.42,.5,1.0),115,(1,.70,.42),1.45)
lit('Reflected harbour light',(-2.2,-1.54,2.35),(.6,1.43,.92),95,(.74,.83,.91),1.45)
lit('Exit lantern',(1.65,-1.66,2.65),(.3,-2.35,1.25),64,(1,.64,.35),.85)

cam_data=bpy.data.cameras.new('Projection booth photographs');cam=bpy.data.objects.new('View',cam_data)
bpy.context.collection.objects.link(cam);scene.camera=cam
views={
  'archive': ((-.50,-1.0,1.55),(-.03,1.70,1.22),23,{'tickets':(-1.13,1.48,.99),'drawer':(-.47,1.29,.70),'cabinet':(1.62,1.54,1.16)}),
  'projection': ((-1.80,-1.61,1.43),(1.63,.18,1.48),24,{'projector':(.87,-.14,1.12),'wall':(2.61,1.16,1.67),'screen':(2.58,-.45,1.85)}),
  'exit': ((.20,1.75,1.55),(-.12,-2.13,1.28),26,{'door':(0,-2.16,1.36),'panel':(1.36,-2.11,1.4),'box':(-1.65,-1.66,1.11)})
}
coords={}
for key,(pos,target,lens,points) in views.items():
    cam.location=pos;cam.rotation_euler=(Vector(target)-cam.location).to_track_quat('-Z','Y').to_euler()
    cam_data.lens=lens;bpy.context.view_layer.update()
    coords[key]={}
    for obj,point in points.items():
        v=world_to_camera_view(scene,cam,Vector(point));coords[key][obj]=[round(v.x,4),round(1-v.y,4)]
    (out/'points.json').write_text(json.dumps(coords,indent=2)+'\n')
    if os.getenv('RAVEN_ROOM_FRAMING_ONLY'):
        continue
    for altered in (False,True):
        if key=='archive' and altered:
            drawer.location.y-=.38;pull.location.y-=.38
            for o in drawer_contents:o.location.y-=.38
        if key=='exit':door_pivot.rotation_euler.z=math.radians(-75 if altered else 0)
        if key=='projection':screen.hide_render=not altered;projection_lamp.hide_render=not altered
        suffix=('-on' if key=='projection' else '-open') if altered else ''
        scene.render.filepath=str(out/(key+suffix+'.png'));bpy.ops.render.render(write_still=True)
    if key=='archive':
        drawer.location.y+=.38;pull.location.y+=.38
        for o in drawer_contents:o.location.y+=.38
    door_pivot.rotation_euler.z=0;screen.hide_render=True;projection_lamp.hide_render=True
    (out/'points.json').write_text(json.dumps(coords,indent=2)+'\n')
