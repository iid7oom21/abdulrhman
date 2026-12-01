"""Render eight original Room 03 inspection frames and a single mobile WebP.

blender -b -t 2 -P tools/room03/render_details.py -- /tmp/room03-details
The output sheet is placed in the staging directory alongside its PNG masters.
Requires Pillow on Blender's Python search path.
"""
from pathlib import Path
from mathutils import Vector
import os
import runpy
import sys

from PIL import Image, ImageFilter
import bpy

output = Path(sys.argv[sys.argv.index('--') + 1]).resolve()
output.mkdir(parents=True, exist_ok=True)
os.environ['RAVEN_ROOM_FRAMING_ONLY'] = '1'
source = Path(__file__).resolve().with_name('render_plates.py')
room = runpy.run_path(str(source))

# World coordinates refer to the same timber, hardware and materials seen from
# the player's standing points. All eight views show the untouched room.
frames = [
    ('tickets', (-1.10, .84, 1.62), (-1.08, 1.52, 1.00), 43),
    ('cabinet', (1.19, .03, 1.50), (1.62, 1.56, 1.07), 38),
    ('drawer', (-.78, .35, .88), (-.47, 1.32, .73), 33),
    ('wall', (1.03, .76, 1.71), (2.62, 1.16, 1.66), 39),
    ('projector', (1.95, -1.56, 1.68), (.88, -.12, 1.20), 36),
    ('panel', (.98, -.86, 1.54), (1.35, -2.13, 1.38), 38),
    ('box', (-1.29, -.64, 1.48), (-1.65, -1.78, 1.04), 38),
    ('door', (-.38, -.48, 1.52), (.09, -2.17, 1.32), 34),
]
scene, camera = bpy.context.scene, bpy.context.scene.camera
scene.render.resolution_x, scene.render.resolution_y = 400, 270
scene.render.resolution_percentage = 100
scene.cycles.samples = 12
size = (scene.render.resolution_x, scene.render.resolution_y)
sheet = Image.new('RGB', (size[0] * 4, size[1] * 2))
for index, (label, eye, target, lens) in enumerate(frames):
    camera.location = eye
    camera.rotation_euler = (Vector(target) - camera.location).to_track_quat('-Z', 'Y').to_euler()
    camera.data.lens = lens
    bpy.context.view_layer.update()
    path = output / (label + '.png')
    scene.render.filepath = str(path)
    bpy.ops.render.render(write_still=True)
    with Image.open(path) as image:
        rgb = image.convert('RGB')
        # Suppress isolated sample speckles while preserving the fine printed lines.
        cleaned = Image.blend(rgb.filter(ImageFilter.MedianFilter(3)), rgb, .18)
        sheet.paste(cleaned, (index % 4 * size[0], index // 4 * size[1]))
sheet.save(output / 'details.webp', 'WEBP', quality=79, method=6)
