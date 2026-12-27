// Our Way, episode 3 (long, 16:9): "The One Thing We Couldn't Replace" (4:45). One shot per line of the narration
// (ZACKD pace); shots cut 0.12 s before the line starts. Times come from public/voice/ep3_episode_timeline.json
// (ElevenLabs word timings of s01..s10 laid end to end, 1.3 s of silence before "Your time."). The vertical shorts are
// re-cut from the same film; their pieces and hook lines live in public/voice/ep3_shorts.json (also used to build
// their audio).
import React from "react";
import { continueRender, delayRender } from "remotion";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { Inner, ArchivePrint, Shot, SHOTS as L1, smooth, lerp, L3, ramp, clamp01, V3, Cam, GOLD } from "./Elian";
import { LETTER, SANS } from "./paint";
import { Milk, MilkWorld } from "./milk";
import { Ep2 } from "./ep2";
import { Ep3 } from "./ep3";
import { World, SetName, LookName } from "./world";
import TL from "../../../public/voice/ep3_episode_timeline.json";
import SH from "../../../public/voice/ep3_shorts.json";

export const FPS = 30;
const T = TL as unknown as { dur: number; lines: [number, number, string, number][]; words: [number, number, string][] };
export const DUR = T.dur;
/** the cold open of the long cut starts on the watch: the "kids hold this to their ear" hook plays first (PRE s) */
export const PRE = 5.0;
const PRE_SEGS: { a: number; b: number; from: number; cap: Cap[] }[] = [
  { a: 0, b: 2.45, from: 162.62, cap: [{ a: 0, b: 0.85, text: "Kids in 2140", key: "2140" }, { a: 0.85, b: 1.85, text: "hold this", key: "hold" }, { a: 1.85, b: 2.45, text: "to their ear", key: "ear" }] },
  { a: 2.45, b: 5.0, from: 160.4, cap: [{ a: 2.45, b: 2.6, text: "to their ear", key: "ear" }, { a: 2.6, b: 4.6, text: "and ask one question", key: "question" }] },
];
export const TOTAL = Math.round((DUR + PRE) * FPS);
const LN = T.lines;
/** cut time for line i */
const S = (i: number) => (i === 0 ? 0 : LN[i][0] - 0.12);

type St = (k: number, t: number) => Record<string, number>;
type Def = { at: number; set: SetName; look: LookName; past: boolean; cam: (u: number, t: number) => Cam; st?: St; src?: Shot };
const D: Def[] = [];
const add = (at: number, set: SetName, look: LookName, past: boolean, cam: (u: number, t: number) => Cam, st?: St) => D.push({ at, set, look, past, cam, st });
const reuse = (at: number, src: Shot, st?: St, cam?: (u: number, t: number) => Cam) => D.push({ at, set: src.set, look: src.look, past: src.past, cam: cam ?? src.cam, st, src });
const C = (pos: V3, look: V3, fov = 38, focus?: V3, cInf = 4) => ({ pos, look, fov, focus: focus ?? look, cInf });
const mv = (p0: V3, p1: V3, l0: V3, l1: V3, fov = 38, cInf = 4) => (u: number) => C(L3(p0, p1, u), L3(l0, l1, u), fov, L3(l0, l1, u), cInf);
const orbit = (c: V3, r0: number, r1: number, a0: number, a1: number, h0: number, h1: number, fov = 38, cInf = 4) => (u: number) => {
  const a = lerp(a0, a1, u), r = lerp(r0, r1, u);
  return C([c[0] + Math.sin(a) * r, lerp(h0, h1, u), c[2] + Math.cos(a) * r], c, fov, c, cInf);
};

// ------------------------------------------------------------------ places used again and again
// cabinet (2140): drawer wall front z 0.42, hero drawers at y 1.55: ART x -1.96, CARE x 0, GOLD x 1.96; macro watch at x 12
const AX = -1.96, CX = 0, GX = 1.96, DY = 1.55;
const W0: V3 = [12, 1.12, 0.03];   // the big watch's face
const cab = (at: number, cam: (u: number, t: number) => Cam, st?: St) => add(at, "cabinet", "hall", false, cam, st);
const macro = (at: number, cam: (u: number, t: number) => Cam, st?: St) => add(at, "cabinet", "desk", false, cam, st);
const frontOf = (x: number, d0 = 1.6, d1 = 1.2, h = 0.15) => mv([x + 0.25, DY + h, 0.42 + d0], [x + 0.1, DY + h * 0.6, 0.42 + d1], [x, DY - 0.02, 0.42], [x, DY - 0.03, 0.42], 38, 6);
const intoDrawer = (x: number) => mv([x + 0.1, DY + 1.05, 1.5], [x + 0.05, DY + 0.9, 1.35], [x, DY - 0.22, 0.6], [x, DY - 0.22, 0.62], 38, 8);
// study (2020s): research screen centre (0, 1.9, -2.1), 3.36 x 1.89; recipe table at x 20 seen from above
const SC: V3 = [0, 1.9, -2.1];
const scr = (dx: number, dy: number, dist: number, drift = 0.1, fov = 34) => mv([dx - drift, 1.9 + dy, -2.1 + dist], [dx + drift, 1.9 + dy, -2.1 + dist * 0.92], [dx - drift * 0.5, 1.9 + dy, -2.1], [dx + drift * 0.5, 1.9 + dy, -2.1], fov, 8);
const study = (at: number, cam: (u: number, t: number) => Cam, st?: St) => add(at, "study", "office", true, cam, st);
const panel = (p: number, k0: number, k1: number, extra?: Record<string, number>): St => (k) => ({ panel: p + lerp(k0, k1, k) * 0.999, ...(extra ?? {}) });
const wide = mv([1.1, 1.55, 1.6], [0.8, 1.6, 1.3], [0, 1.75, -2.1], [0, 1.78, -2.1], 40, 5);
const recipe = (at: number, cam: (u: number, t: number) => Cam, st?: St) => add(at, "study", "day", true, cam, st);
// ward (2020s): chairs at z 0 facing the doors; the one who hurts at x -0.54, the friend at x 0.14; clock (1.4, 2.35, -2.9)
const ward = (at: number, cam: (u: number, t: number) => Cam, st?: St) => add(at, "ward", "day", true, cam, st);

