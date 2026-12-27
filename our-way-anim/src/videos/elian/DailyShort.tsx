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
import { Objects2, ITEM2 } from "./objects2";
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
type V3 = [number, number, number];

// ------------------------------------------------------------------ week 2 (25-31.12): kitchen / hallway / vitrine marks
const MUG: V3 = [2.75, 0.95, -2.35], MF: V3 = [-0.34, 0, 0.94]; // the mug on the counter and the way its print faces
const mugAt = (d: number, dy: number, side = 0): V3 => [MUG[0] + MF[0] * d + side * 0.94, MUG[1] + dy, MUG[2] + MF[2] * d + side * 0.34];
const NOTE: V3 = [-1.995, 1.32, -1.955];          // the shopping list on the fridge door
const CAL: V3 = [-0.8, 1.55, -2.885];             // the calendar on the kitchen wall
const CAKE: V3 = [0.55, 0.785, 0.3];              // the birthday cake on the table
const SW: V3 = [0.22, 1.18, -1.395];              // the light switch
const RT: V3 = [-1.7, 1.53, -1.3];                // the router on its shelf
const UMB: V3 = [1.62, 0.45, -1.28];              // the umbrella by the front door
const TO_CASE = move([0.5, 1.7, 3.8], [-0.55, 1.35, 1.6], [-0.6, 1.15, 0], [-0.6, 1.15, 0], 40, 6);
const SCREEN = move([0.1, 3.0, -4.6], [0, 3.0, -5.4], [0, 3, -16], [0, 3, -16], 46, 0);
const SCREEN_NEAR = move([0, 3.0, -6.0], [0, 3.0, -6.4], [0, 3, -16], [0, 3, -16], 46, 0);
const KIDS_AT_CASE = move([-0.3, 1.3, 4.2], [-0.4, 1.25, 3.5], CASE, CASE, 40, 4);
const NIGHT_HALL = { hallL: 0.2, lamp: 0 };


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
  mug: {
    voice: "voice/daily_w2_mug.mp3", end: 27.04, tag: "ARCHIVE ITEM 038",
    starts: [0, 0.12, 0.293, 0.86, 1.326, 1.64, 1.813, 2.16, 2.86, 3.573, 3.872, 4.027, 4.133, 4.45, 4.84, 5.017, 5.427, 6.267, 7.006, 7.893, 8.053, 8.373, 8.827, 8.944, 9.232, 9.44, 10.023, 11.16, 11.307, 11.392, 11.552, 11.7, 11.824, 12.133, 12.667, 13.696, 14.48, 16.29, 17.7, 18.82, 19.88, 20.114, 20.352, 20.52, 20.691, 21.37, 22.048, 22.28, 22.42, 22.547, 23.14, 23.7, 23.808, 24.044, 24.448, 24.693, 25.584, 25.907, 26.293, 26.44, 26.613],
    spec: "It was / *chipped.* / The *handle* / was glued / *twice.* / You drank from it / every *morning* / for *eleven* years. / In *2140,* / we found *millions* / of *cups* like this. / Almost all of them / said the *same* thing. / *World's* *best.* / *Dad.* / *Mom.* / *Grandma.* / You never *bought* them / for *yourselves.* / *Someone* / gave you / the *title.* / And you kept / *drinking* from it... / even after / it was *chipped.*",
    shots: (W) => [
      // 1. the whole mug on the counter, the chip in its rim and the print facing us
      { a: 0, b: W(3), set: "kitchen", look: "bright", past: true, cam: move(mugAt(0.46, 0.17), mugAt(0.4, 0.15), [MUG[0], 1.0, MUG[2]], [MUG[0], 1.0, MUG[2]], 36, 9), state: () => ({ noWoman: 1, mug: 1 }) },
      // 2. "The handle was glued twice.": close on the handle, the two amber glue lines
      { a: W(3), b: W(8), set: "kitchen", look: "bright", past: true, cam: move(mugAt(0.18, 0.06, 0.16), mugAt(0.15, 0.06, 0.14), [MUG[0] + 0.04, 1.0, MUG[2] - 0.01], [MUG[0] + 0.04, 1.0, MUG[2] - 0.01], 34, 10), state: () => ({ noWoman: 1, mug: 1 }) },
      // 3. "You drank from it every morning for eleven years.": the morning kitchen, the mug in its place
      { a: W(8), b: W(17), set: "kitchen", look: "bright", past: true, cam: move([2.3, 1.45, -0.6], [2.55, 1.3, -1.25], [2.8, 0.98, -2.4], [2.78, 0.98, -2.4], 40, 4), state: () => ({ noWoman: 1, mug: 1 }) },
      // 4. "In 2140, we found millions of cups like this.": the gold room, three mugs in the case
      { a: W(17), b: W(26), set: "vitrine", look: "hall", past: false, cam: TO_CASE, state: () => ({ item: ITEM2.mug }) },
      // 5. "Almost all of them said the same thing.": the wall screen fills with cups
      { a: W(26), b: W(34), set: "vitrine", look: "hall", past: false, cam: SCREEN, state: (t) => ({ item: ITEM2.mug, wall: 400 + 99 * ramp(t, W(26), W(33)) }) },
      // 6. "World's best. Dad.": the chipped one in the case, its print
      { a: W(34), b: W(37), set: "vitrine", look: "hall", past: false, cam: still([-0.6, 1.17, 0.48], [-0.6, 1.13, 0.08], 34, 10), state: () => ({ item: ITEM2.mug }) },
      // 7. "Mom.": the mug on the left
      { a: W(37), b: W(38), set: "vitrine", look: "hall", past: false, cam: still([-0.8, 1.17, 0.36], [-0.73, 1.13, -0.06], 34, 10), state: () => ({ item: ITEM2.mug }) },
      // 8. "Grandma.": the mug on the right
      { a: W(38), b: W(39), set: "vitrine", look: "hall", past: false, cam: still([-0.4, 1.17, 0.36], [-0.47, 1.13, -0.06], 34, 10), state: () => ({ item: ITEM2.mug }) },
      // 9. "You never bought them for yourselves.": the children of 2140 at the case
      { a: W(39), b: W(45), set: "vitrine", look: "hall", past: false, cam: KIDS_AT_CASE, state: (t) => ({ item: ITEM2.mug, kids: 1, kidUp: t > W(43) ? 1 : 0 }) },
      // 10. "Someone gave you the title.": the print on the mug at home, very close
      { a: W(45), b: W(50), set: "kitchen", look: "bright", past: true, cam: move(mugAt(0.2, 0.06), mugAt(0.16, 0.055), [MUG[0], 1.005, MUG[2]], [MUG[0], 1.005, MUG[2]], 34, 10), state: () => ({ noWoman: 1, mug: 1 }) },
      // 11. "And you kept drinking from it... even after it was chipped.": the whole mug again (loop)
      { a: W(50), b: 99, set: "kitchen", look: "bright", past: true, cam: move(mugAt(0.5, 0.18), mugAt(0.46, 0.17), [MUG[0], 1.0, MUG[2]], [MUG[0], 1.0, MUG[2]], 36, 9), state: () => ({ noWoman: 1, mug: 1 }) },
    ],
  },
  switch: {
    voice: "voice/daily_w2_switch.mp3", end: 20.8, tag: "ARCHIVE ITEM 039",
    starts: [0, 0.12, 0.44, 0.544, 0.98, 1.307, 1.48, 1.653, 2.32, 2.994, 4.133, 4.448, 4.704, 4.992, 5.173, 5.328, 5.627, 6.16, 6.667, 6.768, 7.019, 7.633, 7.784, 8.001, 9.057, 9.494, 9.661, 9.861, 9.988, 10.367, 10.694, 11.201, 11.745, 12.054, 12.261, 12.657, 13.301, 13.912, 14.588, 15.388, 15.781, 15.937, 16.821, 17.161, 17.425, 17.715, 17.974, 18.134, 18.465, 19.105, 19.425, 19.729, 19.961, 20.121, 20.321],
    spec: "You *touched* / a *wall,* / and there was *light.* / In *2140,* / rooms just *know* / when we walk in. / So we didn't / *understand* / this little *switch.* / Then we saw / the *paint* / around it. / *Worn* away / by *one* hand. / *Ten* *thousand* times. / In the *dark.* / You never *once* / looked at it. / Your *hand* / just *knew* / the way *home.*",
    shots: (W) => [
      // 1. "You touched a wall,": the dark hallway, a hand finds the switch
      { a: 0, b: W(4), set: "hallway", look: "night", past: true, cam: still([0.42, 1.24, -0.25], [0.3, 1.19, -1.39], 40, 6), state: (t) => ({ ...NIGHT_HALL, sw: 0, reach: ease(ramp(t, 0, W(3))) }) },
      // 2. "and there was light.": click, the lamp comes on, the whole hallway
      { a: W(4), b: W(8), set: "hallway", look: "night", past: true, cam: move([0.2, 1.5, 2.4], [0.2, 1.45, 2.1], [0.1, 1.3, -1.4], [0.1, 1.3, -1.4], 44, 3), state: (t) => ({ sw: t > W(4) + 0.15 ? 1 : 0, reach: 1, lamp: ramp(t, W(4) + 0.15, W(4) + 0.35), hallL: lerp(0.2, 1.5, ramp(t, W(4) + 0.15, W(4) + 0.35)) }) },
      // 3. "In 2140, rooms just know when we walk in.": the door of 2140 slides open by itself
      { a: W(8), b: W(17), set: "vitrine", look: "hall", past: false, cam: move([-1.4, 1.5, 1.6], [-2.0, 1.45, 0.9], [-5.7, 1.3, -2.5], [-5.7, 1.3, -2.5], 42, 3), state: (t) => ({ item: ITEM2.switch, door2: ramp(t, W(12), W(15)) }) },
      // 4. "So we didn't understand this little switch.": the switch on a piece of the old wall, in the case
      { a: W(17), b: W(24), set: "vitrine", look: "hall", past: false, cam: move(caseCam(0.9, 0.12), caseCam(0.75, 0.1), [CASE[0], 1.22, 0], [CASE[0], 1.22, 0], 38, 9), state: () => ({ item: ITEM2.switch }) },
      // 5. "Then we saw the paint around it.": very close, the worn grey paint
      { a: W(24), b: W(31), set: "vitrine", look: "hall", past: false, cam: move([-0.6, 1.27, 0.62], [-0.59, 1.26, 0.52], [-0.59, 1.24, -0.03], [-0.59, 1.24, -0.03], 34, 10), state: () => ({ item: ITEM2.switch }) },
      // 6. "Worn away by one hand.": the hallway by day, the hand on the switch again and again
      { a: W(31), b: W(36), set: "hallway", look: "day", past: true, cam: still([0.42, 1.24, -0.25], [0.3, 1.19, -1.39], 40, 6), state: (t) => ({ reach: 0.8 + 0.2 * Math.sin(t * 9), sw: Math.sin(t * 9) > 0 ? 1 : 0, lamp: Math.sin(t * 9) > 0 ? 1 : 0 }) },
      // 7. "Ten thousand times.": low over the brass plate, TOUCHED ABOUT 10,000 TIMES
      { a: W(36), b: W(39), set: "vitrine", look: "hall", past: false, cam: move(caseCam(1.5, -0.2, 0.2), caseCam(1.3, -0.18, 0.1), [CASE[0], 0.76, 0.3], [CASE[0], 0.78, 0.25], 40, 6), state: () => ({ item: ITEM2.switch }) },
      // 8. "In the dark.": night, the hand comes in again
      { a: W(39), b: W(42), set: "hallway", look: "night", past: true, cam: still([0.42, 1.24, -0.25], [0.3, 1.19, -1.39], 40, 6), state: (t) => ({ ...NIGHT_HALL, sw: 0, reach: ease(ramp(t, W(39), W(41))) }) },
      // 9. "You never once looked at it.": the hand on the switch, close; the light on
      { a: W(42), b: W(48), set: "hallway", look: "night", past: true, cam: move([0.45, 1.25, -0.2], [0.42, 1.24, -0.3], [0.3, 1.19, -1.39], [0.3, 1.19, -1.39], 40, 6), state: () => ({ sw: 1, reach: 1, lamp: 1, hallL: 1.2 }) },
      // 10. "Your hand just knew the way home.": the lit hallway, the front door
      { a: W(48), b: 99, set: "hallway", look: "night", past: true, cam: move([-0.4, 1.55, 2.2], [-0.1, 1.5, 1.6], [0.7, 1.1, -1.4], [0.8, 1.1, -1.4], 44, 3), state: () => ({ sw: 1, lamp: 1, hallL: 1.2 }) },
    ],
  },
  list: {
    voice: "voice/daily_w2_list.mp3", end: 23.84, tag: "ARCHIVE ITEM 040",
    starts: [0, 0.544, 1.493, 1.984, 2.64, 3.36, 3.88, 4.112, 4.267, 4.36, 4.446, 4.752, 4.914, 6.293, 6.754, 8.046, 8.366, 8.693, 8.88, 9.552, 10.366, 10.688, 10.933, 11.06, 11.147, 11.22, 11.36, 11.749, 12.176, 12.293, 12.947, 13.6, 14.26, 14.37, 14.82, 15.408, 16.613, 17.264, 17.62, 18.36, 18.58, 19.68, 20.12, 20.368, 20.827, 20.96, 21.653, 21.973, 22.137, 22.526, 22.84, 23.024, 23.36],
    spec: "*Milk.* / *Eggs.* / *Bread.* / Call *Mom.* / We found this / on a *fridge* / from *2026.* / In *2140,* / nobody *writes* / by *hand.* / This little *list* / is one of the *last* places / your *handwriting* / *lived.* / *Milk* was / crossed *off.* / *Eggs.* / *Bread.* / Call *Mom...* / was *not.* / We found / *thousands* / of lists. / It is almost *always* / the *last* line.",
    shots: (W) => [
      // 1. the whole fridge, then in to the note on its door
      { a: 0, b: W(5), set: "kitchen", look: "bright", past: true, cam: move([-0.9, 1.45, 0.6], [-1.75, 1.36, -1.25], [-2.0, 1.15, -2.1], NOTE, 40, 4), state: () => ({ noWoman: 1, magPop: 0, list: 0 }) },
      // 2. "We found this on a fridge from 2026.": the morning kitchen
      { a: W(5), b: W(13), set: "kitchen", look: "bright", past: true, cam: move([0.9, 1.55, 2.6], [0.6, 1.5, 2.2], [-1.2, 1.1, -2.2], [-1.3, 1.1, -2.2], 42, 3), state: () => ({ noWoman: 1, magPop: 0, list: 0 }) },
      // 3. "In 2140, nobody writes by hand.": the children at the case
      { a: W(13), b: W(19), set: "vitrine", look: "hall", past: false, cam: KIDS_AT_CASE, state: (t) => ({ item: ITEM2.list, kids: 1, kidUp: t > W(16) ? 1 : 0 }) },
      // 4. "This little list is one of the last places your handwriting lived.": the list in the case
      { a: W(19), b: W(31), set: "vitrine", look: "hall", past: false, cam: move([-0.6, 1.38, 0.95], [-0.6, 1.35, 0.8], [-0.6, 1.25, 0], [-0.6, 1.25, 0], 36, 9), state: () => ({ item: ITEM2.list }) },
      // 5. "Milk was crossed off. Eggs. Bread.": on the fridge, a pen line through each
      { a: W(31), b: W(37), set: "kitchen", look: "bright", past: true, cam: move([NOTE[0], 1.33, -1.25], [NOTE[0], 1.33, -1.32], NOTE, NOTE, 36, 10), state: (t) => ({ noWoman: 1, magPop: 0, list: ramp(t, W(32), W(34)) + ramp(t, W(35), W(35) + 0.6) + ramp(t, W(36), W(36) + 0.5) }) },
      // 6. "Call Mom... was not.": very close on the last line
      { a: W(37), b: W(41), set: "kitchen", look: "bright", past: true, cam: move([NOTE[0] - 0.012, 1.235, -1.42], [NOTE[0] - 0.012, 1.235, -1.47], [NOTE[0] - 0.012, 1.225, -1.955], [NOTE[0] - 0.012, 1.225, -1.955], 34, 10), state: () => ({ noWoman: 1, magPop: 0, list: 3 }) },
      // 7. "We found thousands of lists.": the wall screen fills with lists, the same last line on each
      { a: W(41), b: W(46), set: "vitrine", look: "hall", past: false, cam: SCREEN, state: (t) => ({ item: ITEM2.list, wall: 600 + 99 * ramp(t, W(41), W(45)) }) },
      // 8. "It is almost always the last line.": back on the fridge, the whole note (loop)
      { a: W(46), b: 99, set: "kitchen", look: "bright", past: true, cam: move([NOTE[0], 1.33, -1.22], [NOTE[0], 1.33, -1.3], NOTE, NOTE, 36, 10), state: () => ({ noWoman: 1, magPop: 0, list: 3 }) },
    ],
  },
  router: {
    voice: "voice/daily_w2_router.mp3", end: 28.16, tag: "ARCHIVE ITEM 041",
    starts: [0, 0.12, 0.42, 0.747, 0.832, 1.01, 1.627, 3.12, 3.893, 4.453, 5.573, 6.28, 7.168, 7.41, 7.813, 7.936, 8.053, 8.22, 9.2, 10.206, 11.467, 11.568, 11.8, 12.032, 12.96, 13.648, 13.888, 14.133, 14.467, 14.827, 14.9, 15.027, 15.408, 15.68, 16.274, 17.507, 18.16, 18.96, 20.22, 20.8, 21.02, 21.707, 22.6, 22.864, 23.177, 23.947, 24.688, 24.928, 25.16, 25.24, 25.52, 26.613, 26.9, 27.024, 27.34, 27.58, 27.824],
    spec: "A small *box* / in your *hallway.* / *Blinking.* / All *night.* / *Every* night. / You only *noticed* it / when it *stopped.* / In *2140,* / we read / its *logs.* / It *knew* / when every *phone* / in the house / came *home.* / *Eleven* *forty.* / *One* *fifteen.* / *Three* oh *two.* / It never / *told* anyone. / It just kept / a *light* on... / until the *last* one / was *home.*",
    shots: (W) => [
      // 1. the little box on its shelf at night, its lights blinking
      { a: 0, b: W(7), set: "hallway", look: "night", past: true, cam: move([RT[0] + 0.2, RT[1] + 0.12, RT[2] + 0.95], [RT[0] + 0.17, RT[1] + 0.1, RT[2] + 0.82], [RT[0], RT[1] + 0.02, RT[2] + 0.05], [RT[0], RT[1] + 0.02, RT[2] + 0.05], 36, 9), state: () => ({ ...NIGHT_HALL }) },
      // 2. "All night. Every night.": the dark hallway, the only light is the box
      { a: W(7), b: W(11), set: "hallway", look: "night", past: true, cam: move([-0.4, 1.5, 2.2], [-0.6, 1.5, 1.9], [-1.2, 1.3, -1.4], [-1.3, 1.3, -1.4], 44, 3), state: () => ({ ...NIGHT_HALL }) },
      // 3. "You only noticed it when it stopped.": close again; the lights go out
      { a: W(11), b: W(18), set: "hallway", look: "night", past: true, cam: move([RT[0] + 0.14, RT[1] + 0.08, RT[2] + 0.7], [RT[0] + 0.12, RT[1] + 0.07, RT[2] + 0.6], [RT[0], RT[1] + 0.02, RT[2] + 0.05], [RT[0], RT[1] + 0.02, RT[2] + 0.05], 34, 10), state: (t) => ({ ...NIGHT_HALL, blink: 1 - ramp(t, W(16), W(17)) }) },
      // 4. "In 2140, we read its logs.": the gold room, the box in the case, dark
      { a: W(18), b: W(24), set: "vitrine", look: "hall", past: false, cam: TO_CASE, state: () => ({ item: ITEM2.router }) },
      // 5. "It knew when every phone in the house came home.": its log on the wall screen
      { a: W(24), b: W(34), set: "vitrine", look: "hall", past: false, cam: SCREEN, state: (t) => ({ item: ITEM2.router, wall: 200 + 1 + ramp(t, W(24), W(27)) }) },
      // 6. "Eleven forty. One fifteen. Three oh two.": closer; each time appears as it is said
      { a: W(34), b: W(41), set: "vitrine", look: "hall", past: false, cam: SCREEN_NEAR, state: (t) => ({ item: ITEM2.router, wall: 202 + (t >= W(34) ? 1 : 0) + (t >= W(36) ? 1 : 0) + (t >= W(37) ? 1 : 0) + (t >= W(38) ? 1 : 0) + (t >= W(40) ? 1 : 0) }) },
      // 7. "It never told anyone.": the hallway at night, the box blinking again
      { a: W(41), b: W(45), set: "hallway", look: "night", past: true, cam: move([-1.0, 1.55, 0.8], [-1.15, 1.55, 0.5], [RT[0], RT[1], RT[2]], [RT[0], RT[1], RT[2]], 42, 4), state: () => ({ ...NIGHT_HALL }) },
      // 8. "It just kept a light on...": the hall lamp comes on and stays on
      { a: W(45), b: W(51), set: "hallway", look: "night", past: true, cam: move([0.7, 1.3, 1.5], [0.6, 1.35, 1.2], [0, 2.2, -0.8], [0, 2.25, -0.8], 44, 3), state: (t) => ({ lamp: ramp(t, W(46), W(47)), hallL: lerp(0.2, 0.9, ramp(t, W(46), W(47))) }) },
      // 9. "until the last one was home.": a key turns in the front door; then the lamp goes out (loop)
      { a: W(51), b: 99, set: "hallway", look: "night", past: true, cam: still([1.02, 1.04, -0.98], [1.25, 0.96, -1.3], 34, 9), state: (t) => ({ turn: ease(ramp(t, W(52), W(55))), lamp: 1 - ramp(t, W(56) + 0.2, W(56) + 0.4), hallL: lerp(0.9, 0.2, ramp(t, W(56) + 0.2, W(56) + 0.4)) }) },
    ],
  },
  umbrella: {
    voice: "voice/daily_w2_umbrella.mp3", end: 20.32, tag: "ARCHIVE ITEM 042",
    starts: [0, 0.2, 0.52, 0.624, 0.907, 0.992, 1.2, 1.872, 3.3, 3.424, 3.74, 4.58, 4.68, 4.846, 5.173, 5.787, 6.686, 7.627, 7.726, 8.05, 8.24, 8.42, 8.547, 8.907, 9.02, 9.253, 9.58, 10.28, 11.342, 11.88, 13.166, 13.712, 13.904, 14.192, 14.38, 14.592, 15.1, 16.046, 16.377, 16.74, 16.857, 17.232, 17.416, 17.96, 18.82, 18.937, 19.34, 19.568, 19.84],
    spec: "You carried / a *roof* / in your *hand.* / Then the *rain* / *stopped,* / and you *forgot* it. / In *2140,* / we opened / the *lost* and *found* / of *one* train station. / *Forty* *thousand* / *umbrellas.* / *Nobody* / ever came back / for them. / You *always* forgot / the things that / *protected* you... / the *moment* / you felt *safe.*",
    shots: (W) => [
      // 1. the whole umbrella, leaning by the front door
      { a: 0, b: W(7), set: "hallway", look: "day", past: true, cam: move([1.35, 0.8, 0.2], [1.4, 0.75, 0.0], UMB, UMB, 40, 5), state: () => ({ umb: 1 }) },
      // 2. "Then the rain stopped, and you forgot it.": the sunny hallway, the umbrella left in its corner
      { a: W(7), b: W(15), set: "hallway", look: "day", past: true, cam: move([-0.2, 1.5, 2.3], [0.0, 1.45, 2.0], [0.9, 0.9, -1.4], [1.0, 0.85, -1.4], 44, 3), state: () => ({ umb: 1, sun: 2 }) },
      // 3. "In 2140, we opened the lost and found of one train station.": the gold room, one umbrella in the case
      { a: W(15), b: W(27), set: "vitrine", look: "hall", past: false, cam: TO_CASE, state: () => ({ item: ITEM2.umbrella }) },
      // 4. "Forty thousand umbrellas.": the wall screen, the pile grows, the count runs to 40,000
      { a: W(27), b: W(30), set: "vitrine", look: "hall", past: false, cam: SCREEN, state: (t) => ({ item: ITEM2.umbrella, wall: 300 + 99 * ease(ramp(t, W(27), W(29) + 0.3)) }) },
      // 5. "Nobody ever came back for them.": the children walk past under the screen
      { a: W(30), b: W(36), set: "vitrine", look: "hall", past: false, cam: still([-0.4, 1.3, 4.4], [-0.5, 1.8, -8], 44, 2, 0.05), state: (t) => ({ item: ITEM2.umbrella, wall: 399, kids: 1, kidX: lerp(-0.6, 0.6, ramp(t, W(30), W(36))) }) },
      // 6. "You always forgot the things that protected you...": the handle in the case, close
      { a: W(36), b: W(44), set: "vitrine", look: "hall", past: false, cam: move(caseCam(1.0, 0.35), caseCam(0.85, 0.3), [CASE[0], 1.06, 0], [CASE[0], 1.06, 0], 38, 9), state: () => ({ item: ITEM2.umbrella }) },
      // 7. "the moment you felt safe.": back home, the umbrella by the door (loop)
      { a: W(44), b: 99, set: "hallway", look: "day", past: true, cam: move([1.4, 0.75, 0.0], [1.42, 0.74, -0.1], UMB, UMB, 40, 5), state: () => ({ umb: 1 }) },
    ],
  },
  candles: {
    voice: "voice/daily_w2_candles.mp3", end: 27.28, tag: "ARCHIVE ITEM 043",
    starts: [0, 0.28, 0.4, 1.06, 1.18, 1.456, 1.893, 2.04, 2.16, 2.76, 3.413, 3.92, 4.293, 4.46, 5.493, 5.977, 7.406, 7.737, 8.107, 8.32, 9.093, 9.552, 9.78, 10.133, 10.32, 10.7, 11.182, 11.787, 12.32, 13.333, 13.498, 14.78, 15.291, 15.92, 16.24, 16.72, 17.08, 17.248, 17.493, 17.84, 18.366, 18.66, 18.768, 18.992, 19.18, 19.78, 19.909, 20.336, 20.512, 21.06, 21.406, 21.72, 21.888, 22.68, 23.56, 23.808, 24.057, 24.464, 25.12, 25.627, 25.8, 26.064],
    spec: "Once a *year,* / you set *fire* / to a *cake.* / And *everyone* / *sang* to you. / In *2140,* / nobody *counts* / their *years.* / So this *box* / of tiny *candles* / *confused* us. / Then we / *understood.* / *One* candle / for every *year* / you *made* it. / And before you / *blew* them out, / you closed / your *eyes* / and *wished* / for *something.* / You never / *told* anyone / *what.* / We still / don't *know.*",
    shots: (W) => [
      // 1. the whole cake on the table, seven candles burning, the room dark
      { a: 0, b: W(9), set: "kitchen", look: "night", past: true, cam: move([CAKE[0], 1.2, 1.05], [CAKE[0], 1.15, 0.95], [CAKE[0], 0.9, CAKE[2]], [CAKE[0], 0.9, CAKE[2]], 38, 6), state: () => ({ noWoman: 1, cake: 0, night: 0.5 }) },
      // 2. "And everyone sang to you.": wider, the glow on the table
      { a: W(9), b: W(14), set: "kitchen", look: "night", past: true, cam: move([1.7, 1.55, 1.9], [1.3, 1.5, 2.1], [CAKE[0], 0.9, CAKE[2]], [CAKE[0], 0.9, CAKE[2]], 42, 4), state: () => ({ noWoman: 1, cake: 0, night: 0.5 }) },
      // 3. "In 2140, nobody counts their years.": the children at the case
      { a: W(14), b: W(20), set: "vitrine", look: "hall", past: false, cam: KIDS_AT_CASE, state: () => ({ item: ITEM2.candles, kids: 1 }) },
      // 4. "So this box of tiny candles confused us.": the box in the case
      { a: W(20), b: W(28), set: "vitrine", look: "hall", past: false, cam: move(caseCam(1.0, 0.3), caseCam(0.85, 0.26), [CASE[0], 1.05, 0], [CASE[0], 1.05, 0], 38, 9), state: () => ({ item: ITEM2.candles }) },
      // 5. "Then we understood.": one child lifts her hands
      { a: W(28), b: W(31), set: "vitrine", look: "hall", past: false, cam: KIDS_AT_CASE, state: () => ({ item: ITEM2.candles, kids: 1, kidUp: 1 }) },
      // 6. "One candle for every year you made it.": from above, seven candles to count
      { a: W(31), b: W(39), set: "kitchen", look: "night", past: true, cam: move([CAKE[0], 1.42, 0.95], [CAKE[0], 1.36, 0.88], [CAKE[0], 0.9, CAKE[2]], [CAKE[0], 0.9, CAKE[2]], 38, 8), state: () => ({ noWoman: 1, cake: 0, night: 0.5 }) },
      // 7. "And before you blew them out,": close, the flames bend and go out
      { a: W(39), b: W(45), set: "kitchen", look: "night", past: true, cam: move([CAKE[0], 1.08, 0.72], [CAKE[0], 1.06, 0.66], [CAKE[0], 0.97, CAKE[2]], [CAKE[0], 0.97, CAKE[2]], 36, 8), state: (t) => ({ noWoman: 1, cake: ramp(t, W(42), W(44)), smoke: ramp(t, W(42), W(45) + 0.6), night: 0.5 }) },
      // 8. "you closed your eyes and wished for something.": smoke rising in the dark
      { a: W(45), b: W(53), set: "kitchen", look: "night", past: true, cam: move([CAKE[0], 1.0, 0.8], [CAKE[0], 1.03, 0.74], [CAKE[0], 1.08, CAKE[2]], [CAKE[0], 1.12, CAKE[2]], 38, 6), state: (t) => ({ noWoman: 1, cake: 1, smoke: lerp(0.35, 0.65, ramp(t, W(45), W(53))), night: 0.4 }) },
      // 9. "You never told anyone what.": the one burnt candle in the case
      { a: W(53), b: W(58), set: "vitrine", look: "hall", past: false, cam: move([-0.6, 1.2, 0.62], [-0.6, 1.18, 0.54], [-0.6, 1.06, 0.12], [-0.6, 1.06, 0.12], 34, 10), state: () => ({ item: ITEM2.candles }) },
      // 10. "We still don't know.": the cake burning again (loop)
      { a: W(58), b: 99, set: "kitchen", look: "night", past: true, cam: move([CAKE[0], 1.22, 1.1], [CAKE[0], 1.2, 1.05], [CAKE[0], 0.9, CAKE[2]], [CAKE[0], 0.9, CAKE[2]], 38, 6), state: () => ({ noWoman: 1, cake: 0, night: 0.5 }) },
    ],
  },
  calendar: {
    voice: "voice/daily_w2_calendar.mp3", end: 25.12, tag: "ARCHIVE ITEM 044",
    starts: [0, 0.2, 0.52, 0.68, 1, 1.18, 1.394, 1.669, 2.304, 2.92, 3.06, 4.091, 4.707, 5.733, 7.006, 7.973, 8.107, 8.28, 8.373, 8.832, 9.006, 10.987, 11.16, 11.507, 12.15, 12.69, 13.1, 13.58, 14.32, 14.89, 16.6, 17.978, 18.606, 18.92, 19.107, 19.467, 19.66, 19.9, 20.12, 20.293, 20.976, 21.38, 21.467, 21.568, 21.808, 22.607, 23.08, 23.232, 23.394, 23.653, 23.8, 23.96, 24.16, 24.44, 24.6, 24.784],
    spec: "Every *night,* / you crossed out / one little *square.* / With a *pen.* / Before *sleep.* / In *2140,* / we found / a *calendar* / from *2026.* / *Three* *hundred* / *sixty-four* / *squares* / crossed *out.* / *One* *left.* / *Tonight.* / Our *historians* / *argued* for years / about why / you did it. / Then one / of them said: / *maybe* / you just *wanted* / to *see* / how *far* / you had *come.*",
    shots: (W) => [
      // 1. the whole calendar on the kitchen wall at night; the pen crosses out the 30th
      { a: 0, b: W(8), set: "kitchen", look: "night", past: true, cam: move([CAL[0], 1.55, -1.7], [CAL[0], 1.52, -1.82], CAL, [CAL[0], 1.5, CAL[2]], 40, 5), state: (t) => ({ noWoman: 1, night: 0.6, cal: 29 + ramp(t, 0.5, 1.7), pen: Math.sin(Math.PI * ramp(t, 0.3, 1.9)) }) },
      // 2. "With a pen. Before sleep.": close on the red cross and the pen
      { a: W(8), b: W(13), set: "kitchen", look: "night", past: true, cam: move([-0.74, 1.3, -2.45], [-0.75, 1.29, -2.52], [-0.78, 1.27, -2.885], [-0.78, 1.27, -2.885], 34, 10), state: () => ({ noWoman: 1, night: 0.6, cal: 30 }) },
      // 3. "In 2140, we found a calendar from 2026.": the gold room, the December page in the case
      { a: W(13), b: W(21), set: "vitrine", look: "hall", past: false, cam: TO_CASE, state: () => ({ item: ITEM2.calendar }) },
      // 4. "Three hundred sixty-four squares crossed out.": the whole year on the wall screen, crossed square by square
      { a: W(21), b: W(27), set: "vitrine", look: "hall", past: false, cam: SCREEN, state: (t) => ({ item: ITEM2.calendar, wall: 500 + 99 * ramp(t, W(21), W(26)) }) },
      // 5. "One left.": the 31st on the page in the case, ringed in gold
      { a: W(27), b: W(29), set: "vitrine", look: "hall", past: false, cam: still([-0.56, 1.15, 0.26], [-0.56, 1.12, -0.05], 34, 10), state: () => ({ item: ITEM2.calendar }) },
      // 6. "Tonight.": the 31st on the kitchen wall
      { a: W(29), b: W(30), set: "kitchen", look: "night", past: true, cam: still([-0.73, 1.28, -2.55], [-0.734, 1.263, -2.885], 34, 10), state: () => ({ noWoman: 1, night: 0.6, cal: 30 }) },
      // 7. "Our historians argued for years about why you did it.": the children at the case
      { a: W(30), b: W(40), set: "vitrine", look: "hall", past: false, cam: KIDS_AT_CASE, state: () => ({ item: ITEM2.calendar, kids: 1 }) },
      // 8. "Then one of them said:": one lifts her hands
      { a: W(40), b: W(45), set: "vitrine", look: "hall", past: false, cam: move([-0.4, 1.25, 3.5], [-0.45, 1.25, 3.2], CASE, CASE, 40, 4), state: () => ({ item: ITEM2.calendar, kids: 1, kidUp: 1 }) },
      // 9. "maybe you just wanted to see how far you had come.": the calendar on the kitchen wall, pulling back (loop)
      { a: W(45), b: 99, set: "kitchen", look: "night", past: true, cam: move([CAL[0], 1.5, -1.95], [CAL[0], 1.55, -1.7], [CAL[0], 1.5, CAL[2]], CAL, 40, 5), state: () => ({ noWoman: 1, night: 0.6, cal: 30 }) },
    ],
  },
};


