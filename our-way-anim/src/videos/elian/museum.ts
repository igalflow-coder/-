// Daily shorts, series "An item from your home in the museum of 2140" (Dec 2026). Four everyday objects, one short each:
//  alarm clock (bedroom), a ring of seven keys (hallway and a street of seven doors), fridge magnets (the milk kitchen's
//  fridge door), the dog and the round floor-cleaning machine (the milk kitchen's floor). 2140 is one gold archive room:
//  a row of glass cases on pedestals that all hold the item of the day, two children, and a wall screen behind them.
// Every object is generic: no real brand, logo or interface.
import * as THREE from "three";
import { World, toon, glow, mesh, softPlane, radialTex, Actor, setMap } from "./world";
import { cardTexture } from "../buddha/figures";
import { NOINK } from "../buddha/ink";
import { DynTex, rng, SANS, SERIF, stoneTex, wallTex } from "./paint";
import { Thread, CYAN, canvasTex, Milk } from "./milk";
import { fillInk, line, shade, drawChildBack, drawChildHands } from "./figures";

type G = CanvasRenderingContext2D;
type V3 = [number, number, number];
const GOLDC: V3 = [1.9, 1.05, 0.3];
const cl = (x: number) => Math.max(0, Math.min(1, x));
const ANTON = "AntonOurWay";
export const ITEM = { alarm: 0, keys: 1, magnets: 2, vacuum: 3 } as const;

