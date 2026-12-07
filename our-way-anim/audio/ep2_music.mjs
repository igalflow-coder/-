// Original score for episode 2, "The Third Mirror" (long). Generated, no samples: a soft pad per section (chords
// follow the story), a cyan "network pulse" that speeds up through the Industrial Revolution and stops dead on
// "in a single breath", glass bells on the big beats, the music cut to silence where the shadow begins, then a cold
// drone, and the warm pad back for the longing. Ducked under the voice.
// Usage: node audio/ep2_music.mjs voice.wav mix.wav timeline.json
import fs from "node:fs";

const [voicePath, outPath, tlPath = "public/voice/ep2_episode_timeline.json"] = process.argv.slice(2);
const TL = JSON.parse(fs.readFileSync(tlPath, "utf8"));
const SR = 48000, DUR = TL.dur, N = Math.floor(SR * DUR), TAU = 2 * Math.PI;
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
// sections: [start, chord (midi), pad level, pulse level]
const sec = TL.sections.map((s) => s[0]);
const P = [
  [0, [50, 57, 62, 66, 69, 76], 0.5, 0],          // 1 milk: D add9, morning
  [sec[1] - 0.6, [43, 50, 59, 62, 66, 71], 0.55, 0], // 2 hall: G maj7
  [sec[2] - 0.6, [47, 54, 61, 62, 66, 69], 0.5, 0.5], // 3 network: B m9
  [sec[3] - 0.6, [45, 52, 57, 61, 64, 71], 0.45, 0.8], // 4 speed: A, the pulse runs
  [at(37) + 1.2, [40, 47, 54, 59, 62, 66], 0.42, 0],  // 5 archive: E m9
  [sec[5] - 0.6, [36, 43, 52, 55, 59, 64], 0.55, 0.15], // 6 Indra: C maj7
  [sec[6] - 0.4, [38, 45, 54, 57, 62, 69], 0.7, 0.2],  // 7 reveal: D
  [sec[7] - 0.3, [33, 40, 48, 52, 57, 60], 0.0, 0],    // 8 shadow: silence first ...
  [at(85) - 0.3, [33, 40, 45, 52, 55, 60], 0.32, 0.35], //   ... then a cold drone, A m
  [sec[8] - 0.6, [43, 50, 55, 59, 62, 69], 0.55, 0],   // 9 longing: G
  [sec[9] - 0.6, [38, 45, 50, 57, 62, 66], 0.6, 0],    // 10 question: D, resolve
];
const secAt = (t) => { let k = 0; for (let i = 0; i < P.length; i++) if (t >= P[i][0]) k = i; return k; };

const outL = new Float64Array(N), outR = new Float64Array(N);
// ---- pad: each section's chord, crossfaded over 1.2 s, slow shimmer, gentle low-pass
for (let s = 0; s < P.length; s++) {
  const [a, chord, lvl] = P[s], b = s + 1 < P.length ? P[s + 1][0] : DUR;
  if (lvl <= 0) continue;
  const i0 = Math.max(0, Math.floor((a - 1.2) * SR)), i1 = Math.min(N, Math.floor((b + 1.2) * SR));
  const ph = chord.map(() => [Math.random() * TAU, Math.random() * TAU]);
  let lpL = 0, lpR = 0;
  for (let i = i0; i < i1; i++) {
    const t = i / SR;
    const env = Math.min(1, (t - (a - 1.2)) / 1.2, (b + 1.2 - t) / 1.2);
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
// ---- the network pulse: soft glassy ticks; in the speed section the tempo doubles twice and stops at "breath"
const tick = (t0, f, amp, pan) => {
  const n = Math.floor(0.35 * SR), i0 = Math.floor(t0 * SR);
  for (let j = 0; j < n && i0 + j < N; j++) {
    const tt = j / SR, e = Math.exp(-tt * 14) * (1 - Math.exp(-tt * 900));
    const v = amp * e * (Math.sin(TAU * f * tt) + 0.3 * Math.sin(TAU * f * 2.01 * tt));
    outL[i0 + j] += v * (1 - pan); outR[i0 + j] += v * pan;
  }
};
{
  let t = P[2][0] + 0.5, n = 0;
  const stop = at(37) + 1.0;
  while (t < DUR) {
    const s = secAt(t), lvl = P[s][3];
    if (s === 3 && t > stop) { t = P[4][0]; continue; }
    if (lvl > 0) {
      const chord = P[s][1], f = hz(chord[2 + (n % 4)] + 12);
      tick(t, f, 0.05 * lvl, n % 2 ? 0.35 : 0.65);
    }
    let bpm = 104;
    if (s === 3) bpm = 90 * 2 ** (2.2 * Math.min(1, (t - P[3][0]) / (stop - P[3][0])));
    if (s === 8) bpm = 72;
    t += 60 / bpm / 2; n++;
  }
}
// ---- bells on the beats
const bell = (t0, m, amp) => {
  const f = hz(m), parts = [[1, 1], [2.76, 0.5], [5.4, 0.25], [8.93, 0.12]], n = Math.floor(5 * SR), i0 = Math.floor(t0 * SR);
  for (let j = 0; j < n && i0 + j < N; j++) {
    const tt = j / SR; let v = 0;
    for (const [r, a] of parts) v += a * Math.sin(TAU * f * r * tt) * Math.exp(-tt * (0.8 + r * 0.35));
    v *= amp * (1 - Math.exp(-tt * 400));
    outL[i0 + j] += v; outR[i0 + j] += v * 0.9;
  }
};
bell(at(6), 74, 0.12);            // With milk.
bell(sec[1] - 0.3, 79, 0.1);      // into the archive
bell(at(37) + 0.05, 81, 0.16);    // in a single breath
bell(at(59), 72, 0.1); bell(at(60), 76, 0.08); bell(at(61), 79, 0.08);   // Indra's net, the jewels
bell(at(66), 84, 0.08);           // you were never separate
bell(at(79) + 0.2, 74, 0.16); bell(at(79) + 0.5, 81, 0.12);   // THE THIRD MIRROR
bell(at(82) + 0.3, 86, 0.1);
bell(at(110) + 0.4, 79, 0.12);    // call your mother yourself
bell(at(117), 74, 0.14);          // the seal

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
