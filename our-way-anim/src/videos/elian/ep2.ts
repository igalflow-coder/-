// Episode 2, "The Third Mirror" (long, landscape). Everything the milk short does not already have:
// gold threads (the human web) beside the cyan machine threads in the city, the street, the kitchen and round the
// globe; the timeline of the Industrial Revolution that shrinks to a point; Indra's net of jewels; the notebook of
// the "early feeler" in a glass case; the helper's chat on the phone; the third state of the mirror; the postbox.
import { tr } from "./es";
import * as THREE from "three";
import { World, toon, glow, mesh, softPlane, radialTex, Actor, setMap } from "./world";
import { cardTexture } from "../buddha/figures";
import { NOINK } from "../buddha/ink";
import { DynTex, rng, SANS, SERIF, mirrorDraw } from "./paint";
import { Milk, Thread, CYAN, canvasTex } from "./milk";
import { fillInk, line, shade, drawWomanCoffee } from "./figures";

type G = CanvasRenderingContext2D;
type V3 = [number, number, number];
export const GOLDC: V3 = [1.9, 1.05, 0.3];
const goldHead = () => radialTex("rgba(255,220,150,0.95)", "rgba(255,170,60,0)");
const tint = (t: Thread, c: V3, k = 1) => (t.mesh.material as THREE.MeshBasicMaterial).color.setRGB(c[0] * k, c[1] * k, c[2] * k);
const goldThread = (parent: THREE.Object3D, pts: V3[], r = 0.035, segs = 160, head = 0.35) => {
  const t = new Thread(parent, pts, r, GOLDC, segs, head);
  (t.head.material as THREE.MeshBasicMaterial).map = goldHead();
  return t;
};
const cl = (x: number) => Math.max(0, Math.min(1, x));

// ------------------------------------------------------------------ people (same card language, no faces)
type P = { top: string; bottom: string; hair: string; skin?: string; phone?: boolean; child?: boolean; skirt?: boolean };
export const drawPerson = (g: G, o: P) => {
  const skin = o.skin ?? "#d6a07e", s = o.child ? 0.62 : 1;
  g.save(); g.translate(300 * (1 - s), 975 * (1 - s)); g.scale(s, s);
  // legs, shoes
  for (const x of [262, 310]) { g.beginPath(); g.rect(x, 640, 30, 320); fillInk(g, o.skirt ? skin : o.bottom, 5); }
  if (o.skirt) { g.beginPath(); g.moveTo(236, 600); g.lineTo(214, 860); g.lineTo(388, 860); g.lineTo(366, 600); g.closePath(); fillInk(g, o.bottom); shade(g, 318, 90); }
  for (const x of [244, 304]) { g.beginPath(); g.moveTo(x, 958); g.lineTo(x + 52, 958); g.lineTo(x + 56, 975); g.lineTo(x - 4, 975); g.closePath(); fillInk(g, "#2a2232", 4); }
  // body
  g.beginPath(); g.moveTo(236, 330); g.quadraticCurveTo(210, 480, 228, 650); g.lineTo(374, 650); g.quadraticCurveTo(390, 480, 364, 330); g.quadraticCurveTo(300, 306, 236, 330); g.closePath();
  fillInk(g, o.top); shade(g, 318, 90);
  // left arm down
  g.beginPath(); g.moveTo(240, 350); g.quadraticCurveTo(214, 470, 226, 600); g.lineTo(254, 600); g.quadraticCurveTo(250, 470, 262, 360); g.closePath(); fillInk(g, o.top, 5);
  g.beginPath(); g.ellipse(240, 612, 17, 21, 0, 0, Math.PI * 2); fillInk(g, skin, 4);
  if (o.phone) {
    // right arm bent up, phone at the ear
    g.beginPath(); g.moveTo(360, 350); g.quadraticCurveTo(412, 430, 392, 470); g.lineTo(350, 270); g.lineTo(334, 300); g.quadraticCurveTo(376, 420, 340, 380); g.closePath(); fillInk(g, o.top, 5);
    g.beginPath(); g.roundRect(336, 200, 30, 66, 6); fillInk(g, "#22242c", 4);
    g.beginPath(); g.ellipse(346, 272, 18, 15, 0, 0, Math.PI * 2); fillInk(g, skin, 4);
  } else {
    g.beginPath(); g.moveTo(360, 350); g.quadraticCurveTo(386, 470, 374, 600); g.lineTo(346, 600); g.quadraticCurveTo(350, 470, 338, 360); g.closePath(); fillInk(g, o.top, 5);
    g.beginPath(); g.ellipse(360, 612, 17, 21, 0, 0, Math.PI * 2); fillInk(g, skin, 4);
  }
  // head from behind
  g.beginPath(); g.ellipse(300, 236, 50, 60, 0, 0, Math.PI * 2); fillInk(g, o.hair, 6);
  line(g, [[280, 206], [292, 284]], "rgba(30,15,10,0.45)", 3); line(g, [[318, 204], [310, 286]], "rgba(30,15,10,0.45)", 3);
  g.restore();
};
const drawWomanPhone = (g: G) => {
  drawWomanCoffee(g, 1);
  // the mug becomes a phone at her ear
  g.beginPath(); g.roundRect(340, 196, 34, 74, 7); fillInk(g, "#22242c", 4);
};

// ------------------------------------------------------------------ painted textures
const label = (text: string, w = 512, h = 160, bg = "#1c2650", fg = "#f2cf7a", font = `bold 92px ${SERIF}`) => canvasTex(w, h, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.strokeStyle = fg; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 20);
  g.fillStyle = fg; g.font = font; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, w / 2, h / 2 + 4);
});

