// Daily shorts, Dec 2026: "an item from your home in the museum of 2140". One everyday object per short (alarm clock,
// keys, fridge magnets, the dog and the floor machine), ~20-27 s, a shot every 2-3 s cut on the narration's words,
// ZACKD captions (one or two big words, the key word in thread cyan), a small archive tag at the top, and a last line
// that flows back into the first (loop). The present is the faded archive print; 2140 is the gold room of glass cases.
import React from "react";
import { continueRender, delayRender } from "remotion";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { Inner, ArchivePrint, Shot, pickShot, ease, L3, ramp, clamp01, lerp } from "./Elian";
import { SANS, SERIF } from "./paint";
import { Milk } from "./milk";
import { Museum, ITEM } from "./museum";
import { World } from "./world";

export const FPS = 30;
const THREAD_CYAN = "#6eebff";

/** word start times from the recording (ElevenLabs alignment); the spec splits the same words into caption chunks */
type Def = { voice: string; end: number; tag: string; starts: number[]; spec: string; shots: (W: (i: number) => number) => Shot[] };

const still = (p: [number, number, number], l: [number, number, number], fov = 38, cInf = 6, push = 0.12) => (u: number) => {
  const pos = L3(p, [p[0] + (l[0] - p[0]) * push, p[1] + (l[1] - p[1]) * push, p[2] + (l[2] - p[2]) * push], u);
  return { pos, look: l, fov, focus: l, cInf };
};
const move = (p0: [number, number, number], p1: [number, number, number], l0: [number, number, number], l1: [number, number, number], fov = 40, cInf = 4) => (u: number) =>
  ({ pos: L3(p0, p1, u), look: L3(l0, l1, u), fov, focus: L3(l0, l1, u), cInf });

// ------------------------------------------------------------------ bedroom / vitrine camera marks
const CLK: [number, number, number] = [1.28, 0.65, -1.42];
const clkCam = (d: number, dy = 0.03, side = 0): [number, number, number] => [CLK[0] - 0.34 * d + side, CLK[1] + dy, CLK[2] + 0.94 * d];
const WIDE = move([0.6, 1.7, 3.8], [0.1, 1.45, 2.4], [-0.6, 1.2, 0], [-0.6, 1.2, 0], 40, 4);
const CASE: [number, number, number] = [-0.6, 1.22, 0];
const caseCam = (d: number, dy = 0.12, dx = 0): [number, number, number] => [CASE[0] + dx, CASE[1] + dy, CASE[2] + d];