// ===================================================================== S01 COLD OPEN (0:00)
macro(S(0), mv([12.05, 1.16, 0.36], [12.03, 1.14, 0.3], [12.0, 1.11, 0.03], [12.0, 1.11, 0.03], 34, 9));          // In 2140, a machine can do anything you can do.
add(S(1), "kitchen", "bright", true, mv([0.05, 1.5, 1.2], [0.05, 1.3, 0.95], [0.05, 0.8, 0.55], [0.05, 0.8, 0.55], 38, 8), (k, t) => ({ apps: 0.2, voice: (t * 0.9) % 1 }));   // Cook.
ward(S(2), mv([2.4, 2.2, 3.6], [2.0, 2.0, 3.2], [0.5, 1.4, -2.0], [0.5, 1.4, -2.0], 42, 4), (k) => ({ wcy: 0.5 + 0.5 * k, wgold: 0 }));   // Heal.
study(S(3), scr(0.95, 0.0, 1.9, 0.04), panel(0, 0.72, 0.95));                                                     // Write.
add(S(4), "room", "night", true, mv([0.4, 1.22, -1.5], [0.4, 1.16, -1.58], [0.4, 0.8, -1.72], [0.4, 0.8, -1.72], 36, 9), (k) => ({ lonely: 1, night: 1, chat: 0.05 + k * 0.85 }));   // Comfort.
cab(S(5), frontOf(GX, 2.4, 1.5, 0.2), (k) => ({ gglow: 0.25 + 0.3 * k }));                                       // Except one thing.
ward(S(6), mv([0.6, 1.3, 2.4], [0.4, 1.25, 2.0], [-0.2, 0.95, -0.5], [-0.2, 0.95, -0.5], 40, 6), (k) => ({ wcy: 1, wgold: smooth(ramp(k, 0.3, 0.9)) * 0.7 }));   // And whenever a machine tries, people can tell.
// ===================================================================== S02 HELLO AGAIN (0:13)
reuse(S(7), L1[0]);                                                                                                  // Hello again, people of 2026.
add(S(8), "hall", "hall", false, mv([0.9, 1.7, -4.6], [0.6, 1.6, -6.8], [0, 1.3, -10.5], [0, 1.35, -10.5], 38, 5),
  (k) => ({ walk: (k * 3) % 1, elianZ: -9.6 - k * 0.9, mirror: 0.6, halo: 0.35, sunZ: -10 }));                   // It's Elian, from the Archive of the Future.
