// Our Way, episode 4 (long, 16:9): "This Phone Has Waited 100 Years to Send One Message". One shot per line of the
// narration (ZACKD pace), long lines split on a word; shots cut 0.12 s before the line starts. Times come from
// public/voice/ep4_episode_timeline.json. UNTIL THE NARRATION IS RECORDED that file is an ESTIMATE made from the
// approved script by tools/ep4_estimate_timeline.py ("estimated": true); after recording, replace it with the real
// ElevenLabs word timings (same format) and everything here follows, because shots are keyed by line index.
// The shorts are their own recordings (public/voice/ep4_short_<key>.mp3 + ep4_shorts_timeline.json); each of their
// lines borrows the picture of one line of the episode (SHORT_PLAN below).
import React from "react";
import { continueRender, delayRender } from "remotion";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { Inner, ArchivePrint, Shot, SHOTS as L1, smooth, lerp, L3, ramp, clamp01, V3, Cam, GOLD } from "./Elian";
import { LETTER, SANS } from "./paint";
import { Milk, MilkWorld } from "./milk";
import { Ep2 } from "./ep2";
import { Ep3 } from "./ep3";
import { Ep4 } from "./ep4";
import { World, SetName, LookName } from "./world";
import TL from "../../../public/voice/ep4_episode_timeline.json";
import STL from "../../../public/voice/ep4_shorts_timeline.json";

