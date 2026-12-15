// Original score and sound for episode 4, "This Phone Has Waited 100 Years to Send One Message" (long) and its shorts.
// Generated, no samples. Does three jobs on top of the narration:
//  1. the phone's voice: every [PHONE] section of the narration goes through a small-speaker filter (band 450 Hz to
//     3.6 kHz, a little saturation), so the same voice (Jason) sounds like it comes out of the phone. Elian stays clean.
//  2. the buzz: a phone vibrating on a wooden table (motor hum + rattle, two pulses) at every [BUZZ] in the timeline.
//  3. the score: a dark low pad in the drawer, the archive chords for Elian, total silence before "Are you awake?",
//     a music box for the longing, soft blips for the three little dots. Ducked under the voice.
// Usage: node audio/ep4_music.mjs voice.wav mix.wav timeline.json
//        SHORT=buzz|drawer|unsent node audio/ep4_music.mjs short_voice.wav mix.wav public/voice/ep4_shorts_timeline.json
import fs from "node:fs";

const [voicePath, outPath, tlPath = "public/voice/ep4_episode_timeline.json"] = process.argv.slice(2);
const SHORT = process.env.SHORT || "";
const RAW = JSON.parse(fs.readFileSync(tlPath, "utf8"));
const TL = SHORT ? RAW[SHORT] : RAW;
const SR = 48000, TAU = 2 * Math.PI;

function readWav(p) {
  const b = fs.readFileSync(p);
  let off = 12, fmt = null, data = null;
  while (off + 8 <= b.length) {
    const id = b.toString("ascii", off, off + 4), size = b.readUInt32LE(off + 4);
    if (id === "fmt ") fmt = { ch: b.readUInt16LE(off + 10), sr: b.readUInt32LE(off + 12), bits: b.readUInt16LE(off + 22) };
    if (id === "data") { data = b.subarray(off + 8, Math.min(b.length, off + 8 + size)); break; }
    off += 8 + size + (size & 1);
  }
  const frames = Math.floor(data.length / (2 * fmt.ch)), x = new Float64Array(frames);
  for (let i = 0; i < frames; i++) { let s = 0; for (let c = 0; c < fmt.ch; c++) s += data.readInt16LE((i * fmt.ch + c) * 2) / 32768; x[i] = s / fmt.ch; }
  return x;
}
const voice = voicePath && voicePath !== "-" ? readWav(voicePath) : new Float64Array(Math.floor(TL.dur * SR));
const DUR = Math.max(TL.dur, voice.length / SR), N = Math.floor(SR * DUR);
const L = TL.lines, at = (i) => L[i][0];
const hz = (m) => 440 * 2 ** ((m - 69) / 12);

// ---- 1. the phone's voice
const phoneRanges = SHORT ? [] : TL.sections.filter((s) => s[3] === "PHONE").map((s) => [s[0] - 0.15, s[1] + 0.4]);
{
  let hp = 0, hpPrev = 0, lp1 = 0, lp2 = 0;
  const aH = Math.exp(-TAU * 450 / SR), aL = 1 - Math.exp(-TAU * 3600 / SR);
  for (let i = 0; i < voice.length; i++) {
    const t = i / SR;
    let w = 0; for (const [a, b] of phoneRanges) w = Math.max(w, Math.min(1, (t - a) / 0.06, (b - t) / 0.06));
    const x = voice[i];
    hp = aH * (hp + x - hpPrev); hpPrev = x;           // one-pole high-pass
    lp1 += aL * (hp - lp1); lp2 += aL * (lp1 - lp2);   // two-pole low-pass
    const ph = Math.tanh(lp2 * 2.2) / 1.6;              // a small speaker pushed a little
    if (w > 0) voice[i] = x * (1 - w) + ph * w * 1.15;
  }
}