add(S(9), "city", "city", true, mv([8, 18, 60], [6, 16, 52], [0, 12, -60], [0, 12, -60], 40, 0), (k) => ({ lit: 0.1 + 0.4 * k }));   // In your time, everybody tried to guess ...
cab(S(10), (u) => { const k = smooth(u); return C([0.3, lerp(1.4, 4.2, k), lerp(7.5, 8.5, k)], [0, lerp(2.4, 3.6, k), 0], 44, [0, 3, 0], 3); }, () => ({ gglow: 0.15 }));   // Almost everybody guessed wrong.
cab(S(11), mv([0.6, 1.8, 5.6], [0.4, 1.75, 4.6], [0, 1.5, 0.4], [0, 1.5, 0.4], 40, 5), (k) => ({ elianX: 0, elianZ3: 3.6 - k * 0.9, walk3: (k * 4) % 1, gglow: 0.2 }));   // So let's open the drawers, one by one.
// ===================================================================== S03 ART (0:27)
cab(S(12), frontOf(AX), (k) => ({ dArt: smooth(ramp(k, 0.25, 0.85)) }));                                         // Drawer one: art.
cab(S(13), intoDrawer(AX), () => ({ dArt: 1 }));                                                                     // Your first guess was art.
study(S(14), scr(-1.0, 0.0, 1.9, 0.05), panel(0, 0.0, 0.33));                                                      // "Machines will never paint.
study(S(15), scr(0.0, 0.0, 1.9, 0.05), panel(0, 0.33, 0.66));                                                       // Never compose.
study(S(16), scr(1.0, 0.0, 1.9, 0.05), panel(0, 0.66, 0.995));                                                     // Never write a poem that makes you cry."
study(S(17), wide, () => ({ panel: 0.999, researcher: 1 }));                                                         // By 2026, they were already doing all three.
add(S(18), "hall", "hall", false, mv([0.4, 2.0, 2.0], [0.4, 1.9, -1.0], [0, 1.6, -12], [0, 1.7, -12], 42, 4), (k) => ({ walk: (k * 3) % 1, elianZ: -5 - k * 2, halo: 0.3, sunZ: -10 }));   // In our time,
add(S(19), "kitchen", "bright", true, mv([1.6, 1.5, 2.6], [1.5, 1.55, 2.0], [0.9, 1.7, -2.4], [1.1, 1.7, -2.6], 46, 4), (k, t) => ({ sip: ramp(k, 0.5, 1), voice: (t * 0.9) % 1 }));   // a machine can write a symphony ...
cab(S(20), frontOf(AX, 1.3, 1.1, 0.05), (k) => ({ dArt: 1, sArt: ramp(k, 0.2, 0.7) }));                           // So, no.
cab(S(21), frontOf(AX, 1.9, 1.7, 0.1), (k) => ({ dArt: 1 - smooth(ramp(k, 0.1, 0.8)), sArt: 1 }));               // It wasn't art.
// ===================================================================== S04 CARE (0:50)
cab(S(22), frontOf(CX), (k) => ({ sArt: 1, dCare: smooth(ramp(k, 0.25, 0.85)) }));                                // Drawer two: care.
cab(S(23), intoDrawer(CX), () => ({ sArt: 1, dCare: 1 }));                                                          // Your second guess was care.
study(S(24), scr(0, 0.0, 2.9, 0.1, 40), panel(1, 0.0, 0.12));                                                        // In 2013,
study(S(25), (u) => C([-0.5 + u * 0.15, 2.15 - u * 0.3, 0.0], [-0.45 + u * 0.15, 2.1 - u * 0.35, -2.1], 36, [-0.3, 2.0, -2.1], 8), panel(1, 0.12, 0.5));   // two researchers at Oxford ranked hundreds of jobs ...
study(S(26), (u) => C([0, 1.4, -0.45 - u * 0.15], [0, 1.4, -2.1], 36, [0, 1.4, -2.1], 8), panel(1, 0.5, 0.995));   // Among the safest ... the jobs of care.
ward(S(27), mv([1.6, 1.6, 4.2], [1.3, 1.5, 3.6], [-0.2, 0.9, -1.2], [-0.2, 0.9, -1.2], 42, 4), () => ({ wcy: 0, wgold: 0 }));   // Therapists.
ward(S(28), mv([0.9, 1.3, 2.6], [0.7, 1.25, 2.3], [-0.2, 0.9, -0.6], [-0.2, 0.9, -0.6], 40, 6), () => ({ wcy: 0, wgold: 0 }));   // Social workers.
ward(S(29), mv([-0.1, 1.2, 1.5], [-0.15, 1.15, 1.25], [-0.2, 0.95, -0.3], [-0.2, 0.95, -0.3], 38, 8), () => ({ wcy: 0, wgold: 0 }));   // The people who sit with you when it hurts.
add(S(30), "room", "night", true, mv([1.4, 1.7, 1.8], [1.1, 1.6, 1.3], [0, 1.15, -1.6], [0, 1.15, -1.6], 38, 6), () => ({ lonely: 1, night: 1 }));   // Ten years later, in 2023,
study(S(31), scr(0, 0.1, 2.8, 0.08, 40), panel(2, 0.0, 0.45));                                                      // doctors and a chatbot answered ...
study(S(32), wide, panel(2, 0.45, 0.52, { researcher: 1 }));                                                       // Licensed health professionals read both answers,
study(S(33), scr(0, 0.3, 1.2, 0.2), panel(2, 0.52, 0.56));                                                           // without knowing which was which.
study(S(34), scr(0, -0.15, 2.9, 0.08, 40), panel(2, 0.56, 0.78));                                                         // Almost four times out of five,
study(S(35), scr(0, -0.2, 2.9, 0.05, 40), panel(2, 0.78, 0.995));                                                       // they preferred the machine's answer.
add(S(36), "room", "night", true, mv([0.48, 1.18, -1.48], [0.44, 1.14, -1.56], [0.4, 0.8, -1.72], [0.4, 0.8, -1.72], 36, 9), (k) => ({ lonely: 1, night: 1, chat: 1.05 + k * 0.85 }));   // They said it was more empathetic.
cab(S(37), frontOf(CX, 1.3, 1.1, 0.05), (k) => ({ sArt: 1, dCare: 1, sCare: ramp(k, 0.15, 0.7) }));             // So, no.
cab(S(38), frontOf(CX, 1.9, 1.7, 0.1), (k) => ({ sArt: 1, sCare: 1, dCare: 1 - smooth(ramp(k, 0.1, 0.7)) }));    // It wasn't kindness either.
add(S(39), "city", "city", true, mv([4, 30, 60], [4, 34, 52], [0, 10, -50], [0, 10, -50], 44, 0), () => ({ lit: 0.4, net: 1.4, pulse: 1 }));   // The machines learned the words of kindness ...
// ===================================================================== S05 THE TWIST (1:41)
cab(S(40), mv([-2.5, 1.7, 4.2], [-2.0, 1.7, 3.9], [0.5, 1.5, 0.4], [0.8, 1.5, 0.4], 40, 5), () => ({ elianX: -0.4, elianZ3: 2.5, sArt: 1, sCare: 1, gglow: 0.2 }));   // But then something strange happened.
study(S(41), wide, () => ({ panel: 3, researcher: 1 }));                                                             // In 2025,
study(S(42), scr(0, 0.15, 2.8, 0.1, 40), () => ({ panel: 3 }));                                                      // researchers in Jerusalem gave thousands ... the exact same comforting message.
study(S(43), scr(-0.8, 0.3, 1.15, 0.08), () => ({ panel: 3 }));                                                    // Word for word.
study(S(44), scr(-0.75, 0.25, 1.15, 0.05), panel(3, 0.0, 0.2));                                                      // To some, they said: a person wrote this.
study(S(45), scr(0.75, 0.25, 1.15, 0.05), panel(3, 0.2, 0.4));                                                       // To others: a machine wrote this.
study(S(46), scr(0, 0.1, 2.8, 0.1, 40), () => ({ panel: 3.4 }));                                                    // The words were identical.
add(S(47), "net", "space", false, mv([-4, 6, 10], [4, 5, 8], [0, 0, 0], [0, 0, 0], 42, 2), () => ({ ncy: 1, ngo: 0.6, njew: 0.5 }));   // And still,
study(S(48), scr(0, -0.25, 2.4, 0.08, 40), panel(3, 0.4, 0.995));                                                         // the people who thought a human wrote it felt more understood.
add(S(49), "street", "bright", true, mv([3.9, 1.6, 7.2], [3.9, 1.65, 6.4], [3.9, 1.5, 3.2], [3.9, 1.5, 3.2], 36, 6), (k) => ({ strangers: 1, gstr: smooth(ramp(k, 0.1, 0.8)), box: 1 }));   // More supported.
study(S(50), scr(0, 0.2, 2.7, 0.05, 40), () => ({ panel: 3.999 }));                                                 // Same words.
study(S(51), scr(0, -0.35, 1.9, 0.05, 40), () => ({ panel: 3.999 }));                                                    // Different feeling.
cab(S(52), frontOf(GX, 1.8, 1.4, 0.1), (k) => ({ sArt: 1, sCare: 1, dGold: 0.07 * smooth(ramp(k, 0.3, 0.8)), gglow: 0.3 + 0.5 * k }));   // Our historians call this the first crack.
add(S(53), "desk", "desk", false, mv([0.8, 1.6, 3.4], [0.5, 1.3, 2.9], [0, 0.5, 0], [0, 0.5, 0], 40, 6), () => ({ open: 0, letter: 0, glow: 0.35 }));   // The moment you discovered ... never only the words.
cab(S(54), mv([GX + 0.7, DY + 0.15, 1.9], [GX + 0.45, DY + 0.08, 1.5], [GX, DY - 0.1, 0.45], [GX, DY - 0.1, 0.45], 36, 8), () => ({ sArt: 1, sCare: 1, dGold: 0.07, gglow: 0.7 }));   // And that crack is where we found the answer.
macro(S(55), mv([12.0, 1.2, 1.2], [12.0, 1.16, 0.75], W0, W0, 36, 8));                                              // It was ticking on your wrist the whole time.
// ===================================================================== S06 THE WATCH (2:25)
cab(S(56), mv([-0.6, 1.7, 5.0], [0.2, 1.7, 4.4], [1.2, 1.5, 0.4], [1.6, 1.5, 0.4], 40, 5), (k) => ({ elianX: 0.2 + 1.2 * k, elianZ3: 2.5, walk3: (k * 4) % 1, sArt: 1, sCare: 1, dGold: 0.07, gglow: 0.8 }));   // In every letter I send you one object ...
cab(S(57), intoDrawer(GX), (k) => ({ sArt: 1, sCare: 1, dGold: 0.07 + 0.93 * smooth(ramp(k, 0.0, 0.6)), gglow: 1 }));   // Today's object is this: a wristwatch.
macro(S(58), orbit(W0, 0.75, 0.6, -0.5, 0.2, 1.25, 1.18, 36, 8));                                                     // A small machine you strapped to your arm, so you could see,
add(S(59), "city", "city", true, (u) => C(L3([-30, 40, 60], [10, 60, 20], u), [0, 10, -50], 46, [0, 10, -50], 0), (k) => ({ lit: 0.05 + 0.85 * Math.abs(Math.sin(k * Math.PI * 1.5)) }));   // all day long, the one thing you never had enough of.
cab(S(60), mv([GX - 0.9, 1.15, 3.1], [GX - 0.7, 1.12, 2.8], [GX - 0.05, 0.95, 1.2], [GX - 0.05, 1.0, 1.2], 42, 6), () => ({ kid: 1, kidUp: 1, dGold: 1, gglow: 0.8, sArt: 1, sCare: 1 }));   // Children in our museum hold it to their ear.
macro(S(61), mv([12.07, 1.17, 0.3], [12.05, 1.15, 0.26], [12.02, 1.12, 0.03], [12.02, 1.12, 0.03], 32, 9));         // They hear it ticking.
cab(S(62), mv([0.2, 1.6, 4.8], [0.5, 1.6, 4.4], [GX - 0.2, 1.2, 1.2], [GX - 0.2, 1.2, 1.2], 40, 5), () => ({ elianX: 1.0, elianZ3: 2.4, kid: 1, dGold: 1, gglow: 0.8, sArt: 1, sCare: 1 }));   // And they ask me:
macro(S(63), mv([12.0, 1.16, 0.55], [12.0, 1.2, 1.4], W0, W0, 36, 8));                                              // "Why would anyone want to hear that?"
// ===================================================================== S07 WHAT YOU KNEW, WHAT YOU MISSED (2:49)
study(S(64), wide, () => ({ panel: 4, researcher: 1 }));                                                             // Here is what you knew.
study(S(65), scr(0, 0.15, 2.8, 0.1, 40), () => ({ panel: 4 }));                                                      // In 2004, a study showed people the same poem,
study(S(66), scr(0, 0.0, 2.6, 0.1, 40), panel(4, 0.0, 0.4));                                                         // and told some it took hours ... minutes.
study(S(67), scr(0, -0.25, 2.1, 0.08, 40), panel(4, 0.4, 0.995));                                                        // The "hours" poem was rated better.
study(S(68), scr(-0.8, 0.3, 1.2, 0.05), () => ({ panel: 4.999 }));                                                  // Same poem.
recipe(S(69), mv([20.1, 0.75, 0.42], [20.05, 0.62, 0.35], [20.0, 0, 0.08], [20.0, 0, 0.08], 38, 8), (k) => ({ recipe: k * 1.6 }));   // You knew that effort mattered.
add(S(70), "hall", "hall", false, mv([-1.5, 1.6, -6.2], [-1.2, 1.65, -7.2], [0, 1.6, -10.5], [0, 1.6, -10.5], 40, 5), () => ({ elianZ: -10.5, mirror: 0, halo: 0.2, sunZ: -10 }));   // And here is what you missed.
study(S(71), scr(0, 0.25, 2.6, 0.08, 40), panel(5, 0.0, 0.4));                                                       // You kept asking: can a machine do it?
study(S(72), scr(0, 0.0, 2.8, 0.08, 40), panel(5, 0.4, 0.995));                                                     // The real question was: what did it cost?
add(S(73), "globe", "space", true, (u) => C(L3([9, 3, 9], [12, 4, -3], u), [0, 0, 0], 40, [0, 0, 0], 0), (k, t) => ({ spin: t * 0.25, nerve: 1.5 }));   // A machine can give you a thousand hours, and lose nothing.
add(S(74), "net", "space", false, (u) => C([0, lerp(26, 38, u), lerp(0.01, 8, u)], [0, 0, 0], 44, [0, 0, 0], 0), () => ({ ncy: 1, ngo: 0, njew: 0.7 }));   // It has hours without end.
// ===================================================================== S08 THE ANSWER (3:19)
cab(S(75), mv([GX + 0.55, DY + 0.05, 2.1], [GX + 0.35, DY + 0.02, 1.8], [GX, DY + 0.08, 1.04], [GX, DY + 0.08, 1.04], 34, 8), () => ({ sArt: 1, sCare: 1, dGold: 1, gglow: 0.35 }));   // The last drawer has no label.
cab(S(76), mv([GX + 0.05, DY + 0.55, 1.15], [GX + 0.03, DY + 0.42, 1.08], [GX, DY - 0.2, 0.66], [GX, DY - 0.2, 0.66], 36, 9), () => ({ sArt: 1, sCare: 1, dGold: 1, gglow: 0.9 }));   // Inside, there is only this watch.
cab(S(77), mv([0.9, 1.75, 6.2], [0.9, 1.7, 5.4], [1.2, 1.5, 0.6], [1.4, 1.5, 0.6], 40, 5), () => ({ elianX: 1.2, elianZ3: 2.3, sArt: 1, sCare: 1, dGold: 1, gglow: 1 }));   // Because that is the one thing.
cab(S(78), frontOf(AX, 1.1, 0.95, 0.0), () => ({ sArt: 1, sCare: 1, dGold: 1, gglow: 1 }));                         // Not art.
cab(S(79), frontOf(CX, 1.1, 0.95, 0.0), () => ({ sArt: 1, sCare: 1, dGold: 1, gglow: 1 }));                         // Not care.
study(S(80), scr(0, 0.2, 2.7, 0.03, 40), () => ({ panel: 3 }));                                                     // Not words.
ward(LN[80][1] + 0.25, mv([2.6, 2.4, 4.4], [2.4, 2.3, 4.0], [-0.2, 1.2, -1.0], [-0.2, 1.2, -1.0], 42, 4), () => ({ wcy: 1, wgold: 0 }));   // (silence) the room full of cyan threads
ward(S(81), mv([0.9, 1.35, 2.0], [0.7, 1.3, 1.7], [-0.1, 1.15, 0.0], [-0.2, 1.15, 0.0], 38, 8), (k) => ({ wcy: 1, wgold: 0.15 + 0.6 * smooth(k) }));   // Your time.
macro(S(82), mv([12.0, 1.12, 0.95], [12.0, 1.12, 0.8], W0, W0, 36, 8));                                              // The real kind.
macro(S(83), mv([12.06, 1.17, 0.3], [12.04, 1.15, 0.25], [12.01, 1.12, 0.03], [12.01, 1.12, 0.03], 30, 9));         // The kind that runs out.
ward(S(84), mv([0.3, 1.3, 2.2], [0.2, 1.25, 1.9], [-0.2, 0.95, -0.4], [-0.2, 0.95, -0.4], 40, 6), (k) => ({ wcy: 1 - k * 0.6, wgold: 0.75 + 0.25 * k }));   // When a person sits with you for one hour,
ward(S(85), mv([1.2, 2.2, -1.6], [1.3, 2.3, -1.9], [1.4, 2.35, -2.9], [1.4, 2.35, -2.9], 38, 9), () => ({ wcy: 0.4, wgold: 1 }));   // that hour comes out of the only life they will ever have.
add(S(86), "street", "bright", true, mv([2.3, 3.2, 19.5], [2.3, 3.4, 18.5], [2.3, 2.2, 1.5], [2.3, 2.4, 1.5], 44, 2), (k) => ({ people: 1, gst: smooth(ramp(k, 0.05, 0.8)), box: 1 }));   // They will never get it back.
ward(S(87), mv([-0.15, 1.15, 1.2], [-0.15, 1.12, 1.0], [-0.2, 1.0, -0.2], [-0.2, 1.0, -0.2], 38, 8), () => ({ wcy: 0.2, wgold: 1 }));   // And they chose to give it to you.
add(S(88), "hall", "hall", false, mv([0.3, 1.8, -4], [0.2, 1.75, -7.2], [0, 1.4, -10.5], [0, 1.45, -10.5], 40, 5), () => ({ elianZ: -10.5, mirror: 0, halo: 0.15, sunZ: -10 }));   // No machine in my time can do that.
add(S(89), "net", "space", false, orbit([0, 0, 0], 10, 8, 2.2, 2.6, 3, 2, 42, 1), () => ({ ngo: 0, ncy: 1, njew: 0.6 }));   // Not because it isn't clever enough.
macro(S(90), mv([12.0, 1.14, 0.6], [12.0, 1.3, 2.6], W0, W0, 36, 7));                                               // Because it has nothing to lose.
// ===================================================================== S09 THE LONGING (3:54)
add(S(91), "hall", "hall", false, mv([-1.5, 1.6, -6.2], [-1.2, 1.65, -7.2], [0, 1.6, -10.5], [0, 1.6, -10.5], 40, 5), () => ({ elianZ: -10.5, mirror: 0, halo: 0.2, sunZ: -10 }));   // Can I tell you what I miss?
add(S(92), "city", "city", true, mv([10, 70, 90], [8, 60, 70], [0, 0, -80], [0, 0, -80], 44, 0), () => ({ lit: 0.5, gold: 1.5, gk: 1 }));   // I've never lived in your time, but I miss it anyway.
ward(S(93), mv([1.4, 1.5, 3.8], [1.0, 1.4, 3.2], [-0.2, 0.95, -0.8], [-0.2, 0.95, -0.8], 42, 5), () => ({ wcy: 0, wgold: 1 }));   // A friend who drove an hour just to sit ... with you.
recipe(S(94), mv([20.0, 1.3, 0.6], [20.0, 1.0, 0.45], [20.0, 0, 0.0], [20.0, 0, 0.05], 40, 6), (k) => ({ recipe: 1.6 + k * 1.6 }));   // A grandmother who spent a whole afternoon ...
recipe(S(95), mv([19.98, 0.45, 0.25], [20.0, 0.4, 0.22], [20.0, 0, 0.05], [20.0, 0, 0.05], 36, 9), (k) => ({ recipe: 3.2 + k * 1.2 }));   // Nobody does those things for efficiency.
recipe(S(96), mv([20.6, 0.9, 0.7], [20.4, 0.8, 0.6], [20.15, 0.05, -0.1], [20.15, 0.05, -0.1], 40, 6), (k) => ({ recipe: 4.4 + k * 1.6 }));   // They do them because the cost is the message.
add(S(97), "city", "city", true, mv([-20, 50, 40], [-10, 46, 30], [0, 10, -50], [0, 10, -50], 44, 0), (k) => ({ lit: 0.5, gold: 0.3 + 1.2 * k, gk: 0.8 }));   // In your time, you were surrounded by this.
add(S(98), "street", "bright", true, mv([3.9, 1.6, 7.2], [3.9, 1.65, 6.4], [3.9, 1.5, 3.2], [3.9, 1.5, 3.2], 36, 6), (k) => ({ strangers: 1, gstr: 1, box: 1 }));   // You were giving each other pieces of your lives,
add(S(99), "net", "space", false, orbit([0, 0, 0], 9, 7, -0.6, -0.1, 2, 1.5, 44, 1), (k) => ({ ngo: 1, njew: 1, nbreath: 1 + 0.5 * Math.sin(k * 9) }));   // all day long, and calling it ordinary.
// ===================================================================== S10 THE QUESTION (4:24)
add(S(100), "desk", "desk", false, mv([0, 1.1, 3.6], [0, 1.2, 3.1], [0, 0.9, -0.2], [0, 1.0, -0.2], 40, 7), () => ({ open: 1, letter: 1, glow: 1.2 }));   // So here is my question for you, people of 2026.
ward(S(101), mv([10.4, 1.4, 2.4], [10.0, 1.35, 2.0], [8.6, 0.75, -0.4], [8.6, 0.75, -0.4], 40, 6), () => ({ wcy: 0, wgold: 0 }));   // Who gave you an hour this week, that they will never get back?
add(S(102), "street", "bright", true, mv([2.3, 3.2, 19.5], [2.3, 3.4, 18.5], [2.3, 2.2, 1.5], [2.3, 2.4, 1.5], 44, 2), (k) => ({ people: 1, gst: 1, ring: ramp(k, 0.4, 0.5), box: 1 }));   // Maybe tell them you noticed.
add(S(103), "hall", "hall", false, mv([2.5, 1.7, -3], [1.8, 1.7, -4.5], [0, 1.4, -10.5], [0, 1.4, -10.5], 40, 5), () => ({ elianZ: -10.5, mirror: 2, halo: 0.6, sunZ: -10 }));   // And write it in the comments.
reuse(S(104), L1[2]);                                                                                                // I read them all.
cab(S(105), (u) => { const k = smooth(u); return C([GX + 0.4, lerp(1.7, 5.5, k), lerp(3.2, 6.5, k)], [GX * (1 - k), lerp(1.5, 3.4, k), 0.4], 42, [GX, 1.5, 0.4], 4); }, () => ({ sArt: 1, sCare: 1, dGold: 1, gglow: 1 }));   // They end up in our archive.
reuse(S(106), L1[10]);                                                                                               // Until my next letter. See you in the future. You're already on your way.

