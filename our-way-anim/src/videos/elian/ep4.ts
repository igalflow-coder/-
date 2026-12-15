// Episode 4, "This Phone Has Waited 100 Years to Send One Message" (long, landscape). New places:
//  drawer:  the inside of a dark drawer (found in 2131): an old phone lying face up among a charger that fits
//           nothing, three keys that open nothing and a coin. The phone's screen is the only light. The drawer can
//           slide open (a warm crack of light from above). At x 10: a table at night in the 2020s with a phone lying
//           face down; it buzzes (shakes, a cold glow leaks round its edges), a hand reaches for it.
//  vitrine: a bright museum room in 2140: a glass case on a pedestal holding the same phone on a small stand, a label,
//           a child's handprint on the glass; other cases behind. Elian and children of 2140, always from behind.
//  wall4:   the research screen of this letter (4 hours a day, phantom buzz, 16 billion phones, the first text
//           message, Tesla 1926, "just think" 2014) in a dark study.
// Every phone is generic: no logo, no real interface. Text on the screens is ours, in Anton / a plain sans.
import * as THREE from "three";
import { World, toon, glow, mesh, softPlane, radialTex, Actor, setMap } from "./world";
import { cardTexture } from "../buddha/figures";
import { NOINK } from "../buddha/ink";
import { DynTex, rng, SANS, SERIF } from "./paint";
import { canvasTex } from "./milk";
import { drawSeatedBack, drawHandTop } from "./figures";

type G = CanvasRenderingContext2D;
const cl = (x: number) => Math.max(0, Math.min(1, x));
const ANTON = "AntonOurWay";
const CY = "#6eebff", GD = "#f2cf7a", INKC = "#2a2232", PAPER = "#f6efdf";

