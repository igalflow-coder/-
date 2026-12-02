# Our Way, episode 2 short "Your House Ordered Milk" (version B: Blender diorama).
# Usage: blender -b -P milk_short.py -- <mode> [outdir]
#   mode: stills (one still per shot, for review) | anim (full 1080x1920 frames)
import bpy, math, sys, os, random
HERE = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE, 'world_ep2.py')).read())   # builds the street/kitchen world, defines helpers
args = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
MODE = args[0] if args else 'stills'
OUT = args[1] if len(args) > 1 else os.path.join(HERE, 'renders_milk')
FPS = 30
sc.render.fps = FPS

# ---------- extra sets (each far from the street so they never show in other shots) ----------
white = mat('white', (0.95,0.95,0.93), 0.4)
dark  = mat('dark', (0.05,0.05,0.07), 0.3)
screen= mat('screen', (0.9,0.95,1.0), 0.2, emit=(0.85,0.92,1.0), strength=0.6)
gold  = mat('gold', (0.85,0.65,0.25), 0.25)
wax   = mat('wax', (0.55,0.06,0.08), 0.35)
table = mat('table', (0.55,0.36,0.22), 0.45)
blue  = mat('blueband', (0.15,0.35,0.75), 0.5)
food  = mat('food', (0.85,0.55,0.25), 0.6)
green = mat('green', (0.3,0.6,0.25), 0.6)
ocean = mat('ocean', (0.12,0.28,0.55), 0.4)
land  = mat('land', (0.35,0.55,0.3), 0.7)
cardb = mat('card', (0.72,0.55,0.35), 0.8)

# delivery box that drops in front of the house
dbox = box('delivery', (0, 0, 0), (0.8,0.8,0.6), cardb, 0.02)
dbox.location = (-3.5, 1.0, 6.0)

# phone with a calendar (set at x=40)
box('t_phone', (40,0,-0.1), (6,6,0.2), table, 0)
ph = box('phone', (40,0,0.08), (1.4,2.8,0.12), dark, 0.12)
box('phscreen', (40,0,0.145), (1.25,2.6,0.01), screen, 0)
for r_ in range(5):
    for c_ in range(4):
        box(f'cal{r_}{c_}', (39.6+c_*0.27, 0.6-r_*0.3, 0.155), (0.22,0.24,0.01), mat('cell',(0.7,0.72,0.75),0.6), 0)
appt = box('appt', (0,0,0), (1.0,0.35,0.02), cyan, 0.02); appt.location = (40,-0.9,0.17)

# dinner table with two plates (set at x=50)
box('t_dinner', (50,0,-0.1), (6,4,0.2), table, 0)
for i,dy in enumerate((-0.8,0.8)):
    cyl(f'plate{i}', (50,dy,0.03), 0.6, 0.05, white)
    sphere(f'food{i}', (50,dy,0.15), 0.28, food, (1,1,0.45))
    sphere(f'greens{i}', (50.2,dy+0.15,0.2), 0.12, green)
cyl('candle', (51.2,0,0.4), 0.08, 0.8, white)

# the city web (set at y=60): grid of buildings, cyan threads along the streets
random.seed(7)
city_threads = []
blds = []
for gx in range(-6,7):
    for gy in range(-6,7):
        h = random.choice([1.5,2,2.5,3,4,6])
        blds.append(box(f'b{gx}_{gy}', (gx*3, 60+gy*3, h/2), (2.0,2.0,h), random.choice([wallo,shopA,shopB,shopC,wall]), 0.05))
box('cityground', (0,60,-0.05), (44,44,0.1), road, 0)
for k in range(28):
    x0,y0 = random.randint(-6,6)*3+1.5, 60+random.randint(-6,6)*3+1.5
    pts=[(x0,y0,0.15)]
    for s_ in range(4):
        if random.random()<0.5: x0 += random.choice([-3,3])*random.randint(1,3)
        else: y0 += random.choice([-3,3])*random.randint(1,3)
        pts.append((x0,y0,0.15))
    t = thread(f'city{k}', pts, 0.06); t.data.splines[0].order_u = 2; city_threads.append(t)

# hand holding a phone (set at x=60)
skin2 = skin
box('t_hand', (60,0,-0.1), (6,6,0.2), table, 0)
box('phone2', (60,0,1.2), (1.2,0.1,2.4), dark, 0.1)
box('phone2s', (60,-0.06,1.2), (1.08,0.01,2.2), screen, 0)
sphere('palm', (60,0.35,0.6), 0.6, skin2, (1.1,0.6,1.0))
for i in range(4):
    cyl(f'finger{i}', (60.62,0.1,0.9+i*0.28), 0.1, 0.45, skin2, (0,math.radians(90),0))
cyl('thumb', (59.4,-0.05,1.1), 0.11, 0.5, skin2, (0,math.radians(70),0))

