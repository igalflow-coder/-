// Original score for episode 3, "The One Thing We Couldn't Replace" (long) and its shorts. Generated, no samples:
// a soft pad per section, a cold cyan pulse while the machines win (art, care), a watch that ticks from the moment the
// wrist is named, total silence before "Your time." and a warm music box for the longing. Ducked under the voice.
// Usage: node audio/ep3_music.mjs voice.wav mix.wav timeline.json      (SHORT=1 for a short: one pad + the watch)
import fs from "node:fs";

const [voicePath, outPath, tlPath = "public/voice/ep3_episode_timeline.json"] = process.argv.slice(2);
const TL = JSON.parse(fs.readFileSync(tlPath, "utf8"));
const SR = 48000, DUR = process.env.SHORT ? (fs.statSync(voicePath).size - 44) / 2 / SR : TL.dur, N = Math.floor(SR * DUR), TAU = 2 * Math.PI;
const L = TL.lines, at = (i) => L[i][0];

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
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const sec = TL.sections.map((s) => s[0]);
const SHORT = !!process.env.SHORT;
const lineEnd = (i) => L[i][1];
// sections: [start, chord (midi), pad level, pulse level, ticking]
const P = SHORT ? [[0, [43, 50, 59, 62, 66, 71], 0.5, 0.25, 1]] : [
  [0, [45, 52, 57, 60, 64, 71], 0.45, 0, 1],              // 1 cold open: A m add9, the watch already ticks
  [sec[1] - 0.6, [43, 50, 59, 62, 66, 71], 0.55, 0, 0],   // 2 hello: G maj7, the archive
  [sec[2] - 0.6, [41, 48, 57, 60, 64, 67], 0.45, 0.5, 0], // 3 art: F maj7 + cyan pulse
  [sec[3] - 0.6, [38, 45, 53, 57, 60, 64], 0.42, 0.7, 0], // 4 care: D m9, the pulse runs
  [sec[4] - 0.4, [40, 47, 55, 59, 62, 66], 0.5, 0.2, 0],  // 5 the twist: E m9
  [at(55) - 0.3, [43, 50, 55, 59, 62, 67], 0.55, 0, 1],   //   "ticking on your wrist": G, the watch starts
  [sec[5] - 0.6, [36, 43, 52, 55, 59, 64], 0.5, 0, 1],    // 6 the watch: C maj7
  [sec[6] - 0.6, [41, 48, 55, 57, 60, 65], 0.45, 0.35, 0], // 7 knew / missed: F
  [sec[7] - 0.4, [38, 45, 52, 57, 62, 64], 0.55, 0, 1],   // 8 the answer: D sus
  [lineEnd(80) + 0.05, [38, 45, 52, 57, 62, 64], 0.0, 0, 0],   // silence before "Your time."
  [at(81) - 0.05, [38, 45, 50, 57, 62, 66], 0.7, 0, 1],   //   "Your time": D, warm
  [sec[8] - 0.6, [43, 50, 55, 59, 62, 69], 0.55, 0, 0],   // 9 longing: G, the music box
  [sec[9] - 0.6, [38, 45, 50, 57, 62, 66], 0.6, 0, 0],    // 10 question: D, resolve
];
const secAt = (t) => { let k = 0; for (let i = 0; i < P.length; i++) if (t >= P[i][0]) k = i; return k; };

