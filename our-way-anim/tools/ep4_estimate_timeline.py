# Builds an ESTIMATED timeline for episode 4 from the approved script (v2), so the film can be built and checked
# before the narration is recorded. After recording, replace public/voice/ep4_episode_timeline.json with the real
# ElevenLabs word timings (same format as ep3: dur, sections, lines, words); shots and captions follow by line index.
# Usage: python3 tools/ep4_estimate_timeline.py script_v2.md public/voice/ep4_episode_timeline.json
import json, re, sys
src, out = sys.argv[1], sys.argv[2]
txt = open(src, encoding="utf8").read().split("# The 3 shorts")[0]
secs = re.findall(r"## (S\d\d)[^\[]*\[(ELIAN|PHONE)\]\n(.*?)(?=\n## |\n---)", txt, re.S)
# word length model fitted to Jason on ep3 (about 2.8 words a second with pauses)
t, lines, words, sections = 0.5, [], [], []
for sid, who, body in secs:
    body = body.strip()
    s0 = t
    # sentences (keep the quotes with their sentence); [BUZZ] = 1.4 s of room for the vibration
    parts = re.split(r'(?<=[.?!])\s+|(?<=[.?!]")\s+', body)
    for p in parts:
        p = p.strip()
        if not p: continue
        if p.startswith("[BUZZ]"):
            words.append([round(t, 3), round(t + 0.01, 3), "[BUZZ]"]); t += 1.4; p = p[6:].strip()
        if p.startswith("..."): t += 0.6; p = p[3:].strip()
        if not p: continue
        if p == '"Are you awake?"': t += 1.2     # the silence before the reveal (leave it in the real edit too)
        a = t
        for w in p.split():
            if w == "[BUZZ]": t += 1.4; continue
            n = len(re.sub(r"\W", "", w)) * (2.2 if re.search(r"\d", w) else 1)
            d = 0.08 + 0.052 * n
            words.append([round(t, 3), round(t + d, 3), w]); t += d + 0.04
            if w.endswith(","): t += 0.16
        lines.append([round(a, 3), round(t, 3), p, 1 if who == "PHONE" else 0])
        t += 0.32
    sections.append([round(s0, 3), round(t - 0.32, 3), f"ep4_{sid.lower()}.mp3", who])
    t += 1.2
json.dump({"dur": round(t + 1.5, 2), "estimated": True, "sections": sections, "lines": lines, "words": words}, open(out, "w"))
print("dur", round(t, 1), "lines", len(lines), "words", len(words))
for i, l in enumerate(lines): print(i, l[0], l[2][:70])

# ---- the three shorts (their own recordings): one timeline each, same format
sh = open(src, encoding="utf8").read().split("# The 3 shorts")[1].split("# Sources")[0]
SHORTS = {}
for key, body in zip(["buzz", "drawer", "unsent"], re.findall(r"## Short \d[^\n]*\n(.*?)\n- ", sh, re.S)):
    t, ls, ws = 0.15, [], []
    for p in re.split(r'(?<=[.?!])\s+|(?<=[.?!]")\s+', body.strip()):
        p = p.strip()
        if p.startswith("[BUZZ]"): ws.append([round(t, 3), round(t + 0.01, 3), "[BUZZ]"]); t += 0.9; p = p[6:].strip()
        a = t
        for w in p.split():
            if w.startswith("..."): t += 0.4; w = w[3:]
            n = len(re.sub(r"\W", "", w)) * (2.2 if re.search(r"\d", w) else 1)
            d = 0.08 + 0.052 * n; ws.append([round(t, 3), round(t + d, 3), w]); t += d + 0.04
            if w.endswith(",") or w.endswith("..."): t += 0.25
        ls.append([round(a, 3), round(t, 3), p, 0]); t += 0.25
    SHORTS[key] = {"dur": round(t + 0.1, 2), "estimated": True, "lines": ls, "words": ws}
    print("short", key, round(t, 1), "s", len(ls), "lines")
json.dump(SHORTS, open(out.replace("ep4_episode_timeline.json", "ep4_shorts_timeline.json"), "w"))
