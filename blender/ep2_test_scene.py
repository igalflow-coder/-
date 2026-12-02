import bpy, math, sys
from mathutils import Vector
args = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
MODE = args[0] if args else 'still'

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

def mat(name, color, rough=0.6, emit=None, strength=0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Roughness'].default_value = rough
    if emit:
        b.inputs['Emission Color'].default_value = (*emit, 1)
        b.inputs['Emission Strength'].default_value = strength
    return m

def box(name, loc, size, m, bevel=0.03):
    bpy.ops.mesh.primitive_cube_add(location=loc)
    o = bpy.context.object; o.name = name
    o.scale = (size[0]/2, size[1]/2, size[2]/2)
    bpy.ops.object.transform_apply(scale=True)
    if bevel:
        mod = o.modifiers.new('bv', 'BEVEL'); mod.width = bevel; mod.segments = 3
    o.data.materials.append(m)
    bpy.ops.object.shade_smooth()
    return o

def sphere(name, loc, r, m, scale=(1,1,1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=48, ring_count=24)
    o = bpy.context.object; o.name = name; o.scale = scale
    o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o

def cyl(name, loc, r, d, m, rot=(0,0,0)):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=d, location=loc, rotation=rot, vertices=48)
    o = bpy.context.object; o.name = name
    o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o

# palette: warm 2026 morning
grass = mat('grass', (0.32,0.55,0.22), 0.8)
soil  = mat('soil', (0.36,0.22,0.13), 0.95)
soil2 = mat('soil2', (0.28,0.17,0.10), 0.95)
road  = mat('road', (0.18,0.18,0.20), 0.7)
walk  = mat('walk', (0.75,0.72,0.66), 0.7)
wall  = mat('wall', (0.96,0.80,0.55), 0.7)
wallo = mat('wallout', (0.95,0.93,0.90), 0.6)
floor = mat('floor', (0.45,0.25,0.14), 0.4)
roof  = mat('roof', (0.30,0.33,0.42), 0.6)
fridge= mat('fridge', (0.85,0.87,0.90), 0.25)
metal = mat('metal', (0.6,0.6,0.62), 0.3)
wood  = mat('wood', (0.62,0.42,0.26), 0.5)
skin  = mat('skin', (0.85,0.62,0.50), 0.5)
hair  = mat('hair', (0.18,0.11,0.07), 0.6)
robe  = mat('robe', (0.90,0.80,0.70), 0.8)
mug   = mat('mug', (0.95,0.95,0.92), 0.3)
glass = mat('glass', (0.75,0.88,1.0), 0.05, emit=(1.0,0.85,0.6), strength=1.5)
leaf  = mat('leaf', (0.25,0.50,0.20), 0.8)
trunk = mat('trunk', (0.35,0.24,0.15), 0.8)
shopA = mat('shopA', (0.96,0.55,0.25), 0.6)
shopB = mat('shopB', (0.90,0.92,0.95), 0.6)
shopC = mat('shopC', (0.55,0.70,0.85), 0.6)
red   = mat('red', (0.85,0.12,0.12), 0.5)
cyan  = mat('cyan', (0.1,0.9,1.0), 0.3, emit=(0.15,0.85,1.0), strength=20)

# ground with cutaway soil block (front face at y=-3)
box('grass', (2,6,-0.05), (34,18,0.1), grass, 0)
box('soilblock', (2,6,-1.6), (34,18,3.0), soil, 0)
for i in range(7):
    box(f'layer{i}', (2-16+i*5.5, -2.98, -2.6+ (i%3)*0.35), (5.0,0.05,0.25), soil2, 0)
box('road', (4,-0.2,0.01), (30,2.6,0.04), road, 0)
for i in range(8):
    box(f'dash{i}', (-9+i*3.6,-0.2,0.04), (1.2,0.12,0.02), walk, 0)
box('walk', (4,1.6,0.03), (30,1.0,0.06), walk, 0)

# dollhouse kitchen at x=-8, open front
HX, HY = -8.5, 4.5
box('floor', (HX,HY,0.12), (6,5,0.2), floor, 0.01)
box('backwall', (HX,HY+2.5,1.8), (6,0.25,3.4), wall)
box('leftwall', (HX-3,HY,1.8), (0.25,5,3.4), wall)
# right wall with window hole: build from pieces
box('rw_low', (HX+3,HY,0.55), (0.25,5,0.9), wall)
box('rw_high',(HX+3,HY,3.05), (0.25,5,0.9), wall)
box('rw_a',   (HX+3,HY-1.6,1.8),(0.25,1.8,1.6), wall)
box('rw_b',   (HX+3,HY+1.85,1.8),(0.25,1.3,1.6), wall)
box('window', (HX+3,HY+0.15,1.8),(0.06,1.6,1.6), glass, 0)
box('ceiling',(HX,HY,3.55),(6.3,5.3,0.15), wallo, 0.01)
# roof prism
bpy.ops.mesh.primitive_cylinder_add(vertices=3, radius=3.8, depth=5.6, location=(HX,HY,4.55), rotation=(math.radians(90),0,math.radians(90)))
r=bpy.context.object; r.scale=(1,0.55,1); r.data.materials.append(roof)
# fridge
FX, FY = HX-2.0, HY+1.7
box('fridge', (FX,FY,1.25), (1.3,1.1,2.3), fridge, 0.08)
box('fr_gap', (FX,FY-0.56,1.55), (1.32,0.02,0.03), metal, 0)
box('fr_h1', (FX+0.5,FY-0.6,2.0), (0.06,0.08,0.6), metal, 0.02)
box('fr_h2', (FX+0.5,FY-0.6,1.0), (0.06,0.08,0.6), metal, 0.02)
# counter
box('counter', (HX+0.2,HY+2.0,0.7), (3.0,0.9,1.0), wood, 0.03)
box('ctop', (HX+0.2,HY+2.0,1.22), (3.1,1.0,0.08), wallo, 0.02)
cyl('kettle', (HX+0.8,HY+2.0,1.45), 0.2, 0.4, metal)
# woman by the window, seen from the side/back, holding mug
WX, WY = HX+1.9, HY+0.1
cyl('body', (WX,WY,1.05), 0.32, 1.6, robe)
sphere('chest', (WX,WY,1.85), 0.34, robe, (1,0.85,0.8))
sphere('head', (WX,WY,2.35), 0.27, skin)
sphere('hairback', (WX-0.05,WY,2.42), 0.28, hair, (1.0,1.02,0.95))
sphere('bun', (WX-0.22,WY,2.6), 0.14, hair)
cyl('arm', (WX+0.25,WY-0.15,1.65), 0.08, 0.55, robe, (math.radians(70),0,math.radians(20)))
cyl('mug', (WX+0.45,WY-0.35,1.78), 0.09, 0.18, mug)
# trees
for i,(tx,ty) in enumerate([(-2.5,5),(1,7.5),(13,4),(16,7)]):
    cyl(f'trunk{i}', (tx,ty,0.7), 0.15, 1.4, trunk)
    sphere(f'leaf{i}', (tx,ty,2.0), 1.0, leaf, (1,1,1.15))
# shops
def shop(name, x, color, h=3.0):
    box(name, (x,5,h/2), (3.4,3.2,h), color)
    box(name+'_win', (x,3.38,1.0), (2.6,0.05,1.2), glass, 0)
    box(name+'_awn', (x,3.2,1.9), (3.0,0.5,0.12), color, 0.02)
shop('market', 2.0, shopA, 3.0)
shop('clinic', 7.0, shopB, 3.4)
box('cross1', (7.0,3.36,2.7), (0.7,0.05,0.2), red, 0); box('cross2', (7.0,3.36,2.7), (0.2,0.05,0.7), red, 0)
shop('friend', 12.0, shopC, 4.4)

# the cyan thread: fridge -> down through floor -> under the street -> up into each building
def thread(name, pts, bevel=0.05):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions='3D'
    sp = cu.splines.new('NURBS'); sp.points.add(len(pts)-1)
    for i,p in enumerate(pts): sp.points[i].co = (*p,1)
    sp.order_u = 3; sp.use_endpoint_u = True
    cu.bevel_depth = bevel; cu.bevel_resolution = 4
    ob = bpy.data.objects.new(name, cu); sc.collection.objects.link(ob)
    ob.data.materials.append(cyan); return ob
main = [(FX+0.3,FY-0.7,1.4),(FX+0.6,FY-1.6,0.9),(FX+0.6,FY-2.2,0.3),(FX+0.6,-3.1,-0.6),(-4,-3.1,-1.3),(2,-3.1,-1.3),(7,-3.1,-1.3),(12,-3.1,-1.3)]
threads = [thread('main', main)]
for x in (2,7,12):
    threads.append(thread(f'up{x}', [(x,-3.1,-1.3),(x,-3.1,-0.4),(x,-2.0,0.3),(x,1.5,0.15),(x,3.5,0.4),(x,3.5,0.9)], 0.035))
    sphere(f'node{x}', (x,-3.1,-1.3), 0.16, cyan)
    sphere(f'nodeb{x}', (x,3.45,0.9), 0.12, cyan)

# world + sun (warm morning)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs[0].default_value = (0.30,0.58,0.95,1)
w.node_tree.nodes['Background'].inputs[1].default_value = 0.55
bpy.ops.object.light_add(type='SUN', rotation=(math.radians(55), math.radians(10), math.radians(-35)))
sun = bpy.context.object; sun.data.energy = 6.5; sun.data.color=(1.0,0.82,0.6); sun.data.angle = math.radians(6)
bpy.ops.object.light_add(type='AREA', location=(HX,HY-1,3.3)); a=bpy.context.object; a.data.energy=150; a.data.size=3; a.data.color=(1,0.85,0.7)

import random
random.seed(3)
rock = mat('rock',(0.45,0.42,0.40),0.9)
for i in range(40):
    sphere(f'rock{i}', (random.uniform(-14,18),-3.0,random.uniform(-2.9,-0.3)), random.uniform(0.08,0.25), rock, (1.3,0.5,0.9))
teal = mat('teal',(0.12,0.45,0.48),0.5)
box('upper', (HX+0.2,HY+2.2,2.7), (3.0,0.5,0.8), teal, 0.03)
box('lowerdoor', (HX+0.2,HY+1.53,0.7), (2.8,0.04,0.8), teal, 0.01)
tile = mat('tile',(0.85,0.93,0.95),0.2)
box('splash', (HX+0.2,HY+2.36,1.7), (3.0,0.04,0.8), tile, 0)
cyl('pot', (HX-0.9,HY+2.0,1.4), 0.15, 0.3, mat('pot',(0.75,0.35,0.2),0.6))
sphere('plant', (HX-0.9,HY+2.0,1.7), 0.25, leaf)
box('outside', (HX+3.6,HY+0.15,1.8), (0.05,1.8,1.8), mat('sunout',(1,0.8,0.5),0.5,emit=(1.0,0.75,0.45),strength=3), 0)
# camera
bpy.ops.object.camera_add(location=(-1,-20,4.2)); cam = bpy.context.object; sc.camera = cam
cam.data.lens = 35
tgt = bpy.data.objects.new('tgt', None); sc.collection.objects.link(tgt); tgt.location=(0,1,-0.3)
c = cam.constraints.new('TRACK_TO'); c.target = tgt; c.track_axis='TRACK_NEGATIVE_Z'; c.up_axis='UP_Y'
cam.data.dof.use_dof = True; cam.data.dof.focus_object = tgt; cam.data.dof.aperture_fstop = 5.6

r = sc.render; r.engine='CYCLES'; sc.cycles.device='CPU'
sc.cycles.samples = 64; sc.cycles.use_denoising = True
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Punchy'
r.film_transparent = False

if MODE == 'still':
    r.resolution_x, r.resolution_y = 1280, 720
    r.filepath = '//renders/blender_cutaway_wide.png'
    bpy.ops.render.render(write_still=True)
    # close-up: fridge + woman inside kitchen (macro style)
    cam.location = (HX+0.5,-2.5,2.2); tgt.location=(HX-0.6,HY+1.2,1.4); cam.data.lens=30; cam.data.dof.aperture_fstop=2.8
    r.filepath = '//renders/blender_kitchen_close.png'
    bpy.ops.render.render(write_still=True)
    # vertical for shorts
    cam.location=(-1,-18,6); tgt.location=(-3,1,0); cam.data.lens=28; cam.data.dof.aperture_fstop=5.6
    r.resolution_x, r.resolution_y = 720, 1280
    r.filepath = '//renders/blender_vertical.png'
    bpy.ops.render.render(write_still=True)
elif MODE == 'anim':
    # thread grows from the fridge, camera dollies from kitchen close-up out to the cutaway
    r.resolution_x, r.resolution_y = 960, 540
    sc.cycles.samples = 20
    sc.frame_start, sc.frame_end = 1, 96; r.fps = 24
    for t in threads:
        t.data.bevel_factor_end = 0.0; t.data.keyframe_insert('bevel_factor_end', frame=1 if t.name=='main' else 40)
        t.data.bevel_factor_end = 1.0; t.data.keyframe_insert('bevel_factor_end', frame=60 if t.name=='main' else 80)
    cam.location=(HX+0.5,-2.5,2.2); cam.keyframe_insert('location', frame=1)
    tgt.location=(HX-0.6,HY+1.2,1.4); tgt.keyframe_insert('location', frame=1)
    cam.location=(0,-24,7.5); cam.keyframe_insert('location', frame=84)
    tgt.location=(1.5,2,0.2); tgt.keyframe_insert('location', frame=84)
    cam.data.dof.aperture_fstop = 8
    r.image_settings.file_format='PNG'
    r.filepath = '//renders/frames/f_'
    bpy.ops.render.render(animation=True)
