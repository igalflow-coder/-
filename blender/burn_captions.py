# Burns the milk-short captions onto rendered frames with Blender's sequencer, matching version A:
# a small full line on top, and big Anton chunks (BIG, as in MilkShort.tsx) with the starred word in the thread's cyan.
# (Used because the only ffmpeg on the render PC has no ass/subtitles filter.)
# Usage: blender -b -P burn_captions.py -- <frames_dir> <lines.json> <font.ttf> <out_dir> [test]
import bpy, blf, sys, os, json
a = sys.argv[sys.argv.index('--')+1:]
FR, LINES, FONT, OUT = [os.path.abspath(x) for x in a[:4]]
TEST = len(a) > 4 and a[4] == 'test'
FPS, W, H = 30, 1080, 1920
BIG = [
  ["YOUR HOUSE", "ORDERED *MILK*"], ["YOU DIDN'T", "*ASK* IT"], ["DIDN'T *NOTICE*"], ["YOUR FRIDGE", "TALKED", "*SUPERMARKET*"],
  ["*GROCERIES*", "ARRIVED"], ["YOUR *DOCTOR*"], ["*APPOINTMENT*"], ["YOUR *FRIEND*"], ["*DINNER*", "PLANNED"],
  ["*MILLIONS*", "CONVERSATIONS", "EVERY SECOND"], ["NO *HUMAN*", "HEARD THEM"], ["USING", "AN *APP*"], ["A SECOND", "*NERVOUS SYSTEM*"],
  ["PEOPLE", "OF *2026*"], ["NOT A *ROBOT*"], ["WITH *MILK*"],
]
CYAN = (0x6e/255, 0xeb/255, 1.0, 1.0)
BIG_SIZE, BIG_Y, SMALL_SIZE, SMALL_Y = 120, 640, 38, 1920 - 290   # y in pixels from the bottom

lines = json.load(open(LINES, encoding='utf-8'))['lines']
assert len(lines) == len(BIG), (len(lines), len(BIG))
files = sorted(f for f in os.listdir(FR) if f.lower().endswith('.png'))
sc = bpy.context.scene
sc.render.fps = FPS
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = W, H, 100
sc.view_settings.view_transform = 'Standard'
se = sc.sequence_editor_create()
strips = se.strips if hasattr(se, 'strips') else se.sequences
img = strips.new_image('frames', os.path.join(FR, files[0]), 1, 1)
for f in files[1:]:
    img.elements.append(f)
sc.frame_start, sc.frame_end = 1, len(files)

anton = bpy.data.fonts.load(FONT)
arial = bpy.data.fonts.load(r'C:\Windows\Fonts\arial.ttf')
fid = blf.load(FONT)
def width(txt, size):
    blf.size(fid, size); return blf.dimensions(fid, txt)[0]

fr = lambda t: int(round(t * FPS)) + 1
ch = [3]
def text(body, t0, t1, size, x, y, font, color, anchor_x, outline):
    s = strips.new_effect(f't{ch[0]}_{t0:.2f}', 'TEXT', ch[0], frame_start=fr(t0), length=max(fr(t1) - fr(t0), 1))
    ch[0] = 3 + (ch[0] - 2) % 6
    s.text = body; s.font_size = size; s.font = font; s.color = color
    s.use_outline = True; s.outline_color = (0, 0, 0, 1); s.outline_width = outline
    s.use_shadow = True; s.shadow_color = (0, 0, 0, 0.55)
    s.location = (x / W, y / H)
    s.anchor_x = anchor_x; s.anchor_y = 'CENTER'
    if hasattr(s, 'alignment_x'): s.alignment_x = anchor_x
    s.wrap_width = 0 if anchor_x != 'CENTER' else 1.0
    return s

for i, (s, e, line) in enumerate(lines):
    nxt = lines[i+1][0] if i+1 < len(lines) else e + 0.6
    text(line, s, nxt, SMALL_SIZE, W/2, SMALL_Y, arial, (1, 1, 1, 1), 'CENTER', 0.12)
    groups = BIG[i]; d = (e - s) / len(groups)
    for k, g in enumerate(groups):
        a0 = s + k*d; b0 = e + 0.3 if k == len(groups)-1 else s + (k+1)*d
        b0 = min(b0, nxt)
        # split "ORDERED *MILK*" into runs; lay them out left to right, centred as a whole
        parts = g.split('*')            # even index = white, odd index = cyan
        runs = [(p, j % 2 == 1) for j, p in enumerate(parts) if p]
        total = sum(width(p, BIG_SIZE) for p, _ in runs)
        x = W/2 - total/2
        for p, cy in runs:
            if p.strip():
                lead = len(p) - len(p.lstrip())
                xs = x + (width(p[:lead], BIG_SIZE) if lead else 0)
                text(p.strip(), a0, b0, BIG_SIZE, xs, BIG_Y, anton, CYAN if cy else (1, 1, 1, 1), 'LEFT', 0.16)
            x += width(p, BIG_SIZE)

sc.render.image_settings.file_format = 'PNG'
os.makedirs(OUT, exist_ok=True)
if TEST:
    for f in (40, 100, 600, 1100):
        if f <= len(files):
            sc.frame_set(f); sc.render.filepath = os.path.join(OUT, f'test_{f:04d}.png')
            bpy.ops.render.render(write_still=True)
else:
    sc.render.filepath = os.path.join(OUT, 'c_')
    bpy.ops.render.render(animation=True)