// ------------------------------------------------------------------ the phone's screen
// v = mode + progress (0..0.999). Modes:
//  0 off (dark glass)  1 lock screen 2:14, fading in  2 the draft "Are you awake?" typed, then NOT SENT
//  3 typed and deleted ("I miss y" / "Hey are" ...)   4 the empty battery   5 three little dots (someone typing)
//  6 no new messages (the waiting)
const lockBg = (g: G, W: number, H: number) => {
  const gr = g.createLinearGradient(0, 0, W * 0.4, H); gr.addColorStop(0, "#141c44"); gr.addColorStop(0.6, "#3a2c5a"); gr.addColorStop(1, "#c8864a");
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const r = rng(7); g.globalAlpha = 0.25;
  for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? "#f2cf7a" : "#6a5aa0"; g.beginPath(); g.arc(r() * W, H * 0.4 + r() * H * 0.6, 80 + r() * 160, 0, 7); g.fill(); }
  g.globalAlpha = 1;
};
const statusBar = (g: G, W: number, time = "2:14") => {
  g.fillStyle = "rgba(255,255,255,0.9)"; g.font = `600 30px ${SANS}`; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText(time, 46, 46);
  for (let i = 0; i < 4; i++) g.fillRect(W - 150 + i * 14, 56 - i * 6 - 8, 9, 8 + i * 6);
  g.strokeStyle = "rgba(255,255,255,0.9)"; g.lineWidth = 3; g.strokeRect(W - 84, 34, 44, 22); g.fillRect(W - 80, 38, 22, 14); g.fillRect(W - 38, 40, 4, 10);
};
const bubble = (g: G, x: number, y: number, w: number, h: number, mine: boolean, col: string) => {
  g.fillStyle = col; g.beginPath(); g.roundRect(x, y, w, h, 40); g.fill();
  g.beginPath(); if (mine) { g.moveTo(x + w - 30, y + h - 6); g.lineTo(x + w + 14, y + h + 6); g.lineTo(x + w - 6, y + h - 34); } else { g.moveTo(x + 30, y + h - 6); g.lineTo(x - 14, y + h + 6); g.lineTo(x + 6, y + h - 34); } g.fill();
};
const chatFrame = (g: G, W: number, H: number, title: string) => {
  g.fillStyle = "#0e1226"; g.fillRect(0, 0, W, H);
  statusBar(g, W);
  g.fillStyle = "#171c38"; g.fillRect(0, 90, W, 120);
  g.fillStyle = "#c9cfe6"; g.font = `600 40px ${SANS}`; g.textAlign = "center"; g.fillText(title, W / 2, 152);
  g.fillStyle = "#2a3050"; g.beginPath(); g.arc(80, 150, 34, 0, 7); g.fill();
  // the input row
  g.fillStyle = "#1a1f3c"; g.fillRect(0, H - 170, W, 170);
  g.fillStyle = "#262c4c"; g.beginPath(); g.roundRect(40, H - 140, W - 200, 90, 45); g.fill();
};
export const phoneDraw = (g: G, v: number, W: number, H: number) => {
  const m = Math.floor(v + 1e-6), k = v - m;
  g.textBaseline = "middle";
  if (m === 0) {
    const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, "#0a0c12"); gr.addColorStop(0.5, "#141822"); gr.addColorStop(1, "#06070a");
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.fillStyle = "rgba(255,255,255,0.06)"; g.beginPath(); g.moveTo(0, H * 0.1); g.lineTo(W, H * 0.45); g.lineTo(W, H * 0.55); g.lineTo(0, H * 0.25); g.fill();
    return;
  }
  if (m === 1 || m === 6) {
    lockBg(g, W, H);
    g.fillStyle = "#ffffff"; g.textAlign = "center";
    g.font = `300 210px ${SANS}`; g.fillText("2:14", W / 2, H * 0.24);
    g.font = `500 40px ${SANS}`; g.fillText("Tuesday", W / 2, H * 0.12);
    if (m === 6) {
      const o = cl(k * 4);
      g.globalAlpha = o; g.fillStyle = "rgba(20,24,50,0.55)"; g.beginPath(); g.roundRect(60, H * 0.42, W - 120, 130, 36); g.fill();
      g.fillStyle = "rgba(255,255,255,0.85)"; g.font = `500 40px ${SANS}`; g.fillText("No new messages", W / 2, H * 0.42 + 65); g.globalAlpha = 1;
    }
    g.fillStyle = "rgba(255,255,255,0.7)"; g.beginPath(); g.roundRect(W / 2 - 120, H - 50, 240, 10, 5); g.fill();
    if (m === 1) { g.fillStyle = `rgba(0,0,0,${1 - cl(k * 3)})`; g.fillRect(0, 0, W, H); }
    return;
  }
  if (m === 2 || m === 3) {
    chatFrame(g, W, H, m === 2 ? "" : "");
    const full = m === 2 ? "Are you awake?" : (k < 0.5 ? "I miss y" : "Hey, are you");
    let typed: string;
    if (m === 2) typed = full.slice(0, Math.round(full.length * cl(k * 1.6)));
    else { const kk = (k % 0.5) * 2; const n = Math.round(full.length * (kk < 0.55 ? kk / 0.55 : 1 - (kk - 0.55) / 0.45)); typed = full.slice(0, Math.max(0, n)); }
    g.fillStyle = "#e8ecf6"; g.font = `44px ${SANS}`; g.textAlign = "left"; g.fillText(typed, 80, H - 95);
    if (Math.floor(k * 30) % 2 === 0 || m === 3) { const tw = g.measureText(typed).width; g.fillStyle = CY; g.fillRect(84 + tw, H - 122, 4, 54); }
    // the send button, never pressed
    g.fillStyle = typed.length ? "#3a6ad8" : "#2a3050"; g.beginPath(); g.arc(W - 90, H - 95, 44, 0, 7); g.fill();
    g.fillStyle = "#ffffff"; g.beginPath(); g.moveTo(W - 108, H - 95); g.lineTo(W - 72, H - 95); g.lineTo(W - 90, H - 120); g.closePath(); g.fill(); g.fillRect(W - 94, H - 100, 8, 28);
    if (m === 2 && k > 0.7) {
      const o = cl((k - 0.7) * 6);
      g.globalAlpha = o; g.fillStyle = "#8f9ab8"; g.font = `500 34px ${SANS}`; g.textAlign = "center"; g.fillText("Draft · not sent", W / 2, H - 230); g.globalAlpha = 1;
    }
    return;
  }
  if (m === 4) {
    g.fillStyle = "#000"; g.fillRect(0, 0, W, H);
    const o = 0.5 + 0.5 * Math.cos(k * Math.PI * 6);
    g.globalAlpha = o * (1 - cl((k - 0.8) * 5)); g.strokeStyle = "#e05050"; g.lineWidth = 10; g.strokeRect(W / 2 - 120, H / 2 - 60, 240, 120); g.fillStyle = "#e05050"; g.fillRect(W / 2 + 124, H / 2 - 22, 16, 44); g.fillRect(W / 2 - 108, H / 2 - 48, 20, 96); g.globalAlpha = 1;
    return;
  }
  if (m === 5) {
    chatFrame(g, W, H, "");
    bubble(g, 70, H * 0.45, 230, 120, false, "#2a3058");
    for (let i = 0; i < 3; i++) { const b = 0.5 + 0.5 * Math.sin(k * 40 - i * 1.2); g.fillStyle = `rgba(232,236,246,${0.35 + 0.6 * b})`; g.beginPath(); g.arc(130 + i * 55, H * 0.45 + 60 - b * 8, 17, 0, 7); g.fill(); }
  }
};