const outL = new Float64Array(N), outR = new Float64Array(N);
// ---- 2. the buzz: two pulses of a motor (~175 Hz, wobbling) rattling a wooden table
const BUZZ = TL.words.filter((w) => w[2] === "[BUZZ]").map((w) => w[0]);
const buzz = (t0, amp = 0.5) => {
  for (const [s, d] of [[0, 0.42], [0.62, 0.42]]) {
    const i0 = Math.floor((t0 + s) * SR), n = Math.floor(d * SR);
    let ph = 0, rat = 0;
    for (let j = 0; j < n && i0 + j < N; j++) {
      const tt = j / SR, env = Math.min(1, tt / 0.015, (d - tt) / 0.03);
      const f = 172 + 9 * Math.sin(TAU * 31 * tt);
      ph += TAU * f / SR;
      const motor = Math.sin(ph) + 0.45 * Math.sin(2 * ph) + 0.25 * Math.sin(3 * ph);
      rat += 0.3 * ((Math.random() * 2 - 1) * (0.5 + 0.5 * Math.sin(ph)) - rat);   // wood rattle, gated by the motor
      const v = amp * env * (0.55 * motor + 0.6 * rat);
      outL[i0 + j] += v; outR[i0 + j] += v * 0.92;
    }
  }
};
BUZZ.forEach((b) => buzz(b + 0.05));

