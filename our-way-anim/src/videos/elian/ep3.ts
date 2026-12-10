// Episode 3, "The One Thing We Couldn't Replace" (long, landscape). New places:
//  cabinet: a wall of archive drawers in 2140. ART and CARE open and get a cyan REPLACED stamp; the last drawer has
//           no label, glows gold and holds only a wristwatch. A big copy of the watch stands nearby for macro shots.
//  ward:    a hospital waiting room in the 2020s, seen from behind the chairs: a friend sits with someone who hurts.
//           Cyan machine threads fill the room; one gold thread runs from the friend's wrist. A bed with an empty chair.
//  study:   the research wall (2013 Oxford list, 2023 doctors vs chatbot, 2025 same words, 2004 same poem, the
//           question of cost) as panels on one big screen; and a kitchen table seen from above with a grandmother's
//           recipe card being written by hand.
import * as THREE from "three";
import { World, toon, glow, mesh, softPlane, radialTex, Actor, setMap } from "./world";
import { cardTexture } from "../buddha/figures";
import { NOINK } from "../buddha/ink";
import { DynTex, rng, SANS, SERIF } from "./paint";
import { Thread, CYAN, canvasTex } from "./milk";
import { fillInk, shade, drawSeatedBack, drawHandTop } from "./figures";

type G = CanvasRenderingContext2D;
type V3 = [number, number, number];
const GOLDC: V3 = [1.9, 1.05, 0.3];
const cl = (x: number) => Math.max(0, Math.min(1, x));
const goldThread = (parent: THREE.Object3D, pts: V3[], r = 0.03, segs = 160, head = 0.3) => {
  const t = new Thread(parent, pts, r, GOLDC, segs, head);
  (t.head.material as THREE.MeshBasicMaterial).map = radialTex("rgba(255,220,150,0.95)", "rgba(255,170,60,0)");
  return t;
};
const ANTON = "AntonOurWay";
const CY = "#6eebff", GD = "#f2cf7a", NAVY = "#1c2650", PAPER = "#f6efdf", INKC = "#2a2232";