// ------------------------------------------------------------------ textures
/** clock dial at hh:mm (v = minutes after 6:00, so 30 = 6:30) */
const clockDraw = (g: G, v: number, W: number, H: number) => {
  const cx = W / 2, cy = H / 2, R = W * 0.47;
  g.fillStyle = "#f8f1df"; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill();
  g.strokeStyle = "#2a2232"; g.lineWidth = W * 0.02; g.stroke();
  g.fillStyle = "#2a2232"; g.font = `bold ${Math.round(W * 0.12)}px ${SERIF}`; g.textAlign = "center"; g.textBaseline = "middle";
  for (let h = 1; h <= 12; h++) { const a = (h / 12) * Math.PI * 2; g.fillText(String(h), cx + Math.sin(a) * R * 0.74, cy - Math.cos(a) * R * 0.74); }
  const hand = (a: number, len: number, w: number, col: string) => { g.save(); g.translate(cx, cy); g.rotate(a); g.fillStyle = col; g.fillRect(-w / 2, -len, w, len + R * 0.1); g.restore(); };
  const min = v % 60, hr = 6 + v / 60;
  hand((hr / 12) * Math.PI * 2, R * 0.45, W * 0.05, "#2a2232");
  hand((min / 60) * Math.PI * 2, R * 0.7, W * 0.035, "#2a2232");
  hand(((6 + 25 / 60) / 12) * Math.PI * 2, R * 0.55, W * 0.02, "#d0362c"); // the alarm hand, just before 6:30
  g.fillStyle = "#d0362c"; g.beginPath(); g.arc(cx, cy, W * 0.035, 0, 7); g.fill();
};
/** a person seen from behind, warm silhouette (no faces): x = centre, y = feet, h = height in px */
const backFig = (g: G, x: number, y: number, h: number, top: string, hair: string, dress = false) => {
  const w = h * 0.28;
  g.fillStyle = top; g.beginPath();
  if (dress) { g.moveTo(x - w * 0.45, y - h * 0.78); g.lineTo(x - w * 0.95, y); g.lineTo(x + w * 0.95, y); g.lineTo(x + w * 0.45, y - h * 0.78); }
  else { g.moveTo(x - w * 0.55, y - h * 0.8); g.lineTo(x - w * 0.5, y); g.lineTo(x + w * 0.5, y); g.lineTo(x + w * 0.55, y - h * 0.8); }
  g.closePath(); g.fill();
  g.fillStyle = hair; g.beginPath(); g.ellipse(x, y - h * 0.88, w * 0.36, h * 0.11, 0, 0, 7); g.fill();
};
/** an old photo print: white border, warm faded colours */
const photo = (g: G, draw: () => void) => {
  g.fillStyle = "#fbf8f0"; g.fillRect(0, 0, 256, 256);
  g.save(); g.beginPath(); g.rect(16, 16, 224, 196); g.clip(); draw();
  g.fillStyle = "rgba(255,200,120,0.18)"; g.fillRect(16, 16, 224, 196); g.restore();
};
const magnetTex = (kind: number) => canvasTex(256, 256, (g) => {
  if (kind >= 6) {
    if (kind === 6) photo(g, () => { // you, holding your baby, by a window
      const gr = g.createLinearGradient(0, 16, 0, 212); gr.addColorStop(0, "#f6d6a0"); gr.addColorStop(1, "#c98a5a"); g.fillStyle = gr; g.fillRect(16, 16, 224, 196);
      g.fillStyle = "rgba(255,250,230,0.7)"; g.fillRect(150, 30, 70, 110);
      backFig(g, 120, 240, 210, "#5a6a9a", "#3a2418");
      g.fillStyle = "#f6efdf"; g.beginPath(); g.ellipse(146, 82, 26, 34, -0.4, 0, 7); g.fill();
      g.fillStyle = "#e8b890"; g.beginPath(); g.arc(152, 52, 14, 0, 7); g.fill();
    });
    else if (kind === 7) photo(g, () => { // you, on a hill, arms up
      g.fillStyle = "#9fd0f0"; g.fillRect(16, 16, 224, 196);
      g.fillStyle = "#5a9a5a"; g.beginPath(); g.moveTo(16, 170); g.quadraticCurveTo(128, 100, 240, 160); g.lineTo(240, 212); g.lineTo(16, 212); g.fill();
      g.fillStyle = "#3a7a4a"; g.beginPath(); g.moveTo(16, 200); g.quadraticCurveTo(100, 160, 240, 196); g.lineTo(240, 212); g.lineTo(16, 212); g.fill();
      backFig(g, 128, 128, 70, "#d0562c", "#2a1a12");
      g.strokeStyle = "#d0562c"; g.lineWidth = 7; g.beginPath(); g.moveTo(120, 80); g.lineTo(108, 52); g.moveTo(136, 80); g.lineTo(148, 52); g.stroke();
      g.fillStyle = "#4a3a2a"; g.fillRect(121, 76, 14, 20);
    });
    else if (kind === 8) photo(g, () => { // your wedding: the two of you from behind, under an arch of flowers
      g.fillStyle = "#e8f0e0"; g.fillRect(16, 16, 224, 196);
      g.strokeStyle = "#6aa65a"; g.lineWidth = 14; g.beginPath(); g.arc(128, 170, 92, Math.PI, 0); g.stroke();
      for (let i = 0; i < 14; i++) { const a = Math.PI + (i / 13) * Math.PI; g.fillStyle = i % 2 ? "#f4b8c8" : "#fbf6ea"; g.beginPath(); g.arc(128 + Math.cos(a) * 92, 170 + Math.sin(a) * 92, 9, 0, 7); g.fill(); }
      backFig(g, 106, 214, 120, "#fbfbf6", "#6a4a2a", true);
      backFig(g, 152, 214, 132, "#22263a", "#2a1a12");
    });
    else photo(g, () => { // a wedding you don't remember: save the date, two strangers
      g.fillStyle = "#f4e6ea"; g.fillRect(16, 16, 224, 196);
      g.fillStyle = "#8a4a5a"; g.font = `bold 30px ${SERIF}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("SAVE THE DATE", 128, 50);
      g.font = `italic 24px ${SERIF}`; g.fillText("A & L  ·  06.06.2026", 128, 86);
      backFig(g, 108, 206, 96, "#fbfbf6", "#c9a35a", true); backFig(g, 148, 206, 104, "#4a4e6a", "#3a2a1a");
    });
    g.strokeStyle = "rgba(42,34,50,0.35)"; g.lineWidth = 3; g.strokeRect(2, 2, 252, 252);
    return;
  }
  const pal = [["#f6c987", "#e8935a"], ["#8fd0f0", "#f4e2b0"], ["#2a3468", "#f2cf7a"], ["#a8d08a", "#6a8ab0"], ["#f6efdf", "#d0362c"], ["#f4d6e0", "#6aa65a"]][kind];
  g.fillStyle = "#fbf6ea"; g.fillRect(0, 0, 256, 256);
  g.fillStyle = pal[0]; g.fillRect(14, 14, 228, 228);
  g.strokeStyle = "#2a2232"; g.lineWidth = 6;
  if (kind === 0) { // tower: an iron lattice tower against a sunset
    g.fillStyle = "#f6c987"; g.fillRect(14, 14, 228, 228); g.fillStyle = "#e8935a"; g.fillRect(14, 150, 228, 92);
    g.beginPath(); g.moveTo(128, 30); g.lineTo(78, 236); g.lineTo(100, 236); g.lineTo(128, 150); g.lineTo(156, 236); g.lineTo(178, 236); g.closePath(); g.fillStyle = "#3a2a3a"; g.fill();
    g.fillRect(96, 120, 64, 8); g.fillRect(108, 80, 40, 6);
  } else if (kind === 1) { // beach: sea, sand, sun, umbrella
    g.fillStyle = "#8fd0f0"; g.fillRect(14, 14, 228, 120); g.fillStyle = "#2a8ac0"; g.fillRect(14, 134, 228, 40); g.fillStyle = "#f4e2b0"; g.fillRect(14, 174, 228, 68);
    g.fillStyle = "#ffd860"; g.beginPath(); g.arc(190, 60, 26, 0, 7); g.fill();
    g.fillStyle = "#d0362c"; g.beginPath(); g.arc(80, 170, 46, Math.PI, 0); g.fill(); g.fillStyle = "#3a2a3a"; g.fillRect(78, 168, 5, 60);
  } else if (kind === 2) { // a city at night: towers with lit windows
    g.fillStyle = "#2a3468"; g.fillRect(14, 14, 228, 228);
    const r = rng(7);
    for (let i = 0; i < 9; i++) { const x = 14 + i * 26, h = 60 + r() * 130; g.fillStyle = "#151a38"; g.fillRect(x, 242 - h, 24, h); g.fillStyle = "#f2cf7a"; for (let y = 250 - h; y < 236; y += 14) if (r() > 0.45) g.fillRect(x + 5 + (r() > 0.5 ? 9 : 0), y, 6, 6); }
  } else if (kind === 3) { // mountains and a lake
    g.fillStyle = "#cfe6f4"; g.fillRect(14, 14, 228, 228); g.fillStyle = "#6a8ab0"; g.beginPath(); g.moveTo(14, 180); g.lineTo(90, 60); g.lineTo(150, 150); g.lineTo(200, 90); g.lineTo(242, 160); g.lineTo(242, 242); g.lineTo(14, 242); g.fill();
    g.fillStyle = "#fbf6ea"; g.beginPath(); g.moveTo(90, 60); g.lineTo(72, 90); g.lineTo(108, 90); g.fill(); g.fillStyle = "#4a8ad0"; g.fillRect(14, 196, 228, 46);
  } else if (kind === 4) { // a heart that says HOME
    g.fillStyle = "#d0362c"; g.beginPath(); g.moveTo(128, 220); g.bezierCurveTo(10, 140, 40, 30, 128, 80); g.bezierCurveTo(216, 30, 246, 140, 128, 220); g.fill();
    g.fillStyle = "#fbf6ea"; g.font = `bold 44px ${ANTON}, ${SANS}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("HOME", 128, 130);
  } else { // a child's drawing of the sun
    g.fillStyle = "#ffd860"; g.beginPath(); g.arc(128, 128, 50, 0, 7); g.fill();
    g.strokeStyle = "#e8935a"; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.beginPath(); g.moveTo(128 + Math.cos(a) * 64, 128 + Math.sin(a) * 64); g.lineTo(128 + Math.cos(a) * 100, 128 + Math.sin(a) * 100); g.stroke(); }
  }
  g.strokeStyle = "rgba(42,34,50,0.6)"; g.lineWidth = 6; g.strokeRect(14, 14, 228, 228);
});
const ease01 = (x: number) => { const u = cl(x); return u * u * (3 - 2 * u); };
/** the brass plate under the case. v = item * 100000 + the "found in" count for the alarm clock */
export const PLATE: [string, string][] = [["ITEM 031 · ALARM CLOCK", "FOUND IN # BEDROOMS"], ["ITEM 036 · 7 KEYS, 1 COAT", "THE DOORS: 6 GONE, 1 LOCKED"], ["ITEM 037 · FRIDGE MAGNETS", "11 PICTURES, 1 KITCHEN"], ["ITEM 035 · FLOOR MACHINE", "SEE ITS LOG ON THE WALL"]];
const plateDraw = (g: G, v: number, W: number, H: number) => {
  const it = Math.floor(v / 100000), n = v % 100000;
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#e8c97a"); gr.addColorStop(0.5, "#c9a35a"); gr.addColorStop(1, "#8a6a30");
  g.fillStyle = gr; g.beginPath(); g.roundRect(4, 4, W - 8, H - 8, 16); g.fill();
  g.fillStyle = "#2a1d0c"; g.textAlign = "center"; g.textBaseline = "middle";
  const fit = (txt: string, px: number, bold: string, y: number) => { let f = px; do { g.font = `${bold}${f}px ${SERIF}`; f -= 2; } while (g.measureText(txt).width > W - 60 && f > 12); g.fillText(txt, W / 2, y); };
  fit(PLATE[it][0], 44, "bold ", 66);
  fit(PLATE[it][1].replace("#", n.toLocaleString("en-US")), 36, "", 136);
};
const beamTex = () => canvasTex(128, 512, (g) => {
  const h = g.createLinearGradient(0, 0, 128, 0); h.addColorStop(0, "rgba(255,220,160,0)"); h.addColorStop(0.5, "rgba(255,226,170,0.55)"); h.addColorStop(1, "rgba(255,220,160,0)");
  g.fillStyle = h; g.fillRect(0, 0, 128, 512);
  g.globalCompositeOperation = "destination-in"; const v = g.createLinearGradient(0, 0, 0, 512); v.addColorStop(0, "rgba(0,0,0,0.2)"); v.addColorStop(1, "rgba(0,0,0,1)"); g.fillStyle = v; g.fillRect(0, 0, 128, 512);
});
/** the number sign of a front door */
const numTex = (n: number) => canvasTex(256, 256, (g) => {
  g.fillStyle = "#f4ead0"; g.beginPath(); g.roundRect(6, 6, 244, 244, 26); g.fill();
  g.strokeStyle = "#2a2232"; g.lineWidth = 12; g.stroke();
  g.fillStyle = "#2a2232"; g.font = `bold 190px ${SERIF}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(String(n), 128, 140);
});
const plateTex = (text: string) => canvasTex(512, 140, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 140); gr.addColorStop(0, "#e8c97a"); gr.addColorStop(0.5, "#c9a35a"); gr.addColorStop(1, "#8a6a30");
  g.fillStyle = gr; g.beginPath(); g.roundRect(4, 4, 504, 132, 14); g.fill();
  g.fillStyle = "#2a1d0c"; g.font = `bold 58px ${SERIF}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 256, 74);
});
/** the archive wall screen. v < 100: a landscape that drifts (v = seconds); v >= 100: the machine's log, v - 100 = lines shown */
const LOG = ["06:02  DOG AWAKE  >  PAUSE", "06:40  DOG BARKING  >  RETREAT", "09:15  HOUSE EMPTY  >  CLEAN", "13:38  DOG ASLEEP  >  QUIET MODE",
  "13:39  WAIT", "14:52  WAIT", "16:20  DOG AWAKE  >  STAY STILL", "17:05  DOG CLOSE  >  STAY STILL", "21:30  DOG ASLEEP  >  QUIET MODE", "21:31  WAIT"];