// ---- 3. score
// sections: [start, chord (midi), pad level, dust]
const sec = SHORT ? [] : TL.sections.map((s) => s[0]);
const P = SHORT ? [[0.0, SHORT === "buzz" ? [38, 45, 53, 57, 60, 64] : SHORT === "drawer" ? [36, 43, 51, 55, 58, 62] : [40, 47, 55, 59, 62, 66], 0.45, 0.6]] : [
  [0.0, [38, 45, 53, 57, 60, 64], 0.0, 0],              // 1 cold open: the buzz alone, then...
  [at(1) - 0.3, [38, 45, 53, 57, 60, 64], 0.4, 0.3],    //   D m9 under "you'll pick it up again"
  [sec[1] - 0.6, [43, 50, 59, 62, 66, 71], 0.55, 0],    // 2 hello: G maj7, the archive
  [sec[2] - 0.6, [36, 43, 51, 55, 58, 62], 0.45, 0.8],  // 3 the phone speaks: C m9, dark, dust
  [sec[3] - 0.6, [41, 48, 56, 60, 63, 67], 0.35, 0.5],  // 4 the buzz: F m
  [sec[4] - 0.6, [36, 43, 51, 55, 58, 62], 0.45, 1.0],  // 5 the drawer: C m9
  [at(40) - 0.3, [32, 39, 48, 51, 55, 60], 0.55, 0.6],  //   the twist: Ab maj7, it opens up
  [sec[5] - 0.6, [43, 50, 55, 59, 62, 67], 0.55, 0],    // 6 the archive: G
  [sec[6] - 0.6, [41, 48, 55, 57, 60, 65], 0.45, 0],    // 7 knew / missed: F
  [sec[7] - 0.6, [36, 43, 51, 55, 58, 62], 0.4, 0.8],   // 8 the message: C m9
  [L[74][1] + 0.1, [36, 43, 51, 55, 58, 62], 0.0, 0],   //   silence before "Are you awake?"
  [at(75) - 0.05, [39, 46, 55, 58, 62, 65], 0.6, 0.4],  //   "Are you awake?": Eb maj9, warm
  [sec[8] - 0.6, [43, 50, 55, 59, 62, 69], 0.55, 0],    // 9 longing: G, the music box
  [sec[9] - 0.6, [38, 45, 50, 57, 62, 66], 0.6, 0],     // 10 question: D, resolve
];
for (let s = 0; s < P.length; s++) {
  const [a, chord, lvl, dust] = P[s], b = s + 1 < P.length ? P[s + 1][0] : DUR;
  if (lvl <= 0) continue;
  const hardEnd = s + 1 < P.length && P[s + 1][2] === 0;
  const i0 = Math.max(0, Math.floor((a - 1.2) * SR)), i1 = Math.min(N, Math.floor((b + (hardEnd ? 0.08 : 1.2)) * SR));
  const ph = chord.map(() => [Math.random() * TAU, Math.random() * TAU]);
  let lpL = 0, lpR = 0, nz = 0;
  for (let i = i0; i < i1; i++) {
    const t = i / SR;
    const env = Math.max(0, Math.min(1, (t - (a - 1.2)) / 1.2, hardEnd ? (b + 0.08 - t) / 0.08 : (b + 1.2 - t) / 1.2));
    let vl = 0, vr = 0;
    chord.forEach((m, k) => {
      const f = hz(m), w = 1 / (1 + k * 0.35), sh = 1 + 0.35 * Math.sin(TAU * (0.07 + k * 0.031) * t + k);
      vl += w * sh * Math.sin(TAU * f * 0.9985 * t + ph[k][0]);
      vr += w * sh * Math.sin(TAU * f * 1.0015 * t + ph[k][1]);
    });
    lpL += 0.05 * (vl - lpL); lpR += 0.05 * (vr - lpR);
    nz += 0.02 * ((Math.random() * 2 - 1) - nz);   // the drawer's dust: soft brown noise
    outL[i] += (lpL * lvl * 0.09 + nz * dust * 0.05) * env; outR[i] += (lpR * lvl * 0.09 + nz * dust * 0.05) * env;
  }
}
const bell = (t0, m, amp) => {
  const f = hz(m), parts = [[1, 1], [2.76, 0.5], [5.4, 0.25], [8.93, 0.12]], n = Math.floor(5 * SR), i0 = Math.floor(t0 * SR);
  for (let j = 0; j < n && i0 + j < N; j++) {
    const tt = j / SR; let v = 0;
    for (const [r, a] of parts) v += a * Math.sin(TAU * f * r * tt) * Math.exp(-tt * (0.8 + r * 0.35));
    v *= amp * (1 - Math.exp(-tt * 400));
    outL[i0 + j] += v; outR[i0 + j] += v * 0.9;
  }
};
/** a soft synthetic blip (ours, not any real phone's sound) */
const blip = (t0, f, amp = 0.05) => { const i0 = Math.floor(t0 * SR), n = Math.floor(0.18 * SR); for (let j = 0; j < n && i0 + j < N; j++) { const tt = j / SR, v = amp * Math.sin(TAU * f * tt) * Math.exp(-tt * 22) * (1 - Math.exp(-tt * 600)); outL[i0 + j] += v; outR[i0 + j] += v; } };
if (SHORT) bell(0.05, SHORT === "unsent" ? 79 : 74, 0.08);
else {
  bell(at(4) + 0.4, 79, 0.08);                               // ...was never sent.
  bell(at(12) - 0.1, 76, 0.1);                               // the title
  bell(at(41) + 0.2, 74, 0.12);                              // You were never waiting for me.
  bell(at(50), 84, 0.1);                                     // "Merry Christmas."
  bell(at(52) + 0.5, 64, 0.08);                              // And he never replied.
  bell(at(75), 79, 0.14); bell(at(75) + 0.35, 86, 0.1);      // "Are you awake?"
  for (let i = 0; i < 3; i++) blip(at(86) + 0.15 + i * 0.22, 1320 + i * 90, 0.04);   // three little dots
  const box = [79, 83, 86, 83, 81, 79, 76, 79, 74, 76, 79, 83];
  for (let i = 0, t = sec[8] - 0.4; t < sec[9] - 1; i++, t += 0.62) bell(t, box[i % box.length] + 12, 0.03);
  bell(at(100), 74, 0.14);                                   // the seal
}

// ---- duck under the voice, mix, write
let env = 0;
const mixL = new Float64Array(N), mixR = new Float64Array(N);
for (let i = 0; i < N; i++) {
  const v = i < voice.length ? voice[i] : 0, a = Math.abs(v);
  env = a > env ? env + 0.004 * (a - env) : env + 0.00005 * (a - env);
  const duck = 1 - Math.min(0.55, env * 6);
  const vv = process.env.MUSIC_ONLY ? 0 : v * 0.95;
  mixL[i] = vv + outL[i] * duck; mixR[i] = vv + outR[i] * duck;
}
const buf = Buffer.alloc(44 + N * 4);
buf.write("RIFF", 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write("WAVEfmt ", 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write("data", 36); buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) {
  buf.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(mixL[i] * 32767))), 44 + i * 4);
  buf.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(mixR[i] * 32767))), 46 + i * 4);
}
fs.writeFileSync(outPath, buf);
console.log("score written", outPath, DUR.toFixed(1) + " s", "buzz at", BUZZ.map((b) => b.toFixed(2)).join(", "));