# the globe wrapped in nerves (set at x=80)
globe = sphere('globe', (80,0,3), 2.5, ocean)
for i in range(7):
    sphere(f'cont{i}', (80+2.3*math.cos(i*0.9), 2.3*math.sin(i*0.9)*0.3, 3+2.3*math.sin(i*1.3)*0.6), 0.9, land, (1,0.5,0.8))
nerves=[]
for k in range(14):
    a = random.uniform(0,6.28); b = random.uniform(-1,1)
    pts=[]
    for s_ in range(9):
        th = a + s_*0.35; ph_ = b + 0.25*math.sin(s_*1.7+k)
        pts.append((80+2.62*math.cos(th)*math.cos(ph_), 2.62*math.sin(th)*math.cos(ph_), 3+2.62*math.sin(ph_)))
    nerves.append(thread(f'nerve{k}', pts, 0.035))

# wax seal 2140 (set at x=100)
box('paper', (100,0,0), (5,7,0.04), mat('paper',(0.96,0.93,0.85),0.8), 0)
cyl('seal', (100,0,0.08), 0.9, 0.12, wax)
bpy.ops.object.text_add(location=(100,0,0.15)); tx=bpy.context.object; tx.data.body='2140'
tx.data.align_x='CENTER'; tx.data.align_y='CENTER'; tx.data.size=0.55; tx.data.extrude=0.03; tx.data.materials.append(gold)

# milk carton on the kitchen table (set at x=120)
box('t_milk', (120,0,-0.1), (6,4,0.2), table, 0)
box('carton', (120,0,0.9), (0.9,0.9,1.8), white, 0.02)
box('cartonband', (120,-0.46,0.9), (0.92,0.02,0.6), blue, 0)
bpy.ops.mesh.primitive_cube_add(location=(120,0,1.8), rotation=(math.radians(45),0,0))
bpy.context.object.scale=(0.45,0.32,0.32); bpy.context.object.data.materials.append(white)
cyl('glass', (121.2,0,0.4), 0.25, 0.8, mat('milkglass',(0.97,0.97,0.95),0.15))

# ---------- shots: (start_s, end_s, cam_from, cam_to, target_from, target_to, lens) ----------
K = (HX, HY)
SHOTS = [
 (0.00, 2.40, (FX+0.2,FY-2.2,1.5),(FX+0.3,FY-1.6,1.45),(FX+0.4,FY-0.5,1.4),(FX+0.4,FY-0.5,1.4),32),   # fridge door, spark
 (2.40, 4.30, (WX-0.9,WY-3.2,2.3),(WX-0.7,WY-2.8,2.3),(WX,WY,2.0),(WX,WY,2.0),40),                 # woman with coffee
 (4.30, 5.85, (HX-1.0,HY-3.5,2.2),(HX-0.5,HY-3.8,2.4),(HX+1.5,HY+0.3,1.8),(HX+2.5,HY+0.2,1.8),26),     # thread slips out of window
 (5.85, 8.00, (-5,-13,1.5),(0,-13,1.0),(-5,-2,-0.6),(1,-2,-0.6),30),                              # cutaway, thread runs to market
 (8.00,10.30, (-2.2,-2.4,2.6),(-2.4,-2.0,2.4),(-3.5,1.0,0.3),(-3.5,1.0,0.3),35),                         # box drops at the door
 (10.30,11.95,(5,-10,3),(6.5,-9,2.5),(7,0,-0.5),(7,3,1),35),                                       # thread branches to clinic
 (11.95,13.90,(40,-0.6,6.5),(40,-0.5,5.5),(40,0,0),(40,-0.2,0),40),                                # phone: appointment pops
 (13.90,15.50,(10,-9,2),(12,-8,4),(12,0,-0.5),(12,4,3),35),                                        # thread climbs to friend
 (15.50,18.30,(50,-3.6,4.2),(50,-3.0,3.6),(50,0,0),(50,0,0),35),                                     # dinner ready
 (18.30,22.20,(0,40,6),(0,48,38),(0,60,0),(0,60,0),24),                                            # rise over the city web
 (22.20,24.40,(0,44,14),(2,45,15),(0,60,0),(0,60,0),24),                                           # silent night city
 (24.40,26.60,(60,-5.5,2.0),(60,-4.8,1.8),(60,0,1.1),(60,0,1.1),35),                               # hand with phone
 (26.60,30.50,(80,-13,3),(80,-11,3.8),(80,0,3),(80,0,3),40),                                           # nerves wrap the globe
 (30.50,33.70,(100,-0.5,5.5),(100,-0.3,4.2),(100,0,0),(100,0,0),40),                               # 2140 seal
 (33.70,35.80,(118,-5.5,2.2),(118.6,-4.8,2.0),(120.4,0,1.0),(120.4,0,1.0),35),                       # milk carton
 (35.80,37.40,(FX+0.2,FY-2.2,1.5),(FX+0.2,FY-2.2,1.5),(FX+0.4,FY-0.5,1.4),(FX+0.4,FY-0.5,1.4),32), # back to the fridge (loop)
]
F = lambda s: int(round(s*FPS))+1
sc.frame_start, sc.frame_end = 1, F(SHOTS[-1][1])-1