// ------------------------------------------------------------------ resolve edges and wrap the states
export const SHOTS: Shot[] = D.map((d, i) => {
  const a = d.at, b = i + 1 < D.length ? D[i + 1].at : DUR;
  const own = d.st;
  if (d.src) {
    const src = d.src, k = (src.b - src.a) / (b - a);
    return { a, b, set: d.set, look: d.look, past: d.past, cam: d.cam,
      state: (t: number) => ({ ...(src.state ? src.state(src.a + (t - a) * k) : {}), ...(own ? own((t - a) / (b - a), t) : {}) }) };
  }
  return { a, b, set: d.set, look: d.look, past: d.past, cam: d.cam, state: own ? (t: number) => own((t - a) / (b - a), t) : undefined };
});

// ------------------------------------------------------------------ captions: Anton, 1-3 words, one cyan word per line
const ANTON = "AntonOurWay";
if (typeof document !== "undefined" && !(document as unknown as { _anton?: boolean })._anton) {
  (document as unknown as { _anton?: boolean })._anton = true;
  const h = delayRender("caption font");
  new FontFace(ANTON, `url(${staticFile("fonts/Anton-Regular.ttf")})`).load().then((f) => { document.fonts.add(f); continueRender(h); }).catch(() => continueRender(h));
}
const CYAN_TXT = "#6eebff";
/** the one word per line in the thread's cyan (index = line) */
const KEY = [
  "anything", "Cook", "Heal", "Write", "Comfort", "one", "tell",
  "2026", "Elian", "guess", "wrong", "drawers",
  "art", "art", "paint", "compose", "cry", "three", "time", "symphony", "no", "art",
  "care", "care", "2013", "Oxford", "care", "Therapists", "Social", "hurts", "2023", "chatbot", "professionals", "which", "four", "machine's", "empathetic", "no", "kindness", "faster",
  "strange", "2025", "same", "Word", "person", "machine", "identical", "still", "human", "supported", "Same", "Different", "crack", "words", "answer", "wrist",
  "object", "wristwatch", "arm", "enough", "ear", "ticking", "ask", "hear",
  "knew", "poem", "hours", "hours", "Same", "effort", "missed", "machine", "cost", "thousand", "end",
  "label", "watch", "one", "art", "care", "words", "time", "real", "runs", "hour", "only", "never", "chose", "machine", "clever", "lose",
  "miss", "anyway", "friend", "grandmother", "efficiency", "message", "surrounded", "lives", "ordinary",
  "question", "hour", "noticed", "comments", "all", "archive", "letter", "future", "way",
];
type Chunk = { a: number; b: number; words: string[]; key: string; line: number };
const CHUNKS: Chunk[] = (() => {
  const out: Chunk[] = [];
  LN.forEach(([a, b, , ], li) => {
    const ws = T.words.filter((w) => w[0] >= a - 0.01 && w[1] <= b + 0.01);
    let cur: typeof ws = [];
    const flush = () => { if (cur.length) out.push({ a: cur[0][0], b: cur[cur.length - 1][1], words: cur.map((w) => w[2]), key: KEY[li] ?? "", line: li }); cur = []; };
    for (const w of ws) { cur.push(w); const len = cur.map((x) => x[2]).join(" ").length; if (cur.length >= 3 || len >= 13 || /[.,!?:;"]$/.test(w[2])) flush(); }
    flush();
  });
  out.forEach((c, i) => { const n = out[i + 1]; c.b = n && n.a - c.b < 0.6 ? n.a : c.b + 0.35; });
  return out;
})();
const clean = (w: string) => w.replace(/^["']+|[.,!?:;"]+$/g, "");

const Captions: React.FC<{ t: number; vertical: boolean }> = ({ t, vertical }) => {
  const c = CHUNKS.find((x) => t >= x.a && t < x.b);
  if (!c) return null;
  const age = (t - c.a) * FPS;
  const pop = age < 3 ? 0.84 + 0.055 * age : 1;
  const keyLow = c.key.toLowerCase();
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: vertical ? 1210 : 800 }}>
      <div style={{ fontFamily: `${ANTON}, ${SANS}`, fontSize: vertical ? 138 : 104, color: "#ffffff", textAlign: "center", maxWidth: vertical ? 980 : 1500, lineHeight: 1.0,
        WebkitTextStroke: vertical ? "16px #0b0a0c" : "13px #0b0a0c", paintOrder: "stroke fill", transform: `scale(${pop})`, letterSpacing: 2, textTransform: "uppercase" }}>
        {c.words.map((w, i) => <span key={i} style={{ color: clean(w).toLowerCase() === keyLow ? CYAN_TXT : undefined }}>{(i ? " " : "") + clean(w)}</span>)}
      </div>
    </AbsoluteFill>
  );
};

