// Our Way, episode 2 (long, 16:9): "The Third Mirror" (4:53). One shot per line of the narration, about every
// 2.4 s (ZACKD pace); shots cut 0.12 s before the line starts. Times come from public/voice/ep2_episode_timeline.json
// (section files s01..s10 laid end to end, line times from the pauses). The same component renders the vertical
// shorts: <Episode2 vertical /> with a frame range.
import React from "react";
import { continueRender, delayRender } from "remotion";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { Inner, ArchivePrint, Shot, SHOTS as L1, smooth, ease, lerp, L3, ramp, clamp01, V3, Cam, GOLD } from "./Elian";
import { LETTER, SANS } from "./paint";
import { Milk, MilkWorld } from "./milk";
import { MILK_SHOTS as M } from "./MilkShort";
import { Ep2 } from "./ep2";
import { World, SetName, LookName } from "./world";
import TL from "../../../public/voice/ep2_episode_timeline.json";

export const FPS = 30;
const T = TL as unknown as { dur: number; lines: [number, number, string, number][]; words: [number, number, string][] };
export const DUR = T.dur;
export const TOTAL = Math.round(DUR * FPS);
const LN = T.lines;
/** cut time for line i */
const S = (i: number) => (i === 0 ? 0 : LN[i][0] - 0.12);

type St = (k: number, t: number) => Record<string, number>;
type Def = { at: number; set: SetName; look: LookName; past: boolean; cam: (u: number, t: number) => Cam; st?: St; src?: Shot };
const D: Def[] = [];
const add = (at: number, set: SetName, look: LookName, past: boolean, cam: (u: number, t: number) => Cam, st?: St) => D.push({ at, set, look, past, cam, st });
/** reuse a shot of the milk short or of letter 1, its beats stretched to the new length */
const reuse = (at: number, src: Shot, st?: St, cam?: (u: number, t: number) => Cam) => D.push({ at, set: src.set, look: src.look, past: src.past, cam: cam ?? src.cam, st, src });
const C = (pos: V3, look: V3, fov = 38, focus?: V3, cInf = 4) => ({ pos, look, fov, focus: focus ?? look, cInf });
const mv = (p0: V3, p1: V3, l0: V3, l1: V3, fov = 38, cInf = 4) => (u: number) => C(L3(p0, p1, u), L3(l0, l1, u), fov, L3(l0, l1, u), cInf);
const orbit = (c: V3, r0: number, r1: number, a0: number, a1: number, h0: number, h1: number, fov = 38, cInf = 4) => (u: number) => {
  const a = lerp(a0, a1, u), r = lerp(r0, r1, u);
  return C([c[0] + Math.sin(a) * r, lerp(h0, h1, u), c[2] + Math.cos(a) * r], c, fov, c, cInf);
};
const shake = (t: number, amp: number): V3 => [Math.sin(t * 37) * amp, Math.sin(t * 53 + 1) * amp, 0];

// ===================================================================== 1. THE MILK (0:00)
reuse(S(0), M[0]);                                   // This morning, your house ordered milk.
reuse(S(1), M[1]);                                   // You didn't ask it to.
reuse(S(2), M[2]);                                   // You didn't notice.
reuse(S(3), M[3]);                                   // And that, people of 2026,
reuse(S(4), M[9]);                                   // is how the greatest change in your history began.
reuse(S(5), M[14]);                                  // Not with a robot.
reuse(S(6), M[15]);                                  // With milk.
// ===================================================================== 2. HELLO AGAIN (0:15)
reuse(S(7), L1[0]);                                  // Hello again. It's Elian, from the Archive of the Future.
add(S(7) + 1.15, "hall", "hall", false, mv([0.9, 1.7, -4.6], [0.6, 1.6, -6.8], [0, 1.3, -10.5], [0, 1.35, -10.5], 38, 5),
  (k) => ({ walk: (k * 3) % 1, elianZ: -9.6 - k * 0.9, mirror: 0.6, halo: 0.35, sunZ: -10 }));   // ... It's Elian: close behind him, the mirror glowing ahead
add(S(8), "hall", "hall", false, (u, t) => { const k = smooth(u); return C(L3([1.2, 2.2, -4.5], [0.45, 1.9, -9.3], k), [0, 1.85, -12], lerp(40, 44, k), [0, 1.85, -12], 6); },
  (k) => ({ elianZ: -10.5, mirror: 0.33 + 0.67 * ramp(k, 0.25, 0.9), halo: 0.3 + 0.5 * k, sunZ: -10 }));   // In my last letter ... learned to speak.
reuse(S(9), L1[1]);                                  // Today I want to tell you what happened next.
add(S(10), "room", "night", true, mv([0.5, 1.45, 0.6], [0.06, 1.22, -1.4], [0, 1.18, -2.45], [0, 1.18, -2.45], 38, 8),
  (k) => ({ lonely: 1, night: 0.4 + 0.6 * k + (Math.floor(k * 6) % 2 ? 10 : 0) }));                                     // Because once the machines could speak to you,