// ------------------------------------------------------------------ the research wall
const title = (g: G, W: number, t: string, sub = "") => {
  g.fillStyle = "#e8ecf6"; g.font = `52px ${ANTON}, ${SANS}`; g.textAlign = "left"; g.textBaseline = "alphabetic"; g.fillText(t, 70, 110);
  if (sub) { g.fillStyle = "#8f9ab8"; g.font = `30px ${SANS}`; g.fillText(sub, 72, 156); }
  g.fillStyle = "rgba(255,255,255,0.15)"; g.fillRect(70, 180, W - 140, 3);
};
const pRect = (g: G, x: number, y: number, w: number, h: number, col: string) => { g.fillStyle = col; g.beginPath(); g.roundRect(x, y, w, h, Math.min(w, h) * 0.16); g.fill(); };
export const wall4Draw = (g: G, v: number, W: number, H: number) => {
  const p = Math.floor(v + 1e-6), k = v - p;
  g.fillStyle = "#0c1226"; g.fillRect(0, 0, W, H);
  const vg = g.createRadialGradient(W / 2, H / 2, 100, W / 2, H / 2, W * 0.7); vg.addColorStop(0, "rgba(40,60,120,0.35)"); vg.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  g.textBaseline = "alphabetic";
  if (p === 0) {
    title(g, W, "ONLINE, ON A PHONE", "2025 · average time a day · worldwide");
    // a 24-hour day as a ring; the phone's share fills in cyan
    const cx = W / 2, cy = 560, R = 270, share = (3 + 46 / 60) / 24 * cl(k * 1.6);
    g.strokeStyle = "rgba(255,255,255,0.12)"; g.lineWidth = 60; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke();
    g.strokeStyle = CY; g.shadowColor = CY; g.shadowBlur = 24; g.beginPath(); g.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + share * Math.PI * 2); g.stroke(); g.shadowBlur = 0;
    const hrs = (3 + 46 / 60) * cl(k * 1.6), hh = Math.floor(hrs), mm = Math.floor((hrs - hh) * 60);
    g.fillStyle = "#e8ecf6"; g.textAlign = "center"; g.font = `150px ${ANTON}, ${SANS}`; g.fillText(`${hh}H ${String(mm).padStart(2, "0")}M`, cx, cy + 50);
    g.fillStyle = "#8f9ab8"; g.font = `34px ${SANS}`; g.fillText("of every 24 hours", cx, cy + 110);
  } else if (p === 1) {
    title(g, W, "PHANTOM VIBRATIONS", "2012 · 290 students · \"Have you felt your phone vibrate when it hadn't?\"");
    const n = Math.floor(100 * cl(k * 1.4));
    for (let i = 0; i < 100; i++) {
      const x = 360 + (i % 20) * 46, y = 280 + Math.floor(i / 20) * 70, on = i < n && i < 89, mark = i < n;
      g.fillStyle = mark ? (on ? CY : "#c9b48a") : "rgba(255,255,255,0.1)"; if (on) { g.shadowColor = CY; g.shadowBlur = 14; }
      pRect(g, x, y, 26, 52, g.fillStyle as string); g.shadowBlur = 0;
    }
    if (k > 0.72) { g.globalAlpha = cl((k - 0.72) * 5); g.fillStyle = CY; g.font = `90px ${ANTON}, ${SANS}`; g.textAlign = "center"; g.fillText("89 OUT OF 100", W / 2, 760); g.fillStyle = "#b8c0d8"; g.font = `34px ${SANS}`; g.fillText("said yes", W / 2, 815); g.globalAlpha = 1; }
  } else if (p === 2) {
    title(g, W, "PHONES ON EARTH", "2022 · WEEE Forum");
    const kk = cl(k * 1.5);
    g.fillStyle = "#e8ecf6"; g.textAlign = "left"; g.font = `120px ${ANTON}, ${SANS}`; g.fillText(`${(16 * cl(k * 3)).toFixed(0)} BILLION`, 110, 360);
    g.fillStyle = "#8f9ab8"; g.font = `34px ${SANS}`; g.fillText("phones in the world", 116, 410);
    g.fillStyle = GD; g.font = `90px ${ANTON}, ${SANS}`; g.fillText(`${(5.3 * cl(k * 3 - 0.6)).toFixed(1)} BILLION`, 110, 600);
    g.fillStyle = "#c9b48a"; g.font = `34px ${SANS}`; g.fillText("stopped being used that year", 116, 650);
    // where they went: a drawer that fills up
    const dx = 1000, dy = 300, dw = 480, dh = 420;
    g.strokeStyle = "#c9b48a"; g.lineWidth = 8; g.strokeRect(dx, dy, dw, dh);
    g.fillStyle = "#c9b48a"; g.fillRect(dx + dw / 2 - 50, dy + dh + 14, 100, 16);
    const r = rng(4), cnt = Math.floor(40 * cl(k * 2 - 0.5));
    for (let i = 0; i < cnt; i++) { const x = dx + 20 + (i % 8) * 56 + (r() - 0.5) * 10, y = dy + dh - 70 - Math.floor(i / 8) * 64; g.save(); g.translate(x + 20, y + 30); g.rotate((r() - 0.5) * 0.6); pRect(g, -18, -30, 36, 60, "#2a3050"); g.fillStyle = "#151a30"; g.fillRect(-14, -24, 28, 46); g.restore(); }
    if (k > 0.75) { g.globalAlpha = cl((k - 0.75) * 5); g.fillStyle = GD; g.font = `56px ${ANTON}, ${SANS}`; g.textAlign = "center"; g.fillText("MOST WENT INTO DRAWERS", dx + dw / 2, dy - 30); g.globalAlpha = 1; }
  } else if (p === 3) {
    title(g, W, "THE FIRST TEXT MESSAGE", "3 December 1992 · sent from a computer to a phone");
    const o = cl(k * 3);
    g.globalAlpha = o; bubble(g, 360, 330, 880, 170, true, "#2a6a4a");
    g.fillStyle = "#e8ffe8"; g.font = `90px ${ANTON}, ${SANS}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("MERRY CHRISTMAS", 800, 418); g.globalAlpha = 1; g.textBaseline = "alphabetic";
    if (k > 0.45) {
      const o2 = cl((k - 0.45) * 4);
      g.globalAlpha = o2; g.strokeStyle = "rgba(255,255,255,0.25)"; g.setLineDash([18, 14]); g.lineWidth = 5; g.beginPath(); g.roundRect(260, 580, 640, 150, 40); g.stroke(); g.setLineDash([]);
      g.fillStyle = "#8f9ab8"; g.font = `70px ${ANTON}, ${SANS}`; g.textAlign = "center"; g.fillText("NO REPLY", 580, 680); g.globalAlpha = 1;
    }
  } else if (p === 4) {
    title(g, W, "COLLIER'S MAGAZINE, 1926", "an interview with the inventor Nikola Tesla");
    g.fillStyle = "#f4efe2"; g.fillRect(260, 240, 1080, 560);
    g.fillStyle = "#2a2232"; g.font = `italic 56px ${SERIF}`; g.textAlign = "center";
    const q = ["\"... a man will be able", "to carry one", "in his vest pocket.\""], n = Math.floor(q.join("").length * cl(k * 1.8));
    let used = 0; q.forEach((l, i) => { const take = Math.max(0, Math.min(l.length, n - used)); used += l.length; g.fillText(l.slice(0, take), 800, 400 + i * 100); });
    if (k > 0.6) { g.globalAlpha = cl((k - 0.6) * 4); g.fillStyle = GD; g.font = `48px ${ANTON}, ${SANS}`; g.fillText("SEE AND HEAR EACH OTHER, THOUSANDS OF MILES APART", 800, 740); g.globalAlpha = 1; }
  } else if (p === 5) {
    title(g, W, "JUST THINK", "2014 · Science · alone in a room, up to 15 minutes, nothing but your thoughts");
    // a timer and one button
    const secs = Math.floor(15 * 60 * (1 - cl(k * 1.3)));
    g.fillStyle = "#e8ecf6"; g.font = `150px ${ANTON}, ${SANS}`; g.textAlign = "center"; g.fillText(`${String(Math.floor(secs / 60)).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}`, 470, 470);
    const pr = k > 0.35 && k < 0.6 && Math.floor(k * 40) % 3 === 0;
    g.fillStyle = "#3a1a1a"; g.beginPath(); g.arc(470, 650, 110, 0, 7); g.fill(); g.fillStyle = pr ? "#ff5a4a" : "#c03a30"; g.beginPath(); g.arc(470, pr ? 662 : 640, 86, 0, 7); g.fill();
    g.fillStyle = "#b8c0d8"; g.font = `30px ${SANS}`; g.fillText("a small electric shock", 470, 810);
    // two bars: men, women
    const kb = cl(k * 2 - 0.9);
    const bars: [string, number][] = [["MEN", 2 / 3], ["WOMEN", 1 / 4]];
    bars.forEach(([n, f], i) => { const x = 960 + i * 300; g.fillStyle = "rgba(255,255,255,0.1)"; g.fillRect(x, 250, 180, 500); g.fillStyle = i === 0 ? CY : GD; g.fillRect(x, 750 - 500 * f * kb, 180, 500 * f * kb);
      g.fillStyle = "#e8ecf6"; g.font = `44px ${ANTON}, ${SANS}`; g.fillText(n, x + 90, 810); if (kb > 0.9) { g.font = `64px ${ANTON}, ${SANS}`; g.fillText(i === 0 ? "2 IN 3" : "1 IN 4", x + 90, 740 - 500 * f - 20); } });
    if (k > 0.82) { g.globalAlpha = cl((k - 0.82) * 6); g.fillStyle = "#8f9ab8"; g.font = `30px ${SANS}`; g.fillText("pressed it, after saying they would pay to avoid it", 1260, 870); g.globalAlpha = 1; }
  }
};

// ------------------------------------------------------------------ small textures
const woodTex = (base = "#4a3020", seed = 3) => canvasTex(512, 512, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  const r = rng(seed);
  for (let i = 0; i < 90; i++) { g.strokeStyle = `rgba(${r() < 0.5 ? "20,10,4" : "190,140,80"},${0.05 + r() * 0.08})`; g.lineWidth = 1 + r() * 4; g.beginPath(); const y = r() * 512; g.moveTo(0, y); g.bezierCurveTo(170, y + (r() - 0.5) * 40, 340, y + (r() - 0.5) * 40, 512, y + (r() - 0.5) * 20); g.stroke(); }
});
const labelTex = () => canvasTex(900, 420, (g) => {
  g.fillStyle = PAPER; g.fillRect(0, 0, 900, 420);
  g.strokeStyle = "#b08a40"; g.lineWidth = 8; g.strokeRect(14, 14, 872, 392);
  g.fillStyle = INKC; g.textAlign = "left"; g.textBaseline = "alphabetic";
  g.font = `64px ${ANTON}, ${SANS}`; g.fillText("MOBILE PHONE", 50, 100);
  g.font = `italic 34px ${SERIF}`; g.fillStyle = "#6a5a40"; g.fillText("c. 2025 · found in a drawer, 2131", 52, 150);
  g.fillStyle = INKC; g.font = `30px ${SERIF}`;
  ["Its owner held it about four hours a day.", "The first text message, 3 December 1992:", "\"Merry Christmas.\" It never got a reply.", "One message inside was never sent."].forEach((l, i) => g.fillText(l, 52, 215 + i * 48));
});
const handprintTex = () => canvasTex(256, 256, (g) => {
  g.fillStyle = "rgba(255,255,255,0)"; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "rgba(255,255,255,0.55)";
  g.beginPath(); g.ellipse(128, 160, 52, 58, 0, 0, 7); g.fill();
  [[-44, -40, -0.4], [-18, -78, -0.12], [12, -84, 0.05], [40, -70, 0.2], [70, -10, 0.9]].forEach(([dx, dy, a]) => { g.save(); g.translate(128 + dx, 160 + dy); g.rotate(a); g.beginPath(); g.ellipse(0, 0, 13, 32, 0, 0, 7); g.fill(); g.restore(); });
});

// ------------------------------------------------------------------ the episode-4 layer
const PW = 0.072, PH = 0.152, PT = 0.008;   // the phone, metres
export class Ep4 {
  // drawer
  screen!: DynTex; phone = new THREE.Group(); scrLight!: THREE.PointLight; scrGlow!: THREE.Mesh; crack!: THREE.Mesh; crackLight!: THREE.SpotLight; dust!: THREE.Points;
  // the table at night (x 10)
  tPhone = new THREE.Group(); tLeak!: THREE.Mesh; tLight!: THREE.PointLight; tHand!: THREE.Mesh; tRings: THREE.Mesh[] = [];
  // vitrine
  vScreen!: DynTex; vPhone = new THREE.Group(); elian!: Actor; kids: Actor[] = []; vHalo!: THREE.Mesh; print!: THREE.Mesh;
  // wall4
  board!: DynTex; researcher!: Actor;

  constructor(private w: World) {
    this.drawer(); this.table(); this.vitrine(); this.wall();
    w.hooks.push((st, cam, f) => this.update(st, cam, f));
  }

  /** a generic phone lying face up in its own group; returns the screen mesh */
  private makePhone(parent: THREE.Group, tex: THREE.Texture | null) {
    const body = new THREE.MeshStandardMaterial({ color: "#20232a", metalness: 0.6, roughness: 0.35 });
    parent.add(mesh(new THREE.BoxGeometry(PW, PT, PH), body, 0, PT / 2, 0));
    // rounded look: thin rails
    const rail = new THREE.MeshStandardMaterial({ color: "#5a5e68", metalness: 0.9, roughness: 0.25 });
    for (const sx of [-1, 1]) parent.add(mesh(new THREE.BoxGeometry(0.0016, PT * 0.9, PH - 0.006), rail, sx * (PW / 2), PT / 2, 0));
    for (const sz of [-1, 1]) parent.add(mesh(new THREE.BoxGeometry(PW - 0.006, PT * 0.9, 0.0016), rail, 0, PT / 2, sz * (PH / 2)));
    parent.add(mesh(new THREE.BoxGeometry(0.0012, 0.0016, 0.022), rail, PW / 2 + 0.0008, PT * 0.6, -0.03));
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(PW - 0.005, PH - 0.006), tex ? new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }) : new THREE.MeshStandardMaterial({ color: "#050608", metalness: 0.2, roughness: 0.08 }));
    scr.rotation.x = -Math.PI / 2; scr.position.y = PT + 0.0002; scr.layers.set(NOINK); parent.add(scr);
    // camera bump on the back
    parent.add(mesh(new THREE.BoxGeometry(0.024, 0.0016, 0.03), body, -0.016, -0.0008, -0.05));
    return scr;
  }

  private drawer() {
    const R = this.w.sets.drawer;
    // a dark room under the drawer so wide shots fall to black
    const floor = mesh(new THREE.PlaneGeometry(8, 8), toon("#0a0a0e"), 0, -0.4, 0); floor.rotation.x = -Math.PI / 2; R.add(floor);
    // the drawer box: 0.62 x 0.46, sides 0.13 high
    const bottom = mesh(new THREE.PlaneGeometry(0.62, 0.46), toon("#ffffff", woodTex("#24160e", 5)), 0, 0, 0); bottom.rotation.x = -Math.PI / 2; bottom.castShadow = false; bottom.receiveShadow = true; R.add(bottom);
    const side = toon("#ffffff", woodTex("#2e1e14", 9));
    for (const sx of [-1, 1]) R.add(mesh(new THREE.BoxGeometry(0.018, 0.13, 0.46), side, sx * 0.319, 0.065, 0));
    R.add(mesh(new THREE.BoxGeometry(0.656, 0.13, 0.018), side, 0, 0.065, -0.239));
    R.add(mesh(new THREE.BoxGeometry(0.656, 0.15, 0.022), toon("#ffffff", woodTex("#4a3020", 11)), 0, 0.075, 0.241));
    // a faint cold fill, so the wood reads in the dark
    const fill = new THREE.PointLight("#7a8cc8", 0.08, 1.6, 2); fill.position.set(-0.25, 0.5, 0.35); R.add(fill);
    // the phone, face up, a little crooked
    this.screen = new DynTex(540, 1140, phoneDraw, 1 / 400);
    this.makePhone(this.phone, this.screen.t);
    this.phone.position.set(0.03, 0.0005, 0.02); this.phone.rotation.y = 0.18; R.add(this.phone);
    this.scrGlow = softPlane(0.32, 0.32, radialTex("rgba(190,215,255,0.8)", "rgba(120,160,255,0)"), "#ffffff", 0); this.scrGlow.rotation.x = -Math.PI / 2; this.scrGlow.position.set(0.03, 0.0004, 0.02); this.scrGlow.renderOrder = -1; R.add(this.scrGlow);
    this.scrLight = new THREE.PointLight("#c8dcff", 0, 0.9, 2); this.scrLight.position.set(0.03, 0.06, 0.02); R.add(this.scrLight);
    // the charger that fits nothing: a brick and a curling cable
    const white = toon("#d8d6d0");
    R.add(mesh(new THREE.BoxGeometry(0.04, 0.03, 0.045), white, -0.2, 0.015, -0.12));
    const pts: THREE.Vector3[] = []; for (let i = 0; i <= 40; i++) { const u = i / 40; pts.push(new THREE.Vector3(-0.2 + Math.sin(u * 9) * 0.07 + u * 0.12, 0.004, -0.1 + u * 0.26 + Math.cos(u * 7) * 0.03)); }
    const cable = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.0022, 6, false), white); R.add(cable);
    // three keys that open nothing
    const brass = new THREE.MeshStandardMaterial({ color: "#b8913e", metalness: 0.85, roughness: 0.35 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.0016, 8, 30), brass); ring.rotation.x = Math.PI / 2; ring.position.set(0.19, 0.002, -0.1); R.add(ring);
    [0.4, 1.3, 2.4].forEach((a, i) => {
      const k = new THREE.Group(); k.position.set(0.19 + Math.cos(a) * 0.018, 0.003 + i * 0.0015, -0.1 + Math.sin(a) * 0.018); k.rotation.y = -a; R.add(k);
      k.add(mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.0022, 20), brass, 0.012, 0, 0));
      k.add(mesh(new THREE.BoxGeometry(0.04, 0.0018, 0.0055), brass, 0.04, 0, 0));
      for (let t = 0; t < 4; t++) k.add(mesh(new THREE.BoxGeometry(0.004, 0.0018, 0.003 + (t % 2) * 0.002), brass, 0.03 + t * 0.006, 0, 0.004));
    });
    // a coin and a paper clip
    R.add(mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.002, 24), new THREE.MeshStandardMaterial({ color: "#c0c0b8", metalness: 0.9, roughness: 0.3 }), -0.1, 0.001, 0.16));
    const clip = new THREE.Mesh(new THREE.TorusGeometry(0.008, 0.0008, 6, 20), new THREE.MeshStandardMaterial({ color: "#a0a4aa", metalness: 0.9 })); clip.rotation.x = Math.PI / 2; clip.scale.set(1, 2.2, 1); clip.position.set(0.22, 0.001, 0.15); R.add(clip);
    // the crack of light when the drawer is opened (2131)
    this.crack = softPlane(0.7, 0.09, radialTex("rgba(255,225,170,0.95)", "rgba(255,190,110,0)"), "#ffffff", 0); this.crack.position.set(0, 0.19, 0.24); R.add(this.crack);
    this.crackLight = new THREE.SpotLight("#ffd8a0", 0, 3, 0.7, 0.6, 1.2); this.crackLight.position.set(0, 0.9, 0.9); this.crackLight.target.position.set(0, 0, 0); R.add(this.crackLight, this.crackLight.target);
    // dust in the screen light
    const dp: number[] = []; const rd = rng(8); for (let i = 0; i < 260; i++) dp.push((rd() - 0.5) * 0.5, rd() * 0.16, (rd() - 0.5) * 0.4);
    const dg = new THREE.BufferGeometry(); dg.setAttribute("position", new THREE.Float32BufferAttribute(dp, 3));
    this.dust = new THREE.Points(dg, new THREE.PointsMaterial({ size: 0.0025, map: radialTex("rgba(230,240,255,1)", "rgba(200,220,255,0)"), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.6 }));
    this.dust.layers.set(NOINK); R.add(this.dust);
  }

  /** the 2020s: a table at night, a phone lying face down. Everything at x 10. */
  private table() {
    const R = this.w.sets.drawer, T = new THREE.Group(); T.position.set(10, 0, 0); R.add(T);
    const top = mesh(new THREE.BoxGeometry(1.4, 0.04, 0.9), toon("#ffffff", woodTex("#4a3424", 14)), 0, 0.73, 0); top.castShadow = false; top.receiveShadow = true; T.add(top);
    for (const [x, z] of [[-0.62, -0.38], [0.62, -0.38], [-0.62, 0.38], [0.62, 0.38]]) T.add(mesh(new THREE.BoxGeometry(0.05, 0.72, 0.05), toon("#3a2818"), x, 0.36, z));
    // a mug and a glass of water, a lamp off in the back
    T.add(mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.1, 24), toon("#c8735a"), 0.3, 0.8, -0.15));
    T.add(mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.11, 24), new THREE.MeshStandardMaterial({ color: "#cfe4ff", transparent: true, opacity: 0.25, roughness: 0.05 }), -0.35, 0.805, -0.2));
    const wall = mesh(new THREE.PlaneGeometry(6, 3), toon("#141a2e"), 0, 1.5, -0.8); T.add(wall);
    const win = softPlane(0.9, 1.2, radialTex("rgba(120,150,230,0.5)", "rgba(60,80,160,0)"), "#ffffff", 0.7); win.position.set(-0.9, 1.5, -0.78); T.add(win);
    // the phone, face DOWN (its back up); the cold glow leaks out round its edges when it lights
    this.makePhone(this.tPhone, null);
    this.tPhone.rotation.z = Math.PI; this.tPhone.position.set(0, 0.75 + PT, 0.05); this.tPhone.rotation.y = -0.25; T.add(this.tPhone);
    this.tLeak = softPlane(0.3, 0.38, radialTex("rgba(170,205,255,0.9)", "rgba(120,160,255,0)"), "#ffffff", 0); this.tLeak.rotation.x = -Math.PI / 2; this.tLeak.position.set(0, 0.7515, 0.05); T.add(this.tLeak);
    this.tLight = new THREE.PointLight("#b8d4ff", 0, 0.8, 2); this.tLight.position.set(0, 0.76, 0.05); T.add(this.tLight);
    // vibration ripples on the table top
    for (let i = 0; i < 3; i++) { const r = new THREE.Mesh(new THREE.RingGeometry(0.1, 0.104, 48), new THREE.MeshBasicMaterial({ color: "#bfe8ff", transparent: true, opacity: 0, depthWrite: false })); r.rotation.x = -Math.PI / 2; r.position.set(0, 0.752, 0.05); r.layers.set(NOINK); T.add(r); this.tRings.push(r); }
    // a hand that reaches for it (card from above)
    const ht = cardTexture((g) => drawHandTop(g, 1, "#3e5a7a"));
    this.tHand = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.34), new THREE.MeshBasicMaterial({ map: ht, alphaTest: 0.5 })); this.tHand.rotation.x = -Math.PI / 2; this.tHand.layers.set(NOINK); T.add(this.tHand);
    const lamp = new THREE.PointLight("#8aa0ff", 0.6, 4, 2); lamp.position.set(-0.9, 1.6, 0.2); T.add(lamp);
  }

  private vitrine() {
    const R = this.w.sets.vitrine;
    const floor = mesh(new THREE.PlaneGeometry(40, 30), toon("#e6d6b4")); floor.rotation.x = -Math.PI / 2; floor.castShadow = false; floor.receiveShadow = true; R.add(floor);
    R.add(mesh(new THREE.PlaneGeometry(40, 10), toon("#efe2c6"), 0, 5, -6));
    // tall windows' light on the back wall
    for (let i = -3; i <= 3; i++) { const wn = mesh(new THREE.PlaneGeometry(1.2, 4.2), glow(1.6, 1.42, 1.15), i * 3, 3.2, -5.98); R.add(wn); }
    this.vHalo = softPlane(16, 9, radialTex("rgba(255,226,170,0.55)", "rgba(255,200,120,0)"), "#ffffff", 0.6); this.vHalo.position.set(0, 3.5, -5.5); R.add(this.vHalo);
    const ped = (x: number, z: number, h = 1.0) => { R.add(mesh(new THREE.BoxGeometry(0.55, h, 0.55), toon("#f4efe2"), x, h / 2, z)); R.add(mesh(new THREE.BoxGeometry(0.6, 0.04, 0.6), toon("#c9a35a"), x, h + 0.02, z)); };
    const glassM = new THREE.MeshStandardMaterial({ color: "#ffffff", transparent: true, opacity: 0.1, roughness: 0.05, metalness: 0, depthWrite: false });
    const caseAt = (x: number, z: number, h = 1.0) => {
      const c = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), glassM); c.position.set(x, h + 0.29, z); R.add(c);
      const edge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(0.5, 0.5, 0.5)), new THREE.LineBasicMaterial({ color: "#c9a35a" })); edge.position.copy(c.position); R.add(edge);
    };
    // the hero case at the origin
    ped(0, 0); caseAt(0, 0);
    this.vScreen = new DynTex(540, 1140, phoneDraw, 1 / 400);
    this.makePhone(this.vPhone, this.vScreen.t);
    this.vPhone.rotation.x = Math.PI / 2 - 0.3; this.vPhone.position.set(0, 1.2, 0.02); this.vPhone.scale.setScalar(1.6); R.add(this.vPhone);
    R.add(mesh(new THREE.BoxGeometry(0.08, 0.1, 0.06), toon("#c9a35a"), 0, 1.09, -0.02));
    const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.196), new THREE.MeshToonMaterial({ map: labelTex() })); lab.position.set(0, 0.8, 0.277); lab.rotation.x = -0.15; R.add(lab);
    // a small child's handprint on the glass
    this.print = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.09), new THREE.MeshBasicMaterial({ map: handprintTex(), transparent: true, depthWrite: false, opacity: 0.8 }));
    this.print.position.set(-0.09, 1.22, 0.252); this.print.rotation.z = 0.2; this.print.layers.set(NOINK); R.add(this.print);
    const spot = new THREE.SpotLight("#fff0d8", 20, 6, 0.35, 0.5, 1.5); spot.position.set(0.6, 3.2, 1.2); spot.target = this.vPhone; R.add(spot);
    // other cases behind (other objects of the 2020s, out of focus)
    [[-2.2, -1.5], [2.2, -1.5], [-4.2, -3.4], [4.2, -3.4], [0, -3.6]].forEach(([x, z]) => { ped(x, z); caseAt(x, z); R.add(mesh(new THREE.BoxGeometry(0.16, 0.12, 0.1), toon(["#c8735a", "#4a6a8a", "#c9a35a"][Math.abs(x) % 3 | 0]), x, 1.1, z)); });
    // Elian and the children, from behind
    this.elian = new Actor(this.w.elianTex[0], 1.86, R, 0.9, 1.6);
    this.kids = [new Actor(this.w.kidTex[0][0], 1.12, R, -0.25, 0.75), new Actor(this.w.kidTex[1][0], 1.02, R, 0.28, 0.8)];
    this.w.actors.push(this.elian, ...this.kids);
  }

  private wall() {
    const R = this.w.sets.wall4;
    const floor = mesh(new THREE.PlaneGeometry(30, 20), toon("#3a3632")); floor.rotation.x = -Math.PI / 2; floor.castShadow = false; R.add(floor);
    R.add(mesh(new THREE.PlaneGeometry(14, 6), toon("#262833"), 0, 3, -2.2));
    this.board = new DynTex(1600, 900, wall4Draw, 1 / 240);
    R.add(mesh(new THREE.BoxGeometry(3.5, 2.0, 0.08), toon("#15151a"), 0, 1.9, -2.15));
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(3.36, 1.89), glow(1.0, 1.0, 1.0, this.board.t)); scr.position.set(0, 1.9, -2.1); scr.layers.set(NOINK); R.add(scr);
    R.add(mesh(new THREE.BoxGeometry(2.0, 0.06, 0.8), toon("#ffffff", woodTex("#5a4030", 8)), 0, 0.76, -0.6));
    for (const [lx, lz] of [[-0.9, -0.95], [0.9, -0.95], [-0.9, -0.25], [0.9, -0.25]]) R.add(mesh(new THREE.BoxGeometry(0.05, 0.76, 0.05), toon("#2a2a30"), lx, 0.38, lz));
    // a phone on the desk too, face down
    const p = new THREE.Group(); this.makePhone(p, null); p.rotation.z = Math.PI; p.position.set(0.5, 0.79 + PT, -0.45); p.scale.setScalar(1.2); R.add(p);
    const bulb = new THREE.PointLight("#ffd8a0", 2.5, 3, 2); bulb.position.set(0.6, 1.1, -0.7); R.add(bulb);
    this.researcher = new Actor(cardTexture((g) => drawSeatedBack(g, { top: "#5a4a7a", hair: "#2a1a10" })), 1.95, R, -0.3, 0.05, 0.0);
    this.researcher.blob.visible = false; this.w.actors.push(this.researcher);
  }

  update(st: Record<string, number>, cam: THREE.PerspectiveCamera, f: number) {
    const t = f / 30;
    // drawer
    const scr = st.scr ?? 0, lit = scr >= 1 ? (st.lit ?? 1) : 0;
    this.screen.set(scr);
    (this.scrGlow.material as THREE.MeshBasicMaterial).opacity = 0.3 * lit;
    this.scrLight.intensity = 0.3 * lit;
    const cr = st.crack ?? 0;
    (this.crack.material as THREE.MeshBasicMaterial).opacity = cr; this.crackLight.intensity = cr * 6;
    this.crack.lookAt(cam.position);
    const bz = st.buzz ?? 0, jit = bz > 0 ? Math.sin(t * 190) * 0.0012 * bz : 0;
    this.phone.position.x = 0.03 + jit; this.phone.rotation.y = 0.18 + jit * 3;
    this.dust.rotation.y = t * 0.02; this.dust.position.y = Math.sin(t * 0.3) * 0.005;
    // table
    const tb = st.tbuzz ?? 0, tj = tb > 0 ? Math.sin(t * 210) * 0.0016 * tb : 0;
    this.tPhone.position.x = tj; this.tPhone.rotation.y = -0.25 + tj * 4;
    const tl = st.tlit ?? 0;
    (this.tLeak.material as THREE.MeshBasicMaterial).opacity = 0.6 * tl; this.tLight.intensity = 0.4 * tl;
    this.tRings.forEach((r, i) => { const k = ((t * 2.2 + i / 3) % 1); r.scale.setScalar(0.6 + k * 1.6); (r.material as THREE.MeshBasicMaterial).opacity = tb * 0.5 * (1 - k); });
    const hr = st.hand ?? 0; this.tHand.visible = hr > 0.01;
    this.tHand.position.set(0.12 - 0.08 * hr, 0.76, 0.55 - 0.42 * hr); this.tHand.rotation.z = 0.5;
    // vitrine
    this.vScreen.set(st.vscr ?? 0);
    this.elian.card.visible = this.elian.blob.visible = st.vElian !== undefined;
    if (st.vElian !== undefined) { this.elian.card.position.x = this.elian.blob.position.x = st.vElian; this.elian.card.position.z = this.elian.blob.position.z = st.vElianZ ?? 1.6; setMap(this.elian.card, this.w.elianTex[st.vWalk !== undefined ? Math.floor(st.vWalk * 4) % 4 : 0]); }
    this.kids.forEach((k, i) => { const on = (st.vKids ?? 0) > i; k.card.visible = k.blob.visible = on; if (on) setMap(k.card, this.w.kidTex[i][st.vUp ? 1 : 0]); });
    (this.print.material as THREE.MeshBasicMaterial).opacity = 0.8 * (st.print ?? 1);
    this.vHalo.lookAt(cam.position);
    // wall4
    this.board.set(st.panel ?? 0);
    this.researcher.card.visible = !!st.researcher;
  }
}