/** Gold serif titles: the name of the episode over the drawer wall, and the sign-off. */
const Titles: React.FC<{ t: number; vertical: boolean }> = ({ t, vertical }) => {
  const fade = (a: number, b: number, d = 0.4) => clamp01(Math.min((t - a) / d, (b - t) / d));
  const big = vertical ? 80 : 96;
  const o1 = fade(S(10) + 0.3, S(11) + 0.6), o2 = fade(DUR - 4.3, DUR + 1);
  return (
    <>
      {o1 > 0 && <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: o1, flexDirection: "column", gap: 8, paddingBottom: vertical ? 300 : 220 }}>
        <div style={{ ...GOLD, fontSize: big, letterSpacing: 6, transform: `scale(${0.96 + 0.04 * o1})` }}>THE ONE THING</div>
        <div style={{ ...GOLD, fontSize: big * 0.42, letterSpacing: 5, fontStyle: "italic" }}>we couldn't replace</div></AbsoluteFill>}
      {o2 > 0 && <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: o2, flexDirection: "column", gap: 18 }}>
        <div style={{ ...GOLD, fontSize: big * 0.85, letterSpacing: 8 }}>OUR WAY</div>
        <div style={{ ...GOLD, fontSize: big * 0.36, letterSpacing: 4, fontStyle: "italic" }}>letters from the Archive of the Future, 2140</div></AbsoluteFill>}
    </>
  );
};

