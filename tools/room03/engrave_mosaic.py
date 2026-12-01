"""Draw the original nine-section lighthouse print for the projectionist's mechanical box."""
import math
from pathlib import Path
import random
from PIL import Image, ImageDraw

size=720
image=Image.new('RGB',(size,size),'#d5b57a')
draw=ImageDraw.Draw(image)
ink='#222e33';sea='#254653'; blue='#4c7880'; gold='#dfbd77'; pale='#f2dca5'; red='#a85138'
rng=random.Random(903)
for y in range(540):
    t=y/539
    color=tuple(round(a*(1-t)+b*t) for a,b in zip((31,48,60),(116,145,141)))
    draw.line((0,y,720,y),fill=color)
for _ in range(1200):
    x=rng.randrange(720);y=rng.randrange(510);n=rng.randrange(2,11)
    draw.line((x,y,x+n,y-1),fill=blue,width=1)
draw.ellipse((108,60,241,193),fill=pale,outline=gold,width=5)
for y in range(76,190,8):
    draw.line((119,y,199-(y%22),y-3),fill=gold,width=2)
draw.polygon([(470,173),(0,210),(0,336),(470,188)],fill='#bac09a')
for j in range(12):
    draw.line([(0,220+j*8),(473,176+j)],fill='#d5d0a3',width=2)
# Far port cranes and roofs are silhouettes against the lighter sea horizon.
for x in range(-20,740,46):
    y=398+rng.randrange(-14,17)
    draw.polygon([(x,y),(x+23,y-12),(x+45,y),(x+45,447),(x,447)],fill=ink)
    draw.rectangle((x+12,y+8,x+19,y+16),fill=gold)
for x in (91,263,620):
    draw.line([(x,405),(x,320),(x+40,302)],fill=ink,width=5)
    draw.line([(x-27,330),(x+59,298)],fill=ink,width=3)
    draw.line([(x+51,300),(x+51,337)],fill=ink,width=2)
draw.polygon([(0,440),(195,434),(375,445),(558,430),(720,445),(720,720),(0,720)],fill=sea)
for y in range(450,730,13):
    points=[(x,y+round(6*math.sin(x/39+y/32))) for x in range(-20,750,8)]
    draw.line(points,fill=blue if y%2 else gold,width=3)
# Headland, tower and lantern room.
draw.polygon([(230,523),(375,432),(484,416),(569,450),(692,528),(720,552),(720,605),(545,557),(370,539)],fill=ink)
draw.polygon([(404,440),(430,212),(497,212),(530,440)],fill=pale,outline=ink,width=6)
draw.polygon([(425,252),(501,252),(507,303),(418,303)],fill=red)
draw.polygon([(414,348),(513,348),(519,385),(410,385)],fill=red)
draw.polygon([(487,219),(498,219),(529,438),(490,438)],fill='#ad8a57')
for y in range(225,436,9):
    draw.line([(438-(y-225)//11,y),(454-(y%17),y-2)],fill='#a68252',width=2)
draw.rectangle((429,153,498,211),fill=gold,outline=ink,width=6)
for x in (440,456,476,490):draw.line((x,155,x,208),fill=ink,width=4)
draw.polygon([(416,154),(464,114),(511,154)],fill=red,outline=ink,width=5)
draw.line((464,113,464,86),fill=ink,width=4)
draw.line((414,214,513,214),fill=ink,width=9)
for x in range(416,516,13):draw.line((x,192,x,216),fill=ink,width=3)
draw.line((414,191,514,191),fill=ink,width=3)
draw.rectangle((450,396,473,443),fill=ink);draw.arc((449,383,474,414),180,360,fill=ink,width=10)
# Moored late ferry below the quay; the shape straddles the tile seams.
draw.polygon([(46,549),(293,549),(271,580),(104,598),(65,578)],fill=ink,outline=gold,width=3)
draw.polygon([(99,546),(125,511),(227,511),(244,546)],fill=pale,outline=ink,width=4)
for x in range(127,225,21):draw.rectangle((x,522,x+12,535),fill=ink)
draw.line((174,510,174,451),fill=gold,width=4)
draw.line((174,459,248,548),fill=gold,width=2)
for j in range(4):
    draw.arc((40+j*26,282+j*3,69+j*26,300+j*3),185,349,fill=ink,width=3)
# Ink flecks and low-contrast crosshatching are shared across the eight movable fragments.
for _ in range(8500):
    x=rng.randrange(size);y=rng.randrange(size);c=image.getpixel((x,y))
    step=rng.choice((-11,-8,7,12));draw.point((x,y),tuple(max(0,min(255,v+step)) for v in c))
draw.rectangle((6,6,713,713),outline=gold,width=5)
draw.rectangle((14,14,705,705),outline=ink,width=2)
dest=Path(__file__).resolve().parents[2]/'raven/late-night/room03/art/mosaic.webp'
dest.parent.mkdir(parents=True,exist_ok=True)
image.save(dest,'WEBP',quality=85,method=6)
