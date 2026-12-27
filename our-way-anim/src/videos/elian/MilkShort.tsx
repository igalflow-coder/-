// Our Way, episode 2 short, version A (the channel's code style, ZACKD pacing): "Your house ordered milk" (37.2 s).
// One shot per sentence, cut on the line starts of the narration (public/voice/ep2_milk_lines.json). Same world, post
// chain and archive-print look as the letters; the present is a faded archive photograph, 2140 is gold (the seal).
// Captions in the ZACKD layout: one or two big words in the lower middle, the whole sentence small at the top.
import React from "react";
import { continueRender, delayRender } from "remotion";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { Inner, ArchivePrint, Shot, pickShot, smooth, ease, lerp, L3, ramp, clamp01 } from "./Elian";
import { LETTER, SANS } from "./paint";
import { Milk } from "./milk";
import { World } from "./world";
import lines from "../../../public/voice/ep2_milk_lines.json";

export const FPS = 30;
export const DUR = 37.2;
export const TOTAL = Math.round(DUR * FPS);

const LINES = (lines as unknown as { lines: [number, number, string][] }).lines;
const E = [...LINES.map((l) => l[0]), DUR];

/** The big words of each line, ZACKD style: the key words only, spread evenly over the line. */
const BIG: string[][] = [
  ["YOUR HOUSE", "ORDERED *MILK*"], ["YOU DIDN'T", "*ASK* IT"], ["DIDN'T *NOTICE*"], ["YOUR FRIDGE", "TALKED", "*SUPERMARKET*"],
  ["*GROCERIES*", "ARRIVED"], ["YOUR *DOCTOR*"], ["*APPOINTMENT*"], ["YOUR *FRIEND*"], ["*DINNER*", "PLANNED"],
  ["*MILLIONS*", "CONVERSATIONS", "EVERY SECOND"], ["NO *HUMAN*", "HEARD THEM"], ["USING", "AN *APP*"], ["A SECOND", "*NERVOUS SYSTEM*"],
  ["PEOPLE", "OF *2026*"], ["NOT A *ROBOT*"], ["WITH *MILK*"],
];
const CHUNKS = LINES.flatMap(([a, b, line], i) => {
  const groups = BIG[i], d = (b - a) / groups.length;
  return groups.map((text, k) => ({ a: a + k * d, b: k === groups.length - 1 ? b + 0.3 : a + (k + 1) * d, text, line }));
});

/** The channel's caption font (Anton, SIL OFL), loaded once before the first frame. */
export const ANTON = "AntonOurWay";
if (typeof document !== "undefined" && !(document as unknown as { _anton?: boolean })._anton) {
  (document as unknown as { _anton?: boolean })._anton = true;
  const h = delayRender("caption font");
  new FontFace(ANTON, `url(${staticFile("fonts/Anton-Regular.ttf")})`).load().then((f) => { document.fonts.add(f); continueRender(h); }).catch(() => continueRender(h));
}
const THREAD_CYAN = "#6eebff";
/** "ORDERED *MILK*": the starred word in the thread's cyan. */
export const colored = (text: string) => text.split(/(\*[^*]+\*)/).filter(Boolean).map((p, i) =>
  p.startsWith("*") ? <span key={i} style={{ color: THREAD_CYAN }}>{p.slice(1, -1)}</span> : <span key={i}>{p}</span>);

const bounce = (t: number, at: number, d = 0.3) => (t < at ? 0 : Math.max(0, 1 - (t - at) / d) * Math.sin(ramp(t, at, at + d) * Math.PI));