const setup = (w: World) => { const m = new Milk(w); (w as MilkWorld).milk = m; new Ep2(w, m); new Ep3(w); };

/** vertical: a wider lens, so what the 16:9 shot keeps in the middle still fits the narrow frame */
const SHOTS_V = SHOTS.map((x) => ({ ...x, cam: (u: number, t: number) => { const c = x.cam(u, t); return { ...c, fov: Math.min(78, c.fov * 1.45) }; } }));
type Cap = { a: number; b: number; text: string; key: string };
export const Frame: React.FC<{ t: number; f: number; vertical: boolean; clean: boolean; cap?: Cap | null; noFlash?: boolean }> = ({ t, f, vertical, clean, cap, noFlash }) => {
  LETTER.no = 6; LETTER.label = "To the people of 2026";
  const { width, height } = useVideoConfig();
  const shots = vertical ? SHOTS_V : SHOTS;
  const s = shots.find((x) => t >= x.a && t < x.b) ?? shots[shots.length - 1];
  let flash = 0;
  if (!noFlash) for (let i = 1; i < SHOTS.length; i++) if (SHOTS[i].past !== SHOTS[i - 1].past) { const d = Math.abs(t - SHOTS[i].a); if (d < 0.22) flash = Math.max(flash, 0.55 * (1 - d / 0.22)); }
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill>
        <ThreeCanvas width={width} height={height} shadows gl={{ antialias: false, stencil: false, toneMappingExposure: 1.0 }} camera={{ fov: 40, near: 0.02, far: 2000 }}>
          <Inner shots={shots} setup={setup} pastGrain={0.04} time={t} frame={f} />
        </ThreeCanvas>
      </AbsoluteFill>
      {s.past && <AbsoluteFill style={{ opacity: 0.4 }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0", transform: `scale(${width / 1080}, ${height / 1920})` }}><ArchivePrint f={f} /></div>
      </AbsoluteFill>}
      {flash > 0 && <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, #fffaf0 0%, #ffd890 50%, #c88a30 100%)", opacity: flash }} />}
      {!clean && <Titles t={t} vertical={vertical} />}
      {!clean && cap === undefined && <Captions t={t} vertical={vertical} />}
      {!clean && cap && <HookCap c={cap} t={f / FPS} vertical={vertical} />}
    </AbsoluteFill>
  );
};
const HookCap: React.FC<{ c: Cap; t: number; vertical: boolean }> = ({ c, t, vertical }) => {
  const age = (t - c.a) * FPS, pop = age < 3 ? 0.84 + 0.055 * age : 1;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: vertical ? 1210 : 800 }}>
      <div style={{ fontFamily: `${ANTON}, ${SANS}`, fontSize: vertical ? 138 : 104, color: "#ffffff", textAlign: "center", maxWidth: vertical ? 980 : 1500, lineHeight: 1.0,
        WebkitTextStroke: vertical ? "16px #0b0a0c" : "13px #0b0a0c", paintOrder: "stroke fill", transform: `scale(${pop})`, letterSpacing: 2, textTransform: "uppercase" }}>
        {c.text.split(" ").map((w, i) => <span key={i} style={{ color: w.toLowerCase() === c.key.toLowerCase() ? CYAN_TXT : undefined }}>{(i ? " " : "") + w}</span>)}
      </div>
    </AbsoluteFill>
  );
};