/** more wall-screen modes (v >= 200) added by the second week of objects (objects2.ts) */
export const WALL_EXT: { draw?: (g: G, v: number, W: number, H: number) => void } = {};
const wallDraw = (g: G, v: number, W: number, H: number) => {
  if (v >= 200 && WALL_EXT.draw) { WALL_EXT.draw(g, v, W, H); return; }
  if (v >= 100) {
    g.fillStyle = "#0a1022"; g.fillRect(0, 0, W, H);
    g.fillStyle = "#6eebff"; g.font = `bold 52px ${ANTON}, ${SANS}`; g.textAlign = "center"; g.textBaseline = "alphabetic"; g.fillText("MACHINE LOG · 2026", W / 2, 110);
    g.fillStyle = "rgba(110,235,255,0.25)"; g.fillRect(W / 2 - 330, 135, 660, 4);
    g.font = `30px 'DejaVu Sans Mono', monospace`;
    const n = Math.min(LOG.length, v - 100);
    for (let i = 0; i < Math.floor(n); i++) { const q = LOG[i].includes("WAIT") || LOG[i].includes("QUIET"); g.fillStyle = q ? "#f2cf7a" : "#a8f4ff"; g.fillText(LOG[i], W / 2, 200 + i * 56); }
    return;
  }
  const t = v;
  const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, "#f2c882"); sky.addColorStop(0.55, "#f6e0b4"); sky.addColorStop(1, "#c9d8e8");
  g.fillStyle = sky; g.fillRect(0, 0, W, H);
  g.fillStyle = "rgba(255,240,200,0.9)"; g.beginPath(); g.arc(W * 0.7, H * 0.32, 70, 0, 7); g.fill();
  const ridge = (y0: number, amp: number, col: string, sp: number, seed: number) => {
    g.fillStyle = col; g.beginPath(); g.moveTo(0, H);
    for (let x = 0; x <= W; x += 16) { const u = x / W * 6 + t * sp + seed; g.lineTo(x, y0 - amp * (0.5 + 0.3 * Math.sin(u * 1.7) + 0.2 * Math.sin(u * 4.1 + 1))); }
    g.lineTo(W, H); g.closePath(); g.fill();
  };
  ridge(H * 0.62, 180, "#b9a6c8", 0.02, 1); ridge(H * 0.74, 140, "#8a7aa8", 0.04, 4); ridge(H * 0.86, 90, "#5a5a88", 0.07, 9);
  // a cyan scan line passes: the wall is a screen
  const sy = ((t * 0.25) % 1) * H; g.fillStyle = "rgba(110,235,255,0.18)"; g.fillRect(0, sy, W, 6);
};

// ------------------------------------------------------------------ cards
/** The dog in profile, in the card language (600 x 1000, soles at 975). pose 0 stand (tail up), 1 bark, 2 asleep. */
const drawDog = (g: G, pose: number, wag = 0) => {
  // drawn facing left, mirrored so the dog faces right, towards the floor machine
  g.translate(600, 0); g.scale(-1, 1);
  const fur = "#c8864a", dark = "#8a5428";
  if (pose === 2) {
    g.beginPath(); g.ellipse(300, 905, 200, 70, 0, 0, Math.PI * 2); fillInk(g, fur); shade(g, 300, 200);
    g.beginPath(); g.ellipse(150, 900, 72, 56, -0.2, 0, Math.PI * 2); fillInk(g, fur);
    g.beginPath(); g.moveTo(120, 860); g.quadraticCurveTo(96, 920, 130, 940); g.quadraticCurveTo(150, 900, 140, 862); g.closePath(); fillInk(g, dark, 5);
    line(g, [[110, 905], [140, 912]], "#241726", 5);
    g.beginPath(); g.moveTo(480, 920); g.quadraticCurveTo(560, 930, 520, 970); g.quadraticCurveTo(470, 960, 440, 950); g.closePath(); fillInk(g, fur, 6);
    return;
  }
  // legs
  for (const x of [190, 230, 390, 430]) { g.beginPath(); g.rect(x - 16, 800, 32, 172); fillInk(g, x % 40 === 30 ? dark : fur, 5); }
  // body
  g.beginPath(); g.ellipse(310, 770, 175, 90, 0, 0, Math.PI * 2); fillInk(g, fur); shade(g, 320, 200);
  // tail
  const tw = Math.sin(wag * Math.PI * 2) * 30;
  g.beginPath(); g.moveTo(470, 740); g.quadraticCurveTo(540 + tw, 660, 520 + tw * 1.4, 590); g.lineTo(500 + tw * 1.4, 600); g.quadraticCurveTo(510 + tw, 670, 455, 760); g.closePath(); fillInk(g, fur, 6);
  // neck and head
  const up = pose === 1 ? -20 : 0;
  g.beginPath(); g.moveTo(160, 730); g.quadraticCurveTo(140, 640 + up, 160, 600 + up); g.lineTo(230, 610 + up); g.quadraticCurveTo(250, 690, 240, 740); g.closePath(); fillInk(g, fur);
  g.beginPath(); g.ellipse(160, 590 + up, 80, 64, 0, 0, Math.PI * 2); fillInk(g, fur);
  // snout: open when barking
  if (pose === 1) {
    g.beginPath(); g.moveTo(100, 570 + up); g.lineTo(26, 572 + up); g.lineTo(30, 600 + up); g.lineTo(96, 600 + up); g.closePath(); fillInk(g, fur, 6);
    g.beginPath(); g.moveTo(98, 612 + up); g.lineTo(36, 640 + up); g.lineTo(46, 656 + up); g.lineTo(108, 630 + up); g.closePath(); fillInk(g, fur, 6);
    for (let i = 0; i < 3; i++) line(g, [[10 - i * 4, 560 + up - i * 40 + 30], [-30, 540 + up - i * 50 + 30]], "#241726", 6);
  } else {
    g.beginPath(); g.moveTo(100, 576); g.quadraticCurveTo(30, 580, 34, 610); g.quadraticCurveTo(60, 630, 104, 624); g.closePath(); fillInk(g, fur, 6);
  }
  g.beginPath(); g.arc(34, 588 + up, 10, 0, 7); g.fillStyle = "#241726"; g.fill();
  // ear
  g.beginPath(); g.moveTo(180, 540 + up); g.quadraticCurveTo(230, 560 + up, 214, 640 + up); g.quadraticCurveTo(186, 620 + up, 170, 552 + up); g.closePath(); fillInk(g, dark, 5);
  g.beginPath(); g.arc(128, 576 + up, 8, 0, 7); g.fillStyle = "#241726"; g.fill();
};
/** An old wool coat on a hook, from the front (the keys hang out of its pocket in the scene). */
const drawCoat = (g: G) => {
  g.beginPath(); g.moveTo(300, 90); g.quadraticCurveTo(210, 140, 170, 300); g.quadraticCurveTo(140, 620, 150, 960); g.lineTo(450, 960); g.quadraticCurveTo(460, 620, 430, 300); g.quadraticCurveTo(390, 140, 300, 90); g.closePath();
  fillInk(g, "#6a5a48"); shade(g, 320, 160);
  line(g, [[300, 120], [300, 960]], "#3a2e24", 6);
  g.beginPath(); g.moveTo(240, 110); g.lineTo(300, 260); g.lineTo(360, 110); g.strokeStyle = "#3a2e24"; g.lineWidth = 8; g.stroke();
  for (const y of [360, 480, 600]) { g.beginPath(); g.arc(318, y, 12, 0, 7); fillInk(g, "#2a2232", 4); }
  g.beginPath(); g.rect(340, 600, 90, 22); fillInk(g, "#5a4a3a", 5);
};