export const DAILY: Record<string, Def> = {
  alarm: {
    voice: "voice/daily_alarm.mp3", end: 23.36, tag: "ARCHIVE ITEM 031",
    starts: [0, 0.192, 0.36, 0.48, 1.147, 1.429, 1.867, 1.98, 2.387, 3.18, 4, 4.73, 5.893, 6.674, 7.893, 8.053, 8.34, 8.453, 8.606, 8.933, 9.26, 9.94, 10.533, 10.66, 10.8, 11.166, 11.86, 12.709, 13.5, 14.444, 14.84, 15.08, 15.253, 15.4, 15.587, 15.973, 16.48, 17.008, 17.248, 17.76, 18.3, 18.86, 19.552, 19.712, 19.886, 20.187, 20.293, 20.75, 20.992, 21.2, 21.867, 22.467, 22.86],
    spec: "You paid / a *machine* / to *scream* / at you. / Every *morning.* / On *purpose.* / In *2140,* / we found one / in almost / every *bedroom.* / Set to / the *same* minute. / *Six* *thirty.* / Our *children* / asked who / it was *angry* at. / We told them: / *no* one. / You were just *afraid* / of *sleeping* / through your *life.* / So every / *morning...*",
    shots: (W) => [
      // 1. already ringing: extreme close-up of the bells and the hammer
      { a: 0, b: W(8), set: "bedroom", look: "day", past: true, cam: move(clkCam(0.56, 0.08), clkCam(0.46, 0.07), [CLK[0], 0.58, CLK[2]], [CLK[0], 0.58, CLK[2]], 38, 9), state: () => ({ ring: 1 }) },
      // 2. "Every morning.": the bed, a lump under the blanket that twitches, the clock shaking on the nightstand
      { a: W(8), b: W(10), set: "bedroom", look: "day", past: true, cam: still([2.6, 1.3, 1.6], [0.7, 0.55, -1.2], 44, 3), state: () => ({ ring: 1 }) },
      // 3. "On purpose.": the dial, 6:30, the winding key turning at the back
      { a: W(10), b: W(12), set: "bedroom", look: "day", past: true, cam: still(clkCam(0.32, 0.0), CLK, 34, 9), state: (t) => ({ ring: 0, wind: ramp(t, W(10), W(12)) }) },
      // 4. "In 2140, we found one in almost every bedroom.": the gold room, a row of cases, each with the same clock
      { a: W(12), b: W(21), set: "vitrine", look: "hall", past: false, cam: move([0.5, 1.7, 3.8], [-0.55, 1.15, 1.75], [-0.6, 1.15, 0], [-0.6, 0.78, 0.3], 40, 6), state: (t) => ({ item: ITEM.alarm, found: Math.round(9412 * ease(ramp(t, W(16), W(21)))) }) },
      // 5. "Set to the same minute. Six thirty.": macro of the dial in the case
      { a: W(21), b: W(28), set: "vitrine", look: "hall", past: false, cam: move(caseCam(0.55, 0.06), caseCam(0.42, 0.04), [CASE[0], 1.19, 0], [CASE[0], 1.19, 0], 34, 9), state: () => ({ item: ITEM.alarm }) },
      // 6. "Our children asked who it was angry at.": two children of 2140 look at it, from behind; one lifts her hands
      { a: W(28), b: W(36), set: "vitrine", look: "hall", past: false, cam: move([-0.3, 1.3, 4.2], [-0.4, 1.25, 3.5], CASE, CASE, 40, 4), state: (t) => ({ item: ITEM.alarm, kids: 1, kidUp: t > W(33) ? 1 : 0 }) },
      // 7. "We told them: no one.": low, over the plate ITEM 031, the clock silent
      { a: W(36), b: W(41), set: "vitrine", look: "hall", past: false, cam: move(caseCam(1.1, -0.25, 0.3), caseCam(0.9, -0.2, 0.15), [CASE[0], 1.05, 0.2], [CASE[0], 1.1, 0.1], 38, 6), state: () => ({ item: ITEM.alarm, kids: 1 }) },
      // 8. "You were just afraid of sleeping through your life.": the bedroom, bed made, empty; the light sweeps
      { a: W(41), b: W(50), set: "bedroom", look: "day", past: true, cam: move([2.4, 1.5, 2.0], [2.1, 1.4, 1.4], [0.3, 0.6, -1.2], [0.5, 0.6, -1.3], 42, 3), state: (t) => ({ lump: 0, sun: lerp(0.4, 2.2, ramp(t, W(41), W(50))) }) },
      // 9. "So every morning...": back on the bells, they start again (loop)
      { a: W(50), b: 99, set: "bedroom", look: "day", past: true, cam: move(clkCam(0.62, 0.09), clkCam(0.56, 0.08), [CLK[0], 0.58, CLK[2]], [CLK[0], 0.58, CLK[2]], 38, 9), state: (t) => ({ ring: ramp(t, W(52), W(52) + 0.2) }) },
    ],
  },
  keys: {
    voice: "voice/daily_keys.mp3", end: 26.0, tag: "ARCHIVE ITEM 036",
    starts: [0, 0.2, 0.514, 0.76, 1.027, 1.387, 1.472, 1.657, 2.24, 3.333, 3.8, 4.04, 4.144, 4.44, 4.64, 5.467, 6.046, 7.28, 7.728, 7.968, 8.267, 8.853, 9.472, 9.653, 9.8, 10.08, 10.192, 10.347, 10.467, 10.88, 11.253, 11.4, 11.58, 11.84, 12.613, 12.752, 12.92, 13.24, 13.38, 13.493, 13.853, 14.66, 15.472, 15.68, 16.18, 16.77, 17.16, 17.333, 17.653, 18.12, 18.789, 19.413, 20.12, 20.46, 20.7, 21.307, 22.04, 22.307, 22.68, 23.088, 23.94, 24.046, 24.373, 24.707, 25.093, 25.232, 25.429],
    spec: "You carried / little *metal* *teeth* / in your *pocket.* / *Everywhere.* / To *prove* / a *door* / was yours. / In *2140,* / doors just *know* us. / So when we found / a ring of *seven* keys / in one old *coat,* / we went looking / for the seven *doors.* / *Six* / were *gone.* / The *seventh* / was still *there.* / Still *locked.* / Still *waiting* / for you. / We never / *found* you. / Only / the little / *metal* *teeth* / in your *pocket.*",
    shots: (W) => [
      // 1. macro: the ring of keys swinging, already moving
      { a: 0, b: W(8), set: "hallway", look: "day", past: true, cam: move([-0.55, 1.0, -0.8], [-0.58, 0.99, -0.9], [-0.68, 0.97, -1.3], [-0.68, 0.97, -1.3], 36, 9), state: () => ({ swing: 1 }) },
      // 2. "Everywhere.": the old coat on its hook, the keys hanging from the pocket
      { a: W(8), b: W(9), set: "hallway", look: "day", past: true, cam: still([-0.5, 1.25, 0.6], [-0.85, 1.15, -1.35], 40, 4), state: () => ({ swing: 0.6 }) },
      // 3. "To prove a door was yours.": a key turns in the lock
      { a: W(9), b: W(15), set: "hallway", look: "day", past: true, cam: still([1.02, 1.04, -0.98], [1.25, 0.96, -1.3], 34, 9), state: (t) => ({ turn: ease(ramp(t, W(12), W(14))) }) },
      // 4. "In 2140, doors just know us.": the gold room, the keys in a case
      { a: W(15), b: W(21), set: "vitrine", look: "hall", past: false, cam: move([-1.4, 1.5, 1.6], [-2.0, 1.45, 0.9], [-5.7, 1.3, -2.5], [-5.7, 1.3, -2.5], 42, 3), state: (t) => ({ item: ITEM.keys, door2: ramp(t, W(18), W(20) + 0.3) }) },
      // 5. "So when we found a ring of seven keys in one old coat,": the case close, the seven keys fanned
      { a: W(21), b: W(34), set: "vitrine", look: "hall", past: false, cam: move(caseCam(1.1, 0.8), caseCam(0.95, 0.7), [CASE[0], 1.07, 0.0], [CASE[0], 1.07, 0.0], 40, 9), state: () => ({ item: ITEM.keys }) },
      // 6. "we went looking for the seven doors.": the street of seven doors
      { a: W(34), b: W(41), set: "hallway", look: "day", past: true, cam: move([-3.2, 1.7, 1.5], [-2.6, 1.65, 1.4], [10.5, 1.4, -1.9], [10.5, 1.4, -1.9], 46, 1), state: (t) => ({ count: 7 * ramp(t, W(34), W(41) - 0.1) }) },
      // 7. "Six were gone.": six doors sink away in dust
      { a: W(41), b: W(44), set: "hallway", look: "day", past: true, cam: still([-2.6, 1.65, 1.4], [10.5, 1.4, -1.9], 46, 1, 0.03), state: (t) => ({ gone: ramp(t, W(41), W(44)) }) },
      // 8. "The seventh was still there. Still locked. Still waiting for you.": the last door, warm light under it
      { a: W(44), b: W(55), set: "hallway", look: "day", past: true, cam: move([15.9, 1.5, 3.0], [15.5, 1.35, 2.0], [15, 1.1, -1.8], [15, 1.0, -1.8], 40, 4), state: () => ({ gone: 1, glow7: 1 }) },
      // 9. "We never found you.": the case again, kids at the glass
      { a: W(55), b: W(62), set: "vitrine", look: "hall", past: false, cam: move([-0.5, 2.05, 0.95], [-0.55, 1.9, 0.72], [-0.6, 1.07, 0.0], [-0.6, 1.07, 0.0], 40, 9), state: () => ({ item: ITEM.keys }) },
      // 10. "Only the little metal teeth in your pocket.": back to the swinging keys (loop)
      { a: W(62), b: 99, set: "hallway", look: "day", past: true, cam: move([-0.56, 1.01, -0.85], [-0.58, 1.0, -0.92], [-0.68, 0.97, -1.3], [-0.68, 0.97, -1.3], 36, 9), state: () => ({ swing: 1 }) },
    ],
  },
  magnets: {
    voice: "voice/daily_magnets.mp3", end: 21.36, tag: "ARCHIVE ITEM 037",
    starts: [0, 0.11, 0.36, 0.448, 0.72, 0.992, 1.184, 1.511, 2.4, 2.777, 3.16, 3.3, 3.424, 4.22, 4.467, 5.08, 5.28, 6.16, 6.368, 6.6, 6.747, 6.928, 7.168, 7.44, 8.053, 8.674, 9.72, 9.88, 10.12, 10.288, 10.54, 10.787, 11.147, 11.22, 11.347, 11.909, 12.848, 13.084, 13.493, 13.632, 14.032, 14.846, 15.16, 15.3, 15.408, 15.669, 16.1, 16.192, 16.373, 16.702, 17.6, 18.36, 18.533, 18.853, 19.96, 20.107, 20.256, 20.702],
    spec: "You covered / a *cold* box / with tiny *pictures.* / Of *places* / you had been. / A *tower.* / A *beach.* / A *city* / you never / went *back* to. / In *2140,* / our *walls* / can show / any *place* / in the world. / *Nobody* / puts *anything* on them. / Your *fridge* / was the only *museum* / you ever / built *yourself.* / And you / *built* it... / out of / tiny *pictures.*",
    shots: (W) => [
      // 1. the fridge door full of tiny pictures; one more snaps on
      { a: 0, b: W(8), set: "kitchen", look: "bright", past: true, cam: move([-0.4, 1.45, 0.9], [-0.85, 1.4, 0.15], [-2.0, 1.0, -2.2], [-2.0, 1.2, -2.1], 42, 3), state: (t) => ({ noWoman: 1, snap: ease(ramp(t, 0.1, 0.45)), snapAt: 0.45 }) },
      // 2. "Of places you had been.": a slow slide across them
      { a: W(8), b: W(13), set: "kitchen", look: "bright", past: true, cam: move([-2.25, 1.6, -1.3], [-1.75, 1.45, -1.3], [-2.25, 1.58, -1.96], [-1.75, 1.43, -1.96], 38, 9), state: () => ({ noWoman: 1 }) },
      // 3-5. "A tower." "A beach." "A city you never went back to.": one magnet each, very close
      { a: W(13), b: W(15), set: "kitchen", look: "bright", past: true, cam: still([-2.015, 1.7, -1.6], [-2.015, 1.7, -1.93], 34, 10), state: () => ({ noWoman: 1 }) },
      { a: W(15), b: W(17), set: "kitchen", look: "bright", past: true, cam: still([-2.255, 1.36, -1.6], [-2.255, 1.36, -1.93], 34, 10), state: () => ({ noWoman: 1 }) },
      { a: W(17), b: W(24), set: "kitchen", look: "bright", past: true, cam: move([-1.695, 1.34, -1.58], [-1.695, 1.34, -1.66], [-1.695, 1.34, -1.93], [-1.695, 1.34, -1.93], 34, 10), state: () => ({ noWoman: 1 }) },
      // 6. "In 2140, our walls can show any place in the world.": the gold room's wall screen, a drifting landscape
      { a: W(24), b: W(35), set: "vitrine", look: "hall", past: false, cam: move([0.4, 2.2, -4], [0.2, 2.5, -6.5], [0, 3, -16], [0, 3, -16], 48, 0), state: () => ({ item: ITEM.magnets }) },
      // 7. "Nobody puts anything on them.": the children walk past the empty wall
      { a: W(35), b: W(40), set: "vitrine", look: "hall", past: false, cam: still([-0.4, 1.3, 4.4], [-0.5, 1.8, -8], 44, 2, 0.05), state: (t) => ({ item: ITEM.magnets, kids: 1, kidX: lerp(-0.6, 0.6, ramp(t, W(35), W(40))) }) },
      // 8. "Your fridge was the only museum you ever built yourself.": the magnets laid out in the case, gold light
      { a: W(40), b: W(50), set: "vitrine", look: "hall", past: false, cam: move(caseCam(0.55, 0.35), caseCam(0.4, 0.3), [CASE[0], 1.07, 0], [CASE[0], 1.07, 0], 36, 9), state: () => ({ item: ITEM.magnets }) },
      // 9. "And you built it... out of tiny pictures.": back in the kitchen, the whole fridge; then the door again (loop)
      { a: W(50), b: W(54), set: "kitchen", look: "bright", past: true, cam: move([-1.2, 1.4, 0.6], [-1.5, 1.4, -0.4], [-2.0, 1.2, -2.0], [-2.0, 1.3, -2.0], 42, 4), state: () => ({ noWoman: 1 }) },
      { a: W(54), b: 99, set: "kitchen", look: "bright", past: true, cam: move([-1.735, 1.62, -1.45], [-1.735, 1.62, -1.6], [-1.735, 1.62, -1.93], [-1.735, 1.62, -1.93], 34, 10), state: () => ({ noWoman: 1 }) },
    ],
  },
  dog: {
    voice: "voice/daily_dog.mp3", end: 27.12, tag: "ARCHIVE ITEM 035",
    starts: [0, 0.24, 0.533, 0.862, 1.577, 2.46, 2.7, 3.467, 4.04, 4.304, 4.613, 4.77, 5.46, 5.6, 5.92, 6.187, 6.3, 6.544, 6.88, 7.347, 7.747, 8.112, 8.29, 8.66, 8.8, 10.016, 10.613, 10.752, 10.9, 11, 11.456, 12.133, 12.608, 12.867, 13.216, 13.3, 13.44, 13.747, 14.533, 15.177, 15.787, 16.8, 17.493, 18.12, 18.28, 18.44, 18.684, 19.16, 19.472, 19.653, 20.12, 20.256, 20.38, 21.184, 22.16, 22.453, 22.768, 23.536, 24.02, 24.36, 24.604, 25.977, 26.36, 26.54],
    spec: "Your *dog* / loved *everyone.* / *Except* / one *machine.* / In every home / we *studied,* / the dog *barked* / at the same / small *round* thing / that *cleaned* / the floor. / Then we read / the machine's *logs.* / It went *quiet* / when the dog *slept.* / It *waited.* / Every *day.* / It was the first / *friendship* / between your *machines* / and your *animals.* / Your dog / never *knew.* / Your dog / loved *everyone...* / except one *machine.*",
    shots: (W) => [
      // 1. the dog, tail going, already moving
      { a: 0, b: W(4), set: "kitchen", look: "bright", past: true, cam: move([2.6, 0.5, 3.7], [2.6, 0.46, 3.4], [2.6, 0.33, 1.6], [2.6, 0.33, 1.6], 38, 6), state: () => ({ noWoman: 1, dog: 0 }) },
      // 2. "Except one machine.": the round machine rolls in; the dog freezes
      { a: W(4), b: W(7), set: "kitchen", look: "bright", past: true, cam: still([2.9, 0.55, 4.5], [2.9, 0.27, 1.4], 40, 3), state: (t) => ({ noWoman: 1, dog: 0, bx: lerp(4.1, 3.2, ease(ramp(t, W(4), W(6)))), bz: 1.3, brot: -0.4 }) },
      // 3. "In every home we studied,": the gold room, the machine in its case
      { a: W(7), b: W(12), set: "vitrine", look: "hall", past: false, cam: WIDE, state: () => ({ item: ITEM.vacuum }) },
      // 4. "the dog barked at the same small round thing that cleaned the floor.": barking, the machine backs off
      { a: W(12), b: W(25), set: "kitchen", look: "bright", past: true, cam: move([2.9, 0.6, 4.6], [2.9, 0.55, 4.2], [2.9, 0.3, 1.4], [2.9, 0.3, 1.4], 40, 3), state: (t) => ({ noWoman: 1, dog: 1, bx: 3.2 + 0.2 * ease(ramp(t, W(16), W(22))), bz: 1.3, brot: -0.4 }) },
      // 5. "Then we read the machine's logs.": the wall screen, the log lines appear
      { a: W(25), b: W(31), set: "vitrine", look: "hall", past: false, cam: move([0.1, 3.0, -4.6], [0, 3.0, -5.2], [0, 3, -16], [0, 3, -16], 46, 0), state: (t) => ({ item: ITEM.vacuum, wall: 100 + 1 + 9 * ramp(t, W(25), W(31) + 1.5) }) },
      // 6. "It went quiet when the dog slept.": night, the dog curled up, the machine stopped, its light dims
      { a: W(31), b: W(38), set: "kitchen", look: "night", past: true, cam: move([2.9, 0.7, 4.4], [2.9, 0.6, 3.9], [2.9, 0.18, 1.4], [2.9, 0.18, 1.4], 40, 4), state: (t) => ({ noWoman: 1, dog: 2, bx: 3.15, bz: 1.25, brot: -0.4, night: 1.5, led: lerp(1, 0.25, ramp(t, W(35), W(38))) }) },
      // 7. "It waited. Every day.": the machine's light breathing slowly, close
      { a: W(38), b: W(42), set: "kitchen", look: "night", past: true, cam: still([3.05, 0.3, 1.9], [3.15, 0.1, 1.25], 36, 9), state: (t) => ({ noWoman: 1, dog: 2, bx: 3.15, bz: 1.25, brot: -0.4, night: 1.5, led: 0.3 + 0.25 * (0.5 + 0.5 * Math.sin(t * 2.2)) }) },
      // 8. "It was the first friendship between your machines and your animals.": a gold thread from the dog, a cyan one
      //    from the machine, meeting in the air
      { a: W(42), b: W(53), set: "kitchen", look: "night", past: true, cam: move([2.8, 1.0, 4.2], [2.8, 1.2, 3.8], [2.8, 0.7, 1.4], [2.8, 0.8, 1.4], 44, 3), state: (t) => ({ noWoman: 1, dog: 2, bx: 3.15, bz: 1.25, brot: -0.4, night: 1.5, led: 0.6, dthr: ease(ramp(t, W(43), W(50))), bthr: ease(ramp(t, W(43), W(50))) }) },
      // 9. "Your dog never knew.": the sleeping dog, close
      { a: W(53), b: W(57), set: "kitchen", look: "night", past: true, cam: still([2.6, 0.45, 2.9], [2.6, 0.18, 1.6], 38, 8), state: () => ({ noWoman: 1, dog: 2, bx: 3.15, bz: 1.25, brot: -0.4, night: 1.5, led: 0.4 }) },
      // 10. "Your dog loved everyone... except one machine.": day again, tail going, the machine rolls in (loop)
      { a: W(57), b: 99, set: "kitchen", look: "bright", past: true, cam: move([2.6, 0.46, 3.4], [2.9, 0.55, 4.5], [2.6, 0.33, 1.6], [2.9, 0.27, 1.4], 40, 4), state: (t) => ({ noWoman: 1, dog: 0, bx: lerp(4.2, 3.2, ease(ramp(t, W(61), W(63) + 0.5))), bz: 1.3, brot: -0.4 }) },
    ],
  },
};