# animations: thread growth and night fall
main_t = threads[0]
for fr,val in ((0.3,0.02),(2.4,0.08),(4.8,0.30),(6.2,0.6),(8.0,0.8),(15.5,1.0)):
    main_t.data.bevel_factor_end = val; main_t.data.keyframe_insert('bevel_factor_end', frame=F(fr))
for t, s0 in zip(threads[1:], (6.8, 10.3, 13.9)):
    t.data.bevel_factor_end = 0.0; t.data.keyframe_insert('bevel_factor_end', frame=F(s0))
    t.data.bevel_factor_end = 1.0; t.data.keyframe_insert('bevel_factor_end', frame=F(s0+1.6))
for t in city_threads:
    t.data.bevel_factor_end = 0.0; t.data.keyframe_insert('bevel_factor_end', frame=F(18.3))
    t.data.bevel_factor_end = 1.0; t.data.keyframe_insert('bevel_factor_end', frame=F(21.0))
for i,t in enumerate(nerves):
    t.data.bevel_factor_end = 0.0; t.data.keyframe_insert('bevel_factor_end', frame=F(26.8+i*0.1))
    t.data.bevel_factor_end = 1.0; t.data.keyframe_insert('bevel_factor_end', frame=F(29.0+i*0.1))
globe.rotation_euler=(0,0,0); globe.keyframe_insert('rotation_euler', frame=F(26.6))
globe.rotation_euler=(0,0,0.6); globe.keyframe_insert('rotation_euler', frame=F(30.5))
dbox.location.z = 6.0; dbox.keyframe_insert('location', frame=F(8.0))
dbox.location.z = 0.36; dbox.keyframe_insert('location', frame=F(8.7))
appt.scale = (0.01,0.01,1); appt.keyframe_insert('scale', frame=F(12.0))
appt.scale = (1,1,1); appt.keyframe_insert('scale', frame=F(12.5))
bg = sc.world.node_tree.nodes['Background'].inputs
bg[1].default_value = 0.55; bg[1].keyframe_insert('default_value', frame=F(22.0))
bg[1].default_value = 0.03; bg[1].keyframe_insert('default_value', frame=F(22.4))
sun.data.energy = 6.5; sun.data.keyframe_insert('energy', frame=F(22.0))
sun.data.energy = 0.0; sun.data.keyframe_insert('energy', frame=F(22.4))
sun.data.energy = 0.0; sun.data.keyframe_insert('energy', frame=F(24.3))
sun.data.energy = 6.5; sun.data.keyframe_insert('energy', frame=F(24.4))
bg[1].default_value = 0.03; bg[1].keyframe_insert('default_value', frame=F(24.3))
bg[1].default_value = 0.55; bg[1].keyframe_insert('default_value', frame=F(24.4))

# one camera object per shot, bound with timeline markers
for i,(s0,s1,c0,c1,t0,t1,lens) in enumerate(SHOTS):
    bpy.ops.object.camera_add(location=c0); cam_i = bpy.context.object; cam_i.name=f'cam{i:02d}'
    cam_i.data.lens = lens; cam_i.data.sensor_fit='VERTICAL'
    tg = bpy.data.objects.new(f'tg{i:02d}', None); sc.collection.objects.link(tg); tg.location=t0
    con = cam_i.constraints.new('TRACK_TO'); con.target=tg; con.track_axis='TRACK_NEGATIVE_Z'; con.up_axis='UP_Y'
    cam_i.keyframe_insert('location', frame=F(s0)); tg.keyframe_insert('location', frame=F(s0))
    cam_i.location=c1; tg.location=t1
    cam_i.keyframe_insert('location', frame=F(s1)); tg.keyframe_insert('location', frame=F(s1))
    m = sc.timeline_markers.new(f'shot{i:02d}', frame=F(s0)); m.camera = cam_i
    cam_i.data.dof.use_dof = True; cam_i.data.dof.focus_object = tg; cam_i.data.dof.aperture_fstop = 4.0

r = sc.render
r.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.use_denoising=True
sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Punchy'
r.resolution_x, r.resolution_y = 1080, 1920
os.makedirs(OUT, exist_ok=True)
if MODE == 'stills':
    r.resolution_percentage = 40
    sc.cycles.samples = 24
    for i,(s0,s1,*_) in enumerate(SHOTS):
        f = F((s0+s1)/2); sc.frame_set(f); sc.camera = bpy.data.objects[f'cam{i:02d}']
        r.filepath = os.path.join(OUT, f'shot{i:02d}.png'); bpy.ops.render.render(write_still=True)
else:
    r.engine = 'BLENDER_EEVEE_NEXT' if 'BLENDER_EEVEE_NEXT' in [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items] else 'BLENDER_EEVEE'
    r.image_settings.file_format = 'PNG'
    r.filepath = os.path.join(OUT, 'frames', 'f_')
    bpy.ops.render.render(animation=True)