export const MILK_SHOTS: Shot[] = [
  // 1. "This morning, your house ordered milk.": the fridge's little light, a cyan spark, the thread starts
  { a: E[0], b: E[1], set: "kitchen", look: "bright", past: true,
    cam: (u) => ({ pos: L3([-0.6, 1.35, 1.6], [-1.6, 1.65, -0.6], u), look: L3([-1.9, 1.15, -2.0], [-2.2, 1.65, -1.96], u), fov: 40, focus: [-2.27, 1.75, -1.96], cInf: 7 }),
    state: (t) => ({ spark: ramp(t, 0.2, 0.7) * (0.85 + 0.15 * Math.sin(t * 20)), kthr: 0.16 * ease(ramp(t, 0.7, 2.6)), robot: 1, carton: 0 }) },
  // 2. "You didn't ask it to.": wide, the woman at the window with her coffee, the thread crosses the ceiling over her
  { a: E[1], b: E[2], set: "kitchen", look: "bright", past: true,
    cam: (u) => ({ pos: L3([1.6, 1.5, 2.6], [1.45, 1.55, 1.9], u), look: [0.9, 1.7, -2.4], fov: 46, focus: [1.25, 1.4, -2.15], cInf: 4 }),
    state: (t) => ({ spark: 0.6, kthr: lerp(0.16, 0.66, ramp(t, 2.6, 4.42)), sip: t > 3.3 ? 1 : 0, robot: 1 }) },
  // 3. "You didn't notice.": outside, the thread slides out of the window into the garden; she is still drinking
  { a: E[2], b: E[3], set: "kitchen", look: "bright", past: true,
    cam: (u) => ({ pos: L3([2.3, 1.5, -5.9], [2.0, 1.4, -5.2], u), look: [1.15, 1.35, -3.2], fov: 42, focus: [1.3, 1.4, -3.6], cInf: 4 }),
    state: (t) => ({ spark: 0.6, kthr: lerp(0.66, 1, ramp(t, 4.42, 5.8)), sip: 1, robot: 1 }) },
  // 4. "Your fridge talked to the supermarket's helper.": the street cut open; the thread runs under the road to the market
  { a: E[3], b: E[4], set: "street", look: "bright", past: true,
    cam: (u) => ({ pos: L3([0.5, 1.6, 15], [1.2, 1.0, 12.5], u), look: [1.5, -0.3, 0], fov: 40, focus: [0, -0.5, 3.5], cInf: 2 }),
    state: (t) => ({ sthr: 0.45 * ease(ramp(t, 5.94, 7.3)), r0: ramp(t, 7.2, 7.9) }) },
  // 5. "And the groceries arrived.": a box drops at the door with a bump
  { a: E[4], b: E[5], set: "street", look: "bright", past: true,
    cam: (u) => ({ pos: L3([-3.0, 1.5, 7.8], [-3.6, 1.25, 6.6], u), look: [-5.6, 0.55, 2.2], fov: 40, focus: [-5.4, 0.3, 2.4], cInf: 6 }),
    state: (t) => ({ sthr: 0.45, r0: 1, box: Math.pow(ramp(t, 8.35, 8.75), 2), boxSq: bounce(t, 8.75) }) },
  // 6. "It talked to your doctor's helper.": the thread runs on and rises into the clinic
  { a: E[5], b: E[6], set: "street", look: "bright", past: true,
    cam: (u) => ({ pos: L3([3.0, 1.1, 10.5], [4.2, 0.8, 9.0], u), look: [5.6, 0.0, 1.5], fov: 40, focus: [6, -0.3, 3.8], cInf: 3 }),
    state: (t) => ({ sthr: lerp(0.45, 0.68, ease(ramp(t, 10.43, 11.2))), r0: 1, r1: ramp(t, 11.1, 11.8), box: 1 }) },
  // 7. "An appointment appeared.": the phone on the table, from above; the appointment pops into the calendar
  { a: E[6], b: E[7], set: "kitchen", look: "bright", past: true,
    cam: (u) => ({ pos: L3([0.05, 1.32, 0.78], [0.05, 1.14, 0.64], u), look: [0.05, 0.79, 0.54], fov: 38, focus: [0.05, 0.8, 0.55], cInf: 8 }),
    state: (t) => ({ appt: ramp(t, 12.35, 12.95) }) },
  // 8. "It talked to your friend's helper.": the thread reaches the friend's house at the end of the street
  { a: E[7], b: E[8], set: "street", look: "bright", past: true,
    cam: (u) => ({ pos: L3([8.6, 1.2, 10.0], [9.8, 0.9, 8.6], u), look: [11, 0.1, 1.5], fov: 40, focus: [11, -0.3, 3.8], cInf: 3 }),
    state: (t) => ({ sthr: lerp(0.68, 0.92, ease(ramp(t, 14.11, 14.8))), r0: 1, r1: 1, r2: ramp(t, 14.7, 15.4), box: 1 }) },
  // 9. "And dinner was already planned.": two plates pop onto the table, a candle
  { a: E[8], b: E[9], set: "kitchen", look: "bright", past: true,
    cam: (u) => ({ pos: L3([1.55, 1.55, 1.65], [1.35, 1.38, 1.35], u), look: [0.72, 0.8, 0.4], fov: 40, focus: [0.75, 0.8, 0.4], cInf: 7 }),
    state: (t) => ({ plates: ramp(t, 15.8, 16.9) }) },
  // 10. "Millions of small conversations. Every second.": crane up over the city; arcs light between the rooftops
  { a: E[9], b: E[10], set: "city", look: "city", past: true,
    cam: (u) => ({ pos: L3([4, 14, 34], [6, 70, 80], u), look: L3([0, 10, -40], [0, 0, -90], u), fov: 44, focus: [0, 10, -40], cInf: 0 }),
    state: (t) => ({ lit: 0.85, net: lerp(0, 1.4, ramp(t, 18.6, 22.2)) }) },
  // 11. "No human ever heard them.": street level at night, quiet; the arcs pulse slowly overhead
  { a: E[10], b: E[11], set: "city", look: "city", past: true,
    cam: (u) => ({ pos: L3([-10, 26, 30], [-6, 27, 22], u), look: [4, 18, -70], fov: 46, focus: [0, 20, -40], cInf: 0 }),
    state: (t) => ({ lit: 0.35, net: 1.4, pulse: 0.55 + 0.35 * Math.sin(t * 2.2) }) },
  // 12. "You thought you were using an app.": a hand lifts the phone; tiny bubbles run between the icons
  { a: E[11], b: E[12], set: "kitchen", look: "bright", past: true,
    cam: (u) => ({ pos: L3([0.05, 1.75, 1.2], [0.05, 1.62, 1.0], u), look: [0.05, 1.05, 0.62], fov: 38, focus: [0.05, 1.15, 0.65], cInf: 8 }),
    state: (t) => ({ lift: smooth(ramp(t, 24.66, 25.3)), apps: (t - 24.66) * 0.5 }) },
  // 13. "You were living inside a second nervous system.": the globe, nerves wrapping round it
  { a: E[12], b: E[13], set: "globe", look: "space", past: true,
    cam: (u) => ({ pos: L3([0, 1.5, 15], [0, 0.6, 9.2], u), look: [0, 0, 0], fov: 40, focus: [0, 0, 3], cInf: 0 }),
    state: (t) => ({ spin: -0.4 + t * 0.12, nerve: ramp(t, 26.9, 30.4) * 1.5 }) },
  // 14. "That's how it started, people of 2026.": 2140, the letter closes and the gold seal comes down
  { a: E[13], b: E[14], set: "desk", look: "desk", past: false,
    cam: (u) => ({ pos: L3([0, 1.2, 3.3], [0, 1.0, 4.2], u), look: L3([0, 0.95, -0.2], [0, 0.9, 0], u), fov: 40, focus: L3([0, 0.8, -0.2], [0, 0.55, 0.1], u), cInf: 7 }),
    state: (t) => {
      const open = 1 - smooth(ramp(t, 30.9, 31.4));
      const drop = t < 31.3 ? 1 : 1 - ease(ramp(t, 31.3, 31.6)) ** 1.6;
      const sq = t < 31.6 ? 0 : Math.max(0, 1 - (t - 31.6) / 0.25) * Math.sin(ramp(t, 31.6, 31.85) * Math.PI);
      return { open, letter: 0, sealDrop: drop, sealVis: t < 31.3 ? 0 : 1, squash: sq, glow: open * 0.9 + 0.18 };
    } },
  // 15. "Not with a robot.": the tin robot on the table tips over, its eyes go dark
  { a: E[14], b: E[15], set: "kitchen", look: "bright", past: true,
    cam: (u) => ({ pos: L3([-0.06, 1.12, 0.95], [-0.04, 1.08, 0.8], u), look: [0.0, 0.9, 0.05], fov: 38, focus: [-0.05, 0.92, 0.05], cInf: 8 }),
    state: (t) => { const k = ramp(t, 34.55, 35.05); return { robot: 1, robotFall: Math.min(1, k * k) - 0.06 * bounce(t, 35.05, 0.25) }; } },
  // 16. "With milk.": the carton lands on the table; hold, then the loop back to the fridge
  { a: E[15], b: E[16], set: "kitchen", look: "bright", past: true,
    cam: (u) => ({ pos: L3([1.05, 1.08, 1.5], [0.95, 1.03, 1.3], u), look: [0.45, 0.9, 0.45], fov: 38, focus: [0.55, 0.9, 0.55], cInf: 8 }),
    state: (t) => ({ carton: 1, cartonBob: bounce(t, 35.95, 0.28), robot: 1, robotFall: 1 }) },
];