// ------------------------------------------------------------------ textures
const plate = (text: string, w = 384, h = 120, bg = "#c9a35a", fg = "#2a1d0c") => canvasTex(w, h, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#e8c97a"); gr.addColorStop(0.5, bg); gr.addColorStop(1, "#8a6a30");
  g.fillStyle = gr; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 14); g.fill();
  g.strokeStyle = "rgba(60,40,10,0.7)"; g.lineWidth = 5; g.stroke();
  for (const x of [22, w - 22]) { g.fillStyle = "#5a4218"; g.beginPath(); g.arc(x, h / 2, 6, 0, 7); g.fill(); }
  if (text) { g.fillStyle = fg; g.font = `bold ${Math.round(h * 0.5)}px ${SERIF}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, w / 2, h / 2 + 3); }
});
const woodTex = (base = "#6a4428", seed = 3) => canvasTex(512, 512, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  const r = rng(seed);
  for (let i = 0; i < 90; i++) { g.strokeStyle = `rgba(${r() < 0.5 ? "30,15,5" : "200,150,90"},${0.05 + r() * 0.08})`; g.lineWidth = 1 + r() * 4; g.beginPath(); const y = r() * 512; g.moveTo(0, y); g.bezierCurveTo(170, y + (r() - 0.5) * 40, 340, y + (r() - 0.5) * 40, 512, y + (r() - 0.5) * 20); g.stroke(); }
});
const stampTex = () => canvasTex(640, 220, (g) => {
  g.strokeStyle = CY; g.lineWidth = 14; g.beginPath(); g.roundRect(14, 14, 612, 192, 26); g.stroke();
  g.lineWidth = 4; g.beginPath(); g.roundRect(34, 34, 572, 152, 18); g.stroke();
  g.fillStyle = CY; g.font = `bold 118px ${ANTON}, ${SANS}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("REPLACED", 320, 116);
  // worn ink
  const r = rng(11); g.globalCompositeOperation = "destination-out";
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(0,0,0,${0.3 + r() * 0.6})`; g.beginPath(); g.arc(r() * 640, r() * 220, 1 + r() * 4, 0, 7); g.fill(); }
});
const velvetTex = () => canvasTex(256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 10, 128, 128, 180); gr.addColorStop(0, "#5a1626"); gr.addColorStop(1, "#24060e");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});

/** The watch dial. v = seconds since start; hands at 10:09 plus the running seconds (one tick per second). */
const dialDraw = (g: G, v: number, W: number, H: number) => {
  const cx = W / 2, cy = H / 2, R = W * 0.47, s = Math.floor(v);
  const gr = g.createRadialGradient(cx - R * 0.3, cy - R * 0.3, R * 0.1, cx, cy, R);
  gr.addColorStop(0, "#fbf4e2"); gr.addColorStop(1, "#e2d2ae");
  g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill();
  g.strokeStyle = "#b08a40"; g.lineWidth = W * 0.012; g.stroke();
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2, big = i % 5 === 0, r0 = R * (big ? 0.8 : 0.88), r1 = R * 0.94;
    g.strokeStyle = big ? "#3a2a12" : "#7a6a50"; g.lineWidth = big ? W * 0.014 : W * 0.004;
    g.beginPath(); g.moveTo(cx + Math.sin(a) * r0, cy - Math.cos(a) * r0); g.lineTo(cx + Math.sin(a) * r1, cy - Math.cos(a) * r1); g.stroke();
  }
  g.fillStyle = "#3a2a12"; g.font = `${Math.round(W * 0.09)}px ${SERIF}`; g.textAlign = "center"; g.textBaseline = "middle";
  [["XII", 0], ["III", 3], ["VI", 6], ["IX", 9]].forEach(([n, h]) => { const a = ((h as number) / 12) * Math.PI * 2; g.fillText(n as string, cx + Math.sin(a) * R * 0.64, cy - Math.cos(a) * R * 0.64); });
  g.font = `italic ${Math.round(W * 0.035)}px ${SERIF}`; g.fillStyle = "#6a5a40"; g.fillText("ARCHIVE · 2026", cx, cy + R * 0.32);
  const hand = (a: number, len: number, w: number, col: string, back = 0.12) => {
    g.save(); g.translate(cx, cy); g.rotate(a); g.fillStyle = col;
    g.beginPath(); g.moveTo(-w / 2, R * back); g.lineTo(-w * 0.3, -len); g.lineTo(0, -len - w); g.lineTo(w * 0.3, -len); g.lineTo(w / 2, R * back); g.closePath(); g.fill(); g.restore();
  };
  const sec = s % 60, min = 9 + s / 60, hr = 10 + min / 60;
  hand((hr / 12) * Math.PI * 2, R * 0.48, W * 0.035, "#2a1d0c");
  hand((min / 60) * Math.PI * 2, R * 0.72, W * 0.025, "#2a1d0c");
  hand((sec / 60) * Math.PI * 2, R * 0.85, W * 0.008, "#b8862a", 0.22);
  g.fillStyle = "#b8862a"; g.beginPath(); g.arc(cx, cy, W * 0.022, 0, 7); g.fill();
};

/** The research wall. v = panel + progress (0..0.999). */
const bar = (g: G, x: number, y: number, w: number, h: number, k: number, col: string) => { g.fillStyle = "rgba(255,255,255,0.08)"; g.fillRect(x, y, w, h); g.fillStyle = col; g.fillRect(x, y, w * cl(k), h); };
const title = (g: G, W: number, t: string, sub = "") => {
  g.fillStyle = "#e8ecf6"; g.font = `52px ${ANTON}, ${SANS}`; g.textAlign = "left"; g.textBaseline = "alphabetic"; g.fillText(t, 70, 110);
  if (sub) { g.fillStyle = "#8f9ab8"; g.font = `30px ${SANS}`; g.fillText(sub, 72, 156); }
  g.fillStyle = "rgba(255,255,255,0.15)"; g.fillRect(70, 180, W - 140, 3);
};
const card = (g: G, x: number, y: number, w: number, h: number, lines: string[], head: string, col: string, k = 1) => {
  g.fillStyle = "#f4f1e8"; g.beginPath(); g.roundRect(x, y, w, h, 22); g.fill();
  g.fillStyle = col; g.beginPath(); g.roundRect(x, y, w, 70, [22, 22, 0, 0]); g.fill();
  g.fillStyle = "#0d1020"; g.font = `40px ${ANTON}, ${SANS}`; g.textAlign = "center"; g.fillText(head, x + w / 2, y + 50);
  g.fillStyle = INKC; g.font = `34px ${SERIF}`; g.textAlign = "left";
  const n = Math.floor(lines.length * cl(k) + 0.999);
  lines.slice(0, n).forEach((l, i) => g.fillText(l, x + 36, y + 130 + i * 50));
};
const JOBS: [string, number, boolean][] = [
  ["TELEMARKETERS", 0.99, false], ["CASHIERS", 0.97, false], ["ACCOUNTANTS", 0.94, false], ["TAXI DRIVERS", 0.89, false],
  ["COOKS", 0.81, false], ["NURSES", 0.009, true], ["SOCIAL WORKERS", 0.003, true], ["THERAPISTS", 0.003, true],
];
const MSG = ["I'm so sorry.", "That sounds really hard.", "I'm here with you."];
const POEM = ["The light leaves slowly", "the way you did,", "a little at a time."];
export const studyDraw = (g: G, v: number, W: number, H: number) => {
  const p = Math.floor(v + 1e-6), k = v - p;
  g.fillStyle = "#0c1226"; g.fillRect(0, 0, W, H);
  const vg = g.createRadialGradient(W / 2, H / 2, 100, W / 2, H / 2, W * 0.7); vg.addColorStop(0, "rgba(40,60,120,0.35)"); vg.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  g.textBaseline = "alphabetic";
  if (p === 0) {
    // the machine makes all three: a painting, a score, a poem
    title(g, W, "MADE BY A MACHINE", "2026");
    const cols = [[90, "PAINT"], [585, "MUSIC"], [1080, "POEM"]] as [number, string][];
    cols.forEach(([x, n], i) => {
      const kk = cl(k * 3 - i);
      g.fillStyle = "#f4f1e8"; g.fillRect(x, 230, 430, 560);
      g.fillStyle = "#8f9ab8"; g.font = `28px ${SANS}`; g.textAlign = "left"; g.fillText(n, x, 830);
      g.save(); g.beginPath(); g.rect(x, 230, 430, 560); g.clip();
      if (i === 0) {
        // a landscape painted top to bottom in broad strokes; the wet edge follows the brush
        const edge = 230 + 560 * kk;
        g.save(); g.beginPath(); g.rect(x, 230, 430, edge - 230); g.clip();
        const sky = g.createLinearGradient(0, 230, 0, 560); sky.addColorStop(0, "#e8935a"); sky.addColorStop(0.6, "#f6c987"); sky.addColorStop(1, "#fbe6bf");
        g.fillStyle = sky; g.fillRect(x, 230, 430, 340);
        g.fillStyle = "#fff3d0"; g.beginPath(); g.arc(x + 290, 470, 46, 0, 7); g.fill();
        g.fillStyle = "#7a6a8a"; g.beginPath(); g.moveTo(x, 560); g.lineTo(x + 90, 480); g.lineTo(x + 170, 540); g.lineTo(x + 260, 470); g.lineTo(x + 430, 560); g.lineTo(x + 430, 600); g.lineTo(x, 600); g.fill();
        const sea = g.createLinearGradient(0, 560, 0, 790); sea.addColorStop(0, "#4a7a8a"); sea.addColorStop(1, "#1e3a4a"); g.fillStyle = sea; g.fillRect(x, 580, 430, 210);
        g.strokeStyle = "rgba(255,230,180,0.7)"; g.lineWidth = 5; for (let j = 0; j < 7; j++) { g.beginPath(); g.moveTo(x + 250 - j * 6, 610 + j * 22); g.lineTo(x + 330 + j * 6, 610 + j * 22); g.stroke(); }
        const r = rng(5); g.globalAlpha = 0.18; for (let s2 = 0; s2 < 120; s2++) { g.strokeStyle = r() < 0.5 ? "#ffffff" : "#000000"; g.lineWidth = 6 + r() * 14; g.beginPath(); const xx = x + r() * 430, yy = 230 + r() * 560; g.moveTo(xx, yy); g.lineTo(xx + 30 + r() * 60, yy + (r() - 0.5) * 8); g.stroke(); } g.globalAlpha = 1;
        g.restore();
        if (kk > 0 && kk < 1) { g.fillStyle = CY; g.shadowColor = CY; g.shadowBlur = 30; g.fillRect(x, edge - 4, 430, 8); g.shadowBlur = 0; }
      } else if (i === 1) {
        g.strokeStyle = INKC; g.lineWidth = 2;
        for (let st = 0; st < 4; st++) for (let l = 0; l < 5; l++) { const yy = 290 + st * 130 + l * 14; g.beginPath(); g.moveTo(x + 20, yy); g.lineTo(x + 410, yy); g.stroke(); }
        const r = rng(9), nn = Math.floor(44 * kk);
        for (let n2 = 0; n2 < nn; n2++) { const st = Math.floor(n2 / 11), xx = x + 50 + (n2 % 11) * 33, yy = 290 + st * 130 + Math.floor(r() * 9) * 7; g.fillStyle = INKC; g.beginPath(); g.ellipse(xx, yy, 9, 7, -0.4, 0, 7); g.fill(); g.fillRect(xx + 7, yy - 40, 2.5, 40); }
      } else {
        g.fillStyle = INKC; g.font = `italic 38px ${SERIF}`; g.textAlign = "left";
        const txt = POEM.join(" / "); const nch = Math.floor(txt.length * kk);
        const shown = txt.slice(0, nch).split(" / ");
        shown.forEach((l, j) => g.fillText(l, x + 30, 330 + j * 70));
      }
      g.restore();
      if (i > 0 && kk > 0 && kk < 1) { g.fillStyle = CY; g.shadowColor = CY; g.shadowBlur = 30; g.beginPath(); g.arc(x + 215 + Math.sin(k * 40) * 150, 500 + Math.cos(k * 33) * 200, 10, 0, 7); g.fill(); g.shadowBlur = 0; }
    });
  } else if (p === 1) {
    title(g, W, "THE FUTURE OF EMPLOYMENT", "Oxford · 2013 · chance a job is automated");
    JOBS.forEach(([n, pr, care], i) => {
      const y = 230 + i * 78, kk = cl(k * 2.2 - i * 0.08);
      g.fillStyle = care ? GD : "#e8ecf6"; g.font = `36px ${ANTON}, ${SANS}`; g.textAlign = "left"; g.fillText(n, 90, y + 40);
      bar(g, 520, y + 10, 900, 40, pr * kk, care ? GD : "#7e8aa8");
      g.fillStyle = care ? GD : "#b8c0d8"; g.font = `32px ${SANS}`; g.fillText(`${(pr * 100 * kk).toFixed(pr < 0.05 ? 1 : 0)}%`, 1440, y + 42);
    });
    if (k > 0.55) { const o = cl((k - 0.55) * 4); g.globalAlpha = o; g.strokeStyle = GD; g.lineWidth = 6; g.beginPath(); g.roundRect(70, 230 + 5 * 78 - 8, W - 140, 3 * 78, 16); g.stroke();
      g.fillStyle = GD; g.font = `44px ${ANTON}, ${SANS}`; g.textAlign = "right"; g.fillText("THE SAFEST: CARE", W - 90, 230 + 8 * 78 + 50); g.globalAlpha = 1; }
  } else if (p === 2) {
    title(g, W, "DOCTORS VS. A CHATBOT", "2023 · 195 real health questions · judged blind by health professionals");
    card(g, 110, 240, 620, 360, ["Thanks for your question.", "It's probably nothing.", "See a doctor if it gets worse."], "DOCTOR", "#c9b48a", cl(k * 3));
    card(g, 870, 240, 620, 360, ["I'm sorry you're worried.", "Here's what it might be,", "and what you can do tonight."], "CHATBOT", CY, cl(k * 3 - 0.3));
    g.fillStyle = "#e8ecf6"; g.font = `40px ${ANTON}, ${SANS}`; g.textAlign = "center"; g.fillText("WHICH ANSWER IS BETTER?", W / 2, 680);
    for (let i = 0; i < 5; i++) { const on = cl(k * 6 - 2.2 - i * 0.35) > 0.5; const isC = i < 4; g.fillStyle = on ? (isC ? CY : "#c9b48a") : "rgba(255,255,255,0.12)"; g.beginPath(); g.arc(W / 2 - 240 + i * 120, 760, 36, 0, 7); g.fill(); }
    if (k > 0.75) { g.globalAlpha = cl((k - 0.75) * 5); g.fillStyle = CY; g.font = `50px ${ANTON}, ${SANS}`; g.fillText("4 OUT OF 5 CHOSE THE MACHINE", W / 2, 860); g.globalAlpha = 1; }
  } else if (p === 3) {
    title(g, W, "THE SAME WORDS", "2025 · Hebrew University, Jerusalem · 6,282 people");
    const reveal = cl(k * 2.5);
    card(g, 110, 230, 620, 300, MSG, "", "#d8d2c4", 1);
    card(g, 870, 230, 620, 300, MSG, "", "#d8d2c4", 1);
    if (reveal > 0) {
      g.globalAlpha = reveal;
      g.fillStyle = GD; g.font = `40px ${ANTON}, ${SANS}`; g.textAlign = "center"; g.fillText("\"A PERSON WROTE THIS\"", 420, 590);
      g.fillStyle = CY; g.fillText("\"A MACHINE WROTE THIS\"", 1180, 590); g.globalAlpha = 1;
    }
    const kb = cl(k * 2.2 - 0.9);
    g.fillStyle = "#b8c0d8"; g.font = `32px ${SANS}`; g.textAlign = "center"; g.fillText("felt understood", W / 2, 690);
    g.fillStyle = GD; g.fillRect(270, 860 - 200 * kb, 300, 200 * kb);
    g.fillStyle = CY; g.fillRect(1030, 860 - 150 * kb, 300, 150 * kb);
    g.fillStyle = "rgba(255,255,255,0.2)"; g.fillRect(200, 862, 1200, 3);
  } else if (p === 4) {
    title(g, W, "THE SAME POEM", "2004 · the effort heuristic");
    card(g, 110, 230, 620, 330, POEM, "", "#d8d2c4", 1);
    card(g, 870, 230, 620, 330, POEM, "", "#d8d2c4", 1);
    const r1 = cl(k * 2.5);
    g.globalAlpha = r1; g.font = `44px ${ANTON}, ${SANS}`; g.textAlign = "center";
    g.fillStyle = GD; g.fillText("\"IT TOOK 4 HOURS\"", 420, 630); g.fillStyle = "#b8c0d8"; g.fillText("\"IT TOOK 4 MINUTES\"", 1180, 630); g.globalAlpha = 1;
    const star = (x: number, y: number, on: boolean, col: string) => { g.fillStyle = on ? col : "rgba(255,255,255,0.12)"; g.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 16 : 38; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); g.fill(); };
    const sk = cl(k * 2.5 - 1);
    for (let i = 0; i < 5; i++) { star(270 + i * 75, 740, sk * 5 > i + 0.5 && i < 5, GD); star(1030 + i * 75, 740, sk * 5 > i + 0.5 && i < 3, "#b8c0d8"); }
  } else if (p === 5) {
    g.textAlign = "center";
    g.fillStyle = "#e8ecf6"; g.font = `110px ${ANTON}, ${SANS}`; g.fillText("CAN A MACHINE DO IT?", W / 2, 400);
    const s1 = cl((k - 0.3) * 5);
    if (s1 > 0) { g.strokeStyle = "#e05050"; g.lineWidth = 14; g.beginPath(); g.moveTo(W / 2 - 560, 365); g.lineTo(W / 2 - 560 + 1120 * s1, 365); g.stroke(); }
    const s2 = cl((k - 0.5) * 4);
    if (s2 > 0) { g.globalAlpha = s2; g.fillStyle = GD; g.font = `140px ${ANTON}, ${SANS}`; g.shadowColor = "#ffb84a"; g.shadowBlur = 40; g.fillText("WHAT DID IT COST?", W / 2, 640); g.shadowBlur = 0; g.globalAlpha = 1; }
  }
};

/** The grandmother's recipe card, written line by line. v = lines written (fractional = the current line). */
const RECIPE = ["Grandma's soup", "1 onion, 2 carrots", "a little salt", "stir slowly", "taste. talk. wait.", "(it takes all afternoon)"];
const recipeDraw = (g: G, v: number, W: number, H: number) => {
  g.fillStyle = "#f3e6c8"; g.fillRect(0, 0, W, H);
  const r = rng(31); for (let i = 0; i < 200; i++) { g.fillStyle = `rgba(140,100,50,${0.03 + r() * 0.05})`; g.beginPath(); g.arc(r() * W, r() * H, 2 + r() * 12, 0, 7); g.fill(); }
  g.strokeStyle = "rgba(190,90,80,0.45)"; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 130); g.lineTo(W, 130); g.stroke();
  g.strokeStyle = "rgba(110,140,190,0.3)"; g.lineWidth = 2; for (let y = 200; y < H; y += 80) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  g.fillStyle = "#2b3a6a"; g.textAlign = "left"; g.textBaseline = "alphabetic";
  RECIPE.forEach((l, i) => {
    const k = cl(v - i); if (k <= 0) return;
    g.font = i === 0 ? `italic bold 64px ${SERIF}` : `italic 50px ${SERIF}`;
    const n = Math.floor(l.length * k);
    g.fillText(l.slice(0, n), 50, i === 0 ? 100 : 190 + (i - 1) * 80);
  });
};

// ------------------------------------------------------------------ people cards
const drawSeated = (top: string, hair: string, lean = 0) => (g: G) => drawSeatedBack(g, { top, hair, lean });
const drawPatient = (g: G) => {
  drawSeatedBack(g, { top: "#8a9ab0", hair: "#5a3a22", lean: 0.35 });
  // a blanket over the shoulders
  g.beginPath(); g.moveTo(200, 500); g.quadraticCurveTo(300 + 9, 450, 400, 500); g.lineTo(410, 760); g.lineTo(190, 760); g.closePath(); fillInk(g, "#c8b89a", 5); shade(g, 330, 80);
};

// ------------------------------------------------------------------ the episode-3 layer
export class Ep3 {
  // cabinet
  drawers: { g: THREE.Group; z0: number }[] = []; stamps: THREE.Mesh[] = []; dial!: DynTex; bigDial!: DynTex; goldGlow!: THREE.Mesh; goldLight!: THREE.PointLight;
  elian!: Actor; kid!: Actor; bigWatch = new THREE.Group(); watchHalo!: THREE.Mesh; dust!: THREE.Points;
  // ward
  friend!: Actor; patient!: Actor; wGold!: Thread; wCyan: Thread[] = []; clock!: DynTex; bedChair = new THREE.Group(); visitor!: Actor;
  // study
  board!: DynTex; researcher!: Actor; recipe!: DynTex; hands: THREE.Mesh[] = []; steam: THREE.Mesh[] = [];

  constructor(private w: World) {
    this.cabinet(); this.ward(); this.study();
    w.hooks.push((st, cam, f) => this.update(st, cam, f));
  }

  /** a wristwatch lying face up (or standing) in its own group, 1 unit = 1 m (case 38 mm) */
  private watch(parent: THREE.Object3D, dial: DynTex, s = 1) {
    const W = new THREE.Group(); W.scale.setScalar(s);
    const steel = new THREE.MeshStandardMaterial({ color: "#d9b46a", metalness: 0.85, roughness: 0.28 });
    const caseM = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.02, 0.009, 48), steel); W.add(caseM);
    const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.0185, 0.0016, 12, 48), steel); bezel.rotation.x = Math.PI / 2; bezel.position.y = 0.0046; W.add(bezel);
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.0172, 48), new THREE.MeshBasicMaterial({ map: dial.t })); face.rotation.x = -Math.PI / 2; face.position.y = 0.0047; face.layers.set(NOINK); W.add(face);
    const glass = new THREE.Mesh(new THREE.CircleGeometry(0.0172, 48), new THREE.MeshStandardMaterial({ color: "#ffffff", transparent: true, opacity: 0.08, metalness: 0, roughness: 0.05 })); glass.rotation.x = -Math.PI / 2; glass.position.y = 0.0052; W.add(glass);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.0026, 0.0026, 0.004, 16), steel); crown.rotation.z = Math.PI / 2; crown.position.set(0.0215, 0, 0); W.add(crown);
    const leather = toon("#6a3a1e");
    for (const sz of [-1, 1]) {
      const strap = mesh(new THREE.BoxGeometry(0.02, 0.003, 0.075), leather, 0, -0.002, sz * 0.055); W.add(strap);
      const curl = mesh(new THREE.BoxGeometry(0.02, 0.003, 0.03), leather, 0, -0.008, sz * 0.098); curl.rotation.x = sz * 0.5; W.add(curl);
    }
    W.add(mesh(new THREE.BoxGeometry(0.024, 0.005, 0.006), steel as unknown as THREE.Material, 0, -0.002, 0.11));
    parent.add(W);
    return W;
  }

  private cabinet() {
    const R = this.w.sets.cabinet;
    const floor = mesh(new THREE.PlaneGeometry(40, 30), toon("#e6d6b4")); floor.rotation.x = -Math.PI / 2; floor.castShadow = false; floor.receiveShadow = true; R.add(floor);
    // the wall of drawers: 9 columns x 10 rows, the three hero drawers in row 2 (eye level)
    const wood = toon("#ffffff", woodTex("#5a3a22", 4)), front = toon("#ffffff", woodTex("#7a5232", 7)), brass = toon("#c9a35a");
    const frame = mesh(new THREE.BoxGeometry(9.4, 6.4, 0.9), wood, 0, 3.2, -0.05); R.add(frame);
    const words = ["MAPS", "LETTERS", "KEYS", "TICKETS", "RECIPES", "CLOCKS", "PHOTOS", "COINS", "SONGS", "TOYS", "DIARIES", "VOICES"];
    const plates = words.map((w) => plate(w));
    const r = rng(21);
    const COLS = [-4, -3, -2, -1, 0, 1, 2, 3, 4], ROWS = [0.35, 0.95, 1.55, 2.15, 2.75, 3.35, 3.95, 4.55, 5.15, 5.75];
    const hero: Record<string, [number, number]> = { art: [-2, 1.55], care: [0, 1.55], gold: [2, 1.55] };
    for (const x of COLS) for (const y of ROWS) {
      const isHero = Object.values(hero).some(([hx, hy]) => hx === x && hy === y);
      if (isHero) continue;
      const g = new THREE.Group(); g.position.set(x * 0.98, y, 0.42);
      g.add(mesh(new THREE.BoxGeometry(0.9, 0.52, 0.04), front));
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.094), new THREE.MeshToonMaterial({ map: plates[Math.floor(r() * plates.length)] })); pl.position.set(0, 0.1, 0.022); g.add(pl);
      g.add(mesh(new THREE.TorusGeometry(0.035, 0.008, 8, 20, Math.PI), brass, 0, -0.08, 0.03));
      R.add(g);
    }
    // hero drawers: open trays that slide out
    const mkDrawer = (x: number, y: number, label: string, isGold: boolean) => {
      const g = new THREE.Group(); g.position.set(x * 0.98, y, 0.42);
      const fm = isGold ? new THREE.MeshStandardMaterial({ color: "#d9a94a", metalness: 0.7, roughness: 0.3, emissive: "#3a2400" }) : front;
      g.add(mesh(new THREE.BoxGeometry(0.9, 0.52, 0.04), fm));
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.094), new THREE.MeshToonMaterial({ map: plate(label) })); pl.position.set(0, 0.1, 0.022); g.add(pl);
      g.add(mesh(new THREE.TorusGeometry(0.035, 0.008, 8, 20, Math.PI), brass, 0, -0.08, 0.03));
      const inner = isGold ? toon("#ffffff", velvetTex()) : toon("#4a2e1a");
      g.add(mesh(new THREE.BoxGeometry(0.84, 0.02, 0.76), inner, 0, -0.22, -0.4));
      for (const sx of [-1, 1]) g.add(mesh(new THREE.BoxGeometry(0.02, 0.4, 0.76), wood, sx * 0.42, -0.04, -0.4));
      g.add(mesh(new THREE.BoxGeometry(0.84, 0.4, 0.02), wood, 0, -0.04, -0.78));
      R.add(g);
      this.drawers.push({ g, z0: 0.42 });
      const s = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.21), new THREE.MeshBasicMaterial({ map: stampTex(), transparent: true, opacity: 0, depthWrite: false, toneMapped: false }));
      s.position.set(0.02, -0.03, 0.026); s.rotation.z = 0.12; s.layers.set(NOINK); g.add(s); this.stamps.push(s);
      return g;
    };
    const dArt = mkDrawer(-2, 1.55, "ART", false), dCare = mkDrawer(0, 1.55, "CARE", false), dGold = mkDrawer(2, 1.55, "", true);
    // ART: a small painting and a sheet of music; CARE: a folded blanket and a cup of tea
    const picTex = canvasTex(340, 260, (g) => { const sky = g.createLinearGradient(0, 0, 0, 260); sky.addColorStop(0, "#f2b46a"); sky.addColorStop(0.65, "#f6dcb0"); sky.addColorStop(0.66, "#3a5a6a"); sky.addColorStop(1, "#5a7a5a"); g.fillStyle = sky; g.fillRect(0, 0, 340, 260); g.fillStyle = "#fff0c8"; g.beginPath(); g.arc(230, 110, 30, 0, 7); g.fill(); g.strokeStyle = "#c9a35a"; g.lineWidth = 16; g.strokeRect(0, 0, 340, 260); });
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.26), new THREE.MeshToonMaterial({ map: picTex }));
    pic.rotation.x = -Math.PI / 2 + 0.15; pic.position.set(-0.15, -0.2, -0.35); dArt.add(pic);
    const sheet = mesh(new THREE.PlaneGeometry(0.22, 0.3), toon("#ffffff", canvasTex(220, 300, (g) => { g.fillStyle = PAPER; g.fillRect(0, 0, 220, 300); g.strokeStyle = INKC; g.lineWidth = 1.5; for (let s = 0; s < 5; s++) for (let l = 0; l < 5; l++) { g.beginPath(); g.moveTo(14, 40 + s * 52 + l * 6); g.lineTo(206, 40 + s * 52 + l * 6); g.stroke(); } const rr = rng(2); for (let n = 0; n < 40; n++) { g.fillStyle = INKC; g.beginPath(); g.ellipse(24 + (n % 8) * 23, 40 + Math.floor(n / 8) * 52 + rr() * 24, 4, 3, -0.4, 0, 7); g.fill(); } })), 0.2, -0.205, -0.42);
    sheet.rotation.x = -Math.PI / 2; sheet.rotation.z = 0.2; dArt.add(sheet);
    const blanket = mesh(new THREE.BoxGeometry(0.4, 0.06, 0.3), toon("#c8735a"), -0.12, -0.18, -0.4); dCare.add(blanket);
    dCare.add(mesh(new THREE.BoxGeometry(0.4, 0.004, 0.3), toon("#e8d8b0"), -0.12, -0.148, -0.4));
    const cup = mesh(new THREE.CylinderGeometry(0.045, 0.038, 0.09, 24), toon("#f4f1e8"), 0.22, -0.165, -0.35); dCare.add(cup);
    dCare.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.005, 24), toon("#9a5a2a"), 0.22, -0.123, -0.35));
    // GOLD: only the watch, lying on velvet
    this.dial = new DynTex(512, 512, dialDraw, 1);
    const wt = this.watch(dGold, this.dial, 3.2); wt.position.set(0, -0.19, -0.38); wt.rotation.y = 0.3;
    this.goldGlow = softPlane(1.6, 1.0, radialTex("rgba(255,214,140,0.9)", "rgba(255,170,60,0)"), "#ffffff", 0); this.goldGlow.position.set(0, -0.05, 0.1); dGold.add(this.goldGlow);
    this.goldLight = new THREE.PointLight("#ffc070", 0, 3, 2); this.goldLight.position.set(0, 0.2, 0.3); dGold.add(this.goldLight);
    // Elian, from behind, and a child of 2140
    this.elian = new Actor(this.w.elianTex[0], 1.86, R, 0, 2.6);
    this.kid = new Actor(this.w.kidTex[0][0], 1.15, R, 1.75, 1.45);
    this.w.actors.push(this.elian, this.kid);
    // tall windows' light and floating dust
    const halo = softPlane(14, 8, radialTex("rgba(255,226,170,0.55)", "rgba(255,200,120,0)"), "#ffffff", 0.6); halo.position.set(0, 4, -0.6); R.add(halo);
    const dp: number[] = []; const rd = rng(5); for (let i = 0; i < 400; i++) dp.push((rd() - 0.5) * 10, rd() * 6, rd() * 5);
    const dg = new THREE.BufferGeometry(); dg.setAttribute("position", new THREE.Float32BufferAttribute(dp, 3));
    this.dust = new THREE.Points(dg, new THREE.PointsMaterial({ size: 0.03, map: radialTex("rgba(255,240,210,1)", "rgba(255,230,190,0)"), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.7 }));
    this.dust.layers.set(NOINK); R.add(this.dust);
    // the big watch for macro shots: standing up on a dark cushion at x 12
    const B = this.bigWatch; B.position.set(12, 1.0, 0); R.add(B);
    B.add(mesh(new THREE.BoxGeometry(1.6, 0.5, 1.2), toon("#ffffff", velvetTex()), 0, -0.55, 0));
    this.bigDial = new DynTex(1024, 1024, dialDraw, 1);
    const bw = this.watch(B, this.bigDial, 12); bw.rotation.x = Math.PI / 2 - 0.25; bw.position.set(0, 0.1, 0);
    this.watchHalo = softPlane(3, 3, radialTex("rgba(255,214,150,0.55)", "rgba(255,190,110,0)"), "#ffffff", 0.5); this.watchHalo.position.set(0, 0.1, -0.8); B.add(this.watchHalo);
    const key = new THREE.SpotLight("#ffe0b0", 30, 8, 0.5, 0.6, 1.5); key.position.set(1.5, 2.5, 2.5); key.target.position.set(12, 1, 0); B.add(key); key.position.set(1.5, 1.5, 2.5); key.target = bw;
  }

  private ward() {
    const R = this.w.sets.ward;
    const floor = mesh(new THREE.PlaneGeometry(30, 20), toon("#b9c2b4")); floor.rotation.x = -Math.PI / 2; floor.castShadow = false; R.add(floor);
    const wall = mesh(new THREE.PlaneGeometry(30, 6), toon("#d8dccf"), 0, 3, -3); R.add(wall);
    R.add(mesh(new THREE.BoxGeometry(30, 1.0, 0.04), toon("#9fb0a0"), 0, 0.5, -2.98));
    // double door with small windows and a sign
    for (const sx of [-1, 1]) {
      R.add(mesh(new THREE.BoxGeometry(0.95, 2.2, 0.06), toon("#e8e4da"), -2.2 + sx * 0.49, 1.1, -2.95));
      R.add(mesh(new THREE.PlaneGeometry(0.3, 0.4), glow(0.9, 1.0, 1.05), -2.2 + sx * 0.49, 1.55, -2.91));
    }
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.3), new THREE.MeshBasicMaterial({ map: canvasTex(480, 120, (g) => { g.fillStyle = "#2a6a8a"; g.fillRect(0, 0, 480, 120); g.fillStyle = "#ffffff"; g.font = `bold 64px ${SANS}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("WARD 3", 240, 64); }) }));
    sign.position.set(-2.2, 2.5, -2.94); R.add(sign);
    // the wall clock
    this.clock = new DynTex(512, 512, dialDraw, 1);
    R.add(mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.06, 40), toon("#2a2a32"), 1.4, 2.35, -2.95).rotateX(Math.PI / 2));
    const cf = new THREE.Mesh(new THREE.CircleGeometry(0.3, 40), new THREE.MeshBasicMaterial({ map: this.clock.t })); cf.position.set(1.4, 2.35, -2.91); cf.layers.set(NOINK); R.add(cf);
    // a screen on the wall (the machines' threads come out of it)
    R.add(mesh(new THREE.BoxGeometry(1.3, 0.75, 0.06), toon("#1a1a20"), 3.4, 2.1, -2.95));
    R.add(mesh(new THREE.PlaneGeometry(1.2, 0.66), glow(0.25, 0.9, 1.3), 3.4, 2.1, -2.91));
    // a row of chairs facing the doors
    const seat = toon("#3a6a8a"), leg = toon("#6a6a72");
    for (let i = 0; i < 6; i++) {
      const x = -1.9 + i * 0.68;
      R.add(mesh(new THREE.BoxGeometry(0.56, 0.06, 0.5), seat, x, 0.45, 0));
      R.add(mesh(new THREE.BoxGeometry(0.56, 0.5, 0.06), seat, x, 0.72, 0.24));
      for (const lx of [-0.24, 0.24]) R.add(mesh(new THREE.BoxGeometry(0.03, 0.45, 0.03), leg, x + lx, 0.22, 0.2));
    }
    R.add(mesh(new THREE.BoxGeometry(4.2, 0.04, 0.04), leg, -0.2, 0.2, 0.2));
    // the one who hurts (wrapped in a blanket) and the friend who drove an hour, side by side
    this.patient = new Actor(cardTexture(drawPatient), 1.9, R, -0.54, 0.0, 0.0);
    this.friend = new Actor(cardTexture(drawSeated("#c8735a", "#2a1a10")), 1.95, R, 0.14, 0.0, 0.0);
    this.visitor = new Actor(cardTexture(drawSeated("#5a6a4a", "#8a8a8a", -0.2)), 1.85, R, 1.5, 0.0, 0.0);
    this.w.actors.push(this.patient, this.friend, this.visitor);
    [this.patient, this.friend, this.visitor].forEach((a) => (a.blob.visible = false));
    // gold thread: from the friend's wrist to the other's shoulder; cyan: from the screen across the room
    this.wGold = goldThread(R, [[0.22, 1.0, 0.02], [0.05, 1.5, 0.08], [-0.35, 1.5, 0.08], [-0.52, 1.02, 0.02]], 0.018, 120, 0.25);
    const rc = rng(3);
    for (let i = 0; i < 9; i++) {
      const end: V3 = [-4 + rc() * 8, 0.3 + rc() * 2.4, -2.5 + rc() * 4];
      this.wCyan.push(new Thread(R, [[3.4, 2.1, -2.85], [3.4 - rc() * 2, 2.8 + rc(), -1.5], [end[0] * 0.6, 3 + rc(), end[2] * 0.5], end], 0.02, CYAN, 90, 0.22));
    }
    // a bed by the window and the chair beside it (empty)
    const B = this.bedChair; B.position.set(8, 0, -1); R.add(B);
    B.add(mesh(new THREE.BoxGeometry(1.0, 0.5, 2.0), toon("#e8eaf0"), 0, 0.45, 0));
    B.add(mesh(new THREE.BoxGeometry(1.02, 0.12, 2.02), toon("#a8c4d8"), 0, 0.72, 0.1));
    B.add(mesh(new THREE.BoxGeometry(0.6, 0.12, 0.35), toon("#ffffff"), 0, 0.82, -0.75));
    B.add(mesh(new THREE.BoxGeometry(1.04, 0.9, 0.06), toon("#c8ccd4"), 0, 0.75, -1.0));
    B.add(mesh(new THREE.BoxGeometry(0.5, 0.06, 0.5), toon("#8a5a3a"), 1.0, 0.45, 0.2));
    B.add(mesh(new THREE.BoxGeometry(0.5, 0.5, 0.06), toon("#8a5a3a"), 1.0, 0.72, 0.45));
    for (const [lx, lz] of [[-0.22, -0.02], [0.22, -0.02], [-0.22, 0.42], [0.22, 0.42]]) B.add(mesh(new THREE.BoxGeometry(0.03, 0.45, 0.03), toon("#5a3a2a"), 1.0 + lx, 0.22, lz));
    const win = mesh(new THREE.PlaneGeometry(1.6, 1.4), glow(1.5, 1.35, 1.1), 0.6, 1.9, -1.95); B.add(win);
  }

  private study() {
    const R = this.w.sets.study;
    const floor = mesh(new THREE.PlaneGeometry(30, 20), toon("#5a5048")); floor.rotation.x = -Math.PI / 2; floor.castShadow = false; R.add(floor);
    R.add(mesh(new THREE.PlaneGeometry(14, 6), toon("#3a3c48"), 0, 3, -2.2));
    // the big research screen
    this.board = new DynTex(1600, 900, studyDraw, 1 / 240);
    R.add(mesh(new THREE.BoxGeometry(3.5, 2.0, 0.08), toon("#15151a"), 0, 1.9, -2.15));
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(3.36, 1.89), glow(1.0, 1.0, 1.0, this.board.t)); scr.position.set(0, 1.9, -2.1); scr.layers.set(NOINK); R.add(scr);
    // desk, lamp, researcher from behind
    R.add(mesh(new THREE.BoxGeometry(2.0, 0.06, 0.8), toon("#ffffff", woodTex("#6a4a30", 8)), 0, 0.76, -0.6));
    for (const [lx, lz] of [[-0.9, -0.95], [0.9, -0.95], [-0.9, -0.25], [0.9, -0.25]]) R.add(mesh(new THREE.BoxGeometry(0.05, 0.76, 0.05), toon("#2a2a30"), lx, 0.38, lz));
    R.add(mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.03, 20), toon("#2a2a30"), 0.75, 0.8, -0.8));
    const lampHead = mesh(new THREE.ConeGeometry(0.12, 0.16, 20, 1, true), toon("#c9a35a"), 0.65, 1.2, -0.75); lampHead.rotation.z = 0.8; R.add(lampHead);
    const bulb = new THREE.PointLight("#ffd8a0", 3, 3, 2); bulb.position.set(0.6, 1.1, -0.7); R.add(bulb);
    this.researcher = new Actor(cardTexture(drawSeated("#4a5a7a", "#3a2618")), 1.95, R, -0.3, 0.05, 0.0);
    this.researcher.blob.visible = false; this.w.actors.push(this.researcher);
    // the kitchen table, seen from above (x 20): recipe card, two hands, a pot of soup
    const T = new THREE.Group(); T.position.set(20, 0, 0); R.add(T);
    const top = mesh(new THREE.PlaneGeometry(4, 3), toon("#ffffff", woodTex("#9a6a40", 12))); top.rotation.x = -Math.PI / 2; top.castShadow = false; top.receiveShadow = true; T.add(top);
    T.add(mesh(new THREE.PlaneGeometry(1.4, 0.9), toon("#c8735a"), 0, 0.001, 0).rotateX(-Math.PI / 2));
    this.recipe = new DynTex(768, 512, recipeDraw, 1 / 200);
    const rc = mesh(new THREE.PlaneGeometry(0.42, 0.28), new THREE.MeshToonMaterial({ map: this.recipe.t }), 0, 0.004, 0.05); rc.rotation.x = -Math.PI / 2; rc.castShadow = false; T.add(rc);
    const handG = cardTexture((g) => drawHandTop(g, 1, "#8a6a9a")), handC = cardTexture((g) => drawHandTop(g, -1, "#3e6a8a"));
    for (const [tex, x, z, rot, sc] of [[handG, 0.12, 0.28, 0.4, 0.34], [handC, -0.32, 0.3, -0.5, 0.28]] as [THREE.Texture, number, number, number, number][]) {
      const h = new THREE.Mesh(new THREE.PlaneGeometry(sc * 0.6, sc), new THREE.MeshBasicMaterial({ map: tex, alphaTest: 0.5, transparent: false }));
      h.rotation.x = -Math.PI / 2; h.rotation.z = rot; h.position.set(x, 0.02, z); h.layers.set(NOINK); T.add(h); this.hands.push(h);
    }
    // a pen in grandma's hand
    const pen = mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.14, 8), toon("#1c2650"), 0.07, 0.025, 0.12); pen.rotation.set(Math.PI / 2, 0, 0.6); T.add(pen); this.hands.push(pen);
    const pot = new THREE.Group(); pot.position.set(0.55, 0, -0.35); T.add(pot);
    pot.add(mesh(new THREE.CylinderGeometry(0.2, 0.18, 0.18, 32), toon("#c8392e"), 0, 0.09, 0));
    pot.add(mesh(new THREE.CylinderGeometry(0.185, 0.185, 0.005, 32), toon("#e8a050"), 0, 0.16, 0));
    const stT = radialTex("rgba(255,255,255,0.5)", "rgba(255,255,255,0)");
    for (let i = 0; i < 6; i++) { const s = softPlane(0.25, 0.25, stT, "#ffffff", 0.4); pot.add(s); this.steam.push(s); }
  }

  update(st: Record<string, number>, cam: THREE.PerspectiveCamera, f: number) {
    const t = f / 30;
    // cabinet
    const open = [st.dArt ?? 0, st.dCare ?? 0, st.dGold ?? 0];
    this.drawers.forEach((d, i) => { d.g.position.z = d.z0 + 0.62 * Math.sin(cl(open[i]) * Math.PI / 2); });
    [st.sArt ?? 0, st.sCare ?? 0, 0].forEach((s, i) => { const m = this.stamps[i]; (m.material as THREE.MeshBasicMaterial).opacity = cl(s * 3); m.scale.setScalar(1 + 1.4 * Math.pow(1 - cl(s * 2.5), 2)); });
    const gg = st.gglow ?? 0;
    (this.goldGlow.material as THREE.MeshBasicMaterial).opacity = 0.6 * gg * (0.85 + 0.15 * Math.sin(t * 2.4)); this.goldGlow.lookAt(cam.position);
    this.goldLight.intensity = gg * 4;
    this.dial.set(st.tick ?? t); this.bigDial.set(st.tick ?? t); this.clock.set(st.tick ?? t);
    this.elian.card.visible = this.elian.blob.visible = st.elianX !== undefined;
    if (st.elianX !== undefined) { this.elian.card.position.x = this.elian.blob.position.x = st.elianX; this.elian.card.position.z = this.elian.blob.position.z = st.elianZ3 ?? 2.6; setMap(this.elian.card, this.w.elianTex[st.walk3 !== undefined ? Math.floor(st.walk3 * 4) % 4 : 0]); }
    this.kid.card.visible = this.kid.blob.visible = !!st.kid;
    if (st.kid) setMap(this.kid.card, this.w.kidTex[0][st.kidUp ? 1 : 0]);
    this.dust.rotation.y = t * 0.01; this.dust.position.y = Math.sin(t * 0.2) * 0.1;
    this.watchHalo.lookAt(cam.position);
    // ward
    this.friend.card.visible = (st.friend ?? 1) > 0.5;
    this.visitor.card.visible = !!st.visitor;
    this.wGold.set(st.wgold ?? 0, cam);
    this.wCyan.forEach((c, i) => c.set(cl((st.wcy ?? 0) * 1.3 - i * 0.04), cam));
    // study
    this.board.set(st.panel ?? 0);
    this.researcher.card.visible = !!st.researcher;
    this.recipe.set(st.recipe ?? 0);
    const rv = st.recipe ?? 0, wr = rv % 1 > 0.02 && rv < RECIPE.length;
    this.hands[0].position.set(0.12 + (wr ? Math.sin(t * 7) * 0.012 : 0), 0.02, 0.28 - (st.recipe ?? 0) * 0.012);
    this.hands[2].position.set(this.hands[0].position.x - 0.05, 0.025, this.hands[0].position.z - 0.16);
    this.steam.forEach((s, i) => { const k = (t * 0.3 + i / 6) % 1; s.position.set(Math.sin(i * 2 + t) * 0.05, 0.2 + k * 0.5, 0); s.scale.setScalar(0.4 + k * 1.2); (s.material as THREE.MeshBasicMaterial).opacity = 0.35 * (1 - k); s.lookAt(cam.position); });
  }
}