const outL = new Float64Array(N), outR = new Float64Array(N);
// ---- pad: each section's chord, crossfaded over 1.2 s (cut hard into the silence), slow shimmer, gentle low-pass
for (let s = 0; s < P.length; s++) {
  const [a, chord, lvl] = P[s], b = s + 1 < P.length ? P[s + 1][0] : DUR;
  if (lvl <= 0) continue;
  const hardEnd = s + 1 < P.length && P[s + 1][2] === 0;
  const i0 = Math.max(0, Math.floor((a - 1.2) * SR)), i1 = Math.min(N, Math.floor((b + (hardEnd ? 0.08 : 1.2)) * SR));
  const ph = chord.map(() => [Math.random() * TAU, Math.random() * TAU]);
  let lpL = 0, lpR = 0;
  for (let i = i0; i < i1; i++) {
    const t = i / SR;
    const env = Math.max(0, Math.min(1, (t - (a - 1.2)) / 1.2, hardEnd ? (b + 0.08 - t) / 0.08 : (b + 1.2 - t) / 1.2));
    let vl = 0, vr = 0;
    chord.forEach((m, k) => {
      const f = hz(m), w = 1 / (1 + k * 0.35), sh = 1 + 0.35 * Math.sin(TAU * (0.07 + k * 0.031) * t + k);
      vl += w * sh * Math.sin(TAU * f * 0.9985 * t + ph[k][0]);
      vr += w * sh * Math.sin(TAU * f * 1.0015 * t + ph[k][1]);
    });
    lpL += 0.06 * (vl - lpL); lpR += 0.06 * (vr - lpR);
    outL[i] += lpL * lvl * 0.09 * env; outR[i] += lpR * lvl * 0.09 * env;
  }
}
// ---- cyan pulse (glassy ticks, eighth notes) and the watch (a dry tick-tock, once a second)
const tick = (t0, f, amp, pan, decay = 14) => {
  const n = Math.floor(0.35 * SR), i0 = Math.floor(t0 * SR);
  for (let j = 0; j < n && i0 + j < N; j++) {
    const tt = j / SR, e = Math.exp(-tt * decay) * (1 - Math.exp(-tt * 900));
    const v = amp * e * (Math.sin(TAU * f * tt) + 0.3 * Math.sin(TAU * f * 2.01 * tt));
    outL[i0 + j] += v * (1 - pan); outR[i0 + j] += v * pan;
  }
};
{
  let t = 0.5, n = 0;
  while (t < DUR) { const s = secAt(t); if (P[s][3] > 0) tick(t, hz(P[s][1][2 + (n % 4)] + 12), 0.05 * P[s][3], n % 2 ? 0.35 : 0.65); t += 60 / 100 / 2; n++; }
  for (let k = 0; k < DUR; k++) { const s = secAt(k + 0.02); if (P[s][4]) tick(k + 0.02, k % 2 ? 2900 : 3300, 0.035, k % 2 ? 0.55 : 0.45, 90); }
}
// ---- bells, and the music box of the longing
const bell = (t0, m, amp) => {
  const f = hz(m), parts = [[1, 1], [2.76, 0.5], [5.4, 0.25], [8.93, 0.12]], n = Math.floor(5 * SR), i0 = Math.floor(t0 * SR);
  for (let j = 0; j < n && i0 + j < N; j++) {
    const tt = j / SR; let v = 0;
    for (const [r, a] of parts) v += a * Math.sin(TAU * f * r * tt) * Math.exp(-tt * (0.8 + r * 0.35));
    v *= amp * (1 - Math.exp(-tt * 400));
    outL[i0 + j] += v; outR[i0 + j] += v * 0.9;
  }
};
if (SHORT) bell(0.05, 79, 0.1);
else {
  bell(at(5), 76, 0.1);                                  // Except one thing.
  bell(at(11) - 0.2, 79, 0.1);                           // the title
  bell(at(20) + 0.1, 64, 0.09); bell(at(37) + 0.1, 62, 0.09);   // the REPLACED stamps
  bell(at(52) + 0.3, 81, 0.1);                           // the first crack
  bell(at(57) + 0.6, 84, 0.12);                          // a wristwatch
  bell(at(81), 74, 0.16); bell(at(81) + 0.4, 81, 0.12);  // Your time.
  const box = [79, 83, 86, 83, 81, 79, 76, 79, 74, 76, 79, 83];
  for (let i = 0, t = sec[8] - 0.4; t < sec[9] - 1; i++, t += 0.62) bell(t, box[i % box.length] + 12, 0.03);
  bell(at(106), 74, 0.14);                               // the seal
}

// ---- duck under the voice, mix, write
const voice = voicePath && voicePath !== "-" ? readWav(voicePath) : new Float64Array(N);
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
console.log("score written", outPath, DUR.toFixed(1) + " s");