// ------------------------------------------------------------------ new openings (27.12)
// The stay-or-swipe numbers showed that shorts opening on "you" plus a secret keep viewers.
// rehook swaps the first sentence for a new hook line: the voice file has the hook, a short
// pause, then the old recording from its second sentence on. Shots keep their old word
// indices; indices inside the old first sentence are spread over the hook line.
function rehook(base: Def, voice: string, hook: string, nOld: number, hookEnd: number, end: number, starts: number[]): Def {
  const parts = base.spec.split("/");
  let n = 0, k = 0;
  while (n < nOld) { n += parts[k].trim().split(/\s+/).length; k++; }
  if (n !== nOld) throw new Error("hook must replace whole caption chunks");
  const nNew = hook.split("/").reduce((a, c) => a + c.trim().split(/\s+/).length, 0);
  return { ...base, voice, end, starts, spec: hook + " / " + parts.slice(k).join("/").trim(),
    shots: (W) => base.shots((i) => (i < nOld ? (i / nOld) * hookEnd : W(i - nOld + nNew))) };
}
Object.assign(DAILY, {
  switch2: rehook(DAILY.switch, "voice/daily_w2_switch_v2.mp3", "Your *hand* / knew *something* / you never *noticed.*", 8, 2.24, 21.25, [0, 0.24, 0.608, 0.84, 1.24, 1.4, 1.67, 2.77, 3.444, 4.583, 4.898, 5.154, 5.442, 5.623, 5.778, 6.077, 6.61, 7.117, 7.218, 7.469, 8.083, 8.234, 8.451, 9.507, 9.944, 10.111, 10.311, 10.438, 10.817, 11.144, 11.651, 12.195, 12.504, 12.711, 13.107, 13.751, 14.362, 15.038, 15.838, 16.231, 16.387, 17.271, 17.611, 17.875, 18.165, 18.424, 18.584, 18.915, 19.555, 19.875, 20.179, 20.411, 20.571, 20.771]),
  umbrella2: rehook(DAILY.umbrella, "voice/daily_w2_umbrella_v2.mp3", "*Something* / that *protected* you / is still *waiting* / at the *station.*", 7, 2.88, 21.858, [0, 0.336, 0.456, 1.02, 1.333, 1.64, 1.88, 2.187, 2.26, 2.38, 3.41, 4.838, 4.962, 5.278, 6.118, 6.218, 6.384, 6.711, 7.325, 8.224, 9.165, 9.264, 9.588, 9.778, 9.958, 10.085, 10.445, 10.558, 10.791, 11.118, 11.818, 12.88, 13.418, 14.704, 15.25, 15.442, 15.73, 15.918, 16.13, 16.638, 17.584, 17.915, 18.278, 18.395, 18.77, 18.954, 19.498, 20.358, 20.475, 20.878, 21.106, 21.378]),
  candles2: rehook(DAILY.candles, "voice/daily_w2_candles_v2.mp3", "You asked / for *something* / with your eyes *closed.* / You never / *told* anyone.", 9, 3.68, 28.73, [0, 0.2, 0.42, 0.512, 0.832, 0.976, 1.104, 1.429, 2.1, 2.68, 2.928, 3.189, 4.21, 4.863, 5.37, 5.743, 5.91, 6.943, 7.427, 8.856, 9.187, 9.557, 9.77, 10.543, 11.002, 11.23, 11.583, 11.77, 12.15, 12.632, 13.237, 13.77, 14.783, 14.948, 16.23, 16.741, 17.37, 17.69, 18.17, 18.53, 18.698, 18.943, 19.29, 19.816, 20.11, 20.218, 20.442, 20.63, 21.23, 21.359, 21.786, 21.962, 22.51, 22.856, 23.17, 23.338, 24.13, 25.01, 25.258, 25.507, 25.914, 26.57, 27.077, 27.25, 27.514]),
  calendar2: rehook(DAILY.calendar, "voice/daily_w2_calendar_v2.mp3", "You did this / every *night.* / We *argued* for years / about *why.*", 8, 3.76, 27.106, [0, 0.2, 0.352, 0.547, 0.933, 1.52, 2.057, 2.44, 2.627, 3.0, 3.32, 4.29, 4.906, 5.046, 6.077, 6.693, 7.719, 8.992, 9.959, 10.093, 10.266, 10.359, 10.818, 10.992, 12.973, 13.146, 13.493, 14.136, 14.676, 15.086, 15.566, 16.306, 16.876, 18.586, 19.964, 20.592, 20.906, 21.093, 21.453, 21.646, 21.886, 22.106, 22.279, 22.962, 23.366, 23.453, 23.554, 23.794, 24.593, 25.066, 25.218, 25.38, 25.639, 25.786, 25.946, 26.146, 26.426, 26.586, 26.77]),
});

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
export const Tag: React.FC<{ text: string }> = ({ text }) => (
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
const setup = (w: World) => { const m = new Milk(w); const mu = new Museum(w, m); new Objects2(w, m, mu); };
export const dailySetup = setup, dailyShots = (k: string) => get(k).shots;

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