/** The notebook page and the postcard. v = mode * 10 + lines written (fractional = the current line). */
const NOTES = ["I suddenly see it.", "Where this is going.", "It's not a tool.", "It's speed.", "It's moving faster", "than we can feel."];
const CARD = ["Dear Mom,", "I miss you.", "I'll call you", "on Sunday.", "Love, D."];
const COMMENT = ["The one to", "my brother."];
export const pageLines = (mode: number) => (mode === 1 ? CARD : mode === 3 ? COMMENT : mode === 2 ? [] : NOTES);
const LY = (i: number) => 220 + i * 118;
const notesDraw = (g: G, v: number, W: number, H: number) => {
  const mode = Math.floor(v / 10 + 1e-6), k = v - mode * 10;
  g.fillStyle = mode === 1 ? "#f3e6c8" : "#f7f1e2"; g.fillRect(0, 0, W, H);
  const r = rng(77);
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(120,90,50,${0.03 + r() * 0.04})`; g.beginPath(); g.arc(r() * W, r() * H, 2 + r() * 10, 0, 7); g.fill(); }
  if (mode !== 1) {
    g.strokeStyle = "rgba(110,140,190,0.35)"; g.lineWidth = 2;
    for (let y = 150; y < H - 40; y += 59) { g.beginPath(); g.moveTo(30, y); g.lineTo(W - 30, y); g.stroke(); }
    g.strokeStyle = "rgba(200,90,90,0.4)"; g.beginPath(); g.moveTo(90, 0); g.lineTo(90, H); g.stroke();
  } else {
    g.strokeStyle = "rgba(120,80,40,0.5)"; g.lineWidth = 3; g.beginPath(); g.moveTo(W * 0.62, 80); g.lineTo(W * 0.62, H - 80); g.stroke();
    g.fillStyle = "#c8574a"; g.fillRect(W - 170, 50, 120, 140); g.strokeStyle = "#fff"; g.lineWidth = 5; g.strokeRect(W - 160, 60, 100, 120);
  }
  const ls = pageLines(mode);
  g.fillStyle = "rgba(30,40,90,0.92)"; g.font = `italic 64px ${SERIF}`; g.textBaseline = "alphabetic";
  for (let i = 0; i < ls.length && i < k; i++) {
    const frac = cl(k - i), txt = ls[i];
    const full = g.measureText(txt).width;
    g.save(); g.beginPath(); g.rect(0, LY(i) - 80, 110 + full * frac + 2, 110); g.clip();
    g.save(); g.translate(110, LY(i)); g.rotate(-0.012 + (i % 2) * 0.01); g.fillText(txt, 0, 0); g.restore();
    if (mode === 0 && i === 3 && k > 4.2) { g.strokeStyle = "rgba(30,40,90,0.8)"; g.lineWidth = 5; g.beginPath(); g.moveTo(100, LY(i) + 16); g.quadraticCurveTo(300, LY(i) + 30, 460, LY(i) + 12); g.stroke(); }
    g.restore();
  }
  // the clumsy ink blot on the postcard
  if (mode === 1 && k > 1.6) { g.fillStyle = "rgba(30,40,90,0.85)"; g.beginPath(); g.ellipse(560, LY(1) - 20, 26, 18, 0.4, 0, 7); g.fill(); g.beginPath(); g.arc(598, LY(1) - 4, 7, 0, 7); g.fill(); }
};
export const penAt = (v: number, W = 768): [number, number] => {
  const mode = Math.floor(v / 10 + 1e-6), k = v - mode * 10, ls = pageLines(mode);
  if (!ls.length) return [W * 0.5, LY(0)];
  const i = Math.min(ls.length - 1, Math.floor(k)), frac = cl(k - i);
  return [110 + ls[i].length * 30 * frac, LY(i) - 6];
};

/** The phone of the man who lets his helper do the talking. v = 0..3 messages; 10 + x = the feed. */
const chatDraw = (g: G, v: number, W: number, H: number) => {
  g.fillStyle = "#f4f6fa"; g.fillRect(0, 0, W, H);
  if (v >= 10) {
    // the feed: cards that scroll; a few greyed out ("not shown to you")
    const off = ((v - 10) * 900) % 260;
    for (let i = -1; i < 8; i++) {
      const y = 40 + i * 260 - off, hid = (i + Math.floor((v - 10) * 900 / 260)) % 3 === 1;
      g.fillStyle = hid ? "#c9ccd4" : ["#e8c26a", "#86c48a", "#6aa0e0", "#e0806f"][(i + 8) % 4];
      g.beginPath(); g.roundRect(40, y, W - 80, 220, 22); g.fill();
      if (hid) { g.fillStyle = "#8a8f9c"; g.font = `bold 40px ${SANS}`; g.fillText("hidden for you", 80, y + 120); }
      else { g.fillStyle = "rgba(255,255,255,0.85)"; g.fillRect(80, y + 150, W * 0.5, 22); g.fillRect(80, y + 60, W * 0.3, 60); }
    }
    return;
  }
  g.fillStyle = "#e3e7ef"; g.fillRect(0, 0, W, 130);
  g.fillStyle = "#1a1d26"; g.font = `bold 48px ${SANS}`; g.fillText(v < 1.5 ? "Mom" : v < 2.5 ? "Dana" : "Sam", 50, 85);
  const msgs: [string, string][] = [["Are you okay? You sounded tired.", "I'm fine! Just a busy week. Love you."], ["", "Happy birthday Dana! Hope it's a great one."], ["Why didn't you come?", "Sorry. I really am."]];
  const idx = Math.min(2, Math.floor(Math.max(0, v - 0.001)));
  const [them, me] = msgs[idx].map((m) => m && tr(m)), k = v - idx;
  const bubble = (txt: string, y: number, mine: boolean) => {
    g.font = `40px ${SANS}`;
    const words = txt.split(" "), rows: string[] = []; let cur = "";
    for (const w of words) { if (g.measureText(cur + " " + w).width > W * 0.62) { rows.push(cur); cur = w; } else cur = cur ? cur + " " + w : w; }
    rows.push(cur);
    const bw = W * 0.7, bh = rows.length * 52 + 40, x = mine ? W - bw - 40 : 40;
    g.fillStyle = mine ? "#4a8ad0" : "#e2e5ec"; g.beginPath(); g.roundRect(x, y, bw, bh, 30); g.fill();
    g.fillStyle = mine ? "#fff" : "#1a1d26"; rows.forEach((r, i) => g.fillText(r, x + 30, y + 62 + i * 52));
    return y + bh;
  };
  let y = 200;
  if (them) y = bubble(them, y, false) + 40;
  if (k > 0.35) {
    y = bubble(me, y, true) + 16;
    g.fillStyle = "#3aa8c8"; g.font = `bold 30px ${SANS}`; g.fillText("Sent by your assistant", W - 420, y + 30);
  } else if (k > 0.05) { g.fillStyle = "#9aa"; g.font = `40px ${SANS}`; g.fillText("typing for you ...", W - 380, y + 40); }
};

/** Wall of video thumbnails, v = how full. */
const wallDraw = (g: G, v: number, W: number, H: number) => {
  g.fillStyle = "#14161e"; g.fillRect(0, 0, W, H);
  const n = Math.floor(v * 600), cols = 30, cw = W / cols, ch = cw * 0.62, r = rng(5);
  for (let i = 0; i < n; i++) {
    const x = (i % cols) * cw, y = Math.floor(i / cols) * ch;
    g.fillStyle = ["#e0806f", "#e8c26a", "#86c48a", "#6aa0e0", "#b08ad8", "#f0a060"][Math.floor(r() * 6)];
    g.fillRect(x + 3, y + 3, cw - 6, ch - 6);
    g.fillStyle = "rgba(255,255,255,0.9)"; g.beginPath(); g.moveTo(x + cw * 0.42, y + ch * 0.32); g.lineTo(x + cw * 0.62, y + ch * 0.5); g.lineTo(x + cw * 0.42, y + ch * 0.68); g.fill();
  }
};

/** The glass of the mirror; above 1 the third mirror: cyan and gold threads drawing across it, white where they meet. */
/** The second mirror, tidy: the words people typed in the 2020s, one per line, centred in the oval, appearing one by one. */
const WORDS = ["write a poem for my mom", "fix my code", "are you still there?", "help me say I'm sorry", "explain it simply", "what should I do?", "good night"];
const mirrorWords = (g: G, k: number, W: number, H: number) => {
  mirrorDraw(g, 0, W, H);
  g.textAlign = "center"; g.textBaseline = "middle";
  const n = WORDS.length, top = H * 0.17, step = (H * 0.34) / (n - 1);
  WORDS.forEach((w, i) => {
    const a = cl(k * (n + 1) - i);
    if (a <= 0) return;
    const y = top + i * step;
    // fit the line inside the oval at this height
    const half = (W / 2) * Math.sqrt(Math.max(0, 1 - ((y - H / 2) / (H / 2)) ** 2)) * 0.82;
    let size = i % 2 ? 40 : 46;
    g.font = `italic ${size}px ${SERIF}`;
    const tw = g.measureText(w).width;
    if (tw > half * 2) { size = Math.floor(size * (half * 2) / tw); g.font = `italic ${size}px ${SERIF}`; }
    g.shadowColor = "rgba(255,200,110,0.8)"; g.shadowBlur = 18;
    g.fillStyle = `rgba(255,222,150,${a})`;
    g.fillText(w, W / 2, y + (1 - a) * 12);
  });
  g.shadowBlur = 0;
};
const mirror3 = (g: G, v: number, W: number, H: number) => {
  if (v > 0.6 && v <= 1) return mirrorWords(g, (v - 0.6) / 0.4, W, H);
  if (v <= 1) return mirrorDraw(g, Math.min(v, 0.32), W, H);
  mirrorDraw(g, 0, W, H);
  const k = cl(v - 1), r = rng(314);
  const paths: [number, number][][] = [];
  for (let i = 0; i < 9; i++) { const pts: [number, number][] = []; let x = r() * W, y = -40; for (let s = 0; s < 8; s++) { pts.push([x, y]); x += (r() - 0.5) * 260; y += H / 7; } paths.push(pts); }
  const draw = (pts: [number, number][], u: number, col: string, w: number) => {
    g.strokeStyle = col; g.lineWidth = w; g.lineCap = "round"; g.shadowColor = col; g.shadowBlur = 24;
    g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
    const n = Math.floor(u * (pts.length - 1) * 12);
    for (let j = 1; j <= n; j++) { const a = Math.floor(j / 12), f = (j % 12) / 12, p = pts[a], q = pts[Math.min(pts.length - 1, a + 1)]; g.lineTo(p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f); }
    g.stroke(); g.shadowBlur = 0;
  };
  paths.forEach((p, i) => draw(p, cl(k * 1.6 - i * 0.04), "rgba(255,196,96,0.95)", 7));
  paths.forEach((p, i) => draw(p, cl(k * 1.6 - 0.5 - i * 0.04), "rgba(110,235,255,0.95)", 4));
  if (k > 0.75) { g.fillStyle = `rgba(255,255,255,${(k - 0.75) * 2.4})`; paths.forEach((p) => p.forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 10, 0, 7); g.fill(); })); }
};

const parchmentTex = () => canvasTex(1200, 900, (g) => {
  g.fillStyle = "#e9d8ae"; g.fillRect(0, 0, 1200, 900);
  const r = rng(12);
  for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(110,70,30,${r() * 0.06})`; g.beginPath(); g.arc(r() * 1200, r() * 900, 4 + r() * 30, 0, 7); g.fill(); }
  g.strokeStyle = "rgba(90,40,20,0.75)"; g.lineWidth = 8; g.strokeRect(50, 50, 1100, 800); g.lineWidth = 2; g.strokeRect(70, 70, 1060, 760);
  // the net: a lattice of knots with a little circle (a jewel) in each, every jewel holding tiny copies of the others
  const nx = 9, ny = 6;
  const P = (i: number, j: number): [number, number] => [140 + i * 115 + Math.sin(j * 1.3 + i) * 6, 150 + j * 120 + Math.cos(i * 1.1 + j) * 6];
  g.strokeStyle = "rgba(70,35,20,0.8)"; g.lineWidth = 3;
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
    const [x, y] = P(i, j);
    if (i < nx - 1) { const [a, b] = P(i + 1, j); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + a) / 2, y + 22, a, b); g.stroke(); }
    if (j < ny - 1) { const [a, b] = P(i, j + 1); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 18, (y + b) / 2, a, b); g.stroke(); }
  }
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
    const [x, y] = P(i, j);
    g.fillStyle = "#c9a35a"; g.beginPath(); g.arc(x, y, 17, 0, 7); g.fill(); g.stroke();
    g.fillStyle = "rgba(70,35,20,0.7)"; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x - 8 + (k % 3) * 8, y - 5 + Math.floor(k / 3) * 9, 2, 0, 7); g.fill(); }
  }
});
const jewelTex = () => canvasTex(1024, 512, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#fff0c8"); gr.addColorStop(0.5, "#d89a40"); gr.addColorStop(1, "#3a2410");
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
  const r = rng(61);
  for (let i = 0; i < 260; i++) { // tiny reflections of the other jewels
    const x = r() * 1024, y = 60 + r() * 400, s = 2 + r() * 9;
    g.fillStyle = r() > 0.3 ? "rgba(255,240,200,0.95)" : "rgba(140,240,255,0.95)"; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill();
  }
});