// ------------------------------------------------------------------ captions
type Chunk = { a: number; b: number; text: string };
const chunks = (d: Def): Chunk[] => {
  const parts = d.spec.split("/").map((s) => s.trim().split(/\s+/));
  const n = parts.reduce((s, p) => s + p.length, 0);
  if (n !== d.starts.length) throw new Error(`caption spec has ${n} words, recording has ${d.starts.length}`);
  let i = 0;
  return parts.map((p, k) => {
    const a = d.starts[i]; i += p.length;
    const b = k === parts.length - 1 ? d.end + 0.3 : d.starts[i];
    return { a, b, text: p.join(" ").toUpperCase().replace(/[.,:]/g, "") };
  });
};
const ANTON = "AntonOurWay";
if (typeof document !== "undefined" && !(document as unknown as { _anton?: boolean })._anton) {
  (document as unknown as { _anton?: boolean })._anton = true;
  const h = delayRender("caption font");
  new FontFace(ANTON, `url(${staticFile("fonts/Anton-Regular.ttf")})`).load().then((f) => { document.fonts.add(f); continueRender(h); }).catch(() => continueRender(h));
}
const colored = (text: string) => text.split(/(\*[^*]+\*)/).filter(Boolean).map((p, i) =>
  p.startsWith("*") ? <span key={i} style={{ color: THREAD_CYAN }}>{p.slice(1, -1)}</span> : <span key={i}>{p}</span>);

