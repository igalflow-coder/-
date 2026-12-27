# Daily shorts: "an item from your home in the museum of 2140" (Dec 2026)

Compositions `Daily-alarm`, `Daily-keys`, `Daily-magnets`, `Daily-dog` (1080x1920, 30 fps). Code: src/videos/elian/DailyShort.tsx (shots, captions), museum.ts (bedroom, hallway, vitrine sets; magnets, dog and floor machine added to the milk kitchen).

Render on the PC (from our-way-anim):

    npx remotion render src/index.ts Daily-alarm out/daily_alarm.mp4 --gl=angle
    set SHORT=1&& node ep3_sound.mjs out/daily_alarm.mp4 out/daily_alarm_sound.mp4 public/voice/daily_alarm.mp3

(same for keys, magnets, dog). Upload dates: alarm 19.12, keys 21.12, magnets 23.12, dog 24.12, 20:00 Israel. Related video: episode 3.

## Week 2 (25-31.12.2026): mug, switch, list, router, umbrella, candles, calendar
Compositions Daily-mug ... Daily-calendar (objects in src/videos/elian/objects2.ts), voices public/voice/daily_w2_*.mp3.
For each k in mug switch list router umbrella candles calendar:
  npx remotion render src/index.ts Daily-%k% out/daily_w2_%k%_raw.mp4 --gl=angle
  set SHORT=1&& node ep3_sound.mjs out/daily_w2_%k%_raw.mp4 "out/<final>.mp4" public/voice/daily_w2_%k%.mp3

## New openings (27.12.2026)
Studio stay-or-swipe numbers: shorts that open on "you" + a secret keep viewers (milk 63%, dog 45%), object descriptions lose them (alarm 7%).
Compositions Daily-switch2, Daily-umbrella2, Daily-candles2, Daily-calendar2: same shorts, first sentence replaced by a new hook line
(voices public/voice/daily_w2_<k>_v2.mp3, built from /mnt/project-files/daily_shorts/hooks_v2/). See rehook() in DailyShort.tsx.
For each k in switch2 umbrella2 candles2 calendar2 (k without the 2 is the voice name):
  npx remotion render src/index.ts Daily-%k% out/daily_w2_%k%_raw.mp4 --gl=angle
  set SHORT=1&& node ep3_sound.mjs out/daily_w2_%k%_raw.mp4 "out/<final>.mp4" public/voice/daily_w2_<k>_v2.mp3