// ------------------------------------------------------------------ the episode-2 layer
export class Ep2 {
  // city
  gArcs: Thread[] = []; gFade: number[] = []; jewels!: THREE.Points; jewelMat!: THREE.PointsMaterial; cityGold = new THREE.Group();
  // street
  gStreet!: Thread; gStrangers!: Thread; mother!: Actor; son!: Actor; strangers: Actor[] = []; ring!: THREE.Mesh; postbox = new THREE.Group(); env!: THREE.Mesh;
  // kitchen
  rings: THREE.Mesh[] = []; kGold!: Thread; womanPhone!: THREE.Texture;
  // globe
  gNerves: Thread[] = []; holds: Thread[] = []; gHalo!: THREE.Mesh; knot!: THREE.Mesh;
  // timeline
  hist = new THREE.Group(); train = new THREE.Group(); piston!: THREE.Mesh; smoke: THREE.Mesh[] = []; people: { a: Actor; gen: number }[] = [];
  gadgets: THREE.Mesh[] = []; wall!: DynTex; wallMesh!: THREE.Mesh; flash!: THREE.Mesh; endGroup = new THREE.Group();
  // net
  nodes: THREE.Vector3[] = []; jewelInst!: THREE.InstancedMesh; edgesC!: THREE.InstancedMesh; edgesG!: THREE.InstancedMesh; nEdges = 0; netHalo!: THREE.Points; hero!: THREE.Mesh;
  // hall, room, page
  notes!: DynTex; plaque!: THREE.Mesh; chat!: DynTex; chatPhone = new THREE.Group(); ghosts: Actor[] = []; feed!: DynTex; parch!: THREE.Mesh;

