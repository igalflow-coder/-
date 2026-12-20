// Daily shorts, week 2 (25-31.12.2026): seven more items from your home, all placed in the sets built for week 1.
//  kitchen (milk.ts): the chipped "world's best" mug on the counter, the shopping list on the fridge door, the birthday
//  cake with seven candles on the table, the wall calendar (December 2026) beside the fridge.
//  hallway (museum.ts): the light switch with the paint worn round it, the router blinking on a little shelf, the hall
//  lamp, a closed umbrella leaning by the front door.
//  vitrine (museum.ts): the same single lit case holds each new item; the wall screen gets five more pictures (the
//  router's log, the lost and found of umbrellas, a wall of mugs, a wall of shopping lists, the year of crossed squares).
// Every object is generic: no real brand, logo or interface.
import * as THREE from "three";
import { World, toon, glow, mesh, softPlane, radialTex, Actor, setMap } from "./world";
import { cardTexture } from "../buddha/figures";
import { NOINK } from "../buddha/ink";
import { DynTex, rng, SANS, SERIF } from "./paint";
import { canvasTex, Milk } from "./milk";
import { Museum, PLATE, WALL_EXT } from "./museum";
import { fillInk, shade } from "./figures";

type G = CanvasRenderingContext2D;
const ANTON = "AntonOurWay";
const HAND = `italic 600 #px 'Segoe Script', 'Comic Sans MS', 'Bradley Hand', ${SERIF}`;
const hand = (px: number) => HAND.replace("#", String(px));
const cl = (x: number) => Math.max(0, Math.min(1, x));
/** case indices of the new items (the case already holds alarm 0, keys 1, magnets 2, floor machine 3) */
export const ITEM2 = { mug: 4, switch: 5, list: 6, router: 7, umbrella: 8, candles: 9, calendar: 10 } as const;
PLATE.push(
  ["ITEM 038 · A CHIPPED MUG", "GLUED TWICE · USED 11 YEARS"],
  ["ITEM 039 · A LIGHT SWITCH", "TOUCHED ABOUT 10,000 TIMES"],
  ["ITEM 040 · A SHOPPING LIST", "3 LINES CROSSED · 1 NOT"],
  ["ITEM 041 · A HALLWAY ROUTER", "SEE ITS LOG ON THE WALL"],
  ["ITEM 042 · AN UMBRELLA", "1 OF 40,000 · NEVER COLLECTED"],
  ["ITEM 043 · BIRTHDAY CANDLES", "ONE FOR EVERY YEAR"],
  ["ITEM 044 · A WALL CALENDAR", "364 CROSSED · 1 LEFT"],
);