const Captions: React.FC<{ t: number; cs: Chunk[] }> = ({ t, cs }) => {
  const c = cs.find((x) => t >= x.a && t < x.b);
  if (!c) return null;
  const age = (t - c.a) * FPS, pop = age < 3 ? 0.82 + 0.06 * age : 1;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 1210 }}>
      <div style={{ fontFamily: `${ANTON}, ${SANS}`, fontSize: 138, color: "#ffffff", textAlign: "center", maxWidth: 980, lineHeight: 1.0,
        WebkitTextStroke: "16px #0b0a0c", paintOrder: "stroke fill", transform: `scale(${pop})`, letterSpacing: 2 }}>{colored(c.text)}</div>
    </AbsoluteFill>
  );
};
/** the small archive tag at the top: the same on every frame, it makes the series feel like a collection */
const Tag: React.FC<{ text: string }> = ({ text }) => (
  <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 210 }}>
    <div style={{ fontFamily: SERIF, color: "#f2cf7a", fontSize: 40, letterSpacing: 8, background: "rgba(10,8,6,0.5)", padding: "10px 28px", borderRadius: 8, border: "2px solid rgba(232,190,110,0.6)", textShadow: "0 2px 0 #2a1a08" }}>{text}</div>
  </AbsoluteFill>
);

