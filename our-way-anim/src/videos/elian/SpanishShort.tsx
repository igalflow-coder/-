// Spanish versions of the four most watched shorts (milk, dog, watch, message to mom) the channel's intro (third: the machines didn't connect you) and letter 1 (mirror), for the separate Spanish channel.
// The picture is the English film with its clock bent to the Spanish narration: public/voice/es_shorts.json (built by
// spanish_build.py) says which second of the English film plays at which second of the Spanish voice.
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { Inner, ArchivePrint, MirrorPicture, GOLD, Shot, pickShot, ramp, clamp01 } from "./Elian";
import { LETTER, SANS } from "./paint";
import { Spanish } from "./es";
import { MILK_SHOTS, milkSetup, ANTON, colored } from "./MilkShort";
import { dailyShots, dailySetup, Tag } from "./DailyShort";
import { Frame as Ep2Frame } from "./Episode2";
import { Frame as Ep3Frame } from "./Episode3";
import { World } from "./world";
import data from "../../../public/voice/es_shorts.json";

const FPS = 30;
type Es = { dur: number; caps: [number, number, string][]; pieces: [number, number, number, number][]; lines: [number, string][]; titles?: number[] };
const ES = data as unknown as Record<string, Es>;
export const esFrames = (k: string) => Math.round(ES[k].dur * FPS);

const Bare: React.FC<{ shots: Shot[]; setup: (w: World) => void; t: number; f: number }> = ({ shots, setup, t, f }) => {
  const s = pickShot(shots, t);
  let gold = 0;
  shots.forEach((x, i) => { if (!x.past && i > 0 && shots[i - 1].past) gold = Math.max(gold, 0.6 * ramp(t, x.a - 0.12, x.a) * (1 - ramp(t, x.a, x.a + 0.3))); });
  return (
    <>
      <AbsoluteFill>
        <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: false, stencil: false, toneMappingExposure: 1.0 }} camera={{ fov: 40, near: 0.05, far: 2000 }}>
          <Inner shots={shots} setup={setup} pastGrain={0.045} time={t} frame={f} />
        </ThreeCanvas>
      </AbsoluteFill>
      {s.past && <AbsoluteFill style={{ opacity: 0.45 }}><ArchivePrint f={f} /></AbsoluteFill>}
      {gold > 0 && <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, #fffaf0 0%, #ffd890 50%, #c88a30 100%)", opacity: clamp01(gold) }} />}
    </>
  );
};

/** The intro's gold titles, on the Spanish clock. at = [the day's name, how long, sign-off, its second line, how it ends]. */
const MirrorTitles: React.FC<{ tau: number; at: number[] }> = ({ tau, at: [a, b, c, d, e] }) => {
  const m = clamp01(Math.min((tau - a) / 0.35, (b - tau) / 0.35)), e1 = ramp(tau, c, c + 0.5), e2 = ramp(tau, d, d + 0.5), e3 = ramp(tau, e, e + 0.5);
  return (
    <>
      {/* the film's gold flash, over the cut from the mirror to the closing letter */}
      {tau >= c - 0.08 && tau < c + 0.42 && <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, #fffaf0 0%, #ffd890 50%, #c88a30 100%)", opacity: 0.95 * (1 - ramp(tau, c - 0.08, c + 0.42)) }} />}
      {m > 0 && <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 300, opacity: m }}>
        <div style={{ ...GOLD, fontSize: 52, letterSpacing: 18, opacity: 0.9 }}>LO LLAMAMOS</div>
        <div style={{ ...GOLD, fontSize: 112, fontStyle: "italic", marginTop: 20 }}>el Segundo Espejo</div>
      </AbsoluteFill>}
      {e1 > 0 && <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 260 }}>
        <div style={{ ...GOLD, fontSize: 88, fontStyle: "italic", opacity: e1 }}>Nos vemos en el futuro.</div>
        <div style={{ ...GOLD, fontSize: 64, marginTop: 34, opacity: e2 }}>Ya vas en camino.</div>
        <div style={{ ...GOLD, fontSize: 38, letterSpacing: 12, marginTop: 120, opacity: e3 * 0.9 }}>CARTAS DESDE 2140</div>
      </AbsoluteFill>}
    </>
  );
};

export const SpanishShort: React.FC<{ which: string }> = ({ which }) => {
  Spanish.on = true;
  const f = useCurrentFrame(), tau = f / FPS, d = ES[which];
  const p = d.pieces.find((x) => tau >= x[0] && tau < x[1]) ?? d.pieces[d.pieces.length - 1];
  const t = p[2] + (p[3] - p[2]) * clamp01((tau - p[0]) / (p[1] - p[0]));
  if (which === "milk") { LETTER.no = 4; LETTER.label = "To the people of 2026"; }
  const cap = d.caps.find((x) => tau >= x[0] && tau < x[1]);
  const age = cap ? (tau - cap[0]) * FPS : 9, pop = age < 3 ? 0.82 + 0.06 * age : 1;
  const line = d.lines.filter((l) => tau >= l[0]).pop();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {which === "milk" && <Bare shots={MILK_SHOTS} setup={milkSetup} t={t} f={f} />}
      {which === "dog" && <Bare shots={dailyShots("dog")} setup={dailySetup} t={t} f={f} />}
      {(which === "mother" || which === "third") && <Ep2Frame t={t} f={f} vertical clean vivid={false} noFlash />}
      {which === "watch" && <Ep3Frame t={t} f={f} vertical clean noFlash />}
      {which === "mirror" && <MirrorPicture t={t} f={f} />}
      {which === "mirror" && d.titles && <MirrorTitles tau={tau} at={d.titles} />}
      {which === "third" && d.titles && <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 1230, opacity: clamp01(Math.min((tau - d.titles[0]) / 0.3, (d.titles[1] - tau) / 0.3)) }}>
        <div style={{ ...GOLD, fontSize: 80, letterSpacing: 2, whiteSpace: "nowrap", textShadow: "none", WebkitTextStroke: "14px #1c1206", paintOrder: "stroke fill" }}>EL TERCER ESPEJO</div></AbsoluteFill>}
      {which === "dog" && <Tag text="ARCHIVO · OBJETO 035" />}
      {line && <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 250 }}>
        <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 38, color: "#ffffff", textAlign: "center", maxWidth: 1020, lineHeight: 1.2, WebkitTextStroke: "6px #0b0a0c", paintOrder: "stroke fill" }}>{line[1]}</div>
      </AbsoluteFill>}
      {cap && <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 1210 }}>
        <div style={{ fontFamily: `${ANTON}, ${SANS}`, fontWeight: 400, fontSize: 138, color: "#ffffff", textAlign: "center", maxWidth: 980, lineHeight: 1.08,
          WebkitTextStroke: "16px #0b0a0c", paintOrder: "stroke fill", transform: `scale(${pop})`, letterSpacing: 2 }}>{colored(cap[2])}</div>
      </AbsoluteFill>}
      <Audio src={staticFile(`voice/es_${which}.mp3`)} />
    </AbsoluteFill>
  );
};