export const FPS = 30;
type Timeline = { dur: number; estimated?: boolean; lines: [number, number, string, number][]; words: [number, number, string][] };
const T = TL as unknown as Timeline & { sections: [number, number, string, string][] };
export const DUR = T.dur;
export const TOTAL = Math.round(DUR * FPS);
const HAS_VOICE = !T.estimated;
const LN = T.lines;
/** cut time for line i */
const S = (i: number) => (i === 0 ? 0 : LN[i][0] - 0.12);
/** cut time on a word inside line i (first word that starts with w) */
const SW = (i: number, w: string) => { const x = T.words.find((q) => q[0] >= LN[i][0] - 0.01 && q[0] <= LN[i][1] && q[2].replace(/^["']/, "").toLowerCase().startsWith(w.toLowerCase())); return (x ? x[0] : LN[i][0]) - 0.12; };
/** the vibration(s): the [BUZZ] marks in the timeline */
export const BUZZ = T.words.filter((w) => w[2] === "[BUZZ]").map((w) => w[0]);

type St = (k: number, t: number) => Record<string, number>;
type Def = { at: number; set: SetName; look: LookName; past: boolean; cam: (u: number, t: number) => Cam; st?: St; src?: Shot };
const D: Def[] = [];
const add = (at: number, set: SetName, look: LookName, past: boolean, cam: (u: number, t: number) => Cam, st?: St) => D.push({ at, set, look, past, cam, st });
const reuse = (at: number, src: Shot, st?: St, cam?: (u: number, t: number) => Cam) => D.push({ at, set: src.set, look: src.look, past: src.past, cam: cam ?? src.cam, st, src });
const C = (pos: V3, look: V3, fov = 38, focus?: V3, cInf = 4) => ({ pos, look, fov, focus: focus ?? look, cInf });
const mv = (p0: V3, p1: V3, l0: V3, l1: V3, fov = 38, cInf = 4) => (u: number) => C(L3(p0, p1, u), L3(l0, l1, u), fov, L3(l0, l1, u), cInf);

// ------------------------------------------------------------------ places used again and again
// drawer (dark, found 2131): the phone's screen centre at P; charger at (-0.2, 0, -0.1), keys at (0.19, 0, -0.1)
const P: V3 = [0.03, 0.009, 0.02];
const dr = (at: number, cam: (u: number, t: number) => Cam, st?: St) => add(at, "drawer", "night", false, cam, st);
/** straight down on the screen, slow push */
const topDown = (h0 = 0.34, h1 = 0.27, dx = 0.0) => mv([P[0] + dx, h0, P[2] + 0.07], [P[0] + dx, h1, P[2] + 0.05], P, P, 34, 9);
const screenClose = (h0 = 0.2, h1 = 0.15) => mv([P[0] + 0.01, h0, P[2] + 0.05], [P[0] + 0.005, h1, P[2] + 0.04], [P[0], 0.009, P[2] - 0.01], [P[0], 0.009, P[2] - 0.01], 30, 9);
const sendBtn = mv([P[0] + 0.05, 0.12, P[2] + 0.16], [P[0] + 0.04, 0.09, P[2] + 0.13], [P[0] + 0.02, 0.009, P[2] + 0.085], [P[0] + 0.02, 0.009, P[2] + 0.085], 30, 9);
const low = (a0: number, a1: number, r = 0.34, h = 0.07, fov = 34) => (u: number) => { const a = lerp(a0, a1, u); return C([P[0] + Math.sin(a) * r, h, P[2] + Math.cos(a) * r], [P[0], 0.012, P[2]], fov, P, 8); };
const wideDr = mv([0.05, 0.62, 0.62], [0.03, 0.52, 0.5], [0, 0, 0], [0, 0, 0.02], 40, 5);
// the table at night (x 10): the phone face down at TP
const TP: V3 = [10, 0.755, 0.05];
const tb = (at: number, cam: (u: number, t: number) => Cam, st?: St) => add(at, "drawer", "night", true, cam, st);
const tLow = mv([10.42, 0.83, 0.52], [10.34, 0.81, 0.42], TP, TP, 36, 8);
const tTop = mv([10.02, 1.3, 0.18], [10.02, 1.18, 0.14], TP, TP, 36, 8);
// vitrine (2140): the phone in its case at VP
const VP: V3 = [0, 1.2, 0.02];
const vt = (at: number, cam: (u: number, t: number) => Cam, st?: St) => add(at, "vitrine", "hall", false, cam, st);
const vClose = mv([0.12, 1.26, 0.62], [0.08, 1.24, 0.5], VP, VP, 32, 8);
const vWide = mv([2.6, 1.8, 5.2], [2.1, 1.7, 4.4], [0, 1.1, 0], [0, 1.1, 0], 40, 4);
const vLabel = mv([0.05, 0.92, 0.75], [0.03, 0.88, 0.58], [0, 0.8, 0.28], [0, 0.8, 0.28], 34, 8);
const vKids = mv([0.4, 1.05, 2.8], [0.25, 1.0, 2.3], [0, 1.05, 0.4], [0, 1.1, 0.3], 40, 6);
// wall4 (research screen)
const scr = (dx: number, dy: number, dist: number, drift = 0.1, fov = 34) => mv([dx - drift, 1.9 + dy, -2.1 + dist], [dx + drift, 1.9 + dy, -2.1 + dist * 0.92], [dx - drift * 0.5, 1.9 + dy, -2.1], [dx + drift * 0.5, 1.9 + dy, -2.1], fov, 8);
const wl = (at: number, cam: (u: number, t: number) => Cam, st?: St) => add(at, "wall4", "office", true, cam, st);
const panel = (p: number, k0: number, k1: number, extra?: Record<string, number>): St => (k) => ({ panel: p + Math.min(0.99, lerp(k0, k1, k)), ...(extra ?? {}) });
const wide = mv([1.1, 1.55, 1.6], [0.8, 1.6, 1.3], [0, 1.75, -2.1], [0, 1.78, -2.1], 40, 5);
// borrowed places from earlier letters
const hall = (at: number, cam: (u: number, t: number) => Cam, st?: St) => add(at, "hall", "hall", false, cam, st);
const elianFar = mv([-1.5, 1.6, -6.2], [-1.2, 1.65, -7.2], [0, 1.6, -10.5], [0, 1.6, -10.5], 40, 5);
const room = (at: number, cam: (u: number, t: number) => Cam, st?: St) => add(at, "room", "night", true, cam, st);
const roomCam = mv([0.48, 1.18, -1.48], [0.44, 1.14, -1.56], [0.4, 0.8, -1.72], [0.4, 0.8, -1.72], 36, 9);
const roomWide = mv([1.4, 1.7, 1.8], [1.1, 1.6, 1.3], [0, 1.15, -1.6], [0, 1.15, -1.6], 38, 6);
const city = (at: number, cam: (u: number, t: number) => Cam, st?: St) => add(at, "city", "city", true, cam, st);
const street = (at: number, cam: (u: number, t: number) => Cam, st?: St) => add(at, "street", "bright", true, cam, st);

// ===================================================================== S01 COLD OPEN (the viewer's own phone)
tb(S(0), tLow, (k) => ({ tbuzz: 1 - smooth(ramp(k, 0.55, 0.8)), tlit: 1 - 0.6 * ramp(k, 0.6, 1) }));                       // [BUZZ] Your phone.
tb(S(1), tTop, (k) => ({ tlit: 0.4, hand: smooth(ramp(k, 0.1, 0.8)) }));                                                    // You'll pick it up again before this video ends.
vt(S(2), mv([1.2, 1.5, 3.4], [0.3, 1.3, 1.2], VP, VP, 38, 6), () => ({ vscr: 0 }));                                          // In 2140, this one lies behind glass in our museum.
dr(S(3), screenClose(0.22, 0.17), (k) => ({ scr: 4 + k * 0.99, lit: 0.6 }));                                              // Its battery died a hundred years ago.
dr(S(4), topDown(0.4, 0.3), (k) => ({ scr: 1.99, lit: 0.4 + 0.6 * smooth(k) }));                                           // And inside it, there is still one message that was never sent.
// ===================================================================== S02 HELLO AGAIN (Elian)
reuse(S(5), L1[0]);                                                                                                          // Hello again, people of 2026.
hall(S(6), mv([0.9, 1.7, -4.6], [0.6, 1.6, -6.8], [0, 1.3, -10.5], [0, 1.35, -10.5], 38, 5), (k) => ({ walk: (k * 3) % 1, elianZ: -9.6 - k * 0.9, halo: 0.35, sunZ: -10 }));   // It's Elian, from the Archive of the Future.
dr(S(7), wideDr, (k) => ({ crack: smooth(ramp(k, 0.15, 0.7)) }));                                                           // We found this phone in a drawer, in the year 2131.
dr(S(8), (u) => C(L3([-0.32, 0.09, 0.18], [0.36, 0.09, 0.12], u), L3([-0.2, 0.01, -0.1], [0.19, 0.01, -0.1], u), 34, L3([-0.2, 0.01, -0.1], [0.19, 0.01, -0.1], u), 8), () => ({ crack: 0.8 }));   // Under a charger that fit nothing, and three keys that opened nothing.
vt(S(9), vWide, () => ({ vElian: 0.8, vElianZ: 1.3 }));                                                                     // Of course, a phone can't speak.
dr(S(10), topDown(0.32, 0.25), (k) => ({ scr: 1 + 0.99 * smooth(ramp(k, 0.1, 0.6)), lit: smooth(ramp(k, 0.1, 0.6)) }));    // But this one kept everything.
reuse(S(11), L1[1]);                                                                                                         // So today, the letter isn't mine.
dr(S(12), screenClose(0.3, 0.12), () => ({ scr: 1.99, lit: 1 }));                                                          // I'll let its memory speak.  (title)
// ===================================================================== S03 THE PHONE SPEAKS
room(S(13), roomWide, () => ({ lonely: 1, night: 1, chat: 0.4 }));                                                           // I belonged to one person for six years.
room(S(14), roomCam, (k) => ({ lonely: 1, night: 1, chat: 0.2 + k * 0.6 }));                                                 // I was the last light she saw every night, and the first light every morning.
tb(S(15), tTop, (k) => ({ tlit: 0.8, hand: 1 - 0.1 * Math.sin(k * 9) }));                                                   // I knew her thumb better than her friends knew her face.
dr(S(16), screenClose(0.19, 0.15), (k) => ({ scr: 3 + k * 0.99, lit: 1 }));                                                // I knew which messages she typed, and deleted, and typed again.
wl(S(17), scr(0, 0.0, 2.8, 0.1, 40), panel(0, 0, 0.999));                                                                    // In 2025, ... almost four hours a day online, on phones like me.
vt(S(18), vKids, () => ({ vKids: 2, vscr: 0 }));                                                                             // Children in the museum read that number twice.
vt(S(19), vLabel, () => ({ vKids: 0 }));                                                                                     // They don't believe it.
dr(S(20), low(0.9, 0.6), () => ({ scr: 1.99, lit: 1 }));                                                                    // I do.
city(S(21), mv([8, 18, 60], [6, 26, 90], [0, 12, -60], [0, 12, -60], 40, 0), (k) => ({ lit: 0.3 + 0.6 * k }));              // I was there for every minute.
// ===================================================================== S04 THE BUZZ
hall(S(22), elianFar, () => ({ elianZ: -10.5, mirror: 0, halo: 0.2, sunZ: -10 }));                                            // Here is something our historians love about you.
tb(S(23), tLow, (k) => ({ tbuzz: k < 0.35 ? 0.8 : 0, tlit: k < 0.35 ? 0.8 : 0, hand: smooth(ramp(k, 0.4, 0.9)) }));        // You felt me buzz, even when I didn't.
wl(S(24), wide, () => ({ panel: 1, researcher: 1 }));                                                                       // In 2012, a researcher asked 290 students one simple question.
wl(S(25), scr(0, 0.15, 2.8, 0.1, 40), panel(1, 0.0, 0.3));                                                                  // Have you ever felt your phone vibrate, when it hadn't?
wl(S(26), scr(0, -0.05, 2.5, 0.08, 40), panel(1, 0.3, 0.999));                                                              // Eighty-nine out of every hundred said yes.
add(S(27), "net", "space", false, mv([-4, 6, 10], [4, 5, 8], [0, 0, 0], [0, 0, 0], 42, 2), () => ({ ncy: 1, ngo: 0, njew: 0.6 }));   // Your bodies were listening for me so closely, they started making up my voice.
for (const b of BUZZ.slice(1)) tb(b - 0.1, tLow, (k) => ({ tbuzz: 1 - smooth(ramp(k, 0.7, 1)), tlit: 1 }));             // [BUZZ] (the second one, after the study)
tb(S(28), tTop, () => ({ tbuzz: 0, tlit: 0 }));                                                                              // ... Did you just check yours?
// ===================================================================== S05 THE DRAWER, AND THE TWIST
street(S(29), mv([2.3, 3.2, 19.5], [2.3, 3.4, 18.5], [2.3, 2.2, 1.5], [2.3, 2.4, 1.5], 44, 2), () => ({ people: 1, box: 1 }));   // And then, one day, a newer phone arrived.
dr(S(30), wideDr, (k) => ({ crack: 1 - smooth(ramp(k, 0.3, 0.9)) }));                                                       // And I went into a drawer.
add(S(31), "globe", "space", true, (u) => C(L3([9, 3, 9], [12, 4, -3], u), [0, 0, 0], 40, [0, 0, 0], 0), (k, t) => ({ spin: t * 0.25, nerve: 1.5 }));   // In 2022, about sixteen billion phones on Earth.
wl(S(32), scr(-0.5, 0.2, 2.2, 0.08, 40), panel(2, 0.0, 0.5));                                                               // That year alone, more than five billion stopped being used.
wl(S(33), scr(0.5, 0.0, 2.2, 0.08, 40), panel(2, 0.5, 0.78));                                                               // Most of them were not thrown away.
wl(S(34), scr(0.6, 0.15, 1.7, 0.05, 40), panel(2, 0.78, 0.999));                                                            // They went into drawers.
dr(S(35), mv([-0.3, 0.3, 0.5], [-0.25, 0.26, 0.42], [0, 0, 0], [0, 0, 0], 40, 5));                                         // Closets.
dr(S(36), low(-0.9, -0.6, 0.38, 0.05));                                                                                       // Boxes in the garage.
dr(S(37), topDown(0.36, 0.3));                                                                                                // You didn't need us anymore.
dr(S(38), mv([0.3, 0.06, 0.02], [0.27, 0.05, -0.02], [0.19, 0.005, -0.1], [0.19, 0.005, -0.1], 30, 9));                      // But you couldn't let us go.
dr(S(39), low(0.4, 0.15, 0.42, 0.08, 36));                                                                                    // In the dark of that drawer, I finally understood something.
tb(S(40), tLow, (k) => ({ tlit: 0.7, hand: smooth(ramp(k, 0.0, 0.7)) }));                                                    // You thought you were waiting for me.
tb(S(41), tTop, (k) => ({ tlit: 0.7 * (1 - k), hand: 1 - smooth(ramp(k, 0.3, 0.9)) }));                                     // You were never waiting for me.
street(S(42), mv([3.9, 1.6, 7.2], [3.9, 1.65, 6.4], [3.9, 1.5, 3.2], [3.9, 1.5, 3.2], 36, 6), (k) => ({ strangers: 1, gstr: smooth(ramp(k, 0.1, 0.8)), box: 1 }));   // Every time you picked me up, you were hoping that someone ... had thought of you.
add(S(43), "ward", "day", true, mv([2.6, 2.4, 4.4], [2.4, 2.3, 4.0], [-0.2, 1.2, -1.0], [-0.2, 1.2, -1.0], 42, 4), () => ({ wcy: 0, wgold: 0, friend: 0 }));   // I was only the waiting room.
dr(S(44), topDown(0.3, 0.22), () => ({ scr: 1.99, lit: 0.8 }));                                                            // And I was still holding one message that nobody ever sent.
// ===================================================================== S06 FROM THE ARCHIVE (Elian)
vt(S(45), vWide, (k) => ({ vElian: 2.0 - 1.1 * k, vElianZ: 2.2 - 0.6 * k, vWalk: (k * 4) % 1 }));                           // In every letter I send you one object from our archive.
vt(S(46), vClose, () => ({ vscr: 0 }));                                                                                      // Today, the object told its own story.
vt(S(47), vLabel);                                                                                                            // But here is what the label next to its glass says.
wl(S(48), scr(0, 0.15, 2.8, 0.1, 40), panel(3, 0.0, 0.2));                                                                   // The very first text message in history was sent on December the third, 1992.
wl(S(49), scr(0, 0.3, 1.6, 0.06, 40), panel(3, 0.2, 0.3));                                                                   // Two words.
wl(S(50), scr(0, 0.35, 1.2, 0.04, 40), panel(3, 0.3, 0.42));                                                                 // "Merry Christmas."
city(S(51), mv([-20, 50, 40], [-10, 46, 30], [0, 10, -50], [0, 10, -50], 44, 0), () => ({ lit: 0.5, gold: 0.6, gk: 0.8 }));   // It went to a man at an office Christmas party.
wl(S(52), scr(-0.3, -0.3, 1.5, 0.05, 40), panel(3, 0.42, 0.75));                                                            // And he never replied.
wl(S(53), scr(0, 0.0, 2.8, 0.1, 40), panel(3, 0.75, 0.999));                                                                // Back then, a phone could receive a message, but it couldn't answer one.
vt(S(54), vKids, () => ({ vKids: 2 }));                                                                                      // Children read that, and they laugh.
vt(S(55), mv([-0.05, 1.22, 0.9], [-0.07, 1.22, 0.7], [-0.09, 1.2, 0.25], [-0.09, 1.2, 0.25], 34, 8), () => ({ vKids: 0, print: 1 }));   // Then they get quiet.
dr(S(56), screenClose(0.2, 0.16), (k) => ({ scr: 6 + 0.99 * k, lit: 1 }));                                                 // The first message ever sent never got an answer.
city(S(57), mv([4, 30, 60], [4, 40, 90], [0, 10, -50], [0, 10, -50], 44, 0), () => ({ lit: 0.6, net: 1.4, pulse: 1 }));     // Maybe that's why you spent the next thirty years ...
// ===================================================================== S07 WHAT YOU KNEW, WHAT YOU MISSED
wl(S(58), wide, () => ({ panel: 4, researcher: 1 }));                                                                       // Here is what you knew.
wl(S(59), scr(0, 0.15, 2.8, 0.1, 40), panel(4, 0.0, 0.2));                                                                  // In 1926, the inventor Nikola Tesla told a magazine that one day,
street(SW(59, "people"), mv([2.3, 3.2, 19.5], [2.3, 3.4, 18.5], [2.3, 2.2, 1.5], [2.3, 2.4, 1.5], 44, 2), (k) => ({ people: 1, gst: smooth(k), box: 1 }));   // people would see and hear each other
add(SW(59, "thousands"), "globe", "space", true, (u) => C(L3([12, 4, -3], [9, 6, -9], u), [0, 0, 0], 40, [0, 0, 0], 0), (k, t) => ({ spin: t * 0.25, nerve: 1.5 }));   // across thousands of miles,
wl(SW(59, "with"), scr(0, 0.0, 2.2, 0.08, 40), panel(4, 0.2, 0.999));                                                       // with an instrument small enough to carry in a vest pocket.
tb(S(60), tTop, () => ({ tlit: 0.9 }));                                                                                      // He was right.
hall(S(61), elianFar, () => ({ elianZ: -10.5, mirror: 0, halo: 0.2, sunZ: -10 }));                                            // And here is what you missed.
wl(S(62), scr(-0.4, 0.15, 2.4, 0.1, 40), panel(5, 0.0, 0.3, { researcher: 0 }));                                            // In 2014, researchers left people alone in a room for fifteen minutes.
room(S(63), roomWide, () => ({ lonely: 1, night: 0 }));                                                                       // No phone.
add(S(64), "net", "space", false, (u) => C([0, lerp(26, 38, u), lerp(0.01, 8, u)], [0, 0, 0], 44, [0, 0, 0], 0), () => ({ ncy: 0.2, ngo: 0.2, njew: 0.3 }));   // Nothing to do but think.
wl(S(65), scr(-0.45, -0.35, 1.5, 0.05, 40), panel(5, 0.3, 0.6));                                                           // There was a button that gave a small electric shock.
wl(S(66), scr(0.45, 0.0, 2.2, 0.06, 40), panel(5, 0.6, 0.9));                                                              // Even after saying ... two out of three men pressed it.
wl(S(67), scr(0.65, 0.0, 1.8, 0.05, 40), panel(5, 0.9, 0.999));                                                            // One in four women.
tb(S(68), tLow, (k) => ({ tlit: 0.9, hand: smooth(ramp(k, 0.1, 0.9)) }));                                                    // Nobody predicted that the pocket machine would also be the thing
room(SW(68, "saved"), roomCam, (k) => ({ lonely: 1, night: 1, chat: 0.5 + k * 0.4 }));                                      // that saved you from being alone with your own thoughts.
vt(S(69), mv([1.8, 1.5, 3.2], [1.5, 1.45, 2.8], [0.3, 1.2, 0], [0.3, 1.2, 0], 40, 5), () => ({ vElian: 0.75, vElianZ: 1.1 }));   // We don't laugh at this.
vt(S(70), vWide, () => ({ vElian: 0.85, vElianZ: 1.3, vKids: 2 }));                                                          // In 2140, we understand it completely.
// ===================================================================== S08 THE MESSAGE
dr(S(71), topDown(0.42, 0.3), (k) => ({ scr: 1 + 0.99 * smooth(ramp(k, 0.2, 0.7)), lit: smooth(ramp(k, 0.2, 0.7)) }));   // Now I'll tell you about the message.
dr(S(72), low(0.2, 0.0, 0.3, 0.05), () => ({ scr: 1.99, lit: 1 }));                                                       // It's still in me.
dr(S(73), mv([P[0], 0.16, P[2] - 0.0], [P[0], 0.13, P[2] - 0.01], [P[0], 0.009, P[2] - 0.04], [P[0], 0.009, P[2] - 0.04], 30, 9), () => ({ scr: 1.99, lit: 1 }));   // Typed on a Tuesday, at 2:14 in the morning.
dr(S(74), screenClose(0.2, 0.17), (k) => ({ scr: 2 + 0.2 * k, lit: 1 }));                                                    // Three words.
dr(S(75), mv([P[0] + 0.005, 0.14, P[2] + 0.16], [P[0] + 0.005, 0.115, P[2] + 0.14], [P[0], 0.009, P[2] + 0.075], [P[0], 0.009, P[2] + 0.075], 30, 9), (k) => ({ scr: 2.2 + 0.45 * k, lit: 1 }));   // "Are you awake?"
dr(S(76), sendBtn, (k) => ({ scr: 2.65 + 0.34 * k, lit: 1 }));                                                              // She never pressed send.
room(S(77), roomWide, () => ({ lonely: 1, night: 1, chat: 0.9 }));                                                            // I don't know who it was for.
add(S(78), "cabinet", "hall", false, (u) => { const k = smooth(u); return C([0.3, lerp(1.4, 4.2, k), lerp(7.5, 8.5, k)], [0, lerp(2.4, 3.6, k), 0], 44, [0, 3, 0], 3); }, () => ({ gglow: 0.1 }));   // The archive doesn't know either.
dr(S(79), wideDr, () => ({ scr: 2.99, lit: 0.3 }));                                                                         // I've held it for a hundred years.
dr(S(80), topDown(0.3, 0.24), () => ({ scr: 2.99, lit: 1 }));                                                               // That's what I'm waiting for.
dr(S(81), screenClose(0.2, 0.17), () => ({ scr: 6.99, lit: 1 }));                                                           // Not a notification.
dr(S(82), mv([-0.12, 0.1, 0.12], [-0.16, 0.08, 0.08], [-0.17, 0.005, -0.02], [-0.2, 0.01, -0.1], 32, 8), () => ({ scr: 2.99, lit: 0.5 }));   // Not a charger.
dr(S(83), sendBtn, () => ({ scr: 2.99, lit: 1 }));                                                                          // Just someone brave enough to press send.
// ===================================================================== S09 THE LONGING (Elian)
hall(S(84), elianFar, () => ({ elianZ: -10.5, mirror: 0, halo: 0.2, sunZ: -10 }));                                            // Can I tell you what I miss?
city(S(85), mv([10, 70, 90], [8, 60, 70], [0, 0, -80], [0, 0, -80], 44, 0), () => ({ lit: 0.5, gold: 1.5, gk: 1 }));         // I've never lived in your time, but I miss it anyway.
dr(S(86), screenClose(0.2, 0.15), (k) => ({ scr: 5 + 0.99 * k, lit: 1 }));                                                 // Three little dots.
room(S(87), roomCam, (k) => ({ lonely: 1, night: 1, chat: 1.1 + k * 0.6 }));                                                 // Someone, somewhere, typing to you.
tb(S(88), tTop, (k, t) => ({ tlit: 0.5 + 0.4 * Math.sin(t * 3), hand: 0.6 }));                                              // And you, holding your breath, waiting to see what they would say.
hall(S(89), mv([0.4, 2.0, 2.0], [0.4, 1.9, -1.0], [0, 1.6, -12], [0, 1.7, -12], 42, 4), (k) => ({ walk: (k * 3) % 1, elianZ: -5 - k * 2, halo: 0.3, sunZ: -10 }));   // In my time, nothing makes us wait.
add(S(90), "net", "space", false, mv([-4, 6, 10], [4, 5, 8], [0, 0, 0], [0, 0, 0], 42, 2), () => ({ ncy: 1, ngo: 0.2, njew: 1 }));   // Everything arrives before we finish wanting it.
dr(S(91), topDown(0.3, 0.25), (k) => ({ scr: 5 + 0.99 * k, lit: 1 }));                                                    // You had waiting.
street(S(92), mv([3.9, 1.6, 7.2], [3.9, 1.65, 6.4], [3.9, 1.5, 3.2], [3.9, 1.5, 3.2], 36, 6), () => ({ strangers: 1, gstr: 1, box: 1 }));   // And waiting meant that someone mattered.
// ===================================================================== S10 THE QUESTION
add(S(93), "desk", "desk", false, mv([0, 1.1, 3.6], [0, 1.2, 3.1], [0, 0.9, -0.2], [0, 1.0, -0.2], 40, 7), () => ({ open: 1, letter: 1, glow: 1.2 }));   // So here is my question for you, people of 2026.
tb(S(94), tTop, (k) => ({ tlit: 0.6, hand: smooth(ramp(k, 0.1, 0.8)) }));                                                  // Is there a message in your phone that you never sent?
dr(S(95), topDown(0.3, 0.26), () => ({ scr: 2.99, lit: 0.9 }));                                                            // You don't have to send it.
hall(S(96), mv([2.5, 1.7, -3], [1.8, 1.7, -4.5], [0, 1.4, -10.5], [0, 1.4, -10.5], 40, 5), () => ({ elianZ: -10.5, mirror: 2, halo: 0.6, sunZ: -10 }));   // Just tell us, in the comments, what it said.
dr(S(97), sendBtn, () => ({ scr: 2.99, lit: 1 }));                                                                          // No names.
reuse(S(98), L1[2]);                                                                                                         // I read them all.
vt(S(99), (u) => { const k = smooth(u); return C([0.4, lerp(1.3, 4.5, k), lerp(1.2, 6.5, k)], [0, lerp(1.2, 1.4, k), 0], 42, VP, 4); }, () => ({ vscr: 2.99, vKids: 2, vElian: 0.9, vElianZ: 1.4 }));   // They end up in our archive, right next to this phone.
reuse(S(100), L1[10]);                                                                                                       // Until my next letter. See you in the future. You're already on your way.

// ------------------------------------------------------------------ resolve edges and wrap the states
D.sort((a, b) => a.at - b.at);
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
  "phone", "pick", "glass", "battery", "never",
  "2026", "Elian", "drawer", "keys", "speak", "everything", "mine", "memory",
  "six", "light", "thumb", "deleted", "four", "twice", "believe", "do", "minute",
  "love", "buzz", "290", "vibrate", "Eighty-nine", "voice", "yours",
  "newer", "drawer", "sixteen", "five", "thrown", "drawers", "Closets", "garage", "need", "go", "understood", "waiting", "never", "someone", "waiting", "message",
  "object", "story", "label", "first", "words", "Christmas", "party", "replied", "answer", "laugh", "quiet", "answer", "thirty",
  "knew", "pocket", "right", "missed", "alone", "phone", "think", "shock", "pressed", "four", "machine", "laugh", "completely",
  "message", "still", "2:14", "Three", "awake", "send", "who", "archive", "hundred", "waiting", "notification", "charger", "send",
  "miss", "anyway", "dots", "typing", "breath", "wait", "wanting", "waiting", "mattered",
  "question", "never", "have", "comments", "names", "all", "archive", "letter", "future", "way",
];
type Chunk = { a: number; b: number; words: string[]; key: string };
const chunksOf = (tl: Timeline, keys: string[]) => {
  const out: Chunk[] = [];
  tl.lines.forEach(([a, b], li) => {
    const ws = tl.words.filter((w) => w[0] >= a - 0.01 && w[1] <= b + 0.01 && w[2] !== "[BUZZ]");
    let cur: typeof ws = [];
    const flush = () => { if (cur.length) out.push({ a: cur[0][0], b: cur[cur.length - 1][1], words: cur.map((w) => w[2]), key: keys[li] ?? "" }); cur = []; };
    for (const w of ws) { cur.push(w); const len = cur.map((x) => x[2]).join(" ").length; if (cur.length >= 3 || len >= 13 || /[.,!?:;"]$/.test(w[2])) flush(); }
    flush();
  });
  out.forEach((c, i) => { const n = out[i + 1]; c.b = n && n.a - c.b < 0.6 ? n.a : c.b + 0.35; });
  return out;
};
const CHUNKS = chunksOf(T, KEY);
const clean = (w: string) => w.replace(/^["'.]+|[.,!?:;"]+$/g, "");

const Captions: React.FC<{ t: number; vertical: boolean; chunks: Chunk[] }> = ({ t, vertical, chunks }) => {
  const c = chunks.find((x) => t >= x.a && t < x.b);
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

/** Gold serif titles: the poetic name of the letter (over the glowing screen), and the sign-off. */
const Titles: React.FC<{ t: number; vertical: boolean }> = ({ t, vertical }) => {
  const fade = (a: number, b: number, d = 0.4) => clamp01(Math.min((t - a) / d, (b - t) / d));
  const big = vertical ? 80 : 96;
  const o1 = fade(S(12) + 0.2, S(13) + 0.3), o2 = fade(DUR - 4.3, DUR + 1);
  return (
    <>
      {o1 > 0 && <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: o1, flexDirection: "column", gap: 8, paddingBottom: vertical ? 300 : 220 }}>
        <div style={{ ...GOLD, fontSize: big, letterSpacing: 6, transform: `scale(${0.96 + 0.04 * o1})` }}>STILL WAITING</div>
        <div style={{ ...GOLD, fontSize: big * 0.42, letterSpacing: 5, fontStyle: "italic" }}>a letter from a drawer</div></AbsoluteFill>}
      {o2 > 0 && <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: o2, flexDirection: "column", gap: 18 }}>
        <div style={{ ...GOLD, fontSize: big * 0.85, letterSpacing: 8 }}>OUR WAY</div>
        <div style={{ ...GOLD, fontSize: big * 0.36, letterSpacing: 4, fontStyle: "italic" }}>letters from the Archive of the Future, 2140</div></AbsoluteFill>}
    </>
  );
};

const setup = (w: World) => { const m = new Milk(w); (w as MilkWorld).milk = m; new Ep2(w, m); new Ep3(w); new Ep4(w); };

/** vertical: a wider lens, so what the 16:9 shot keeps in the middle still fits the narrow frame */
const SHOTS_V = SHOTS.map((x) => ({ ...x, cam: (u: number, t: number) => { const c = x.cam(u, t); return { ...c, fov: Math.min(78, c.fov * 1.45) }; } }));
const Frame: React.FC<{ t: number; f: number; vertical: boolean; clean: boolean; chunks?: Chunk[]; capT?: number; noFlash?: boolean; titles?: boolean }> = ({ t, f, vertical, clean, chunks, capT, noFlash, titles = true }) => {
  LETTER.no = 7; LETTER.label = "To the people of 2026";
  const { width, height } = useVideoConfig();
  const shots = vertical ? SHOTS_V : SHOTS;
  const s = shots.find((x) => t >= x.a && t < x.b) ?? shots[shots.length - 1];
  let flash = 0;
  if (!noFlash) for (let i = 1; i < SHOTS.length; i++) if (SHOTS[i].past !== SHOTS[i - 1].past) { const d = Math.abs(t - SHOTS[i].a); if (d < 0.22) flash = Math.max(flash, 0.55 * (1 - d / 0.22)); }
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill>
        <ThreeCanvas width={width} height={height} shadows gl={{ antialias: false, stencil: false, toneMappingExposure: 1.0 }} camera={{ fov: 40, near: 0.005, far: 2000 }}>
          <Inner shots={shots} setup={setup} pastGrain={0.04} time={t} frame={f} />
        </ThreeCanvas>
      </AbsoluteFill>
      {s.past && <AbsoluteFill style={{ opacity: 0.4 }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0", transform: `scale(${width / 1080}, ${height / 1920})` }}><ArchivePrint f={f} /></div>
      </AbsoluteFill>}
      {flash > 0 && <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, #fffaf0 0%, #ffd890 50%, #c88a30 100%)", opacity: flash }} />}
      {!clean && titles && <Titles t={t} vertical={vertical} />}
      {!clean && <Captions t={capT ?? t} vertical={vertical} chunks={chunks ?? CHUNKS} />}
    </AbsoluteFill>
  );
};

export const Episode4: React.FC<{ vertical?: boolean; clean?: boolean }> = ({ vertical = false, clean = false }) => {
  const f = useCurrentFrame(), t = f / FPS;
  return (
    <AbsoluteFill>
      <Frame t={t} f={f} vertical={vertical} clean={clean} />
      {HAS_VOICE && <Audio src={staticFile("voice/ep4_episode_full.mp3")} />}
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ the shorts (vertical, their own narration)
// Each line of a short shows the picture of one episode line (index), played from that line's start for as long as
// the short's line lasts. Short 3 never shows the draft's words (the answer lives only in the long episode).
export const SHORT_PLAN: Record<string, number[]> = {
  buzz: [0, 28, 24, 26, 27, 22, 41, 42, 1, 0],
  drawer: [7, 37, 38, 32, 33, 34, 45, 16, 87, 76, 39],
  unsent: [4, 73, 2, 47, 48, 50, 52, 79, 99, 12, 4],
};
const SHT = STL as unknown as Record<string, Timeline>;
export const shortFrames = (k: string) => Math.round(SHT[k].dur * FPS);
const SHORT_KEYS: Record<string, string[]> = {
  buzz: ["buzz", "didn't", "290", "Eighty-nine", "voice", "2140", "never", "someone", "now", "buzz"],
  drawer: ["drawers", "touched", "throw", "five", "thrown", "drawers", "why", "apps", "voices", "gone", "drawer"],
  unsent: ["hundred", "2:14", "museum", "strange", "first", "Christmas", "reply", "this", "letter", "phone", "waiting"],
};
const SHORT_CHUNKS = Object.fromEntries(Object.keys(SHT).map((k) => [k, chunksOf(SHT[k], SHORT_KEYS[k])])) as Record<string, Chunk[]>;
export const Ep4Short: React.FC<{ which: string }> = ({ which }) => {
  const f = useCurrentFrame(), tau = f / FPS, tl = SHT[which], plan = SHORT_PLAN[which];
  // which short line are we in (the gap after a line belongs to it)
  let li = 0; for (let i = 0; i < tl.lines.length; i++) if (tau >= (i === 0 ? 0 : tl.lines[i][0] - 0.12)) li = i;
  const a = li === 0 ? 0 : tl.lines[li][0] - 0.12, b = li + 1 < tl.lines.length ? tl.lines[li + 1][0] - 0.12 : tl.dur, epLine = plan[li];
  // play the borrowed shot from its start; if the short's line is longer than the shot, slow the shot down to fit
  const s0 = S(epLine), sh = SHOTS.find((x) => Math.abs(x.a - s0) < 1e-6) ?? SHOTS.find((x) => s0 >= x.a && s0 < x.b)!;
  const room = sh.b - s0 - 0.04, need = b - a;
  const t = s0 + 0.02 + (tau - a) * Math.min(1, room / need);
  const edge = tau - a < 0.25;
  const len = tl.dur;
  return (
    <AbsoluteFill>
      <Frame t={t} f={f} vertical clean={false} chunks={SHORT_CHUNKS[which]} capT={tau} noFlash={edge} titles={false} />
      {tau < firstWord(which) && <HookWord text={FIRST[which]} />}
      {tau > len - 1.3 && <FullLetter o={clamp01((tau - len + 1.3) / 0.25)} />}
      {!tl.estimated && <Audio src={staticFile(`voice/ep4_short_${which}.mp3`)} />}
    </AbsoluteFill>
  );
};

/** Noga's first frame: one big Anton word (key word in cyan) until the first spoken word (on "buzz", over the buzz) */
const FIRST: Record<string, [string, string][]> = { buzz: [["BUZZ?", CYAN_TXT]], drawer: [["IN YOUR", "#ffffff"], ["DRAWER", CYAN_TXT]], unsent: [["NEVER", "#ffffff"], ["SENT", CYAN_TXT]] };
const firstWord = (k: string) => Math.max(0.2, (SHT[k].words.find((w) => w[2] !== "[BUZZ]") ?? [0.2])[0]);
const HookWord: React.FC<{ text: [string, string][] }> = ({ text }) => (
  <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", flexDirection: "column", paddingTop: 1120 }}>
    {text.map(([w, c], i) => <div key={i} style={{ fontFamily: `${ANTON}, ${SANS}`, fontSize: 230, lineHeight: 1.0, color: c, WebkitTextStroke: "20px #0b0a0c", paintOrder: "stroke fill", letterSpacing: 3 }}>{w}</div>)}
  </AbsoluteFill>
);
/** the last second of every short points to the long episode (already public: from 15.12 the episode goes up first) */
const FullLetter: React.FC<{ o: number }> = ({ o }) => (
  <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 230, opacity: o }}>
    <div style={{ ...GOLD, fontSize: 64, letterSpacing: 6, background: "rgba(10,8,6,0.55)", padding: "14px 34px", borderRadius: 10, border: "2px solid rgba(232,190,110,0.7)" }}>THE FULL LETTER &#9656;</div>
  </AbsoluteFill>
);