export const dailyFrames = (k: string) => Math.round((DAILY[k].end + 0.4) * FPS);
const cache: Record<string, { shots: Shot[]; cs: Chunk[] }> = {};
const get = (k: string) => {
  if (!cache[k]) { const d = DAILY[k]; cache[k] = { shots: d.shots((i) => d.starts[i]), cs: chunks(d) }; }
  return cache[k];
};
const setup = (w: World) => { const m = new Milk(w); new Museum(w, m); };

export const DailyShort: React.FC<{ which: string }> = ({ which }) => {
  const d = DAILY[which], { shots, cs } = get(which);
  const f = useCurrentFrame(), t = f / FPS;
  const s = pickShot(shots, t);
  // a short gold flash on every cut into 2140
  let gold = 0;
  shots.forEach((x, i) => { if (!x.past && i > 0 && shots[i - 1].past) gold = Math.max(gold, 0.6 * ramp(t, x.a - 0.12, x.a) * (1 - ramp(t, x.a, x.a + 0.3))); });
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill>
        <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: false, stencil: false, toneMappingExposure: 1.0 }} camera={{ fov: 40, near: 0.05, far: 2000 }}>
          <Inner shots={shots} setup={setup} pastGrain={0.045} />
        </ThreeCanvas>
      </AbsoluteFill>
      {s.past && <AbsoluteFill style={{ opacity: 0.45 }}><ArchivePrint f={f} /></AbsoluteFill>}
      {gold > 0 && <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, #fffaf0 0%, #ffd890 50%, #c88a30 100%)", opacity: clamp01(gold) }} />}
      <Tag text={d.tag} />
      <Captions t={t} cs={cs} />
      <Audio src={staticFile(d.voice)} />
    </AbsoluteFill>
  );
};