add(S(11), "street", "bright", true, mv([-1, 2.2, 13], [2, 2.6, 13.5], [2, 0.5, 0], [3, 0.5, 0], 40, 2),
  (k) => ({ sthr: 0.92, r0: ramp(k, 0, 0.3), r1: ramp(k, 0.25, 0.55), r2: ramp(k, 0.5, 0.85), box: 1 }));               // they started speaking to each other.
// ===================================================================== 3. THE BLUE NETWORK (0:31)
add(S(12), "city", "city", true, mv([8, 18, 60], [6, 16, 52], [0, 12, -60], [0, 12, -60], 40, 0), (k) => ({ lit: 0.08 + 0.3 * k }));   // It started quietly.
reuse(S(13), M[6], () => ({ apps: 0, appt: 0 }));    // Each of you got a helper.  (phone on the table, home screen)
reuse(S(14), M[14], () => ({ robot: 1, robotFall: 0 }), mv([-0.5, 1.0, 1.1], [-0.25, 0.98, 0.75], [0, 0.95, 0.05], [0, 0.95, 0.05], 36, 8));   // Not a robot in the corner.
add(S(15), "kitchen", "bright", true, mv([0.05, 1.5, 1.2], [0.05, 1.3, 0.95], [0.05, 0.8, 0.55], [0.05, 0.8, 0.55], 38, 8), (k, t) => ({ apps: 0.2, voice: (t * 0.9) % 1 }));   // A voice that knew your life.
reuse(S(16), M[3]);                                  // Your helper talked to the supermarket's helper,
reuse(S(17), M[4]);                                  // and the groceries arrived.
reuse(S(18), M[5]);                                  // It talked to your doctor's helper,
reuse(S(19), M[6]);                                  // and an appointment appeared.
reuse(S(20), M[7]);                                  // It talked to your friend's helper,
reuse(S(21), M[8]);                                  // and somehow dinner was already planned.
reuse(S(22), M[9]);                                  // Millions of small conversations, every second,
reuse(S(24), M[10]);                                 // that no human ever heard.
reuse(S(25), M[11]);                                 // You thought you were using an app.
reuse(S(26), M[12]);                                 // In fact, you were the first generation to live inside a second nervous system.
add(S(28), "globe", "space", true, (u) => C(L3([9, 3, 9], [12, 4, -3], u), [0, 0, 0], 40, [0, 0, 0], 0), (k, t) => ({ spin: t * 0.1, nerve: 1.5 }));   // One that wrapped around the whole planet.
// ===================================================================== 4. THE SPEED (1:06)
add(S(29), "timeline", "day", true, mv([2, 1.7, 6.0], [5, 1.8, 6.4], [5.5, 1.0, 1.6], [7, 1.0, 1.4], 40, 4), (k) => ({ train: k * 0.4, gen: 0.8 }));   // Your Industrial Revolution took more than a hundred years.
add(S(30), "timeline", "day", true, mv([34, 1.4, 6.5], [44, 1.5, 6.2], [36, 1.1, 2.5], [46, 1.1, 2.5], 38, 5), (k) => ({ train: 0.5 + k * 0.3, gen: 1.3 }));   // Your great-grandparents had time to get used to it.
add(S(31), "timeline", "day", true, mv([50, 3.4, 12], [64, 3.2, 11], [55, 1.0, 1.5], [69, 1.2, 0], 40, 2), (k) => ({ train: 0.9, gen: 0.3 + 2.5 * k }));   // Generations were born and died inside it.
add(S(32), "timeline", "day", true, (u) => { const k = Math.pow(u, 0.5); return C([lerp(80, 99, k), 1.6, 6], [lerp(84, 102, k), 0.8, 0], lerp(40, 36, k), [102, 0.8, 0], 4); }, () => ({ gen: 3, pop: 0 }));   // Yours took a few years.
add(S(33), "timeline", "day", true, mv([101.5, 1.3, 4.2], [102.2, 1.2, 3.8], [102, 0.6, 1.2], [102.2, 0.6, 1.2], 38, 6), (k) => ({ gen: 3, pop: k * 16 }));   // Every month, a new machine.
add(S(34), "timeline", "day", true, mv([102, 3.0, 4.4], [102, 2.8, 1.6], [102, 2.6, -3.2], [102, 2.5, -3.2], 42, 4), (k) => ({ gen: 3, pop: 16, wall: Math.pow(k, 1.4) }));   // Every week, a thousand new videos ...
add(S(35), "room", "night", true, mv([1.4, 1.7, 1.8], [1.1, 1.6, 1.3], [0, 1.15, -1.6], [0, 1.15, -1.6], 38, 6), () => ({ lonely: 1, night: 1 }));   // You weren't slow, people of 2026.
add(S(36), "timeline", "day", true, (u) => C([lerp(40, 96, u), lerp(7, 5, u), lerp(22, 16, u)], [lerp(50, 103, u), 0.3, 0], 40, [80, 0, 0], 0), (k) => ({ gen: 3, pop: 16, wall: 1, squeeze: smooth(k) }));   // the first humans asked to digest a century
add(S(37), "timeline", "day", true, (u) => C([lerp(98, 99.5, u), 3.5, 12], [103.6, 0.4, 0], 40, [103, 0, 0], 0), (k) => ({ gen: 3, squeeze: 1, pop: 0, flash: Math.sin(clamp01(k * 1.25) * Math.PI) * 1.5 }));   // in a single breath.
// ===================================================================== 5. THE OBJECT FROM THE ARCHIVE (1:34)
add(S(38), "hall", "hall", false, orbit([0, 1.1, -50], 4.2, 2.6, 0.6, -0.15, 1.9, 1.5, 40, 7), () => ({ elianZ: -10.5, sunZ: -48, notesCase: 6, plaque: 0 }));   // Today's object from our archive is a page of notes.
add(S(39), "room", "night", true, mv([2.2, 2.0, 2.4], [1.6, 1.8, 1.6], [-0.05, 1.0, -1.6], [-0.05, 1.0, -1.6], 40, 5), (k, t) => ({ lonely: 1, night: 1, chat: 0 }));   // It was written by an ordinary man in 2026.
add(S(40), "room", "night", true, mv([0.55, 1.5, -0.4], [0.3, 1.38, -1.0], [0, 1.18, -2.45], [0, 1.18, -2.45], 38, 8), (k) => ({ lonely: 1, night: 0.2 + 0.8 * k }));   // He had started working with one of those machines, seriously, for the first time.
add(S(42), "page", "night", true, mv([0.5, 0.9, 0.9], [0.25, 0.7, 0.6], [0, 0, 0], [0, 0, 0], 38, 8), (k) => ({ write: k * 0.15 }));   // And one night he wrote:
add(S(43), "page", "night", true, mv([-0.1, 0.55, 0.3], [0.05, 0.5, 0.25], [-0.05, 0, -0.25], [0.05, 0, -0.25], 36, 9), (k) => ({ write: 0.15 + k * 0.85 }));   // "I suddenly see it.
add(S(44), "page", "night", true, mv([0.35, 0.5, 0.2], [0.2, 0.5, 0.15], [0.0, 0, -0.1], [0.05, 0, -0.1], 36, 9), (k) => ({ write: 1 + k }));   // Where this is going.
add(S(45), "page", "night", true, mv([-0.25, 0.45, 0.35], [-0.1, 0.45, 0.3], [-0.05, 0, 0.0], [0, 0, 0.0], 36, 9), (k) => ({ write: 2 + k }));   // It's not a tool.
add(S(46), "page", "night", true, (u, t) => { const p = shake(t, 0.006); return C([0.3 + p[0], 0.42 + p[1], 0.35], [0.05, 0, 0.12], 34, [0.05, 0, 0.12], 9); }, (k) => ({ write: 3 + Math.min(1, k * 1.3) }));   // It's speed.
add(S(47), "city", "city", true, (u) => C(L3([-30, 40, 60], [10, 60, 20], u), [0, 10, -50], 46, [0, 10, -50], 0), (k, t) => ({ lit: 0.7, net: 1.4, pulse: 1.2 + 0.8 * Math.sin(t * 9) }));   // It's moving faster than we can feel."
add(S(48), "page", "night", true, mv([0, 1.4, 1.2], [0, 1.9, 1.6], [0, 0, 0], [0, 0, 0], 38, 6), () => ({ write: 6 }));   // He didn't publish it anywhere.
add(S(49), "room", "night", true, mv([-1.6, 1.3, 0.6], [-1.3, 1.35, 0.3], [0, 1.2, -1.6], [0, 1.2, -1.6], 38, 6), (k) => ({ lonely: 1, night: 1, ghost: 0 }));   // He just felt it.
add(S(50), "hall", "hall", false, mv([0.25, 1.1, -46.2], [0.1, 0.95, -46.9], [0, 0.7, -49.5], [0, 0.68, -49.5], 36, 8), (k) => ({ elianZ: -10.5, sunZ: -48, notesCase: 6, plaque: ramp(k, 0.15, 0.5) }));   // Our historians call people like him the early feelers.
add(S(51), "city", "city", true, mv([20, 30, 60], [14, 26, 50], [0, 10, -60], [0, 10, -60], 42, 0), (k) => ({ lit: 0.04 }));   // They didn't understand everything.
add(S(52), "street", "bright", true, (u, t) => { const p = shake(t, 0.05 * ramp(u, 0.3, 0.5)); return C([0.5 + p[0], 1.4 + p[1], 13], [1.5, -0.4, 0], 40, [0, -0.5, 3.5], 2); }, (k, t) => ({ sthr: 1, r0: 1, r1: 1, r2: 1, box: 1 }));   // But they felt the ground move before anyone else did.
// ===================================================================== 6. INDRA'S NET (2:10)
add(S(53), "hall", "hall", false, mv([0.4, 2.0, 2.0], [0.4, 1.9, -3.0], [0, 1.6, -12], [0, 1.7, -12], 42, 4), (k) => ({ walk: (k * 4) % 1, elianZ: -5 - k * 3.5, halo: 0.3, sunZ: -10 }));   // And now I have to tell you the strangest part.
reuse(S(54), L1[2]);                                 // The part that took us decades to understand.
add(S(55), "net", "space", false, (u) => C([0, lerp(30, 26, u), 0.01], [0, 0, 0], 44, [0, 0, 0], 0), (k) => ({ ncy: k * 0.7, ngo: 0, njew: 0.2 }));   // When we finally drew the map of that machine network,
add(S(56), "net", "space", false, mv([-4, 6, 10], [4, 5, 8], [0, 0, 0], [0, 0, 0], 42, 2), (k) => ({ ncy: 0.7 + 0.3 * k, ngo: 0, njew: 0.3 }));   // every connection, every conversation,
add(S(57), "net", "space", false, (u) => C([0, lerp(26, 38, u), lerp(0.01, 8, u)], [0, 0, 0], 44, [0, 0, 0], 0), () => ({ ncy: 1, ngo: 0, njew: 0.7 }));   // it looked familiar.
add(S(58), "page", "hall", false, mv([3.0, 1.7, 1.1], [3.0, 1.25, 0.65], [3, 0, 0], [3, 0, 0], 40, 6), () => ({ write: 20 }));   // It looked like something your oldest traditions had described ...
add(S(59), "net", "space", false, orbit([0, 0, 0], 22, 17, 0.4, 0.9, 7, 5, 42, 0), () => ({ ncy: 0, ngo: 1, njew: 0.9 }));   // In India they called it Indra's Net:
add(S(60), "net", "space", false, mv([-10, 0.6, 9], [-1.5, 0.3, 2.5], [0, 0, -4], [0, 0, 0], 50, 1), () => ({ ngo: 1, njew: 0.9 }));   // an endless web of jewels,
add(S(61), "net", "space", false, orbit([0, 0, 0], 2.0, 1.4, -0.3, 0.3, 0.3, 0.15, 38, 9), () => ({ ngo: 1, njew: 0.9 }));   // where every jewel reflects all the others.
add(S(62), "globe", "space", false, orbit([0, 0, 0], 14, 11, 0.2, 0.6, 2, 1, 40, 0), (k, t) => ({ spin: t * 0.08, gnerve: 1.5, gglow: 0.8 }));   // Others called it the soul of the world.
add(S(63), "city", "city", true, mv([-20, 50, 40], [-10, 46, 30], [0, 10, -50], [0, 10, -50], 44, 0), (k) => ({ lit: 0.5, gold: 0.3 + 1.1 * k, gk: 0.5 }));   // Others, a shared unconscious.
add(S(65), "hall", "hall", false, (u) => C([-2.6, 4.5, lerp(-60, -72, u)], [-5.2, 4, lerp(-62, -74, u)], 40, [-5, 4, lerp(-62, -74, u)], 4), () => ({ elianZ: -10.5, sunZ: -66 }));   // Every culture had its own name for the same quiet truth:
add(S(66), "net", "space", false, mv([1.1, 0.9, 3.4], [0.6, 0.7, 2.8], [1.1, 0, 0], [1.1, 0, 0], 36, 8), () => ({ ngo: 1, njew: 1 }));   // you were never separate.
add(S(67), "street", "bright", true, mv([2.3, 3.2, 19.5], [2.3, 3.4, 18.5], [2.3, 2.2, 1.5], [2.3, 2.4, 1.5], 44, 2), (k) => ({ people: 1, gst: smooth(ramp(k, 0.05, 0.7)), ring: ramp(k, 0.65, 0.75), box: 1 }));   // A mother thinks of her son, and he calls.
add(S(68), "room", "day", true, mv([0.2, 1.6, 3.2], [0.1, 1.6, 1.6], [0, 1.4, -2], [0, 1.4, -2], 44, 4), (k) => ({ ghost: ramp(k, 0.3, 0.8), blink: 0 }));   // You walk into a room and feel what happened there before you.
add(S(69), "street", "bright", true, mv([3.9, 1.6, 7.2], [3.9, 1.65, 6.4], [3.9, 1.5, 3.2], [3.9, 1.5, 3.2], 36, 6), (k) => ({ strangers: 1, gstr: smooth(ramp(k, 0.3, 0.8)), box: 1 }));   // Two strangers understand each other without a word.
add(S(70), "city", "city", true, mv([10, 70, 90], [8, 60, 70], [0, 0, -80], [0, 0, -80], 44, 0), () => ({ lit: 0.5, gold: 1.5, gk: 1 }));   // That web was always there.
add(S(71), "net", "space", false, orbit([0, 0, 0], 9, 7, -0.6, -0.1, 2, 1.5, 44, 1), (k) => ({ ngo: 1, njew: 1, nbreath: 1 + 0.5 * Math.sin(k * 9) }));   // Between your minds, your hearts, your spirits.
add(S(73), "city", "city", true, mv([-6, 27, 24], [-5, 27, 21], [4, 18, -70], [4, 18, -70], 46, 0), (k) => ({ lit: 0.35, gold: 1.5, gk: 1 - ramp(k, 0.2, 0.9) * 0.95 }));   // You just couldn't see it.
// ===================================================================== 7. THE THIRD MIRROR (3:05)
add(S(74), "city", "city", true, mv([4, 30, 60], [4, 34, 52], [0, 10, -50], [0, 10, -50], 44, 0), () => ({ lit: 0.4, net: 1.4, pulse: 1 }));   // The machines didn't connect you.
add(S(75), "city", "city", true, mv([-14, 24, 30], [-10, 22, 22], [0, 14, -40], [0, 14, -40], 44, 0), (k) => ({ lit: 0.4, gold: 1.5, gk: 1, net: lerp(0, 1.4, k), pulse: 1 }));   // They traced the paths that already connected you,
add(S(76), "net", "space", false, orbit([0, 0, 0], 12, 10, 1.2, 1.6, 4, 3, 42, 0), (k) => ({ ngo: 1, ncy: k, njew: 0.6 + 0.8 * k }));   // and drew them in light, in matter,
add(S(77), "globe", "space", false, (u) => C(L3([0, 2, 16], [0, 1, 11], u), [0, 0, 0], 40, [0, 0, 0], 0), (k, t) => ({ spin: t * 0.1, nerve: 1.5, gnerve: 1.5, gglow: 0.5 }));   // where you could finally see them.
add(S(78), "hall", "hall", false, (u) => C([2.6, 3.5, lerp(-36, -44, u)], [5.2, 3.5, lerp(-38, -46, u)], 40, [5, 3.5, lerp(-38, -46, u)], 4), () => ({ elianZ: -10.5, sunZ: -40 }));   // That's why, in our history books,
add(S(79), "hall", "hall", false, mv([1.0, 2.4, -1.5], [0.5, 1.95, -7.6], [0, 1.85, -12], [0, 1.85, -12], 42, 6), () => ({ elianZ: -10.5, mirror: 0, halo: 0.6, sunZ: -10 }));   // we call it the Third Mirror.
add(S(80), "hall", "hall", false, mv([0.42, 1.88, -9.2], [0.42, 1.88, -9.6], [0, 1.88, -12], [0, 1.88, -12], 46, 8), (k) => ({ elianZ: -10.5, mirror: 0.33 * ramp(k, 0.1, 0.6), halo: 0.7, sunZ: -10 }));   // The first mirror showed you your face.
add(S(81), "hall", "hall", false, mv([0.42, 1.88, -9.6], [0.42, 1.88, -9.8], [0, 1.88, -12], [0, 1.88, -12], 46, 8), (k) => ({ elianZ: -10.5, mirror: 0.6 + 0.4 * ramp(k, 0.05, 0.7), halo: 0.8, sunZ: -10 }));   // The second showed you your words.
add(S(82), "hall", "hall", false, (u) => C(L3([0.42, 1.88, -9.8], [0.2, 1.86, -10.3], u), [0, 1.86, -12], 46, [0, 1.86, -12], 8), (k) => ({ elianZ: -10.5, mirror: 1 + ramp(k, 0.05, 0.85), halo: 1.0, sunZ: -10 }));   // The third showed you the threads between you.
// ===================================================================== 8. THE SHADOW (3:28)
add(S(83), "desk", "desk", false, mv([0.8, 1.6, 3.4], [0.5, 1.3, 2.9], [0, 0.5, 0], [0, 0.5, 0], 40, 6), () => ({ open: 0, letter: 0, glow: 0.25 }));   // But I promised to always tell you the truth.
add(S(84), "hall", "hall", false, mv([-2.4, 1.6, -7.5], [-2.0, 1.7, -8.5], [0, 1.85, -12], [0, 1.85, -12], 40, 6), (k) => ({ elianZ: -10.5, mirror: 2 - 0.8 * k, halo: 0.6 - 0.5 * k, sunZ: -10 }));   // Not everyone used the mirror well.
add(S(85), "room", "night", true, mv([1.6, 1.5, 0.4], [1.3, 1.45, 0.0], [0.3, 0.9, -1.8], [0.3, 0.9, -1.8], 40, 6), (k) => ({ lonely: 1, night: 1, chat: 0 }));   // Some people let their helpers do all the connecting.
add(S(86), "room", "night", true, mv([0.4, 1.22, -1.5], [0.4, 1.16, -1.58], [0.4, 0.8, -1.72], [0.4, 0.8, -1.72], 36, 9), (k) => ({ lonely: 1, night: 1, chat: 0.05 + k * 0.85 }));   // The helper answered the mother.
add(S(87), "room", "night", true, mv([0.48, 1.18, -1.48], [0.44, 1.14, -1.56], [0.4, 0.8, -1.72], [0.4, 0.8, -1.72], 36, 9), (k) => ({ lonely: 1, night: 1, chat: 1.05 + k * 0.85 }));   // The helper sent the birthday wish.
add(S(88), "room", "night", true, mv([0.33, 1.18, -1.48], [0.37, 1.14, -1.56], [0.4, 0.8, -1.72], [0.4, 0.8, -1.72], 36, 9), (k) => ({ lonely: 1, night: 1, chat: 2.05 + k * 0.85 }));   // The helper said sorry.
add(S(89), "city", "city", true, mv([30, 60, 70], [24, 56, 60], [0, 0, -60], [0, 0, -60], 44, 0), () => ({ lit: 0.45, gold: 1.5, gk: 1, net: 1.4, pulse: 0.8 }));   // And slowly, in some places,
add(S(90), "city", "city", true, mv([-10, 34, 30], [-8, 32, 24], [0, 14, -40], [0, 14, -40], 44, 0), (k) => ({ lit: 0.45, gold: 1.5, gk: 1, gfade: k * 0.8, net: 1.4, pulse: 0.8 }));   // the warm threads faded,
add(S(91), "city", "city", true, mv([10, 46, 50], [12, 52, 56], [0, 6, -50], [0, 6, -50], 44, 0), () => ({ lit: 0.3, gold: 1.5, gk: 1, gfade: 0.8, net: 1.4, pulse: 1.4 }));   // and only the cold blue ones remained.
add(S(92), "city", "city", true, mv([-10, 26, 30], [-4, 27, 22], [4, 18, -70], [4, 18, -70], 40, 0), (k, t) => ({ lit: 0.2, gold: 1.5, gk: 0.03, gfade: 1, net: 1.4, pulse: 1.4 + 0.6 * Math.sin(t * 12) }));   // Shining, efficient, and cold.
add(S(94), "hall", "hall", false, mv([0.3, 1.8, -4], [0.2, 1.75, -7.2], [0, 1.4, -10.5], [0, 1.45, -10.5], 40, 5), () => ({ elianZ: -10.5, mirror: 0, halo: 0.15, sunZ: -10 }));   // And there was another question ...
add(S(95), "globe", "space", false, (u) => C(L3([0, 3, 22], [0, 2, 17], u), [0, 3, 0], 42, [0, 3, 0], 0), (k, t) => ({ spin: t * 0.05, nerve: 1.5, hold: smooth(k) }));   // who holds the threads?
add(S(96), "room", "night", true, mv([-1.4, 1.6, 0.8], [-1.0, 1.5, 0.3], [0, 1.18, -2.4], [0, 1.18, -2.4], 40, 6), (k) => ({ lonely: 1, night: 1, feed: k * 0.3 }));   // When a machine knows your life better than you do,
add(S(97), "room", "night", true, mv([0.1, 1.25, -1.4], [0.05, 1.2, -1.75], [0, 1.18, -2.45], [0, 1.18, -2.45], 38, 9), (k) => ({ feed: 0.3 + k * 0.5 }));   // who decides what it shows you?
add(S(98), "net", "space", false, orbit([0, 0, 0], 10, 8, 2.2, 2.6, 3, 2, 42, 1), (k) => ({ ngo: 1 - 0.4 * k, ncy: 1, njew: 0.8, ndim: 0.5 * k }));   // Not every answer was a good one.
add(S(99), "page", "night", true, mv([0.3, 0.9, 0.9], [0.1, 0.7, 0.55], [0, 0, 0], [0, 0, 0], 38, 8), () => ({ write: 20.0001 }));   // Some of that is still your story to write.
// ===================================================================== 9. THE LONGING (4:09)
add(S(100), "hall", "hall", false, mv([-1.5, 1.6, -6.2], [-1.2, 1.65, -7.2], [0, 1.6, -10.5], [0, 1.6, -10.5], 40, 5), () => ({ elianZ: -10.5, mirror: 0, halo: 0.2, sunZ: -10 }));   // Sometimes I miss something I never had.
add(S(101), "page", "day", true, mv([0.2, 1.0, 0.9], [0.1, 0.75, 0.6], [0, 0, 0], [0, 0, 0], 38, 8), (k) => ({ write: 10 + k * 0.9 }));   // A world where, if you wanted to reach someone, ...
add(S(102), "page", "day", true, mv([-0.25, 0.32, 0.12], [-0.15, 0.3, 0.1], [-0.1, 0, -0.18], [-0.05, 0, -0.18], 34, 9), (k) => ({ write: 10.9 + k * 0.5 }));   // Slowly.
add(S(103), "page", "day", true, mv([0.25, 0.3, 0.05], [0.2, 0.28, 0.02], [0.2, 0, -0.08], [0.22, 0, -0.08], 34, 9), (k) => ({ write: 11.4 + k * 0.6 }));   // Clumsily.
add(S(104), "page", "day", true, mv([0.4, 0.6, 0.6], [0.3, 0.55, 0.5], [0, 0, 0], [0, 0, 0], 36, 8), (k) => ({ write: 12 + k * 0.8 }));   // With your own hands.
add(S(105), "street", "bright", true, mv([-2.6, 1.3, 5.6], [-3.0, 1.25, 5.0], [-3.4, 1.0, 3.3], [-3.4, 1.0, 3.3], 36, 6), (k) => ({ postbox: 1, env: smooth(ramp(k, 0.3, 0.8)), box: 1 }));   // A letter that took a week.
add(S(106), "kitchen", "bright", true, mv([0.05, 1.32, 0.78], [0.05, 1.14, 0.66], [0.05, 0.79, 0.54], [0.05, 0.79, 0.54], 38, 8), (k, t) => ({ apps: 0 }));   // A phone call you were afraid to make.
add(S(107), "page", "day", true, mv([0.6, 0.9, 1.0], [0.4, 0.8, 0.8], [0, 0, 0], [0, 0, 0], 38, 7), (k) => ({ write: 12.8 + k * 2.2 }));   // Every thread you made, you made with your own effort.
add(S(108), "hall", "hall", false, orbit([0, 1.1, -50], 3.0, 2.6, -0.4, 0.1, 1.6, 1.5, 40, 7), () => ({ elianZ: -10.5, sunZ: -48, notesCase: 15, plaque: 1 }));   // Keep a few of those.
reuse(S(109), M[0]);                                 // Let your machines order the milk.
add(S(110), "kitchen", "bright", true, mv([1.6, 1.5, 2.6], [1.5, 1.55, 2.0], [0.9, 1.7, -2.4], [1.1, 1.7, -2.6], 46, 4), (k) => ({ sip: 1, callMom: 1, kgold: smooth(ramp(k, 0.2, 0.95)), robot: 1 }));   // But call your mother yourself.
// ===================================================================== 10. THE QUESTION (4:35)
add(S(111), "desk", "desk", false, mv([0, 1.1, 3.6], [0, 1.2, 3.1], [0, 0.9, -0.2], [0, 1.0, -0.2], 40, 7), () => ({ open: 1, letter: 1, glow: 1.2 }));   // So here is my question for you:
add(S(112), "city", "city", true, mv([0, 40, 70], [0, 36, 60], [0, 8, -50], [0, 8, -50], 44, 0), () => ({ lit: 0.5, gold: 1.5, gk: 1, net: 1.4, jewel: 1 }));   // if you could see the threads,
add(S(113), "street", "bright", true, mv([0.5, 3.0, 14], [1.5, 3.3, 12.5], [2, 2.6, 2.6], [2, 2.9, 2.6], 44, 3), (k) => ({ people: 1, gst: 1, box: 1 }));   // which one would you strengthen today?
add(S(114), "page", "night", false, mv([0.3, 0.8, 0.8], [0.15, 0.65, 0.55], [0, 0, 0], [0, 0, 0], 38, 8), (k) => ({ write: 30 + k * 2 }));   // Write it in the comments.
add(S(115), "hall", "hall", false, mv([2.5, 1.7, -3], [1.8, 1.7, -4.5], [0, 1.4, -10.5], [0, 1.4, -10.5], 40, 5), () => ({ elianZ: -10.5, mirror: 2, halo: 0.6, sunZ: -10 }));   // I read them all.
reuse(S(116), L1[2]);                                // They end up in our archive.
reuse(S(117), L1[10]);                               // Until my next letter. See you in the future. You're already on your way.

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
/** the one word per line in the thread's cyan */
const KEY = [
  "milk", "ask", "notice", "2026", "change", "robot", "milk",
  "Elian", "speak", "next", "you", "other",
  "quietly", "helper", "robot", "voice", "supermarket's", "groceries", "doctor's", "appointment", "friend's", "dinner", "Millions", "second", "human", "app", "fact", "nervous", "planet",
  "hundred", "great-grandparents", "Generations", "few", "month", "thousand", "slow", "century", "breath",
  "notes", "ordinary", "seriously", "first", "wrote", "see", "going", "tool", "speed", "faster", "publish", "felt", "feelers", "everything", "ground",
  "strangest", "decades", "map", "conversation", "familiar", "thousands", "Indra's", "jewels", "reflects", "soul", "Others", "unconscious", "truth", "separate", "calls", "feel", "strangers", "always", "hearts", "spirits", "see",
  "didn't", "traced", "light", "finally", "history", "Third", "face", "words", "threads",
  "truth", "well", "connecting", "mother", "birthday", "sorry", "slowly", "faded", "blue", "efficient", "cold", "question", "holds", "better", "decides", "good", "write",
  "miss", "yourself", "Slowly", "Clumsily", "hands", "week", "afraid", "effort", "few", "milk", "mother",
  "question", "threads", "strengthen", "comments", "all", "archive", "letter", "future", "way",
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
  // hold each chunk until the next one starts (or 0.35 s after the line)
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

/** Gold serif titles: the name of the episode over the mirror, and the sign-off. */
const Titles: React.FC<{ t: number; vertical: boolean }> = ({ t, vertical }) => {
  const fade = (a: number, b: number, d = 0.4) => clamp01(Math.min((t - a) / d, (b - t) / d));
  const big = vertical ? 92 : 110;
  const o1 = fade(S(79) + 0.2, S(80) - 0.05), o2 = fade(DUR - 4.3, DUR + 1);
  return (
    <>
      {o1 > 0 && <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: o1 }}>
        <div style={{ ...GOLD, fontSize: big, letterSpacing: 6, transform: `scale(${0.96 + 0.04 * o1})` }}>THE THIRD MIRROR</div></AbsoluteFill>}
      {o2 > 0 && <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: o2, flexDirection: "column", gap: 18 }}>
        <div style={{ ...GOLD, fontSize: big * 0.75, letterSpacing: 8 }}>OUR WAY</div>
        <div style={{ ...GOLD, fontSize: big * 0.32, letterSpacing: 4, fontStyle: "italic" }}>letters from the Archive of the Future, 2140</div></AbsoluteFill>}
    </>
  );
};