const setup = (w: World) => { new Milk(w); };
export const milkSetup = setup;

/** ZACKD captions: the current 1-2 words big in the lower middle, the whole sentence small at the top. */
const Captions: React.FC<{ t: number }> = ({ t }) => {
  const c = CHUNKS.find((x) => t >= x.a && t < x.b);
  if (!c) return null;
  const age = (t - c.a) * FPS;
  const pop = age < 3 ? 0.82 + 0.06 * age : 1;
  return (
    <>
      <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 250 }}>
        <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 38, color: "#ffffff", textAlign: "center", maxWidth: 1020, lineHeight: 1.2,
          WebkitTextStroke: "6px #0b0a0c", paintOrder: "stroke fill" }}>{c.line}</div>
      </AbsoluteFill>
      <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 1210 }}>
        <div style={{ fontFamily: `${ANTON}, ${SANS}`, fontWeight: 400, fontSize: 138, color: "#ffffff", textAlign: "center", maxWidth: 980, lineHeight: 1.0,
          WebkitTextStroke: "16px #0b0a0c", paintOrder: "stroke fill", transform: `scale(${pop})`, letterSpacing: 2 }}>{colored(c.text)}</div>
      </AbsoluteFill>
    </>
  );
};

export const MilkShortA: React.FC = () => {
  LETTER.no = 4; LETTER.label = "To the people of 2026";
  const f = useCurrentFrame();
  const t = f / FPS;
  const s = pickShot(MILK_SHOTS, t);
  // gold flash into 2140 and back out of it
  const goldIn = Math.max(0.7 * ramp(t, 30.55, 30.77) * (1 - ramp(t, 30.77, 31.1)), 0.5 * ramp(t, 33.7, 33.9) * (1 - ramp(t, 33.9, 34.2)));
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill>
        <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: false, stencil: false, toneMappingExposure: 1.0 }} camera={{ fov: 40, near: 0.05, far: 2000 }}>
          <Inner shots={MILK_SHOTS} setup={setup} pastGrain={0.045} />
        </ThreeCanvas>
      </AbsoluteFill>
      {s.past && <AbsoluteFill style={{ opacity: 0.45 }}><ArchivePrint f={f} /></AbsoluteFill>}
      {goldIn > 0 && <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, #fffaf0 0%, #ffd890 50%, #c88a30 100%)", opacity: clamp01(goldIn) }} />}
      <Captions t={t} />
      <Audio src={staticFile("voice/ep2_milk.mp3")} />
    </AbsoluteFill>
  );
};
