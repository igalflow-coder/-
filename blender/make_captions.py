# Builds ZACKD-style captions (1-2 big words at a time) from our-way-anim/public/voice/<name>_lines.json
# Usage: python make_captions.py ../our-way-anim/public/voice/ep2_milk_lines.json captions.ass
import json, sys
lines = json.load(open(sys.argv[1]))['lines']
def ts(t):
    h=int(t//3600); m=int(t%3600//60); s=t%60
    return f"{h}:{m:02d}:{s:05.2f}"
out = ["[Script Info]","ScriptType: v4.00+","PlayResX: 1080","PlayResY: 1920","",
"[V4+ Styles]","Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
"Style: Big,Arial,96,&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,1,0,0,0,100,100,0,0,1,7,3,2,60,60,620,1",
"Style: Small,Arial,40,&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,0,0,0,0,100,100,0,0,1,3,1,8,80,80,260,1",
"","[Events]","Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"]
for i,(s,e,text) in enumerate(lines):
    nxt = lines[i+1][0] if i+1 < len(lines) else e+0.6
    out.append(f"Dialogue: 0,{ts(s)},{ts(nxt)},Small,,0,0,0,,{text}")
    words = text.split(); chunks=[]; cur=[]
    for w in words:
        cur.append(w)
        if len(cur)==2 or len(w)>8 or w.endswith(('.',',')): chunks.append(' '.join(cur)); cur=[]
    if cur: chunks.append(' '.join(cur))
    dur = (e - s) / len(chunks)
    for k,c in enumerate(chunks):
        a = s + k*dur; b = s + (k+1)*dur if k < len(chunks)-1 else nxt
        out.append(f"Dialogue: 1,{ts(a)},{ts(b)},Big,,0,0,0,,{c.rstrip('.,')}")
open(sys.argv[2],'w').write('\n'.join(out)+'\n')
print('captions:', sys.argv[2])
