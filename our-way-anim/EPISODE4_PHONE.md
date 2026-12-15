# Episode 4: "This Phone Has Waited 100 Years to Send One Message" (long + 3 shorts)

Script v2 approved by Igal 15.12.2026 (project files: ep4_long/EPISODE4_script_v2.md). Built ahead of the narration.

## What is built
- `src/videos/elian/ep4.ts`: new places. `drawer` (the dark drawer of 2131 with the phone, charger, keys; at x 10 the
  2020s table at night with a phone face down that buzzes), `vitrine` (the museum case in 2140, label, a child's
  handprint, Elian and two children from behind), `wall4` (the research screen: 4 hours a day, phantom buzz, 16 billion
  phones, the first SMS, Tesla 1926, "Just think" 2014). The phone screen (`phoneDraw`) has modes: off, lock screen 2:14,
  the draft "Are you awake?" + "Draft · not sent", typed and deleted, empty battery, three dots, no new messages.
  Generic phone, no logo, no real interface.
- `src/videos/elian/Episode4.tsx`: one shot per line (103 lines), compositions `Episode4` and `Ep4Short-buzz`,
  `Ep4Short-drawer`, `Ep4Short-unsent` (each short line borrows an episode shot, `SHORT_PLAN`). Short 3 never shows the
  draft's words. First frame of each short = one big Anton word (BUZZ? / IN YOUR DRAWER / NEVER SENT).
- `audio/ep4_music.mjs` + `ep4_sound.mjs`: score, the buzz (synthesised motor + table rattle at every `[BUZZ]`), and the
  small-speaker filter on every `[PHONE]` section (same Jason voice, sounds like it comes out of the phone).
- `stills_cloud.mjs`: stills in a cloud container (Playwright Chromium + swangle).

## The timeline is an ESTIMATE until the narration is recorded
`public/voice/ep4_episode_timeline.json` and `ep4_shorts_timeline.json` were made by
`tools/ep4_estimate_timeline.py` from the approved script (`"estimated": true`, about 5:27). While estimated, the
compositions play no audio.

## After recording (planned 24.12, after the credit reset)
1. Record one take per section (`ep4_s01..s10`, voice Jason) plus the 3 shorts (`ep4_short_buzz/drawer/unsent.mp3`).
   Leave about 1.4 s of room where the script says [BUZZ] (after "Your phone" is the very start; after "...making up my
   voice.") and about 1.2 s of silence before "Are you awake?".
2. Lay the sections end to end into `public/voice/ep4_episode_full.mp3` and write the real word timings in the same
   format (dur, sections [a, b, file, "ELIAN"|"PHONE"], lines [a, b, text, phone], words [a, b, word] with `[BUZZ]`
   words where the buzz goes). Drop `"estimated"`. Same for the shorts file. Shots and captions follow by line index.
3. Stills, then render on Igal's PC (`npx remotion render Episode4 ...`, then `node ep4_sound.mjs in.mp4 out.mp4`;
   shorts: `SHORT=buzz node ep4_sound.mjs in.mp4 out.mp4 public/voice/ep4_short_buzz.mp3`).

Release (from 15.12, episode first): episode Sat 2.1.2027 20:00, shorts Sun 3.1, Tue 5.1, Thu 7.1 at 21:00.