// ------------------------------------------------------------------ the objects
const red = () => new THREE.MeshStandardMaterial({ color: "#c43a2e", metalness: 0.35, roughness: 0.35 });
const chrome = () => new THREE.MeshStandardMaterial({ color: "#d8dce2", metalness: 0.9, roughness: 0.2 });
const brass = () => new THREE.MeshStandardMaterial({ color: "#d6aa52", metalness: 0.85, roughness: 0.3 });

/** twin-bell alarm clock facing +z, base at y = 0, about 0.2 m tall. Returns the parts that move. */
const alarmClock = (parent: THREE.Object3D, dial: DynTex) => {
  const C = new THREE.Group(), body = new THREE.Group(); C.add(body);
  const R = red(), S = chrome();
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.05, 48), R); drum.rotation.x = Math.PI / 2; drum.position.y = 0.1; body.add(drum);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.007, 12, 48), S); rim.position.set(0, 0.1, 0.026); body.add(rim);
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.07, 48), new THREE.MeshBasicMaterial({ map: dial.t })); face.position.set(0, 0.1, 0.0265); face.layers.set(NOINK); body.add(face);
  const bells: THREE.Mesh[] = [];
  for (const s of [-1, 1]) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.042, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), S);
    b.position.set(s * 0.05, 0.185, -0.005); b.rotation.z = -s * 0.5; body.add(b); bells.push(b);
    const leg = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8), S); leg.position.set(s * 0.05, 0.014, 0); C.add(leg);
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.05, 8), S); strut.position.set(s * 0.045, 0.04, 0); strut.rotation.z = s * 0.4; C.add(strut);
  }
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.005, 8, 24, Math.PI), S); handle.position.set(0, 0.2, -0.005); body.add(handle);
  const hammer = new THREE.Group(); hammer.position.set(0, 0.17, 0.01);
  hammer.add(mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.05, 6), S as unknown as THREE.Material, 0, 0.025, 0));
  hammer.add(mesh(new THREE.SphereGeometry(0.008, 8, 6), S as unknown as THREE.Material, 0, 0.05, 0));
  body.add(hammer);
  const key = new THREE.Group(); key.position.set(0, 0.1, -0.03);
  key.add(mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.02, 6), S as unknown as THREE.Material, 0, 0, -0.01)); key.children[0].rotation.x = Math.PI / 2;
  key.add(mesh(new THREE.BoxGeometry(0.04, 0.02, 0.003), S as unknown as THREE.Material, 0, 0, -0.022));
  body.add(key);
  parent.add(C);
  return { C, body, hammer, key };
};

/** one key, lying in the xy plane, the ring hole at the origin, blade along +x: a round or square bow, a shoulder,
 *  a straight blade with a cut edge of teeth along its bottom and a pointed tip; 5-7 cm long */
const keyGeo = (seed: number) => {
  const r = rng(seed), sh = new THREE.Shape(), L = 0.03 + r() * 0.012, sq = r() > 0.5, B = 0.011;
  const bx = 0.008, x0 = bx + B * 0.85, x1 = x0 + 0.006 + L;
  // bow (outer), drawn counter-clockwise from the top of the neck
  if (sq) { sh.moveTo(x0, 0.0045); sh.lineTo(x0, B * 0.9); sh.quadraticCurveTo(x0, B * 1.1, x0 - 0.003, B * 1.1); sh.lineTo(bx - B + 0.003, B * 1.1); sh.quadraticCurveTo(bx - B, B * 1.1, bx - B, B * 0.9); sh.lineTo(bx - B, -B * 0.9); sh.quadraticCurveTo(bx - B, -B * 1.1, bx - B + 0.003, -B * 1.1); sh.lineTo(x0 - 0.003, -B * 1.1); sh.quadraticCurveTo(x0, -B * 1.1, x0, -B * 0.9); sh.lineTo(x0, -0.0045); }
  else { sh.moveTo(x0, 0.0045); sh.absarc(bx, 0, B, Math.asin(0.0045 / B), Math.PI * 2 - Math.asin(0.0045 / B), false); sh.lineTo(x0, -0.0045); }
  // shoulder, then the teeth along the bottom edge, the tip, and back along the straight top edge
  sh.lineTo(x0 + 0.003, -0.0055); sh.lineTo(x0 + 0.006, -0.0045);
  const n = 5; let x = x0 + 0.006;
  for (let i = 0; i < n; i++) { const d = 0.0012 + r() * 0.002, w = (x1 - 0.004 - x) / (n - i); sh.lineTo(x + w * 0.35, -0.0045 - d); sh.lineTo(x + w * 0.65, -0.0045 - d); sh.lineTo(x + w, -0.0045); x += w; }
  sh.lineTo(x1, -0.0015); sh.lineTo(x1 - 0.002, 0.0045); sh.lineTo(x0, 0.0045);
  const hole = new THREE.Path(); hole.absarc(bx - B * 0.45, 0, 0.0028, 0, Math.PI * 2, true); sh.holes.push(hole);
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.002, bevelEnabled: true, bevelThickness: 0.0006, bevelSize: 0.0006, bevelSegments: 1, curveSegments: 16 });
  geo.translate(-(bx - B * 0.45), 0, -0.001);
  return geo;
};
/** the seven keys: brass, nickel, one with a blue rubber head, one with a red one */
const keyMesh = (i: number) => {
  const k = new THREE.Mesh(keyGeo(10 + i), [1, 4].includes(i) ? chrome() : brass());
  if (i === 2 || i === 5) {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.0125, 0.0125, 0.005, 24), toon(i === 2 ? "#2a6ad0" : "#c43a2e"));
    cap.rotation.x = Math.PI / 2; cap.position.set(0.0045, 0, 0); k.add(cap);
  }
  return k;
};
/** a ring of seven keys hanging from the top of the ring (at the group origin), fanned out below it */
const keyRing = (parent: THREE.Object3D) => {
  const K = new THREE.Group(), swing = new THREE.Group(); K.add(swing);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.0018, 10, 40), chrome()); ring.position.y = -0.02; swing.add(ring);
  const keys: THREE.Mesh[] = [];
  // real keys hang almost straight down from the bottom of the ring, bunched, each turned a little
  for (let i = 0; i < 7; i++) {
    const k = keyMesh(i);
    const holder = new THREE.Group(); holder.position.set((i - 3) * 0.0025, -0.038 + Math.abs(i - 3) * 0.0015, (i - 3) * 0.0035);
    holder.rotation.set(0, (i % 2 ? 1 : -1) * 0.35, -Math.PI / 2 + (i - 3) * 0.075); holder.add(k); swing.add(holder); keys.push(k);
  }
  parent.add(K);
  return { K, swing, keys };
};