// ------------------------------------------------------------------ textures
const MUG_WORDS = ["DAD", "MOM", "GRANDMA", "GRANDPA", "NANA", "BOSS", "TEACHER", "SISTER", "UNCLE", "AUNTIE"];
/** the print on the mug: v = word index */
const mugDraw = (g: G, v: number, W: number, H: number) => {
  g.fillStyle = "#fbf8f2"; g.fillRect(0, 0, W, H);
  g.fillStyle = "#c43a2e"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = `bold ${Math.round(H * 0.17)}px ${ANTON}, ${SANS}`; g.fillText("WORLD'S BEST", W / 2, H * 0.3);
  g.fillStyle = "#2a2232"; g.font = `bold ${Math.round(H * 0.36)}px ${ANTON}, ${SANS}`; g.fillText(MUG_WORDS[Math.round(v) % MUG_WORDS.length], W / 2, H * 0.66);
  g.fillStyle = "#d0362c"; g.beginPath(); const hx = W / 2, hy = H * 0.9, s = H * 0.05;
  g.moveTo(hx, hy + s); g.bezierCurveTo(hx - s * 3, hy - s, hx - s, hy - s * 2.6, hx, hy - s); g.bezierCurveTo(hx + s, hy - s * 2.6, hx + s * 3, hy - s, hx, hy + s); g.fill();
};
/** a handwritten list on a torn sheet; v = how many lines are crossed off (fractions draw the stroke) */
const LIST = ["Milk", "Eggs", "Bread", "Call Mom"];
const listDraw = (g: G, v: number, W: number, H: number) => {
  g.fillStyle = "#fdf8e8"; g.fillRect(0, 0, W, H);
  g.strokeStyle = "rgba(90,130,200,0.35)"; g.lineWidth = 3; for (let y = 150; y < H; y += 110) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  g.strokeStyle = "rgba(210,80,80,0.35)"; g.beginPath(); g.moveTo(70, 0); g.lineTo(70, H); g.stroke();
  // torn top edge
  g.fillStyle = "#e6dcc4"; g.beginPath(); g.moveTo(0, 0); for (let x = 0; x <= W; x += 24) g.lineTo(x, 8 + ((x * 7) % 13)); g.lineTo(W, 0); g.fill();
  g.fillStyle = "#1e2a5a"; g.textAlign = "left"; g.textBaseline = "alphabetic"; g.font = hand(Math.round(H * 0.1));
  LIST.forEach((t, i) => {
    const y = 135 + i * 110, x = 100 + (i % 2) * 8;
    g.save(); g.translate(x, y); g.rotate(-0.02 + i * 0.012); g.fillText(t, 0, 0);
    const w = g.measureText(t).width, k = cl(v - i);
    if (k > 0) { g.strokeStyle = "#1e2a5a"; g.lineWidth = 7; g.lineCap = "round"; g.beginPath(); g.moveTo(-10, -H * 0.03); g.lineTo(-10 + (w + 24) * k, -H * 0.03 - 6 * k); g.stroke(); }
    g.restore();
  });
};
/** December 2026 on a kitchen wall calendar (1 Dec 2026 is a Tuesday). v = days crossed (fraction = the pen stroke) */
const calDraw = (g: G, v: number, W: number, H: number) => {
  g.fillStyle = "#fbf8f0"; g.fillRect(0, 0, W, H);
  // a photo for the month: a winter lake at dusk
  const ph = H * 0.42, gr = g.createLinearGradient(0, 0, 0, ph); gr.addColorStop(0, "#f2b07a"); gr.addColorStop(1, "#8aa0c8");
  g.fillStyle = gr; g.fillRect(24, 24, W - 48, ph - 24);
  g.fillStyle = "#5a6a9a"; g.beginPath(); g.moveTo(24, ph * 0.7); g.lineTo(W * 0.35, ph * 0.38); g.lineTo(W * 0.6, ph * 0.62); g.lineTo(W * 0.8, ph * 0.45); g.lineTo(W - 24, ph * 0.66); g.lineTo(W - 24, ph); g.lineTo(24, ph); g.fill();
  g.fillStyle = "#c9d8ee"; g.fillRect(24, ph * 0.8, W - 48, ph * 0.2);
  g.fillStyle = "#2a2232"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `bold ${Math.round(H * 0.055)}px ${SERIF}`; g.fillText("DECEMBER 2026", W / 2, ph + H * 0.05);
  const top = ph + H * 0.1, cw = (W - 48) / 7, ch = (H - top - 24) / 5.6;
  g.font = `${Math.round(ch * 0.22)}px ${SANS}`; g.fillStyle = "#8a7a6a";
  ["S", "M", "T", "W", "T", "F", "S"].forEach((d, i) => g.fillText(d, 24 + cw * (i + 0.5), top + ch * 0.25));
  for (let d = 1; d <= 31; d++) {
    const k = d + 1, col = k % 7, row = Math.floor(k / 7), x = 24 + col * cw, y = top + ch * 0.5 + row * ch;
    g.strokeStyle = "#cfc6b4"; g.lineWidth = 2; g.strokeRect(x, y, cw, ch);
    g.fillStyle = "#2a2232"; g.font = `bold ${Math.round(ch * 0.3)}px ${SANS}`; g.textAlign = "left"; g.textBaseline = "top"; g.fillText(String(d), x + 8, y + 6);
    const c = cl(v - (d - 1));
    if (c > 0) {
      g.strokeStyle = "#c43a2e"; g.lineWidth = 6; g.lineCap = "round"; const a = cl(c * 2), b = cl(c * 2 - 1);
      g.beginPath(); g.moveTo(x + 10, y + 10); g.lineTo(x + 10 + (cw - 20) * a, y + 10 + (ch - 20) * a); g.stroke();
      if (b > 0) { g.beginPath(); g.moveTo(x + cw - 10, y + 10); g.lineTo(x + cw - 10 - (cw - 20) * b, y + 10 + (ch - 20) * b); g.stroke(); }
    }
    if (d === 31 && v >= 30) { g.strokeStyle = "rgba(214,169,74,0.95)"; g.lineWidth = 6; g.beginPath(); g.ellipse(x + cw / 2, y + ch / 2, cw * 0.46, ch * 0.44, 0, 0, 7); g.stroke(); }
  }
};
const ROUTER_LOG: [string, boolean][] = [["21:06  PHONE 1  HOME", false], ["21:52  PHONE 2  HOME", false], ["23:40  PHONE 3  HOME", true], ["01:15  PHONE 4  HOME", true],
  ["02:00  HALL LIGHT  ON", false], ["03:02  PHONE 5  HOME  ·  LAST", true], ["03:03  HALL LIGHT  OFF", false]];