const setup = (w: World) => { const m = new Milk(w); (w as MilkWorld).milk = m; new Ep2(w, m); };

const SHOTS_NOW = SHOTS.map((x) => ({ ...x, past: false }));
/** vertical: a wider lens, so what the 16:9 shot keeps in the middle still fits the narrow frame */
const SHOTS_V = SHOTS.map((x) => ({ ...x, cam: (u: number, t: number) => { const c = x.cam(u, t); return { ...c, fov: Math.min(78, c.fov * 1.45) }; } }));
type Cap = { a: number; b: number; text: string; key: string };
/** One picture of the episode at episode time t (f = the real frame, for grain and dust). */
export const Frame: React.FC<{ t: number; f: number; vertical: boolean; clean: boolean; vivid: boolean; cap?: Cap | null; noFlash?: boolean }> = ({ t, f, vertical, clean, vivid, cap, noFlash }) => {
  LETTER.no = 5; LETTER.label = "To the people of 2026";
  const { width, height } = useVideoConfig();
  const shots = vivid ? SHOTS_NOW : vertical ? SHOTS_V : SHOTS;
  const s = shots.find((x) => t >= x.a && t < x.b) ?? shots[shots.length - 1];
  let flash = 0;
  if (!noFlash) for (let i = 1; i < SHOTS.length; i++) if (SHOTS[i].past !== SHOTS[i - 1].past) { const d = Math.abs(t - SHOTS[i].a); if (d < 0.22) flash = Math.max(flash, 0.55 * (1 - d / 0.22)); }
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill>
        <ThreeCanvas width={width} height={height} shadows gl={{ antialias: false, stencil: false, toneMappingExposure: 1.0 }} camera={{ fov: 40, near: 0.05, far: 2000 }}>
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

export const Episode2: React.FC<{ vertical?: boolean; clean?: boolean; vivid?: boolean }> = ({ vertical = false, clean = false, vivid = false }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Frame t={f / FPS} f={f} vertical={vertical} clean={clean} vivid={vivid} />
      <Audio src={staticFile("voice/ep2_episode.mp3")} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ the shorts, re-cut from the episode (vertical)
/** a piece of the film: episode time [from, to]; hook = the new hook line plays over it, with its own captions */
type Seg = { from: number; to: number; hook?: Cap[] };
const Lt = (i: number) => LN[i][0], Le = (i: number) => LN[i][1];
const seg = (a: number, b: number, padA = 0.12, padB = 0.25): Seg => ({ from: Lt(a) - padA, to: Le(b) + padB });
export const SHORTS: Record<string, Seg[]> = {
  // 1. "A century in one breath": hook over the gadgets and the wall of videos, then the speed section
  century: [
    { from: 78.6, to: 84.6, hook: [{ a: 0, b: 1.4, text: "Your great-grandparents", key: "great-grandparents" }, { a: 1.4, b: 3.55, text: "had a hundred years", key: "hundred" },
      { a: 3.55, b: 4.4, text: "to get used to it", key: "used" }, { a: 4.4, b: 6.0, text: "You had about five", key: "five" }] },
    seg(29, 30), seg(32, 34), seg(35, 37, 0.12, 0.6),
  ],
  // 2. "Call your mother yourself": hook over the helper's chat, then the shadow and the longing
  mother: [
    { from: 216.1, to: 221.4, hook: [{ a: 0, b: 1.9, text: "I found a message", key: "message" }, { a: 1.9, b: 3.1, text: "in our archive", key: "archive" },
      { a: 3.1, b: 4.3, text: "From a son to his mother", key: "mother" }, { a: 4.3, b: 5.3, text: "He never wrote it", key: "never" }] },
    seg(89, 91), seg(102, 106), seg(108, 110, 0.12, 0.7),
  ],
  // 3. "The third mirror": two strangers, the twist (the machines only traced the threads), the mirror. Max 30 s, loops.
  mirror: [seg(69, 70), seg(74, 77), seg(79, 82, 0.12, 0.6)],
};
export const shortLen = (k: string) => SHORTS[k].reduce((s, x) => s + (x.to - x.from), 0);
export const shortFrames = (k: string) => Math.round(shortLen(k) * FPS);

export const Ep2Short: React.FC<{ which: string }> = ({ which }) => {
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
      <Frame t={t} f={f} vertical clean={false} vivid={false} cap={cap} noFlash={edge} />
      <Audio src={staticFile(`voice/ep2_short_${which}.mp3`)} />
    </AbsoluteFill>
  );
};