export const Episode3: React.FC<{ vertical?: boolean; clean?: boolean }> = ({ vertical = false, clean = false }) => {
  const f = useCurrentFrame(), tau = f / FPS;
  const pre = PRE_SEGS.find((x) => tau < x.b && tau >= x.a);
  const c = pre ? pre.cap.find((x) => tau >= x.a && tau < x.b) ?? null : undefined;
  return (
    <AbsoluteFill>
      {pre ? <Frame t={pre.from + tau - pre.a} f={f} vertical={vertical} clean={clean} cap={c} noFlash />
        : <Frame t={tau - PRE} f={f} vertical={vertical} clean={clean} />}
      <Audio src={staticFile("voice/ep3_episode_full.mp3")} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ the shorts, re-cut from the episode (vertical)
/** a piece of the film: episode time [from, to]; hook = the new hook line plays over it, with its own captions */
type Seg = { from: number; to: number; hook?: Cap[] };
export const SHORTS = SH as unknown as Record<string, Seg[]>;
export const shortLen = (k: string) => SHORTS[k].reduce((s, x) => s + (x.to - x.from), 0);
export const shortFrames = (k: string) => Math.round(shortLen(k) * FPS);

export const Ep3Short: React.FC<{ which: string }> = ({ which }) => {
  const f = useCurrentFrame(), tau = f / FPS;
  let acc = 0, t = 0, cap: Cap | null | undefined = undefined, edge = false;
  for (const sg of SHORTS[which]) {
    const d = sg.to - sg.from;
    if (tau < acc + d || sg === SHORTS[which][SHORTS[which].length - 1]) {
      t = sg.from + (tau - acc);
      edge = tau - acc < 0.25 || acc + d - tau < 0.25;
      if (sg.hook) { const h = sg.hook.find((x) => tau - acc >= x.a && tau - acc < x.b); cap = h ? { ...h, a: h.a + acc, b: h.b + acc } : null; }
      break;
    }
    acc += d;
  }
  return (
    <AbsoluteFill>
      <Frame t={t} f={f} vertical clean={false} cap={cap} noFlash={edge} />
      {tau > shortLen(which) - 1.3 && <FullLetter o={clamp01((tau - shortLen(which) + 1.3) / 0.25)} />}
      <Audio src={staticFile(`voice/ep3_short_${which}.mp3`)} />
    </AbsoluteFill>
  );
};

/** the last second of every short points to the long episode */
const FullLetter: React.FC<{ o: number }> = ({ o }) => (
  <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 230, opacity: o }}>
    <div style={{ ...GOLD, fontSize: 64, letterSpacing: 6, background: "rgba(10,8,6,0.55)", padding: "14px 34px", borderRadius: 10, border: "2px solid rgba(232,190,110,0.7)" }}>THE FULL LETTER &#9656;</div>
  </AbsoluteFill>
);