  constructor(private w: World, private m: Milk) {
    this.city(); this.street(); this.kitchen(); this.globe(); this.timeline(); this.net(); this.hall(); this.room(); this.page();
    w.hooks.push((st, cam, f) => this.update(st, cam, f));
  }

  private city() {
    const R = this.w.sets.city;
    R.add(this.cityGold);
    const r = rng(808), jp: number[] = [];
    this.m.arcs.forEach((a) => {
      const pts = a.curve.points.map((p) => [p.x, p.y - 0.6, p.z] as V3);
      this.gArcs.push(goldThread(this.cityGold, pts, 0.6, 40, 4.5));
      this.gFade.push(r());
      for (const p of [a.curve.points[0], a.curve.points[a.curve.points.length - 1]]) jp.push(p.x, p.y + 0.4, p.z);
    });
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(jp, 3));
    this.jewelMat = new THREE.PointsMaterial({ size: 7, map: radialTex("rgba(255,255,255,1)", "rgba(255,240,210,0)"), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, opacity: 0 });
    this.jewels = new THREE.Points(g, this.jewelMat); this.jewels.layers.set(NOINK); R.add(this.jewels);
  }

  private street() {
    const R = this.w.sets.street;
    this.gStreet = goldThread(R, [[-6, 1.3, 2.6], [-4.5, 3.6, 2.8], [2, 5.0, 3.0], [8.5, 3.8, 2.8], [10.6, 1.35, 2.65]], 0.09, 200, 0.9);
    const mom = cardTexture((g) => drawPerson(g, { top: "#c8735a", bottom: "#3e4a6a", hair: "#9a9a9a", skirt: true }));
    const son = cardTexture((g) => drawPerson(g, { top: "#3e6a8a", bottom: "#2a2a3a", hair: "#3a2618", phone: true }));
    this.mother = new Actor(mom, 1.6, R, -6, 2.6); this.son = new Actor(son, 1.75, R, 10.6, 2.6);
    const sA = cardTexture((g) => drawPerson(g, { top: "#7a9a5a", bottom: "#3a3a4a", hair: "#2a1a10" }));
    const sB = cardTexture((g) => drawPerson(g, { top: "#d0a040", bottom: "#4a3a5a", hair: "#6a3a20", skirt: true }));
    this.strangers = [new Actor(sA, 1.75, R, 3.3, 3.2), new Actor(sB, 1.62, R, 4.5, 3.2)];
    this.gStrangers = goldThread(R, [[3.4, 1.36, 3.25], [3.9, 1.6, 3.3], [4.45, 1.26, 3.25]], 0.035, 60, 0.3);
    this.w.actors.push(this.mother, this.son, ...this.strangers);
    this.ring = softPlane(0.9, 0.9, canvasTex(256, 256, (g) => { g.strokeStyle = "rgba(255,220,150,1)"; g.lineWidth = 10; for (const rr of [50, 80, 110]) { g.beginPath(); g.arc(128, 128, rr, -0.7, 0.7); g.stroke(); g.beginPath(); g.arc(128, 128, rr, Math.PI - 0.7, Math.PI + 0.7); g.stroke(); } }), "#ffffff", 0);
    this.ring.position.set(10.75, 1.62, 2.7); R.add(this.ring);
    // a red postbox on the pavement
    const P = this.postbox; P.position.set(-3.4, 0, 3.3);
    P.add(mesh(new THREE.CylinderGeometry(0.28, 0.3, 1.1, 24), toon("#c8392e"), 0, 0.55, 0));
    P.add(mesh(new THREE.SphereGeometry(0.28, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), toon("#c8392e"), 0, 1.1, 0));
    P.add(mesh(new THREE.BoxGeometry(0.34, 0.05, 0.06), toon("#2a1a1a"), 0, 0.92, 0.27));
    this.env = mesh(new THREE.PlaneGeometry(0.3, 0.2), toon("#f4ead6"), 0, 1.3, 0.34); P.add(this.env);
    R.add(P);
  }

  private kitchen() {
    const R = this.w.sets.kitchen;
    const ringT = canvasTex(256, 256, (g) => { g.strokeStyle = "rgba(120,240,255,1)"; g.lineWidth = 8; g.beginPath(); g.arc(128, 128, 110, 0, 7); g.stroke(); });
    for (let i = 0; i < 3; i++) { const p = softPlane(0.2, 0.2, ringT, "#ffffff", 0); p.rotation.x = -Math.PI / 2; p.position.set(0.05, 0.83, 0.55); R.add(p); this.rings.push(p); }
    this.kGold = goldThread(R, [[1.3, 1.62, -2.1], [1.15, 1.9, -2.6], [1.2, 1.7, -3.2], [1.5, 2.2, -5], [2.4, 3.4, -9]], 0.03, 160, 0.3);
    this.womanPhone = cardTexture(drawWomanPhone);
  }

  private globe() {
    const G = this.m.globe, r = rng(77);
    this.m.nerves.forEach((n) => {
      const pts = n.curve.points.map((p) => { const v = p.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.35 + r() * 0.2).multiplyScalar(1.012); return [v.x, v.y, v.z] as V3; });
      this.gNerves.push(goldThread(G, pts, 0.03, 120, 0.5));
    });
    for (let i = 0; i < 18; i++) {
      const th = r() * Math.PI * 2, ph = 0.5 + r() * 1.6, p: V3 = [3.05 * Math.sin(ph) * Math.cos(th), 3.05 * Math.cos(ph), 3.05 * Math.sin(ph) * Math.sin(th)];
      this.holds.push(new Thread(this.w.sets.globe, [p, [p[0] * 1.5, p[1] * 1.3 + 2.5, p[2] * 1.5], [0, 7.5, 0]], 0.02, CYAN, 60, 0.3));
    }
    this.knot = softPlane(2.2, 2.2, radialTex("rgba(200,250,255,1)", "rgba(40,200,255,0)"), "#ffffff", 0); this.knot.position.set(0, 7.5, 0); this.w.sets.globe.add(this.knot);
    this.gHalo = softPlane(10, 10, radialTex("rgba(255,200,110,0.5)", "rgba(255,160,60,0)"), "#ffffff", 0); this.gHalo.position.z = -0.6; this.w.sets.globe.add(this.gHalo);
  }

  private timeline() {
    const R = this.w.sets.timeline;
    const floor = mesh(new THREE.PlaneGeometry(400, 80), toon("#b39f80")); floor.rotation.x = -Math.PI / 2; floor.position.x = 60; floor.castShadow = false; R.add(floor);
    R.add(this.hist); R.add(this.endGroup);
    // the track: a gold band for the hundred years, cyan for the last few
    const band = new THREE.Mesh(new THREE.BoxGeometry(100, 0.06, 0.5), glow(2.4, 1.5, 0.5)); band.position.set(50, 0.03, 0); band.layers.set(NOINK); this.hist.add(band);
    const cyb = new THREE.Mesh(new THREE.BoxGeometry(4, 0.07, 0.55), glow(CYAN[0] * 1.6, CYAN[1] * 1.6, CYAN[2] * 1.6)); cyb.position.set(102, 0.03, 0); cyb.layers.set(NOINK); this.endGroup.add(cyb);
    for (let y = 1760; y <= 1860; y += 20) {
      const x = y - 1760;
      this.hist.add(mesh(new THREE.BoxGeometry(0.08, 1.2, 0.08), toon("#1c2650"), x, 0.6, -0.6));
      const l = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.44), new THREE.MeshBasicMaterial({ map: label(String(y)) })); l.position.set(x, 1.35, -0.6); this.hist.add(l);
    }
    for (const [x, y] of [[100, "2022"], [104, "2026"]] as [number, string][]) {
      this.endGroup.add(mesh(new THREE.BoxGeometry(0.08, 1.2, 0.08), toon("#1c2650"), x, 0.6, -0.6));
      const l = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.44), new THREE.MeshBasicMaterial({ map: label(y, 512, 160, "#0e2a3a", "#6eebff") })); l.position.set(x, 1.35, -0.6); this.endGroup.add(l);
    }
    // steam engine (x 6)
    const iron = toon("#3a3a42"), brass = toon("#c9a35a"), red = toon("#9a3a2e");
    const E = new THREE.Group(); E.position.set(6, 0, 1.6);
    const boiler = mesh(new THREE.CylinderGeometry(0.55, 0.55, 2.2, 24), iron, 0, 0.9, 0); boiler.rotation.z = Math.PI / 2; E.add(boiler);
    E.add(mesh(new THREE.CylinderGeometry(0.16, 0.2, 1.3, 16), iron, 0.8, 1.9, 0));
    E.add(mesh(new THREE.BoxGeometry(2.6, 0.25, 1.2), red, 0, 0.15, 0));
    const fly = mesh(new THREE.TorusGeometry(0.7, 0.07, 10, 32), brass, -1.6, 1.0, 0.65); E.add(fly);
    this.piston = mesh(new THREE.BoxGeometry(0.8, 0.08, 0.08), brass, -1.0, 1.0, 0.65); E.add(this.piston);
    this.hist.add(E);
    // train (moves between x 26 and 54)
    const loco = toon("#2a4a3a");
    this.train.add(mesh(new THREE.CylinderGeometry(0.45, 0.45, 1.8, 20), loco, 0, 0.85, 0)); (this.train.children[0] as THREE.Mesh).rotation.z = Math.PI / 2;
    this.train.add(mesh(new THREE.BoxGeometry(0.9, 1.3, 1.0), loco, -1.2, 0.95, 0));
    this.train.add(mesh(new THREE.CylinderGeometry(0.12, 0.18, 0.7, 12), iron, 0.6, 1.55, 0));
    for (const x of [-2.6, -4.3]) this.train.add(mesh(new THREE.BoxGeometry(1.5, 0.9, 0.95), toon(x < -3 ? "#8a5a3a" : "#6a4a6a"), x, 0.75, 0));
    for (const x of [0.5, -0.4, -1.2, -2.2, -3.0, -3.9, -4.7]) for (const z of [-0.5, 0.5]) { const wh = mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.08, 16), iron, x, 0.22, z); wh.rotation.x = Math.PI / 2; this.train.add(wh); }
    this.train.position.set(30, 0, 1.5); this.hist.add(this.train);
    // factory (x 72)
    const F = new THREE.Group(); F.position.set(72, 0, -2.6);
    F.add(mesh(new THREE.BoxGeometry(6, 2.4, 2.6), toon("#9a5a42"), 0, 1.2, 0));
    for (let i = 0; i < 3; i++) { const z = mesh(new THREE.BoxGeometry(2, 0.9, 2.6), toon("#7a4232"), -2 + i * 2, 2.6, 0); z.rotation.z = 0.5; F.add(z); }
    for (const x of [-1.8, 0.4, 2.4]) F.add(mesh(new THREE.CylinderGeometry(0.22, 0.3, 3.6, 12), toon("#6a3a2a"), x, 3.6, -0.6));
    for (let i = 0; i < 12; i++) { const s = mesh(new THREE.SphereGeometry(0.4, 10, 8), toon("#bfb6aa"), 0, 0, 0); s.castShadow = false; F.add(s); this.smoke.push(s); }
    this.hist.add(F);
    // people of three generations along the track
    const looks: P[] = [{ top: "#6a4a3a", bottom: "#3a3028", hair: "#3a2618" }, { top: "#8a6a4a", bottom: "#4a3a5a", hair: "#2a1a10", skirt: true }, { top: "#5a6a7a", bottom: "#2a2a3a", hair: "#6a4a2a" }, { top: "#9a4a3a", bottom: "#3a3a3a", hair: "#1a1410", child: true }];
    const tex = looks.map((o) => cardTexture((g) => drawPerson(g, o)));
    const r = rng(1860);
    for (let gen = 0; gen < 3; gen++) for (let i = 0; i < 9; i++) {
      const a = new Actor(tex[Math.floor(r() * 4)], 1.55 + r() * 0.25, this.hist, 4 + i * 10.5 + r() * 4, 2.4 + gen * 0.9 + r() * 0.4);
      this.people.push({ a, gen }); this.w.actors.push(a);
    }
    // the end of the line: gadgets pop up month after month, and the wall of videos
    const r2 = rng(2026);
    for (let i = 0; i < 16; i++) {
      const tall = r2() > 0.5, g = mesh(new THREE.BoxGeometry(tall ? 0.22 : 0.5, tall ? 0.42 : 0.32, 0.05), toon("#1e1f26"), 100.4 + (i % 8) * 0.48, 0.3 + Math.floor(i / 8) * 0.55, 1.2 + (i % 3) * 0.25);
      const s = new THREE.Mesh(new THREE.PlaneGeometry(tall ? 0.18 : 0.44, tall ? 0.36 : 0.26), glow(0.4 + r2(), 0.9, 1.4)); s.position.z = 0.03; s.layers.set(NOINK); g.add(s);
      this.endGroup.add(g); this.gadgets.push(g);
    }
    this.wall = new DynTex(2048, 1152, wallDraw, 1 / 600);
    this.wallMesh = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 4.05), glow(1, 1, 1, this.wall.t)); this.wallMesh.position.set(102, 2.4, -3.2); this.wallMesh.layers.set(NOINK); this.endGroup.add(this.wallMesh);
    this.flash = softPlane(30, 30, radialTex("rgba(255,255,255,1)", "rgba(180,240,255,0)"), "#ffffff", 0); this.flash.position.set(104, 1, 0); R.add(this.flash);
  }

  private net() {
    const R = this.w.sets.net, r = rng(108);
    const NX = 11, NY = 5, NZ = 11, S = 2.2;
    const idx = (i: number, j: number, k: number) => (i * NY + j) * NZ + k;
    for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) for (let k = 0; k < NZ; k++)
      this.nodes.push(new THREE.Vector3((i - (NX - 1) / 2) * S + (r() - 0.5) * 0.8, (j - (NY - 1) / 2) * S + (r() - 0.5) * 0.8, (k - (NZ - 1) / 2) * S + (r() - 0.5) * 0.8));
    const edges: [number, number][] = [];
    for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) for (let k = 0; k < NZ; k++) {
      if (i < NX - 1) edges.push([idx(i, j, k), idx(i + 1, j, k)]);
      if (j < NY - 1) edges.push([idx(i, j, k), idx(i, j + 1, k)]);
      if (k < NZ - 1) edges.push([idx(i, j, k), idx(i, j, k + 1)]);
    }
    // grow from the middle outwards
    edges.sort((a, b) => this.nodes[a[0]].length() + this.nodes[a[1]].length() - this.nodes[b[0]].length() - this.nodes[b[1]].length());
    this.nEdges = edges.length;
    const mk = (rad: number, c: V3) => {
      const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(rad, rad, 1, 6, 1, true), glow(...c), edges.length);
      const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
      edges.forEach(([a, b], n) => {
        const A = this.nodes[a], B = this.nodes[b], d = B.clone().sub(A), len = d.length();
        q.setFromUnitVectors(up, d.normalize());
        m4.compose(A.clone().add(B).multiplyScalar(0.5), q, new THREE.Vector3(1, len, 1));
        im.setMatrixAt(n, m4);
      });
      im.layers.set(NOINK); im.count = 0; R.add(im); return im;
    };
    this.edgesG = mk(0.035, GOLDC); this.edgesC = mk(0.02, CYAN);
    this.jewelInst = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.14, 1), glow(2.2, 1.7, 1.1), this.nodes.length);
    const m4 = new THREE.Matrix4();
    this.nodes.forEach((p, n) => { m4.makeTranslation(p.x, p.y, p.z); this.jewelInst.setMatrixAt(n, m4); this.jewelInst.setColorAt(n, new THREE.Color(1, 1, 1)); });
    this.jewelInst.layers.set(NOINK); R.add(this.jewelInst);
    const hp: number[] = []; this.nodes.forEach((p) => hp.push(p.x, p.y, p.z));
    const hg = new THREE.BufferGeometry(); hg.setAttribute("position", new THREE.Float32BufferAttribute(hp, 3));
    this.netHalo = new THREE.Points(hg, new THREE.PointsMaterial({ size: 1.4, map: radialTex("rgba(255,230,180,0.9)", "rgba(255,200,120,0)"), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, opacity: 0.6 }));
    this.netHalo.layers.set(NOINK); R.add(this.netHalo);
    // the hero jewel in the middle: it holds tiny reflections of all the others
    this.hero = new THREE.Mesh(new THREE.SphereGeometry(0.5, 48, 32), glow(1.3, 1.2, 1.1, jewelTex())); this.hero.layers.set(NOINK); R.add(this.hero);
    const st = rng(4), sp: number[] = [];
    for (let i = 0; i < 700; i++) { const a = st() * 6.28, b = Math.acos(2 * st() - 1), d = 160; sp.push(d * Math.sin(b) * Math.cos(a), d * Math.cos(b), d * Math.sin(b) * Math.sin(a)); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.Float32BufferAttribute(sp, 3));
    const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: "#dfe8ff", size: 0.6, fog: false })); stars.layers.set(NOINK); R.add(stars);
  }

  private hall() {
    const R = this.w.sets.hall;
    (this.w.mirror as unknown as { draw: typeof mirror3 }).draw = mirror3;
    this.w.mirror.v = NaN;
    // the second glass case, further down: the notebook of the early feeler and an old laptop
    const K = new THREE.Group(); K.position.set(0, 0, -50);
    const navy = toon("#1c2650"), gold = toon("#d6a94a");
    K.add(mesh(new THREE.BoxGeometry(1.6, 1.0, 1.0), navy, 0, 0.5, 0));
    K.add(mesh(new THREE.BoxGeometry(1.72, 0.06, 1.12), gold, 0, 1.03, 0));
    this.notes = new DynTex(768, 1024, notesDraw, 1 / 200);
    const book = mesh(new THREE.PlaneGeometry(0.45, 0.6), new THREE.MeshToonMaterial({ map: this.notes.t }), -0.28, 1.07, 0.05); book.rotation.x = -Math.PI / 2 + 0.25; K.add(book);
    const lap = new THREE.Group(); lap.position.set(0.42, 1.06, 0);
    lap.add(mesh(new THREE.BoxGeometry(0.62, 0.025, 0.42), toon("#8a8e98"), 0, 0.0125, 0));
    const lid = mesh(new THREE.BoxGeometry(0.62, 0.4, 0.02), toon("#8a8e98"), 0, 0.2, -0.21); lid.rotation.x = -0.25; lap.add(lid);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.34), glow(0.9, 0.95, 1.05, canvasTex(512, 320, (g) => {
      g.fillStyle = "#f4f6fa"; g.fillRect(0, 0, 512, 320); g.fillStyle = "#d8dde8"; g.fillRect(0, 0, 512, 36);
      g.fillStyle = "#4a8ad0"; g.beginPath(); g.roundRect(200, 60, 280, 44, 14); g.fill();
      g.fillStyle = "#e2e5ec"; for (const y of [124, 176, 228]) { g.beginPath(); g.roundRect(30, y, 300, 40, 14); g.fill(); }
    })));
    scr.position.set(0, 0.2, -0.198); scr.rotation.x = -0.25; scr.layers.set(NOINK); lap.add(scr); K.add(lap);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.75, 0.9), new THREE.MeshBasicMaterial({ color: "#cfe0ff", transparent: true, opacity: 0.1, depthWrite: false }));
    glass.position.set(0, 1.44, 0); glass.layers.set(NOINK); K.add(glass);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) K.add(mesh(new THREE.BoxGeometry(0.03, 0.75, 0.03), gold, sx * 0.75, 1.44, sz * 0.45));
    K.add(mesh(new THREE.BoxGeometry(1.54, 0.03, 0.94), gold, 0, 1.82, 0));
    this.plaque = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.26), new THREE.MeshBasicMaterial({ map: label("THE EARLY FEELERS  ·  2026", 1200, 260, "#d6a94a", "#1c2650", `bold 72px ${SERIF}`), transparent: true, opacity: 0 }));
    this.plaque.position.set(0, 0.62, 0.51); K.add(this.plaque);
    const kh = softPlane(2.6, 2.6, radialTex("rgba(255,214,150,0.7)", "rgba(255,190,110,0)"), "#ffffff", 0.5); kh.position.set(0, 1.4, -0.6); K.add(kh);
    R.add(K);
  }

  private room() {
    const R = this.w.sets.room;
    // the phone lying on the desk next to the keyboard
    this.chat = new DynTex(640, 1200, chatDraw, 1 / 120);
    this.chatPhone.add(mesh(new THREE.BoxGeometry(0.2, 0.012, 0.38), toon("#1e1f26"), 0, 0, 0));
    const s = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.35), glow(0.95, 0.97, 1.05, this.chat.t)); s.rotation.x = -Math.PI / 2; s.position.y = 0.007; s.layers.set(NOINK); this.chatPhone.add(s);
    this.chatPhone.position.set(0.4, 0.795, -1.72); this.chatPhone.rotation.y = -0.15; R.add(this.chatPhone);
    this.feed = new DynTex(1024, 640, (g, v, W, H) => chatDraw(g, 10 + v, W, H), 1 / 300);
    // ghosts of the people who were here before: gold, transparent
    const gt = [cardTexture((g) => drawPerson(g, { top: "#d6a94a", bottom: "#b08040", hair: "#c89a50" })), cardTexture((g) => drawPerson(g, { top: "#e0b860", bottom: "#c09050", hair: "#d0a050", skirt: true }))];
    this.ghosts = [new Actor(gt[0], 1.7, R, -1.6, -0.6, 0, false), new Actor(gt[1], 1.6, R, 1.4, -1.0, 0, false)];
    this.ghosts.forEach((a) => { const mm = a.card.material as THREE.MeshBasicMaterial; mm.alphaTest = 0.02; mm.transparent = true; mm.depthWrite = false; mm.color.setRGB(2.2, 1.7, 0.9); this.w.actors.push(a); });
  }

  private page() {
    (this.w.page as unknown as { draw: typeof notesDraw }).draw = notesDraw;
    this.w.page.v = NaN;
    this.parch = mesh(new THREE.PlaneGeometry(1.6, 1.2), new THREE.MeshToonMaterial({ map: parchmentTex() }), 3, 0.005, 0);
    this.parch.rotation.x = -Math.PI / 2; this.parch.castShadow = false; this.w.sets.page.add(this.parch);
  }

  update(st: Record<string, number>, cam: THREE.PerspectiveCamera, f: number) {
    const t = f / 30;
    // city: gold arcs grow (gold), breathe, fade where the helpers took over (gfade); jewels where cyan meets gold
    const gold = st.gold ?? 0;
    this.cityGold.visible = gold > 0;
    if (gold > 0) this.gArcs.forEach((a, i) => {
      a.set(cl((gold - this.m.arcAt[i]) * 4), cam);
      const fade = this.gFade[i] < (st.gfade ?? 0) ? 0.04 : 1;
      tint(a, GOLDC, 1.7 * (st.gk ?? 1) * fade * (0.75 + 0.25 * Math.sin(t * 2.1 + i * 2.3)));
    });
    this.jewelMat.opacity = st.jewel ?? 0;
    // street
    this.gStreet.set(st.gst ?? 0, cam);
    const people = !!st.people;
    this.mother.card.visible = this.mother.blob.visible = this.son.card.visible = this.son.blob.visible = people;
    this.strangers.forEach((s) => { s.card.visible = s.blob.visible = !!st.strangers; });
    this.gStrangers.set(st.gstr ?? 0, cam);
    (this.ring.material as THREE.MeshBasicMaterial).opacity = (st.ring ?? 0) * (0.6 + 0.4 * Math.sin(t * 18));
    this.ring.lookAt(cam.position);
    this.postbox.visible = !!st.postbox;
    const e = st.env ?? 0;
    this.env.position.set(0, 1.3 - e * 0.38, 0.34 - e * 0.07); this.env.visible = e < 0.98;
    // kitchen
    const vo = st.voice;
    this.rings.forEach((p, i) => { const k = vo === undefined ? 0 : ((vo + i / 3) % 1); p.scale.setScalar(0.4 + k * 2.6); (p.material as THREE.MeshBasicMaterial).opacity = vo === undefined ? 0 : (1 - k) * 0.9; });
    this.kGold.set(st.kgold ?? 0, cam);
    if (st.callMom) setMap(this.m.woman.card, this.womanPhone);
    // globe
    this.gNerves.forEach((n, i) => n.set(cl(((st.gnerve ?? 0) - this.m.nerveAt[i]) * 2), cam));
    this.holds.forEach((h, i) => h.set(cl((st.hold ?? 0) * 1.4 - i * 0.02), cam));
    (this.knot.material as THREE.MeshBasicMaterial).opacity = cl((st.hold ?? 0) * 2 - 1); this.knot.lookAt(cam.position);
    (this.gHalo.material as THREE.MeshBasicMaterial).opacity = st.gglow ?? 0; this.gHalo.lookAt(cam.position);
    // timeline
    const sq = st.squeeze ?? 0;
    this.hist.scale.x = 1 - sq * 0.996; this.hist.position.x = 100 * sq * 0.996;
    this.train.position.x = 26 + (st.train ?? 0) * 30;
    this.piston.position.x = -1.0 + Math.sin(t * 6) * 0.25;
    this.smoke.forEach((s, i) => { const k = (t * 0.25 + i / 12) % 1; s.position.set([-1.8, 0.4, 2.4][i % 3] + k * 2.5, 5.4 + k * 4, -0.6); s.scale.setScalar(0.4 + k * 1.6); });
    const gen = st.gen ?? 3;
    this.people.forEach(({ a, gen: g }) => { const on = gen > g && gen < g + 1.6; a.card.visible = a.blob.visible = on; });
    const pop = st.pop ?? 16;
    this.gadgets.forEach((g, i) => { const k = cl(pop - i); g.scale.setScalar(Math.max(0.0001, k < 1 ? k * (1 + Math.sin(k * Math.PI) * 0.4) : 1)); });
    this.wall.set(st.wall ?? 0);
    this.wallMesh.visible = (st.wall ?? 0) > 0;
    (this.flash.material as THREE.MeshBasicMaterial).opacity = st.flash ?? 0; this.flash.lookAt(cam.position);
    // net
    this.edgesC.count = Math.floor(cl(st.ncy ?? 0) * this.nEdges);
    this.edgesG.count = Math.floor(cl(st.ngo ?? 1) * this.nEdges);
    const br = st.nbreath ?? 1;
    (this.edgesG.material as THREE.MeshBasicMaterial).color.setRGB(GOLDC[0] * br * (0.8 + 0.2 * Math.sin(t * 2)), GOLDC[1] * br, GOLDC[2] * br);
    const dim = st.ndim ?? 0, c = new THREE.Color();
    this.nodes.forEach((p, n) => { const off = (n * 0.618) % 1 < dim; c.setRGB(off ? 0.05 : 1, off ? 0.05 : 1, off ? 0.07 : 1); this.jewelInst.setColorAt(n, c); });
    this.jewelInst.instanceColor!.needsUpdate = true;
    (this.netHalo.material as THREE.PointsMaterial).opacity = (st.njew ?? 0.6) * (1 - dim * 0.7);
    this.hero.rotation.y = t * 0.15;
    // hall
    this.notes.set(st.notesCase ?? 6);
    (this.plaque.material as THREE.MeshBasicMaterial).opacity = st.plaque ?? 1;
    // room
    this.chat.set(st.chat ?? 0);
    this.chatPhone.visible = st.chat !== undefined;
    this.ghosts.forEach((a, i) => { a.card.visible = (st.ghost ?? 0) > 0; (a.card.material as THREE.MeshBasicMaterial).opacity = (st.ghost ?? 0) * (0.55 + 0.15 * Math.sin(t * 1.5 + i)); });
    if (st.feed !== undefined) {
      this.feed.set(st.feed);
      const m = this.w.roomScreen.mesh!.material as THREE.MeshBasicMaterial;
      if (m.map !== this.feed.t) { m.map = this.feed.t; m.needsUpdate = true; }
    }
    // page: my own handwriting and pen
    const wv = st.write ?? 0;
    if (st.write !== undefined) {
      const [px, py] = penAt(wv);
      const writing = (wv % 10) > 0.02 && (wv % 10) < pageLines(Math.floor(wv / 10)).length - 0.02;
      if (writing) { this.w.pen.position.set((px / 768 - 0.5) * 0.75, 0.02 + Math.abs(Math.sin(wv * 60)) * 0.008, (py / 1024 - 0.5) * 1.0); this.w.pen.rotation.set(0.5, 0, -0.45); }
    }
  }
}