/** the round floor-cleaning machine: a low disc with a cyan light, front facing +z */
const floorBot = (parent: THREE.Object3D) => {
  const B = new THREE.Group();
  B.add(mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.07, 48), toon("#2a2c34"), 0, 0.045, 0));
  B.add(mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.012, 48), toon("#4a4e5a"), 0, 0.085, 0));
  B.add(mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.02, 24), toon("#d8dce2"), 0, 0.09, -0.02));
  const bump = new THREE.Mesh(new THREE.CylinderGeometry(0.172, 0.172, 0.03, 48, 1, true, -Math.PI / 2.4, Math.PI / 1.2), toon("#15161a")); bump.position.y = 0.04; B.add(bump);
  const led = new THREE.Mesh(new THREE.CircleGeometry(0.012, 16), glow(...CYAN)); led.rotation.x = -Math.PI / 2; led.position.set(0, 0.093, 0.08); led.layers.set(NOINK); B.add(led);
  const halo = softPlane(0.16, 0.16, radialTex("rgba(120,240,255,0.9)", "rgba(40,200,255,0)"), "#ffffff", 0.8); halo.position.set(0, 0.1, 0.08); B.add(halo);
  parent.add(B);
  return { B, led, halo };
};

// ------------------------------------------------------------------ the sets
export class Museum {
  // bedroom
  clock!: ReturnType<typeof alarmClock>; dial!: DynTex; sunRoom!: THREE.PointLight; blanket!: THREE.Mesh; dawn!: THREE.Mesh;
  // hallway
  ring!: ReturnType<typeof keyRing>; lockKey!: THREE.Group; hallLight!: THREE.PointLight; doors: THREE.Group[] = []; signs: THREE.Mesh[] = []; doorGlow!: THREE.Mesh; dust!: THREE.Points;
  // kitchen additions (the milk kitchen): magnets, dog, floor machine, threads
  magnets: THREE.Group[] = []; dogTex: THREE.Texture[][] = []; dog!: Actor; bot!: ReturnType<typeof floorBot>; dogThread!: Thread; botThread!: Thread; nightLight!: THREE.PointLight;
  // vitrine (2140)
  cases: { items: THREE.Group[]; clock?: ReturnType<typeof alarmClock> }[] = []; caseDials: DynTex[] = [];
  wall!: DynTex; kids: Actor[] = []; kidTex: THREE.Texture[][] = []; plate!: DynTex; beam!: THREE.Mesh; beamDust!: THREE.Points; door2!: THREE.Mesh; door2Spill!: THREE.Mesh;

  constructor(private w: World, private milk: Milk) {
    this.bedroom(); this.hallway(); this.kitchenAdd(); this.vitrine();
    w.hooks.push((st, cam, f) => this.update(st, cam, f));
  }