/** extra wall-screen pictures: 200+ router log (lines), 300+ umbrellas (p), 400+ mugs (p), 500+ the year (p), 600+ lists (p) */
const wallExt = (g: G, v: number, W: number, H: number) => {
  const mode = Math.floor(v / 100), p = cl((v - mode * 100) / 99);
  g.fillStyle = "#0a1022"; g.fillRect(0, 0, W, H);
  const head = (t: string) => { g.fillStyle = "#6eebff"; g.font = `bold 52px ${ANTON}, ${SANS}`; g.textAlign = "center"; g.textBaseline = "alphabetic"; g.fillText(t, W / 2, 100); g.fillStyle = "rgba(110,235,255,0.25)"; g.fillRect(W / 2 - 360, 125, 720, 4); };
  const big = (t: string, y: number) => { g.fillStyle = "#f2cf7a"; g.font = `bold 120px ${ANTON}, ${SANS}`; g.textAlign = "center"; g.textBaseline = "alphabetic"; g.fillText(t, W / 2, y); };
  if (mode === 2) {
    head("HALLWAY BOX · ONE NIGHT · 2026");
    g.textAlign = "center";
    const n = Math.min(ROUTER_LOG.length, v - 200);
    for (let i = 0; i < Math.floor(n); i++) { const [t, hot] = ROUTER_LOG[i]; g.fillStyle = hot ? "#f2cf7a" : "#a8f4ff"; g.font = `${hot ? "bold 40" : "34"}px 'DejaVu Sans Mono', monospace`; g.fillText(t, W / 2, 200 + i * 80); }
    return;
  }
  if (mode === 3) { // lost and found: umbrellas pile up, a counter runs to 40,000
    head("LOST AND FOUND · 1 STATION");
    const r = rng(42), n = Math.floor(30 + 300 * p);
    for (let i = 0; i < n; i++) {
      const x = W * 0.22 + r() * W * 0.56, y = H - 40 - Math.pow(r(), 0.7) * (H * 0.55) * (0.3 + 0.7 * p), a = (r() - 0.5) * 2.4, c = ["#2a2c34", "#c43a2e", "#2a5a9a", "#e8c050", "#3a6a3a", "#6a4a7a"][Math.floor(r() * 6)];
      g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.beginPath(); g.moveTo(-6, -60); g.lineTo(6, -60); g.lineTo(12, 30); g.lineTo(-12, 30); g.closePath(); g.fill();
      g.strokeStyle = "#8a6a4a"; g.lineWidth = 6; g.beginPath(); g.moveTo(0, 30); g.lineTo(0, 46); g.arc(-10, 46, 10, 0, Math.PI); g.stroke(); g.restore();
    }
    g.fillStyle = "rgba(10,16,34,0.65)"; g.fillRect(W / 2 - 330, 170, 660, 150);
    big(Math.round(40000 * p).toLocaleString("en-US"), 290);
    return;
  }
  if (mode === 4) { // mugs from every kitchen: the same two words, a different name
    head("CUPS FROM 2026");
    const cols = 5, rows = 5, cw = (W * 0.5) / cols, ch = (H - 170) / rows, n = Math.floor(cols * rows * (0.15 + 0.85 * p));
    for (let i = 0; i < n; i++) {
      const x = W * 0.25 + (i % cols) * cw + cw / 2, y = 170 + Math.floor(i / cols) * ch + ch / 2;
      g.fillStyle = "#fbf8f2"; g.fillRect(x - cw * 0.32, y - ch * 0.36, cw * 0.64, ch * 0.72);
      g.strokeStyle = "#fbf8f2"; g.lineWidth = 8; g.beginPath(); g.arc(x + cw * 0.34, y, ch * 0.18, -1.3, 1.3); g.stroke();
      g.fillStyle = "#c43a2e"; g.font = `bold ${Math.round(ch * 0.13)}px ${ANTON}, ${SANS}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("WORLD'S BEST", x, y - ch * 0.12);
      g.fillStyle = "#2a2232"; g.font = `bold ${Math.round(ch * 0.2)}px ${ANTON}, ${SANS}`; g.fillText(MUG_WORDS[(i * 7) % MUG_WORDS.length], x, y + ch * 0.13);
    }
    return;
  }
  if (mode === 5) { // the whole year: 12 small months, squares crossed one by one up to 364
    head("ONE CALENDAR · 2026");
    const crossed = Math.round(364 * p), mw = (W * 0.5) / 3, mh = (H - 330) / 4;
    const dim = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]; let day = 0;
    const first = [4, 0, 0, 3, 5, 1, 3, 6, 2, 4, 0, 2];
    for (let m = 0; m < 12; m++) {
      const ox = W * 0.25 + (m % 3) * mw, oy = 150 + Math.floor(m / 3) * mh, cw = (mw - 18) / 7, ch = (mh - 34) / 6;
      g.fillStyle = "#a8f4ff"; g.font = `bold 22px ${SANS}`; g.textAlign = "left"; g.textBaseline = "top"; g.fillText(["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"][m], ox + 6, oy);
      for (let d = 0; d < dim[m]; d++) {
        const k = d + first[m], x = ox + 6 + (k % 7) * cw, y = oy + 28 + Math.floor(k / 7) * ch;
        g.strokeStyle = "rgba(168,244,255,0.35)"; g.lineWidth = 1.5; g.strokeRect(x, y, cw - 3, ch - 3);
        if (day < crossed) { g.strokeStyle = "#f07a6a"; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 3, y + 3); g.lineTo(x + cw - 6, y + ch - 6); g.moveTo(x + cw - 6, y + 3); g.lineTo(x + 3, y + ch - 6); g.stroke(); }
        if (day === 364 && p > 0.98) { g.strokeStyle = "#f2cf7a"; g.lineWidth = 5; g.beginPath(); g.ellipse(x + cw / 2 - 1, y + ch / 2 - 1, cw * 0.75, ch * 0.75, 0, 0, 7); g.stroke(); }
        day++;
      }
    }
    g.fillStyle = "rgba(10,16,34,0.7)"; g.fillRect(W / 2 - 300, H - 150, 600, 130);
    g.fillStyle = "#f2cf7a"; g.font = `bold 96px ${ANTON}, ${SANS}`; g.textAlign = "center"; g.textBaseline = "alphabetic"; g.fillText(`${crossed} / 365`, W / 2, H - 45);
    return;
  }
  // mode 6: many shopping lists from many kitchens; on each the same last line, never crossed off
  head("LISTS FROM 2026");
  const cols = 3, rows = 3, cw = (W * 0.5) / cols, ch = (H - 170) / rows, n = Math.floor(cols * rows * (0.2 + 0.8 * p)), r = rng(17);
  const first = [["Milk", "Eggs", "Bread"], ["Coffee", "Rice", "Soap"], ["Apples", "Milk", "Tea"], ["Bread", "Butter", "Jam"], ["Pasta", "Milk", "Salt"]];
  for (let i = 0; i < n; i++) {
    const x = W * 0.25 + (i % cols) * cw + cw / 2, y = 170 + Math.floor(i / cols) * ch + ch / 2;
    g.save(); g.translate(x, y); g.rotate((r() - 0.5) * 0.16);
    g.fillStyle = "#fdf8e8"; g.fillRect(-cw * 0.42, -ch * 0.44, cw * 0.84, ch * 0.88);
    g.fillStyle = "#1e2a5a"; g.font = hand(Math.round(ch * 0.11)); g.textAlign = "left"; g.textBaseline = "alphabetic";
    const L = first[i % first.length];
    L.forEach((t, j) => { const yy = -ch * 0.24 + j * ch * 0.15; g.fillText(t, -cw * 0.32, yy); const w = g.measureText(t).width; g.strokeStyle = "#1e2a5a"; g.lineWidth = 3; g.beginPath(); g.moveTo(-cw * 0.34, yy - ch * 0.035); g.lineTo(-cw * 0.32 + w + 6, yy - ch * 0.04); g.stroke(); });
    g.fillStyle = "#c43a2e"; g.font = hand(Math.round(ch * 0.12)); g.fillText("Call Mom", -cw * 0.32, -ch * 0.24 + 3 * ch * 0.15 + 4);
    g.restore();
  }
};
WALL_EXT.draw = wallExt;

const switchWear = () => canvasTex(256, 256, (g) => {
  // the paint round the switch: worn to grey and shiny on one side, where the fingers always landed
  const r = g.createRadialGradient(150, 140, 10, 150, 140, 120); r.addColorStop(0, "rgba(118,98,78,0.85)"); r.addColorStop(0.55, "rgba(140,120,96,0.45)"); r.addColorStop(1, "rgba(160,140,110,0)");
  g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  const rr = rng(3); g.fillStyle = "rgba(90,72,58,0.35)"; for (let i = 0; i < 160; i++) { const a = rr() * 7, d = 40 + rr() * 60; g.beginPath(); g.arc(150 + Math.cos(a) * d, 140 + Math.sin(a) * d * 0.8, 1 + rr() * 3, 0, 7); g.fill(); }
});

// ------------------------------------------------------------------ cards
/** a hand reaching in from the right in the dark, fingers towards the left (the switch) */
const drawReach = (g: G) => {
  const skin = "#d6a07e";
  g.beginPath(); g.moveTo(600, 560); g.lineTo(330, 520); g.lineTo(330, 640); g.lineTo(600, 680); g.closePath(); fillInk(g, "#3a4a6a", 6); shade(g, 470, 120);
  g.beginPath(); g.ellipse(290, 585, 80, 70, -0.1, 0, 7); fillInk(g, skin, 6);
  [[-22, 150], [8, 175], [36, 165], [62, 130]].forEach(([dy, len]) => { g.beginPath(); g.roundRect(230 - len, 548 + dy, len + 40, 30, 15); fillInk(g, skin, 5); });
  g.beginPath(); g.ellipse(260, 650, 60, 22, -0.5, 0, 7); fillInk(g, skin, 5);
};

// ------------------------------------------------------------------ objects
const ceramic = (c = "#fbf8f2") => new THREE.MeshStandardMaterial({ color: c, roughness: 0.35, metalness: 0 });
/** a mug, base at y 0, handle on +x, print facing +z. the chipped one has a notch in the rim and a glue line on the handle */
const mug = (parent: THREE.Object3D, word: number, chipped: boolean) => {
  const M = new THREE.Group(), w = ceramic();
  M.add(mesh(new THREE.CylinderGeometry(0.045, 0.042, 0.1, 40, 1, true), w as unknown as THREE.Material, 0, 0.05, 0));
  const inner = mesh(new THREE.CylinderGeometry(0.041, 0.039, 0.097, 40, 1, true), ceramic("#f0e8dc") as unknown as THREE.Material, 0, 0.052, 0);
  (inner.material as THREE.MeshStandardMaterial).side = THREE.BackSide; M.add(inner);
  M.add(mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.006, 40), w as unknown as THREE.Material, 0, 0.003, 0));
  const coffee = new THREE.Mesh(new THREE.CircleGeometry(0.04, 32), toon("#4a2a18")); coffee.rotation.x = -Math.PI / 2; coffee.position.y = 0.085; M.add(coffee);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.043, 0.0025, 8, 40), w); rim.rotation.x = Math.PI / 2; rim.position.y = 0.1; M.add(rim);
  const tex = new DynTex(512, 256, mugDraw, 1); tex.set(word);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.0455, 0.0435, 0.07, 40, 1, true, -1.1, 2.2), new THREE.MeshBasicMaterial({ map: tex.t, color: "#e8e2d8" })); band.position.y = 0.052; band.layers.set(NOINK); M.add(band);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.007, 10, 24, Math.PI), w); handle.rotation.z = -Math.PI / 2; handle.position.set(0.045, 0.052, 0); M.add(handle);
  if (chipped) {
    // a dark notch out of the rim at the front-left, and two thin amber glue rings round the handle
    const chip = mesh(new THREE.BoxGeometry(0.018, 0.012, 0.01), toon("#b8a890"), -0.022, 0.097, 0.038); chip.rotation.y = 0.5; M.add(chip);
    for (const a of [0.6, -0.5]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.0078, 0.0016, 6, 16), toon("#c99a3a")); ring.position.set(0.045 + Math.cos(a) * 0.026, 0.052 + Math.sin(a) * 0.026, 0); ring.rotation.y = Math.PI / 2; ring.rotation.x = a; M.add(ring); }
  }
  parent.add(M);
  return M;
};
/** a closed umbrella, tip at the origin, shaft up +y, about 0.9 m */
const umbrella = (parent: THREE.Object3D) => {
  const U = new THREE.Group();
  U.add(mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.86, 8), toon("#3a3030"), 0, 0.43, 0));
  const canopy = mesh(new THREE.CylinderGeometry(0.028, 0.006, 0.6, 8), toon("#2a3a6a"), 0, 0.42, 0); U.add(canopy);
  for (let i = 0; i < 4; i++) { const f = mesh(new THREE.BoxGeometry(0.004, 0.5, 0.03), toon("#22305a"), Math.cos(i * 1.57) * 0.02, 0.44, Math.sin(i * 1.57) * 0.02); f.rotation.y = i * 1.57; U.add(f); }
  U.add(mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.06, 8), toon("#8a5a32"), 0, 0.89, 0));
  const hook = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.009, 8, 20, Math.PI), toon("#8a5a32")); hook.position.set(-0.035, 0.92, 0); U.add(hook);
  U.add(mesh(new THREE.ConeGeometry(0.005, 0.03, 8), toon("#c8ccd2"), 0, 0.0, 0));
  parent.add(U);
  return U;
};
/** the hallway router: a dark box on its edge with two antennas and four little lights on the front (+z) */
const router = (parent: THREE.Object3D) => {
  const R = new THREE.Group();
  R.add(mesh(new THREE.BoxGeometry(0.22, 0.035, 0.15), toon("#1e1f26"), 0, 0.0175, 0));
  for (const s of [-1, 1]) { const a = mesh(new THREE.CylinderGeometry(0.005, 0.006, 0.16, 8), toon("#1e1f26"), s * 0.09, 0.1, -0.06); a.rotation.z = s * 0.18; R.add(a); }
  const leds: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) { const l = new THREE.Mesh(new THREE.CircleGeometry(0.0045, 12), glow(0.3, 2.2, 0.9)); l.position.set(-0.06 + i * 0.04, 0.018, 0.0755); l.layers.set(NOINK); R.add(l); leds.push(l); }
  const halo = softPlane(0.22, 0.08, radialTex("rgba(120,255,180,0.8)", "rgba(40,200,120,0)"), "#ffffff", 0.5); halo.position.set(0, 0.02, 0.08); R.add(halo);
  parent.add(R);
  return { R, leds, halo };
};
/** the birthday cake with seven candles, base at y 0; the flames and their light, and puffs of smoke for when they go out */
const cake = (parent: THREE.Object3D) => {
  const C = new THREE.Group();
  C.add(mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.012, 40), ceramic("#e8eef4") as unknown as THREE.Material, 0, 0.006, 0));
  C.add(mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.11, 40), toon("#f6efe0"), 0, 0.067, 0));
  C.add(mesh(new THREE.TorusGeometry(0.15, 0.012, 8, 40), toon("#f4a8c0"), 0, 0.122, 0));
  const top = C.children[C.children.length - 1]; top.rotation.x = Math.PI / 2;
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; C.add(mesh(new THREE.SphereGeometry(0.012, 8, 6), toon(i % 2 ? "#f4a8c0" : "#8ad0f0"), Math.cos(a) * 0.15, 0.016, Math.sin(a) * 0.15)); }
  const flames: THREE.Mesh[] = [], smoke: THREE.Mesh[] = [];
  const cols = ["#d0362c", "#2a6ad0", "#e8c050", "#3a9a5a", "#c060a0", "#f08a3a", "#5ab0d0"];
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + 0.3, x = Math.cos(a) * 0.09, z = Math.sin(a) * 0.09;
    const c = mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.07, 10), toon(cols[i]), x, 0.157, z); C.add(c);
    const fl = softPlane(0.03, 0.05, radialTex("rgba(255,230,150,1)", "rgba(255,150,40,0)"), "#ffffff", 1); fl.position.set(x, 0.205, z); C.add(fl); flames.push(fl);
    const sm = softPlane(0.05, 0.12, radialTex("rgba(230,230,235,0.7)", "rgba(200,200,210,0)"), "#ffffff", 0); sm.position.set(x, 0.26, z); C.add(sm); smoke.push(sm);
  }
  const light = new THREE.PointLight("#ffc070", 1.6, 2.5, 2); light.position.set(0, 0.32, 0); C.add(light);
  parent.add(C);
  return { C, flames, smoke, light };
};

// ------------------------------------------------------------------ the additions
export class Objects2 {
  mug!: THREE.Group; list!: DynTex; listNote!: THREE.Group; cake!: ReturnType<typeof cake>; cal!: DynTex; calPen!: THREE.Group;
  sw!: THREE.Group; swToggle!: THREE.Mesh; reach!: THREE.Mesh; lamp!: THREE.Mesh; lampLight!: THREE.PointLight; lampHalo!: THREE.Mesh;
  rt!: ReturnType<typeof router>; umb!: THREE.Group; caseCake!: THREE.Group; caseCal!: DynTex; caseList!: DynTex; caseRouter!: ReturnType<typeof router>;

  constructor(private w: World, private milk: Milk, private mu: Museum) {
    this.kitchen(); this.hallway(); this.vitrine();
    w.hooks.push((st, cam, f) => this.update(st, cam, f));
  }

  private kitchen() {
    const R = this.w.sets.kitchen;
    // the mug on the counter (counter top y 0.95, x 2.1..4.5, front edge z -2.12)
    this.mug = mug(R, 0, true); this.mug.position.set(2.75, 0.95, -2.35); this.mug.rotation.y = -0.35;
    // the list on the fridge door, held by one small red magnet
    this.list = new DynTex(512, 560, listDraw, 1 / 30);
    this.listNote = new THREE.Group(); this.listNote.position.set(0.48, 1.32, 0.045);
    const note = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.33), new THREE.MeshBasicMaterial({ map: this.list.t, color: "#f4efe4" })); note.layers.set(NOINK); this.listNote.add(note);
    this.listNote.add(mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.012, 20), toon("#d0362c"), 0, 0.15, 0.006));
    this.listNote.children[1].rotation.x = Math.PI / 2;
    this.listNote.rotation.z = 0.03; this.milk.fridgeDoor.add(this.listNote);
    // the cake on the table (table top y ~0.785)
    this.cake = cake(R); this.cake.C.position.set(0.55, 0.785, 0.3);
    // the calendar on the back wall right of the fridge, a pen on a string beside it
    this.cal = new DynTex(600, 900, calDraw, 1 / 30);
    const cg = new THREE.Group(); cg.position.set(-0.8, 1.55, -2.885); R.add(cg);
    const page = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.75), new THREE.MeshBasicMaterial({ map: this.cal.t, color: "#f2ede4" })); page.layers.set(NOINK); cg.add(page);
    cg.add(mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.03, 6), toon("#3a3030"), 0, 0.39, 0.005));
    this.calPen = new THREE.Group(); this.calPen.position.set(0.3, -0.1, 0.02); cg.add(this.calPen);
    const pen = mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.14, 10), toon("#c43a2e"), 0, 0, 0); this.calPen.add(pen);
    this.calPen.add(mesh(new THREE.ConeGeometry(0.006, 0.02, 10), toon("#e8dcc4"), 0, -0.08, 0));
    this.calPen.children[1].rotation.x = Math.PI;
  }

  private hallway() {
    const R = this.w.sets.hallway;
    // the light switch between the coat and the front door, the worn paint round it
    this.sw = new THREE.Group(); this.sw.position.set(0.22, 1.18, -1.395); R.add(this.sw);
    const wear = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.34), new THREE.MeshBasicMaterial({ map: switchWear(), transparent: true, depthWrite: false })); wear.position.z = 0.001; wear.layers.set(NOINK); this.sw.add(wear);
    this.sw.add(mesh(new THREE.BoxGeometry(0.08, 0.12, 0.01), toon("#f4f1ea"), 0, 0, 0.006));
    this.swToggle = mesh(new THREE.BoxGeometry(0.022, 0.04, 0.012), toon("#e8e4dc"), 0, 0, 0.016); this.sw.add(this.swToggle);
    this.reach = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.833), new THREE.MeshBasicMaterial({ map: cardTexture(drawReach), alphaTest: 0.5, color: "#fff4e4" }));
    this.reach.position.set(0.42, 1.2, -1.36); this.reach.layers.set(NOINK); R.add(this.reach);
    // the hall lamp under the ceiling
    R.add(mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.35, 6), toon("#3a3030"), 0.0, 2.82, -0.6));
    R.add(mesh(new THREE.CylinderGeometry(0.06, 0.18, 0.14, 20, 1, true), toon("#f0e2c4"), 0.0, 2.58, -0.6));
    this.lamp = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 8), glow(2.6, 2.1, 1.4)); this.lamp.position.set(0, 2.53, -0.6); this.lamp.layers.set(NOINK); R.add(this.lamp);
    this.lampHalo = softPlane(1.2, 1.2, radialTex("rgba(255,220,150,0.8)", "rgba(255,170,60,0)"), "#ffffff", 0.6); this.lampHalo.position.set(0, 2.5, -0.55); R.add(this.lampHalo);
    this.lampLight = new THREE.PointLight("#ffd8a0", 2.0, 7, 2); this.lampLight.position.set(0, 2.4, -0.5); R.add(this.lampLight);
    // a small shelf left of the coat, the router on it
    R.add(mesh(new THREE.BoxGeometry(0.4, 0.025, 0.2), toon("#7a5232"), -1.7, 1.5, -1.3));
    this.rt = router(R); this.rt.R.position.set(-1.7, 1.513, -1.3);
    // the umbrella leaning by the front door
    this.umb = umbrella(R); this.umb.position.set(1.62, 0.0, -1.28); this.umb.rotation.z = 0.12; this.umb.rotation.y = 0.4;
  }

  private vitrine() {
    const items = this.mu.cases[0].items, P = items[0].parent!;
    const add = (g: THREE.Group) => { g.visible = false; P.add(g); items.push(g); };
    // 4: three mugs, the chipped one in front
    const gM = new THREE.Group(); gM.position.y = 1.06;
    [[1, -0.13, -0.06], [2, 0.13, -0.06], [0, 0, 0.08]].forEach(([wd, x, z], i) => { const m = mug(gM, wd, i === 2); m.scale.setScalar(1.25); m.position.set(x, 0, z); m.rotation.y = -0.3 + i * 0.15; });
    add(gM);
    // 5: the switch on a piece of the old wall, standing upright
    const gS = new THREE.Group(); gS.position.y = 1.06;
    gS.add(mesh(new THREE.BoxGeometry(0.36, 0.36, 0.05), toon("#d9c9a8"), 0, 0.18, -0.05));
    const wear = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.32), new THREE.MeshBasicMaterial({ map: switchWear(), transparent: true, depthWrite: false })); wear.position.set(0, 0.18, -0.024); wear.layers.set(NOINK); gS.add(wear);
    gS.add(mesh(new THREE.BoxGeometry(0.08, 0.12, 0.01), toon("#f4f1ea"), 0, 0.18, -0.018)); gS.add(mesh(new THREE.BoxGeometry(0.022, 0.04, 0.012), toon("#e8e4dc"), 0, 0.18, -0.008));
    add(gS);
    // 6: the list, on a little stand
    const gL = new THREE.Group(); gL.position.y = 1.06;
    this.caseList = new DynTex(512, 560, listDraw, 1 / 30); this.caseList.set(3);
    const ln = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.33), new THREE.MeshBasicMaterial({ map: this.caseList.t, color: "#f4efe4" })); ln.position.set(0, 0.19, 0); ln.rotation.x = -0.2; ln.layers.set(NOINK); gL.add(ln);
    gL.add(mesh(new THREE.BoxGeometry(0.02, 0.2, 0.02), toon("#d6a94a"), 0, 0.1, -0.06));
    add(gL);
    // 7: the router, its lights dark
    const gR = new THREE.Group(); gR.position.y = 1.06; this.caseRouter = router(gR); this.caseRouter.R.scale.setScalar(1.5); add(gR);
    // 8: the umbrella lying across the velvet, corner to corner
    const gU = new THREE.Group(); gU.position.y = 1.075; const u = umbrella(gU); u.scale.setScalar(0.62); u.rotation.set(0, Math.PI / 4, -Math.PI / 2); u.position.set(-0.2, 0.0, -0.2); add(gU);
    // 9: an open box of tiny candles, and one burnt candle in front of it
    const gC = new THREE.Group(); gC.position.y = 1.06; this.caseCake = gC;
    gC.add(mesh(new THREE.BoxGeometry(0.3, 0.03, 0.18), toon("#f4d6e0"), 0, 0.015, -0.04));
    gC.add(mesh(new THREE.BoxGeometry(0.3, 0.18, 0.005), toon("#f4d6e0"), 0, 0.12, -0.13));
    gC.children[1].rotation.x = -0.35;
    const cc = ["#d0362c", "#2a6ad0", "#e8c050", "#3a9a5a", "#c060a0", "#f08a3a"];
    for (let i = 0; i < 24; i++) { const c = mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.07, 8), toon(cc[i % 6]), -0.13 + (i % 12) * 0.0236, 0.036, -0.08 + Math.floor(i / 12) * 0.07); c.rotation.x = Math.PI / 2; gC.add(c); }
    gC.add(mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.04, 8), toon("#3a9a5a"), 0.0, 0.02, 0.12));
    gC.add(mesh(new THREE.CylinderGeometry(0.0012, 0.0012, 0.012, 4), toon("#1a1a1a"), 0.0, 0.046, 0.12));
    add(gC);
    // 10: the December page, standing
    const gK = new THREE.Group(); gK.position.y = 1.06;
    this.caseCal = new DynTex(600, 900, calDraw, 1 / 30); this.caseCal.set(30);
    const cp = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.45), new THREE.MeshBasicMaterial({ map: this.caseCal.t, color: "#f2ede4" })); cp.position.set(0, 0.23, -0.05); cp.rotation.x = -0.12; cp.layers.set(NOINK); gK.add(cp);
    add(gK);
  }

  update(st: Record<string, number>, cam: THREE.PerspectiveCamera, f: number) {
    const t = f / 30;
    // kitchen
    this.mug.visible = !!st.mug;
    this.listNote.visible = st.list !== undefined;
    this.list.set(st.list ?? 0);
    const cakeOn = st.cake !== undefined; this.cake.C.visible = cakeOn;
    if (cakeOn) {
      const out = cl(st.cake), lit = 1 - out;
      this.cake.flames.forEach((fl, i) => { const fk = 0.85 + 0.15 * Math.sin(t * 13 + i * 2.1); fl.scale.set(lit * fk, lit * (0.9 + 0.2 * Math.sin(t * 9 + i)), 1); fl.visible = lit > 0.02; fl.lookAt(cam.position); });
      this.cake.smoke.forEach((s, i) => { const k = cl(((st.smoke ?? out) - 0.05 - i * 0.02) * 1.6); (s.material as THREE.MeshBasicMaterial).opacity = 0.7 * Math.sin(k * Math.PI); s.position.y = 0.24 + k * 0.25; s.lookAt(cam.position); });
      this.cake.light.intensity = 1.6 * lit * (0.9 + 0.1 * Math.sin(t * 11));
    }
    this.cal.set(st.cal ?? 29);
    const pen = st.pen ?? 0; this.calPen.position.set(0.3 - 0.18 * pen, -0.1 + 0.05 * pen, 0.02 + 0.02 * pen); this.calPen.rotation.z = 0.5 * pen;
    // hallway: the switch (sw 0 off / 1 on), the reaching hand, the lamp, the router lights
    const on = st.sw ?? 1;
    this.swToggle.rotation.x = on > 0.5 ? -0.35 : 0.35;
    this.reach.visible = st.reach !== undefined;
    if (st.reach !== undefined) this.reach.position.x = 0.42 + (1 - st.reach) * 0.5;
    const lamp = st.lamp ?? 0;
    (this.lamp.material as THREE.MeshBasicMaterial).color.setRGB(0.25 + 2.35 * lamp, 0.22 + 1.88 * lamp, 0.18 + 1.22 * lamp);
    (this.lampHalo.material as THREE.MeshBasicMaterial).opacity = 0.6 * lamp; this.lampHalo.lookAt(cam.position);
    this.lampLight.intensity = 2.0 * lamp;
    const blink = st.blink ?? 1;
    this.rt.leds.forEach((l, i) => { const k = blink * (Math.sin(t * (7 + i * 3.3) + i * 1.9) > -0.2 ? 1 : 0.15); (l.material as THREE.MeshBasicMaterial).color.setRGB(0.3 * k, 2.2 * k, 0.9 * k); });
    (this.rt.halo.material as THREE.MeshBasicMaterial).opacity = 0.5 * blink;
    this.caseRouter.leds.forEach((l) => (l.material as THREE.MeshBasicMaterial).color.setRGB(0.06, 0.12, 0.09)); (this.caseRouter.halo.material as THREE.MeshBasicMaterial).opacity = 0;
    this.umb.visible = !!st.umb;
  }
}
