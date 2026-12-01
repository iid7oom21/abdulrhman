"""Export the original booth as interleaved triangle vertices for the optional WebGL view.
Run: blender -b -t 1 -P tools/room03/export_walk.py -- /tmp/room03-geometry
"""
from pathlib import Path
import os
import runpy
import struct
import bpy
from mathutils import Vector

here=Path(__file__).resolve().parent
os.environ['RAVEN_ROOM_FRAMING_ONLY']='1'
room=runpy.run_path(str(here/'render_plates.py'))
drawer={room['drawer'],room['pull'],*room['drawer_contents']}
data=bytearray()
for obj in bpy.context.scene.objects:
    if obj.type not in ('MESH','FONT','CURVE'):
        continue
    # The projection screen has a rolled and a lowered mesh. The other objects share the stills' positions.
    group=1 if obj in drawer else 2 if obj.parent==room['door_pivot'] else 3 if obj==room['screen'] else 4 if obj==room['rolled'] else 0
    if obj.hide_render and group!=3:
        continue
    mesh=obj.to_mesh(); mesh.calc_loop_triangles()
    mat=obj.data.materials[0]
    shader=mat.node_tree.nodes['Principled BSDF']
    base=shader.inputs['Base Color'].default_value
    color=tuple(round(255*(min(1,max(0,v))**(1/2.2))) for v in base[:3])
    if shader.inputs['Emission Strength'].default_value>0 and not group:
        group=5
    matrix=obj.matrix_world
    normal_matrix=matrix.to_3x3().inverted_safe().transposed()
    for face in mesh.loop_triangles:
        n=(normal_matrix @ face.normal).normalized()
        packed_n=tuple(round(127*v) for v in n)
        for index in face.vertices:
            pos=matrix @ mesh.vertices[index].co
            data.extend(struct.pack('<hhhbbbBBBBx',*[round(v*1000) for v in pos],*packed_n,*color,group))
    obj.to_mesh_clear()
dest=here.parents[1]/'raven/late-night/room03/art/booth.bin'
dest.write_bytes(struct.pack('<4sII',b'R03B',1,len(data)//14)+data)
print(f'BOOTH {len(data)//14} vertices, {len(data)+12} bytes')