  private bedroom() {
    const R = this.w.sets.bedroom;
    R.add(mesh(new THREE.BoxGeometry(10, 0.2, 10), toon("#8a6a4e"), 0, -0.1, 0));
    const wall = toon("#ffffff", wallTex("#c8d0dc"));
    R.add(mesh(new THREE.BoxGeometry(1.6, 3, 0.2), wall, -2.4, 1.5, -2)); R.add(mesh(new THREE.BoxGeometry(3.2, 3, 0.2), wall, 1.6, 1.5, -2));
    R.add(mesh(new THREE.BoxGeometry(1.6, 1.0, 0.2), wall, -0.8, 0.5, -2)); R.add(mesh(new THREE.BoxGeometry(1.6, 0.7, 0.2), wall, -0.8, 2.65, -2));
    R.add(mesh(new THREE.BoxGeometry(0.2, 3, 8), wall, -3.2, 1.5, 2));
    // the window: pale dawn behind thin curtains
    this.dawn = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.3), glow(2.0, 1.5, 1.1)); this.dawn.position.set(-0.8, 1.65, -2.2); this.dawn.layers.set(NOINK); R.add(this.dawn);
    for (const x of [-1.45, -0.15]) R.add(mesh(new THREE.BoxGeometry(0.35, 1.6, 0.04), toon("#e8e0f0"), x, 1.6, -1.85));
    // the bed: frame, mattress, pillow, a lump under the blanket
    R.add(mesh(new THREE.BoxGeometry(1.7, 0.35, 2.2), toon("#6a4a32"), 0.1, 0.18, -0.85));
    R.add(mesh(new THREE.BoxGeometry(1.6, 0.22, 2.1), toon("#f2efe8"), 0.1, 0.46, -0.85));
    R.add(mesh(new THREE.BoxGeometry(1.75, 1.0, 0.1), toon("#6a4a32"), 0.1, 0.6, -1.95));
    const pillow = mesh(new THREE.SphereGeometry(0.3, 16, 10), toon("#ffffff"), -0.25, 0.62, -1.6); pillow.scale.set(1.1, 0.35, 0.7); R.add(pillow);
    this.blanket = mesh(new THREE.SphereGeometry(0.5, 20, 12), toon("#5a7aa8"), 0.15, 0.58, -0.7); this.blanket.scale.set(1.5, 0.35, 1.8); R.add(this.blanket);
    // the nightstand, a lamp and the clock
    R.add(mesh(new THREE.BoxGeometry(0.5, 0.55, 0.45), toon("#7a5a3e"), 1.35, 0.275, -1.45));
    R.add(mesh(new THREE.BoxGeometry(0.4, 0.02, 0.02), toon("#c9a35a"), 1.35, 0.4, -1.22));
    R.add(mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.04, 16), toon("#3a3030"), 1.52, 0.57, -1.6));
    R.add(mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.3, 8), toon("#3a3030"), 1.52, 0.72, -1.6));
    R.add(mesh(new THREE.CylinderGeometry(0.08, 0.13, 0.16, 16, 1, true), toon("#f0e2c4"), 1.52, 0.9, -1.6));
    this.dial = new DynTex(512, 512, clockDraw, 1 / 60);
    this.clock = alarmClock(R, this.dial);
    this.clock.C.position.set(1.28, 0.55, -1.42); this.clock.C.rotation.y = -0.35;
    this.sunRoom = new THREE.PointLight("#ffd6a0", 1.2, 7, 2); this.sunRoom.position.set(-0.6, 2.0, -1.0); R.add(this.sunRoom);
  }

  private hallway() {
    const R = this.w.sets.hallway;
    R.add(mesh(new THREE.BoxGeometry(40, 0.2, 10), toon("#9a8a78"), 8, -0.1, 0));
    const wall = toon("#ffffff", wallTex("#d9c9a8"));
    // part 1, x -2..2: the coat on its hook and the front door with its lock
    R.add(mesh(new THREE.BoxGeometry(5, 3, 0.2), wall, 0, 1.5, -1.5));
    R.add(mesh(new THREE.BoxGeometry(0.4, 0.05, 0.05), toon("#c9a35a"), -0.9, 1.9, -1.35));
    const coat = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 1.25), new THREE.MeshBasicMaterial({ map: cardTexture(drawCoat), alphaTest: 0.5, color: "#fff4e4" }));
    coat.position.set(-0.9, 1.3, -1.36); coat.layers.set(NOINK); R.add(coat);
    this.ring = keyRing(R); this.ring.K.position.set(-0.68, 1.05, -1.3);
    // the ring hangs on a real hook: a small wooden key board on the wall and a brass hook through the ring
    R.add(mesh(new THREE.BoxGeometry(0.2, 0.1, 0.02), toon("#7a5232"), -0.68, 1.07, -1.39));
    const hookM = brass() as unknown as THREE.Material;
    const rod = mesh(new THREE.CylinderGeometry(0.0035, 0.0035, 0.11, 10), hookM, -0.68, 1.051, -1.33); rod.rotation.x = Math.PI / 2; R.add(rod);
    R.add(mesh(new THREE.CylinderGeometry(0.0035, 0.0035, 0.022, 10), hookM, -0.68, 1.061, -1.276));
    R.add(mesh(new THREE.SphereGeometry(0.005, 10, 8), hookM, -0.68, 1.072, -1.276));
    for (const dx of [-0.07, 0.07]) { const sc = mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.006, 10), hookM, -0.68 + dx, 1.07, -1.378); sc.rotation.x = Math.PI / 2; R.add(sc); }
    const door = toon("#7a3a2a");
    R.add(mesh(new THREE.BoxGeometry(0.95, 2.1, 0.08), door, 0.9, 1.05, -1.38));
    R.add(mesh(new THREE.BoxGeometry(0.12, 0.2, 0.02), brass() as unknown as THREE.Material, 1.25, 1.0, -1.33));
    const hole = mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.01, 12), toon("#111111"), 1.25, 0.96, -1.32); hole.rotation.x = Math.PI / 2; R.add(hole);
    // a single key in the lock (turned by the shot)
    this.lockKey = new THREE.Group(); this.lockKey.position.set(1.25, 0.96, -1.3);
    const k = new THREE.Mesh(keyGeo(31), brass()); k.rotation.y = Math.PI / 2; k.position.z = 0.06; k.rotation.z = 0; this.lockKey.add(k);
    k.rotation.set(0, Math.PI / 2, 0); k.position.set(0, 0, 0.058);
    R.add(this.lockKey);
    // part 2, x 6..18: a street of seven front doors in one long wall; six go, the last one stays
    R.add(mesh(new THREE.BoxGeometry(16, 3.4, 0.3), toon("#ffffff", wallTex("#cdb89a")), 12, 1.7, -2));
    const cols = ["#2a5a7a", "#7a3a2a", "#4a6a3a", "#6a4a7a", "#a07a2a", "#3a3a4a", "#7a3a2a"];
    for (let i = 0; i < 7; i++) {
      const D = new THREE.Group(); D.position.set(6 + i * 1.5, 0, -1.82);
      // a sign on a bracket, sticking out of the wall above the door, its number readable from down the street
      D.add(mesh(new THREE.BoxGeometry(0.03, 0.03, 0.55), toon("#2a2232"), 0.55, 2.55, 0.27));
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.46), new THREE.MeshBasicMaterial({ map: numTex(i + 1), side: THREE.DoubleSide }));
      sign.rotation.y = -Math.PI / 2; sign.position.set(0.55, 2.27, 0.5); sign.layers.set(NOINK); D.add(sign); this.signs.push(sign);
      D.add(mesh(new THREE.BoxGeometry(0.95, 2.1, 0.08), toon(cols[i]), 0, 1.05, 0));
      D.add(mesh(new THREE.BoxGeometry(1.1, 0.08, 0.12), toon("#efe6d6"), 0, 2.14, 0.02));
      D.add(mesh(new THREE.BoxGeometry(0.1, 0.18, 0.02), brass() as unknown as THREE.Material, 0.32, 1.0, 0.05));
      D.add(mesh(new THREE.BoxGeometry(0.25, 0.04, 0.02), brass() as unknown as THREE.Material, 0, 1.45, 0.05));
      R.add(D); this.doors.push(D);
    }
    // warm light under the seventh door: someone's home is still lit
    this.doorGlow = softPlane(1.3, 0.35, radialTex("rgba(255,214,140,0.95)", "rgba(255,170,60,0)"), "#ffffff", 0);
    this.doorGlow.position.set(15, 0.04, -1.7); this.doorGlow.rotation.x = -Math.PI / 2; R.add(this.doorGlow);
    // dust where the doors were
    const n = 400, pos = new Float32Array(n * 3), r = rng(5);
    for (let i = 0; i < n; i++) { pos[i * 3] = 6 + r() * 8.5; pos[i * 3 + 1] = r() * 2.6; pos[i * 3 + 2] = -1.7 + r() * 0.6; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    this.dust = new THREE.Points(geo, new THREE.PointsMaterial({ color: "#fff0d0", size: 0.03, transparent: true, opacity: 0 }));
    this.dust.layers.set(NOINK); R.add(this.dust);
    const L = new THREE.PointLight("#fff0d8", 1.5, 8, 2); L.position.set(0, 2.4, 0.5); R.add(L); this.hallLight = L;
  }

  private kitchenAdd() {
    const R = this.w.sets.kitchen;
    // magnets on the fridge door (the door group from milk.ts; door face at z 0.035, x 0..0.95)
    const spots: [number, number, number, number][] = [[0.5, 1.4, 6, 0.21], [0.2, 1.64, 7, 0.19], [0.46, 1.7, 0, 0.16], [0.74, 1.62, 8, 0.21], [0.22, 1.36, 1, 0.18],
      [0.78, 1.34, 2, 0.17], [0.2, 1.1, 9, 0.19], [0.5, 1.12, 4, 0.17], [0.76, 1.08, 5, 0.15], [0.32, 0.86, 3, 0.16], [0.64, 0.86, 7, 0.14]];
    for (const [x, y, k, s] of spots) {
      const m = new THREE.Group(); m.position.set(x, y, 0.04);
      m.add(mesh(new THREE.BoxGeometry(s, s, 0.012), [toon("#fbf6ea"), toon("#fbf6ea"), toon("#fbf6ea"), toon("#fbf6ea"), new THREE.MeshBasicMaterial({ map: magnetTex(k), color: "#e8e2d8" }), toon("#fbf6ea")], 0, 0, 0.006));
      m.rotation.z = ((x * 37 + y * 11) % 1 - 0.5) * 0.22;
      this.milk.fridgeDoor.add(m); this.magnets.push(m);
    }
    // the dog and the floor machine, on the open floor right of the table
    this.dogTex = [0, 1, 2, 3].map((wg) => [0, 1, 2].map((p) => cardTexture((g) => drawDog(g, p, wg / 4))));
    this.dog = new Actor(this.dogTex[0][0], 0.95, R, 2.6, 1.6);
    this.w.actors.push(this.dog);
    this.bot = floorBot(R); this.bot.B.position.set(3.4, 0, 1.2);
    this.dogThread = new Thread(R, [[2.6, 0.45, 1.6], [2.65, 1.1, 1.4], [2.88, 1.45, 1.3]], 0.02, GOLDC, 120, 0.22);
    (this.dogThread.head.material as THREE.MeshBasicMaterial).map = radialTex("rgba(255,220,150,0.95)", "rgba(255,170,60,0)");
    this.botThread = new Thread(R, [[3.15, 0.12, 1.25], [3.1, 1.1, 1.3], [2.88, 1.45, 1.3]], 0.02, CYAN, 120, 0.22);
    this.nightLight = new THREE.PointLight("#9fb2ff", 0, 6, 2); this.nightLight.position.set(2.6, 1.6, 2.4); R.add(this.nightLight);
  }

  private vitrine() {
    const R = this.w.sets.vitrine;
    const floor = mesh(new THREE.PlaneGeometry(40, 60), toon("#ffffff", stoneTex())); floor.rotation.x = -Math.PI / 2; floor.castShadow = false; floor.receiveShadow = true; floor.position.z = -10; R.add(floor);
    const navy = toon("#1c2650"), gold = toon("#d6a94a"), wallM = toon("#1a2148");
    // dark night-blue walls with one gold line, so the single lit case is the only bright thing in the room
    for (const sx of [-1, 1]) { R.add(mesh(new THREE.BoxGeometry(0.5, 8, 60), wallM, sx * 6, 4, -10)); R.add(mesh(new THREE.BoxGeometry(0.1, 0.08, 60), gold, sx * 5.72, 2.6, -10)); }
    // the wall screen at the back of the room
    this.wall = new DynTex(1600, 800, wallDraw, 1 / 30);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(10, 5), glow(1.15, 1.1, 1.05, this.wall.t)); scr.position.set(0, 3.0, -16); scr.layers.set(NOINK); R.add(scr);
    R.add(mesh(new THREE.BoxGeometry(10.4, 5.4, 0.2), navy, 0, 3.0, -16.15));
    R.add(mesh(new THREE.BoxGeometry(10.6, 0.2, 0.3), gold, 0, 5.75, -16.0));
    // a door of 2140 in the left wall: no handle, no lock; its panel slides away by itself into gold light
    const DF = new THREE.Group(); DF.position.set(-5.72, 0, -2.5); DF.rotation.y = Math.PI / 2; R.add(DF);
    DF.add(mesh(new THREE.BoxGeometry(1.5, 0.12, 0.2), gold, 0, 2.66, 0)); for (const sx of [-1, 1]) DF.add(mesh(new THREE.BoxGeometry(0.12, 2.7, 0.2), gold, sx * 0.75, 1.35, 0));
    const light = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.6), glow(2.6, 1.9, 1.0)); light.position.set(0, 1.3, -0.05); light.layers.set(NOINK); DF.add(light);
    // a pale panel with a cyan seam, so it stands out from the dark wall and its sliding reads at once
    this.door2 = mesh(new THREE.BoxGeometry(1.4, 2.6, 0.08), toon("#e6e9f2"), 0, 1.3, 0.02); DF.add(this.door2);
    const seam = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 2.4), glow(...CYAN)); seam.position.set(-0.6, 0, 0.045); seam.layers.set(NOINK); this.door2.add(seam);
    this.door2Spill = softPlane(3, 3, radialTex("rgba(255,214,140,0.8)", "rgba(255,170,60,0)"), "#ffffff", 0); this.door2Spill.rotation.x = -Math.PI / 2; this.door2Spill.position.set(0, 0.03, 1.3); DF.add(this.door2Spill);
    // ONE glass case on a navy pedestal under a beam of light; it holds the four items, the shot shows one
    const glass = new THREE.MeshStandardMaterial({ color: "#dff4ff", transparent: true, opacity: 0.1, metalness: 0, roughness: 0.05, depthWrite: false });
    const velvet = toon("#3a1a2a");
    this.plate = new DynTex(640, 200, plateDraw, 1);
    {
      const P = new THREE.Group(); P.position.set(-0.6, 0, 0);
      P.add(mesh(new THREE.BoxGeometry(0.7, 1.0, 0.7), navy, 0, 0.5, 0));
      P.add(mesh(new THREE.BoxGeometry(0.76, 0.05, 0.76), gold, 0, 1.02, 0));
      P.add(mesh(new THREE.BoxGeometry(0.6, 0.02, 0.6), velvet, 0, 1.055, 0));
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.5, 0.66), glass); box.position.y = 1.3; box.renderOrder = 2; box.layers.set(NOINK); P.add(box);
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(0.66, 0.5, 0.66)), new THREE.LineBasicMaterial({ color: "#f2cf7a" })); edges.position.y = 1.3; edges.layers.set(NOINK); P.add(edges);
      const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.175), new THREE.MeshBasicMaterial({ map: this.plate.t })); plate.position.set(0, 0.84, 0.355); plate.layers.set(NOINK); P.add(plate);
      // the beam: a soft column of light from the ceiling onto the case, with dust turning in it
      this.beam = softPlane(1.1, 5, beamTex(), "#ffffff", 0.55); this.beam.position.set(0, 3.4, 0); P.add(this.beam);
      const spot = new THREE.SpotLight("#ffe2b0", 30, 8, 0.35, 0.6, 1.5); spot.position.set(0, 5.5, 0.2); spot.target.position.set(0, 1.1, 0); P.add(spot, spot.target);
      const n = 260, pos = new Float32Array(n * 3), r = rng(9);
      for (let i = 0; i < n; i++) { const a = r() * 7, rr = Math.sqrt(r()) * 0.45; pos[i * 3] = Math.cos(a) * rr; pos[i * 3 + 1] = 1.6 + r() * 3.5; pos[i * 3 + 2] = Math.sin(a) * rr; }
      const dg = new THREE.BufferGeometry(); dg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      this.beamDust = new THREE.Points(dg, new THREE.PointsMaterial({ color: "#fff0d0", size: 0.012, transparent: true, opacity: 0.8 })); this.beamDust.layers.set(NOINK); P.add(this.beamDust);
      // the items, all sitting on the velvet at y 1.06
      const items: THREE.Group[] = [];
      const gA = new THREE.Group(), dl = new DynTex(256, 256, clockDraw, 1 / 60); this.caseDials.push(dl);
      const ck = alarmClock(gA, dl); ck.C.scale.setScalar(1.3); gA.position.y = 1.06; P.add(gA); items.push(gA);
      // the seven keys laid out in a row on the velvet, the ring beside them: countable at a glance
      const gK = new THREE.Group(); gK.position.y = 1.068;
      for (let i = 0; i < 7; i++) { const k = keyMesh(i); k.scale.setScalar(1.35); k.rotation.set(-Math.PI / 2, 0, Math.PI / 2); k.position.set(-0.195 + i * 0.065, 0, 0.05); gK.add(k); }
      // a small numbered card in front of each key, like an archive inventory: 1 to 7
      for (let i = 0; i < 7; i++) { const c = new THREE.Mesh(new THREE.PlaneGeometry(0.04, 0.04), new THREE.MeshBasicMaterial({ map: numTex(i + 1) })); c.rotation.x = -Math.PI / 2; c.position.set(-0.195 + i * 0.065, 0.002, 0.12); c.layers.set(NOINK); gK.add(c); }
      P.add(gK); items.push(gK);
      const gM = new THREE.Group(); gM.position.y = 1.07;
      [6, 8, 9, 7, 0, 1, 2, 4, 5].forEach((kk, k) => { const m = mesh(new THREE.BoxGeometry(0.15, 0.012, 0.15), [toon("#fbf6ea"), toon("#fbf6ea"), new THREE.MeshBasicMaterial({ map: magnetTex(kk), color: "#e8e2d8" }), toon("#fbf6ea"), toon("#fbf6ea"), toon("#fbf6ea")], -0.17 + (k % 3) * 0.17, 0.006, -0.17 + Math.floor(k / 3) * 0.17); m.rotation.y = ((k * 0.37) % 1 - 0.5) * 0.2; gM.add(m); });
      P.add(gM); items.push(gM);
      const gV = new THREE.Group(); const fb = floorBot(gV); fb.B.scale.setScalar(1.3); gV.position.y = 1.06; P.add(gV); items.push(gV);
      R.add(P);
      this.cases.push({ items, clock: ck });
    }
    // two children of 2140 in front of the case, from behind
    const tun = ["#c9a35a", "#5a7ab0"], hair = ["#2b1d1a", "#8a5a2a"];
    this.kidTex = [0, 1].map((i) => [cardTexture((g) => drawChildBack(g, tun[i], hair[i])), cardTexture((g) => drawChildHands(g, tun[i], hair[i]))]);
    this.kids = [0, 1].map((i) => new Actor(this.kidTex[i][0], 1.25, R, -0.95 + i * 0.75, 1.3));
    this.kids.forEach((k) => this.w.actors.push(k));
    const L = new THREE.PointLight("#ffd8a0", 1.4, 10, 2); L.position.set(0, 3.2, 2.5); R.add(L);
  }

  update(st: Record<string, number>, cam: THREE.PerspectiveCamera, f: number) {
    const t = f / 30;
    // bedroom: ring 0..1 shakes the clock and drives the hammer; tclock = minutes after 6:00 on the dial
    const ring = st.ring ?? 0;
    const sh = Math.sin(t * 70) * ring;
    this.clock.body.rotation.z = sh * 0.06; this.clock.body.position.x = sh * 0.004; this.clock.C.position.y = 0.55 + Math.abs(Math.sin(t * 35)) * 0.004 * ring;
    this.clock.hammer.rotation.z = Math.sin(t * 90) * 0.5 * ring;
    this.clock.key.rotation.z = (st.wind ?? 0) * Math.PI * 4;
    this.dial.set(st.tclock ?? 29.5);
    this.blanket.scale.y = 0.35 + (st.lump ?? 1) * 0.0 + Math.max(0, Math.sin(t * 9)) * 0.03 * ring;
    this.blanket.visible = (st.lump ?? 1) > 0.5;
    this.sunRoom.intensity = st.sun ?? 1.2;
    // hallway
    const sw = st.swing ?? 0;
    this.ring.swing.rotation.z = Math.sin(t * 3.2) * 0.25 * sw;
    this.ring.swing.rotation.y = Math.sin(t * 2.1) * 0.3 * sw;
    this.lockKey.rotation.z = -(st.turn ?? 0) * Math.PI / 2;
    this.hallLight.intensity = st.hallL ?? 1.5;
    // count: the signs light up one by one (1..7); gone: doors 1-6 sink away one after the other
    this.doors.forEach((d, i) => { const g = i < 6 ? cl((st.gone ?? 0) * 2.2 - i * 0.22) : 0; d.position.y = -3.0 * g * g; d.visible = g < 0.99; });
    this.signs.forEach((s, i) => { const on = cl((st.count ?? 7) - i) ; const pop = (st.count ?? 7) - i > 0 && (st.count ?? 7) - i < 1 ? 1 + 0.25 * Math.sin(on * Math.PI) : 1; s.scale.setScalar(pop); (s.material as THREE.MeshBasicMaterial).color.setScalar(0.45 + 0.75 * on); });
    (this.dust.material as THREE.PointsMaterial).opacity = 0.7 * Math.sin(cl(st.gone ?? 0) * Math.PI);
    this.dust.position.y = (st.gone ?? 0) * 0.4;
    (this.doorGlow.material as THREE.MeshBasicMaterial).opacity = (st.glow7 ?? 0) * (0.85 + 0.15 * Math.sin(t * 3));
    // kitchen: magnets (snap = the first magnet lands; magPop = all appear one by one), dog, machine, threads
    const snap = st.snap ?? 1;
    this.magnets.forEach((m, i) => {
      const pop = cl((st.magPop ?? 1) * 12 - i);
      m.visible = pop > 0.01;
      const z = i === 0 ? 0.04 + 0.5 * Math.pow(1 - snap, 2) : 0.04;
      const bnc = i === 0 && snap > 0.999 ? Math.max(0, 1 - (t - (st.snapAt ?? -9)) / 0.3) * Math.sin(cl((t - (st.snapAt ?? -9)) / 0.3) * Math.PI) : 0;
      m.position.z = z; m.scale.set(1 + bnc * 0.12, 1 + bnc * 0.12, 1 - bnc * 0.4);
      if (i > 0) m.scale.setScalar(Math.max(0.0001, pop < 1 ? pop * (1 + Math.sin(pop * Math.PI) * 0.3) : 1));
    });
    const dogOn = st.dog !== undefined;
    this.dog.card.visible = this.dog.blob.visible = dogOn;
    if (dogOn) {
      const pose = Math.round(st.dog), wag = Math.floor(t * 12) % 4;
      setMap(this.dog.card, this.dogTex[pose === 0 ? wag : 0][pose]);
      this.dog.card.position.y = pose === 1 ? Math.abs(Math.sin(t * 14)) * 0.03 : 0;
    }
    this.bot.B.visible = st.bx !== undefined;
    if (st.bx !== undefined) { this.bot.B.position.set(st.bx, 0, st.bz ?? 1.2); this.bot.B.rotation.y = st.brot ?? 0; }
    const led = st.led ?? 1;
    (this.bot.led.material as THREE.MeshBasicMaterial).color.setRGB(CYAN[0] * led, CYAN[1] * led, CYAN[2] * led);
    (this.bot.halo.material as THREE.MeshBasicMaterial).opacity = 0.8 * led; this.bot.halo.lookAt(cam.position);
    this.dogThread.set(st.dthr ?? 0, cam); this.botThread.set(st.bthr ?? 0, cam);
    this.nightLight.intensity = st.night ?? 0;
    // vitrine
    const it = st.item ?? 0;
    this.cases.forEach((c) => { c.items.forEach((g, i) => { g.visible = i === it; }); c.clock!.body.rotation.z = 0; });
    this.caseDials.forEach((d) => d.set(30));
    this.plate.set(it * 100000 + Math.round(st.found ?? 9412));
    this.beam.lookAt(cam.position.x, this.beam.getWorldPosition(new THREE.Vector3()).y, cam.position.z);
    this.beamDust.rotation.y = t * 0.05; this.beamDust.position.y = -((t * 0.04) % 0.3);
    const op = ease01(st.door2 ?? 0);
    this.door2.position.x = 1.45 * op; (this.door2Spill.material as THREE.MeshBasicMaterial).opacity = 0.9 * op;
    this.wall.set(st.wall ?? t);
    const kidsOn = st.kids ?? 0;
    this.kids.forEach((k, i) => { k.card.visible = k.blob.visible = kidsOn > 0.5; setMap(k.card, this.kidTex[i][(st.kidUp ?? 0) > 0.5 && i === 0 ? 1 : 0]); k.card.position.x = k.blob.position.x = -0.95 + i * 0.75 + (st.kidX ?? 0); });
  }
}
