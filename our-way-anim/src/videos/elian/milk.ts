// Episode 2 short, version A (code style): "Your house ordered milk". Extra sets added to the Elian world:
// the kitchen (fridge, window, woman with coffee, table with phone, plates, toy robot, milk carton), the street cut
// open (house, market, clinic, friend's house, soil with the glowing thread underneath), the night city with arcs of
// conversation between the rooftops, and the globe wrapped in nerves. The thread is the one visual idea of the short:
// a cyan line that grows from the fridge to the whole world.
import * as THREE from "three";
import { World, toon, glow, mesh, softPlane, radialTex, Actor, setMap, desk } from "./world";
import { cardTexture } from "../buddha/figures";
import { NOINK } from "../buddha/ink";
import { DynTex, rng, SANS, wallTex } from "./paint";
import { drawWomanCoffee, drawHandPhone, drawRobotToy } from "./figures";

type G = CanvasRenderingContext2D;
export const CYAN: [number, number, number] = [0.08, 1.25, 1.9];

export const canvasTex = (w: number, h: number, draw: (g: G) => void) => {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

/** A glowing tube along a curve that grows from its start: set(k) shows the first k (0..1) of it, with a spark at the head. */
export class Thread {
  mesh: THREE.Mesh; head: THREE.Mesh; curve: THREE.CatmullRomCurve3; per: number; segs: number;
  constructor(parent: THREE.Object3D, pts: [number, number, number][], r = 0.03, color = CYAN, segs = 160, headSize = 0.35) {
    this.curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, "catmullrom", 0.2);
    this.segs = segs;
    const geo = new THREE.TubeGeometry(this.curve, segs, r, 8, false);
    this.per = 8 * 6;
    this.mesh = new THREE.Mesh(geo, glow(...color));
    this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
    this.head = softPlane(headSize, headSize, radialTex("rgba(150,240,255,0.9)", "rgba(40,200,255,0)"), "#ffffff", 1);
    parent.add(this.head);
    this.set(0);
  }
  set(k: number, cam?: THREE.Camera) {
    const n = Math.round(Math.max(0, Math.min(1, k)) * this.segs);
    this.mesh.geometry.setDrawRange(0, n * this.per);
    this.mesh.visible = n > 0;
    this.head.visible = k > 0.001 && k < 0.999;
    if (this.head.visible) {
      this.head.position.copy(this.curve.getPointAt(Math.min(1, k)));
      if (cam) { const p = new THREE.Vector3(); cam.getWorldPosition(p); this.head.lookAt(p); }
    }
  }
}

/** A glowing node that swells when the thread reaches a building. */
const node = (parent: THREE.Object3D, x: number, y: number, z: number, s = 0.8) => {
  const n = softPlane(s, s, radialTex("rgba(230,255,255,1)", "rgba(80,220,255,0)"), "#ffffff", 0);
  n.position.set(x, y, z);
  parent.add(n);
  return n;
};

// ---------------------------------------------------------------- painted textures
const soilTex = () => canvasTex(2048, 256, (g) => {
  const bands: [number, string][] = [[0, "#6a4a32"], [40, "#7c5638"], [110, "#5e412c"], [180, "#4c3424"]];
  bands.forEach(([y, c], i) => { g.fillStyle = c; g.fillRect(0, y, 2048, (bands[i + 1]?.[0] ?? 256) - y); });
  const r = rng(404);
  for (let i = 0; i < 260; i++) {
    g.fillStyle = r() > 0.5 ? "rgba(40,26,16,0.5)" : "rgba(150,120,90,0.45)";
    g.beginPath(); g.ellipse(r() * 2048, 30 + r() * 220, 4 + r() * 14, 3 + r() * 8, r() * 3, 0, Math.PI * 2); g.fill();
  }
  // a pipe and roots for scale
  g.strokeStyle = "rgba(30,20,12,0.6)"; g.lineWidth = 5;
  for (let i = 0; i < 18; i++) { const x = r() * 2048; g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + 30, 40, x + (r() - 0.5) * 60, 70 + r() * 40); g.stroke(); }
  g.fillStyle = "#3e2a1e"; g.fillRect(0, 0, 2048, 10);
});
const roadTex = () => canvasTex(2048, 256, (g) => {
  g.fillStyle = "#4a4c56"; g.fillRect(0, 0, 2048, 256);
  g.fillStyle = "#f2ead0";
  for (let x = 20; x < 2048; x += 140) g.fillRect(x, 122, 80, 12);
  g.fillStyle = "#b9b2a4"; g.fillRect(0, 0, 2048, 26); g.fillRect(0, 230, 2048, 26);
});
const signTex = (text: string, bg: string, fg: string, icon = "") => canvasTex(512, 128, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, 512, 128);
  g.fillStyle = fg; g.font = `bold 64px ${SANS}`; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(icon ? `${icon} ${text}` : text, 256, 68);
});
const awningTex = () => canvasTex(512, 128, (g) => {
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#f4efe4" : "#d0605a"; g.fillRect(i * 64, 0, 64, 128); }
});
const cartonTex = () => canvasTex(512, 768, (g) => {
  g.fillStyle = "#f6f4ee"; g.fillRect(0, 0, 512, 768);
  g.fillStyle = "#4a8ad0"; g.beginPath(); g.moveTo(0, 470); g.bezierCurveTo(140, 420, 360, 540, 512, 470); g.lineTo(512, 768); g.lineTo(0, 768); g.fill();
  g.fillStyle = "#2f5f9a"; g.font = `bold 150px ${SANS}`; g.textAlign = "center"; g.fillText("MILK", 256, 330);
  g.font = `bold 46px ${SANS}`; g.fillStyle = "#f6f4ee"; g.fillText("FRESH · 1 L", 256, 640);
});
const globeTex = () => canvasTex(2048, 1024, (g) => {
  g.fillStyle = "#2a5a9a"; g.fillRect(0, 0, 2048, 1024);
  const r = rng(2026);
  // continents: clusters of soft blobs
  const lands: [number, number, number][] = [[420, 330, 1.2], [520, 640, 0.9], [1040, 300, 1.4], [1100, 600, 1.0], [1520, 360, 1.5], [1700, 700, 0.6], [900, 120, 0.8]];
  for (const [cx, cy, s] of lands) {
    for (let i = 0; i < 40; i++) {
      g.fillStyle = r() > 0.3 ? "#7aa86a" : "#c8b88a";
      g.beginPath(); g.ellipse(cx + (r() - 0.5) * 260 * s, cy + (r() - 0.5) * 200 * s, 30 + r() * 70 * s, 20 + r() * 50 * s, r() * 3, 0, Math.PI * 2); g.fill();
    }
  }
  g.fillStyle = "#eef3f6"; g.fillRect(0, 0, 2048, 40); g.fillRect(0, 984, 2048, 40);
});
/** The phone screen. v < 10: the calendar, the new appointment pops in at v 0..1. v >= 10: the home screen. */
const phoneDraw = (g: G, v: number, W: number, H: number) => {
  g.fillStyle = "#f6f7fb"; g.fillRect(0, 0, W, H);
  g.fillStyle = "#1a1d26"; g.font = `bold 44px ${SANS}`; g.textBaseline = "middle";
  if (v < 10) {
    g.fillText("Tuesday", 50, 90);
    g.font = `30px ${SANS}`; g.fillStyle = "#7a8090";
    for (let i = 0; i < 9; i++) { const y = 180 + i * 90; g.fillText(`${8 + i}:00`, 40, y); g.fillStyle = "#e3e6ee"; g.fillRect(140, y, W - 170, 3); g.fillStyle = "#7a8090"; }
    g.fillStyle = "#cfe0f6"; g.beginPath(); g.roundRect(150, 200, W - 190, 70, 14); g.fill();
    g.fillStyle = "#2f5f9a"; g.font = `28px ${SANS}`; g.fillText("Work", 170, 236);
    const k = Math.min(1, v), s = k < 1 ? 0.6 + 0.4 * k + Math.sin(k * Math.PI) * 0.15 : 1;
    if (k > 0) {
      g.save(); g.translate(W / 2 + 30, 590); g.scale(s, s); g.globalAlpha = Math.min(1, k * 2);
      g.fillStyle = "#3fb59a"; g.beginPath(); g.roundRect(-(W - 190) / 2, -60, W - 190, 120, 16); g.fill();
      g.fillStyle = "#ffffff"; g.font = `bold 32px ${SANS}`; g.fillText("Doctor · check-up", -(W - 190) / 2 + 24, -16);
      g.font = `26px ${SANS}`; g.fillText("added for you", -(W - 190) / 2 + 24, 26);
      g.restore();
    }
    return;
  }
  const ph = v - 10;
  g.fillText("9:41", 50, 70);
  const cols = ["#e0806f", "#e8c26a", "#86c48a", "#6aa0e0", "#b08ad8", "#f0a060", "#5ac0c0", "#d86a9a"];
  for (let i = 0; i < 16; i++) {
    const x = 60 + (i % 4) * 120, y = 160 + Math.floor(i / 4) * 140;
    g.fillStyle = cols[i % 8]; g.beginPath(); g.roundRect(x, y, 90, 90, 22); g.fill();
  }
  // tiny bubbles running between the icons: the conversations nobody hears
  g.fillStyle = "rgba(40,200,240,0.9)";
  const r = rng(7);
  for (let i = 0; i < 14; i++) {
    const a = r() * 16, b = r() * 16, u = (ph * (0.6 + r()) + r()) % 1;
    const ax = 105 + (Math.floor(a) % 4) * 120, ay = 205 + Math.floor(a / 4) * 140, bx = 105 + (Math.floor(b) % 4) * 120, by = 205 + Math.floor(b / 4) * 140;
    g.beginPath(); g.arc(ax + (bx - ax) * u, ay + (by - ay) * u, 9, 0, Math.PI * 2); g.fill();
  }
};

export type MilkWorld = World & { milk: Milk };
export class Milk {
  // kitchen
  fridgeDoor!: THREE.Group; fridgeSpark!: THREE.Mesh; kThread!: Thread; woman!: Actor; womanTex: THREE.Texture[] = [];
  phone!: THREE.Group; screen!: DynTex; hand!: THREE.Mesh; plates!: THREE.Group; robot!: THREE.Group; robotTex: THREE.Texture[] = []; robotCard!: THREE.Mesh; carton!: THREE.Group;
  // street
  sThread!: Thread; risers: Thread[] = []; nodes: THREE.Mesh[] = []; lights: THREE.MeshBasicMaterial[][] = []; box!: THREE.Group;
  // city, globe
  arcs: Thread[] = []; arcAt: number[] = []; arcGroup = new THREE.Group(); globe!: THREE.Group; nerves: Thread[] = []; nerveAt: number[] = [];

  constructor(private w: World) {
    this.kitchen(); this.street(); this.city(); this.globeSet();
    w.hooks.push((st, cam, f) => this.update(st, cam, f));
  }

  private kitchen() {
    const R = this.w.sets.kitchen;
    R.add(mesh(new THREE.BoxGeometry(12, 0.2, 10), toon("#c9b08a"), 0, -0.1, 1));
    const wall = toon("#ffffff", wallTex("#e8dcc4"));
    // back wall with a window hole: four boxes round the opening (x 0.5..1.9, y 1.0..2.3)
    R.add(mesh(new THREE.BoxGeometry(3.5, 3.2, 0.2), wall, -1.25, 1.6, -3));
    R.add(mesh(new THREE.BoxGeometry(4.1, 3.2, 0.2), wall, 3.95, 1.6, -3));
    R.add(mesh(new THREE.BoxGeometry(1.4, 1.0, 0.2), wall, 1.2, 0.5, -3));
    R.add(mesh(new THREE.BoxGeometry(1.4, 0.9, 0.2), wall, 1.2, 2.75, -3));
    R.add(mesh(new THREE.BoxGeometry(0.2, 3.2, 10), wall, -3, 1.6, 1));
    const frame = toon("#f4efe6");
    R.add(mesh(new THREE.BoxGeometry(1.5, 0.08, 0.3), frame, 1.2, 1.0, -2.92));
    R.add(mesh(new THREE.BoxGeometry(0.05, 1.3, 0.06), frame, 1.2, 1.65, -2.95));
    // outside: a bright garden and the next house
    R.add(mesh(new THREE.BoxGeometry(30, 0.1, 20), toon("#8ab86a"), 0, -0.05, -14));
    R.add(mesh(new THREE.BoxGeometry(4, 3, 3), toon("#e0b48a"), 3.5, 1.5, -10));
    for (const [x, z] of [[-1.5, -7], [5.5, -6.5], [0.8, -9]] as [number, number][]) {
      R.add(mesh(new THREE.CylinderGeometry(0.12, 0.16, 1.4, 8), toon("#7a5a3e"), x, 0.7, z));
      R.add(mesh(new THREE.SphereGeometry(0.9, 14, 10), toon("#6aa65a"), x, 1.9, z));
    }
    // counter and cabinets along the back wall
    R.add(mesh(new THREE.BoxGeometry(2.4, 0.9, 0.7), toon("#5a9a9a"), 3.3, 0.45, -2.5));
    R.add(mesh(new THREE.BoxGeometry(2.5, 0.06, 0.76), toon("#efe6d6"), 3.3, 0.92, -2.5));
    // the fridge: body plus a door hinged on its left edge; a little blue light at the top of the door
    const fx = -2.0, fz = -2.4;
    R.add(mesh(new THREE.BoxGeometry(0.95, 1.95, 0.75), toon("#eef0f2"), fx, 0.975, fz));
    this.fridgeDoor = new THREE.Group();
    this.fridgeDoor.position.set(fx - 0.475, 0, fz + 0.4);
    this.fridgeDoor.add(mesh(new THREE.BoxGeometry(0.95, 1.9, 0.07), toon("#f6f7f8"), 0.475, 0.98, 0));
    this.fridgeDoor.add(mesh(new THREE.BoxGeometry(0.04, 0.6, 0.06), toon("#9aa0a8"), 0.85, 1.25, 0.06));
    const led = new THREE.Mesh(new THREE.CircleGeometry(0.035, 16), glow(...CYAN));
    led.position.set(0.2, 1.75, 0.04); led.layers.set(NOINK); this.fridgeDoor.add(led);
    R.add(this.fridgeDoor);
    this.fridgeSpark = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.22), new THREE.MeshBasicMaterial({ map: radialTex("rgba(40,230,255,1)", "rgba(0,160,255,0)"), transparent: true, depthWrite: false, toneMapped: false, opacity: 0 }));
    (this.fridgeSpark.material as THREE.MeshBasicMaterial).color.setRGB(1.2, 2.2, 2.6); this.fridgeSpark.layers.set(NOINK);
    this.fridgeSpark.position.set(fx - 0.27, 1.75, fz + 0.48); R.add(this.fridgeSpark);
    // the thread: out of the fridge light, up under the ceiling, across to the window and out into the garden
    this.kThread = new Thread(R, [[fx - 0.27, 1.75, fz + 0.45], [fx - 0.1, 2.35, fz + 0.6], [-0.6, 2.55, -2.3], [0.9, 1.9, -2.6], [1.2, 1.55, -3.1], [1.4, 1.1, -4.2], [1.6, 0.05, -5.4]], 0.035);
    // the woman at the window with her coffee
    this.womanTex = [0, 1].map((s) => cardTexture((g) => drawWomanCoffee(g, s)));
    this.woman = new Actor(this.womanTex[0], 1.68, R, 1.25, -2.15);
    this.w.actors.push(this.woman);
    // the table
    desk(R, 0.4, 0.4, 1.6, 1.0, "#b08a5a");
    // the phone lying on the table (x 0.1), its screen a DynTex; the hand card sits under it when it is held
    this.phone = new THREE.Group();
    this.phone.position.set(0.05, 0.795, 0.55);
    this.phone.add(mesh(new THREE.BoxGeometry(0.16, 0.015, 0.32), toon("#1e1f26"), 0, 0, 0));
    this.screen = new DynTex(512, 1024, phoneDraw, 1 / 120);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.145, 0.295), glow(0.95, 0.97, 1.0, this.screen.t));
    scr.rotation.x = -Math.PI / 2; scr.position.y = 0.009; scr.layers.set(NOINK); this.phone.add(scr);
    this.hand = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.56), new THREE.MeshBasicMaterial({ map: cardTexture((g) => drawHandPhone(g)), alphaTest: 0.5, color: "#fff4e4" }));
    this.hand.rotation.x = -Math.PI / 2; this.hand.position.set(-0.012, -0.012, 0.07); this.hand.layers.set(NOINK); this.phone.add(this.hand);
    R.add(this.phone);
    // dinner for two, at the right half of the table
    this.plates = new THREE.Group();
    this.plates.position.set(0.75, 0.79, 0.4);
    for (const dz of [-0.28, 0.28]) {
      const p = new THREE.Group(); p.position.z = dz;
      p.add(mesh(new THREE.CylinderGeometry(0.2, 0.17, 0.025, 28), toon("#f6f4ee"), 0, 0.012, 0));
      p.add(mesh(new THREE.SphereGeometry(0.08, 14, 8), toon("#e0a050"), -0.04, 0.04, 0.02));
      p.add(mesh(new THREE.SphereGeometry(0.06, 12, 8), toon("#6aa65a"), 0.07, 0.035, -0.03));
      p.add(mesh(new THREE.BoxGeometry(0.02, 0.006, 0.22), toon("#c8ccd2"), 0.26, 0.004, 0));
      this.plates.add(p);
    }
    this.plates.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.16, 10), toon("#f4efe0"), -0.12, 0.08, 0));
    const flame = softPlane(0.14, 0.18, radialTex("rgba(255,220,140,1)", "rgba(255,160,60,0)"), "#ffffff", 0.9);
    flame.position.set(-0.12, 0.2, 0); this.plates.add(flame);
    R.add(this.plates);
    // the toy robot at the back of the table
    this.robot = new THREE.Group();
    this.robot.position.set(-0.05, 0.78, 0.05);
    this.robotTex = [0, 1].map((o) => cardTexture((g) => drawRobotToy(g, o)));
    this.robotCard = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.35), new THREE.MeshBasicMaterial({ map: this.robotTex[0], alphaTest: 0.5 }));
    this.robotCard.position.y = 0.175; this.robotCard.layers.set(NOINK); this.robot.add(this.robotCard);
    R.add(this.robot);
    // the milk carton
    this.carton = new THREE.Group();
    this.carton.position.set(0.55, 0.78, 0.55);
    const ct = cartonTex(), side = toon("#f6f4ee");
    this.carton.add(mesh(new THREE.BoxGeometry(0.16, 0.26, 0.16), [side, side, side, side, toon("#ffffff", ct), side], 0, 0.13, 0));
    const gable = mesh(new THREE.BoxGeometry(0.113, 0.113, 0.16), toon("#4a8ad0"), 0, 0.26, 0);
    gable.rotation.z = Math.PI / 4; this.carton.add(gable);
    R.add(this.carton);
    const L = new THREE.PointLight("#fff0d8", 2.2, 6, 2); L.position.set(0.4, 2.4, 0.6); R.add(L);
  }

  private street() {
    const R = this.w.sets.street;
    // the ground is a block cut open along its front face (z = 4): soil below, pavement and road above
    const soil = toon("#ffffff", soilTex());
    const block = mesh(new THREE.BoxGeometry(30, 3, 9), [toon("#5e412c"), toon("#5e412c"), toon("#9a9a90"), toon("#5e412c"), soil, toon("#5e412c")], 3, -1.5, -0.5);
    R.add(block);
    const road = mesh(new THREE.PlaneGeometry(30, 3), toon("#ffffff", roadTex()));
    road.rotation.x = -Math.PI / 2; road.position.set(3, 0.01, -2.8); road.castShadow = false; R.add(road);
    R.add(mesh(new THREE.BoxGeometry(30, 0.08, 2.4), toon("#c8c0b0"), 3, 0.04, 2.8));
    // the buildings, in a row behind the pavement
    const house = (x: number, color: string, roof: string, w = 2.4, h = 2.2) => {
      const g = new THREE.Group(); g.position.set(x, 0, 0.6);
      g.add(mesh(new THREE.BoxGeometry(w, h, 2.6), toon(color), 0, h / 2, 0));
      const r = mesh(new THREE.ConeGeometry(w * 0.82, 1.1, 4), toon(roof), 0, h + 0.55, 0); r.rotation.y = Math.PI / 4; r.scale.z = 2.6 / w; g.add(r);
      g.add(mesh(new THREE.BoxGeometry(0.5, 0.95, 0.05), toon("#6a4a3a"), 0, 0.48, 1.31));
      R.add(g);
      return g;
    };
    const shop = (x: number, color: string, sign: THREE.Texture, w = 3.2, h = 2.6) => {
      const g = new THREE.Group(); g.position.set(x, 0, 0.6);
      g.add(mesh(new THREE.BoxGeometry(w, h, 2.6), toon(color), 0, h / 2, 0));
      const s = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.8, w * 0.2), new THREE.MeshToonMaterial({ map: sign }));
      s.position.set(0, h - 0.4, 1.31); g.add(s);
      R.add(g);
      return g;
    };
    const winLights = (g: THREE.Group, xs: number[], y: number, z = 1.31) => {
      const mats: THREE.MeshBasicMaterial[] = [];
      for (const x of xs) {
        const m = glow(0.25, 0.3, 0.38); mats.push(m);
        const p = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), m); p.position.set(x, y, z); p.layers.set(NOINK); g.add(p);
      }
      return mats;
    };
    const H = house(-6, "#e8d6b0", "#b0584a");
    winLights(H, [-0.75, 0.75], 1.3).forEach((m) => m.color.setRGB(1.6, 1.4, 1.0));
    const M = shop(1, "#f2ece0", signTex("MARKET", "#2f7a5a", "#ffffff"));
    const aw = mesh(new THREE.BoxGeometry(3.0, 0.06, 0.7), toon("#ffffff", awningTex()), 0, 1.75, 1.6); aw.rotation.x = 0.35; M.add(aw);
    const C = shop(6, "#f6f7f8", signTex("CLINIC", "#ffffff", "#2f8a9a", "+"), 2.8, 3.0);
    const F = house(11, "#f0d070", "#4a6a9a", 2.2, 2.0);
    this.lights = [winLights(M, [-0.9, 0, 0.9], 0.9), winLights(C, [-0.7, 0.7], 1.2), winLights(F, [-0.6, 0.6], 1.2)];
    // the thread: out of the house wall, down into the soil just behind the cut face, along under the road
    const y = -1.3, z = 4.03;
    this.sThread = new Thread(R, [[-6, 1.6, 1.95], [-6, 0.6, 3.4], [-6, -0.2, z], [-5.3, y, z], [-2, y, z], [2, y, z], [7, y, z], [12, y, z], [14, y, z]], 0.06, CYAN, 240, 0.4);
    for (const x of [1, 6, 11]) {
      this.risers.push(new Thread(R, [[x, y, z], [x, -0.5, z], [x, -0.05, 3.9], [x, 0.12, 3.2], [x, 0.4, 1.95]], 0.06, CYAN, 60, 0.4));
      this.nodes.push(node(R, x, 1.0, 2.0, 1.1));
    }
    // the delivery box that lands at the house door
    this.box = new THREE.Group();
    const bx = new THREE.MeshToonMaterial({ color: "#c8955a" });
    this.box.add(mesh(new THREE.BoxGeometry(0.6, 0.45, 0.45), bx, 0, 0.225, 0));
    this.box.add(mesh(new THREE.BoxGeometry(0.62, 0.02, 0.1), toon("#e8d8a8"), 0, 0.455, 0));
    this.box.position.set(-5.4, 0.08, 2.4);
    R.add(this.box);
  }

  private city() {
    const R = this.w.sets.city;
    R.add(this.arcGroup);
    const tops = this.w.tops, r = rng(55);
    for (let i = 0; i < 90; i++) {
      const a = tops[Math.floor(r() * tops.length)];
      let b = a;
      for (let k = 0; k < 20; k++) { const c = tops[Math.floor(r() * tops.length)]; const d = Math.hypot(c[0] - a[0], c[2] - a[2]); if (d > 14 && d < 60) { b = c; break; } }
      if (b === a) continue;
      const hgt = Math.max(a[1], b[1]) + 6 + r() * 10;
      const m: [number, number, number] = [(a[0] + b[0]) / 2, hgt, (a[2] + b[2]) / 2];
      this.arcs.push(new Thread(this.arcGroup, [[a[0], a[1], a[2]], m, [b[0], b[1], b[2]]], 0.35, CYAN, 40, 3.5));
      this.arcAt.push(Math.hypot(a[0], a[2] + 30) / 160 + r() * 0.25);
    }
    this.arcGroup.visible = false;
  }

  private globeSet() {
    const R = this.w.sets.globe;
    this.globe = new THREE.Group();
    this.globe.add(mesh(new THREE.SphereGeometry(3, 64, 40), toon("#ffffff", globeTex())));
    const r = rng(9);
    for (let i = 0; i < 26; i++) {
      // a wandering path round the sphere: random walk on its surface, a little above it
      const pts: [number, number, number][] = [];
      let th = r() * Math.PI * 2, ph = 0.4 + r() * 2.3;
      const dth = (r() - 0.5) * 0.5 + 0.25, dph = (r() - 0.5) * 0.3;
      for (let k = 0; k < 14; k++) {
        const rr = 3.05;
        pts.push([rr * Math.sin(ph) * Math.cos(th), rr * Math.cos(ph), rr * Math.sin(ph) * Math.sin(th)]);
        th += dth + (r() - 0.5) * 0.2; ph = Math.max(0.3, Math.min(2.8, ph + dph + (r() - 0.5) * 0.25));
      }
      this.nerves.push(new Thread(this.globe, pts, 0.025, CYAN, 120, 0.5));
      this.nerveAt.push(r() * 0.5);
    }
    const halo = softPlane(9.5, 9.5, radialTex("rgba(90,200,255,0.45)", "rgba(40,120,255,0)"), "#ffffff", 0.7);
    halo.position.z = -0.5; R.add(halo);
    R.add(this.globe);
    // stars
    const sr = rng(31), sp: number[] = [];
    for (let i = 0; i < 500; i++) { const a = sr() * Math.PI * 2, b = Math.acos(2 * sr() - 1), d = 120; sp.push(d * Math.sin(b) * Math.cos(a), d * Math.cos(b), d * Math.sin(b) * Math.sin(a)); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.Float32BufferAttribute(sp, 3));
    const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: "#dfe8ff", size: 0.5, fog: false })); stars.layers.set(NOINK); R.add(stars);
  }

  update(st: Record<string, number>, cam: THREE.PerspectiveCamera, f: number) {
    // kitchen
    this.fridgeDoor.rotation.y = -(st.door ?? 0) * 1.6;
    (this.fridgeSpark.material as THREE.MeshBasicMaterial).opacity = st.spark ?? 0;
    this.fridgeSpark.lookAt(cam.position);
    this.kThread.set(st.kthr ?? 0, cam);
    setMap(this.woman.card, this.womanTex[(st.sip ?? 0) > 0.5 ? 1 : 0]);
    this.woman.card.visible = this.woman.blob.visible = !st.noWoman;
    this.screen.set(st.apps !== undefined ? 10 + st.apps : (st.appt ?? 0));
    const lift = st.lift ?? 0;
    this.phone.position.set(0.05, 0.795 + lift * 0.35, 0.55 + lift * 0.1);
    this.phone.rotation.x = lift * 0.55;
    this.hand.visible = lift > 0.01;
    const pl = st.plates ?? 0;
    this.plates.visible = pl > 0.001;
    this.plates.children.forEach((c, i) => { const k = Math.max(0, Math.min(1, pl * 3 - i * 0.6)); const s = k < 1 ? k * (1 + Math.sin(k * Math.PI) * 0.25) : 1; c.scale.setScalar(Math.max(0.0001, s)); });
    const fall = st.robotFall ?? 0;
    this.robot.rotation.z = -fall * (Math.PI / 2) * 0.95;
    this.robot.position.y = 0.78 + Math.sin(Math.max(0, fall) * Math.PI / 2) * 0.1;
    this.robot.visible = !!st.robot;
    const rm = this.robotCard.material as THREE.MeshBasicMaterial, rt = this.robotTex[fall > 0.3 ? 1 : 0];
    if (rm.map !== rt) { rm.map = rt; rm.needsUpdate = true; }
    this.carton.visible = !!st.carton;
    const cb = st.cartonBob ?? 0;
    this.carton.scale.set(1 + cb * 0.08, 1 - cb * 0.12, 1 + cb * 0.08);
    // street
    this.sThread.set(st.sthr ?? 0, cam);
    this.risers.forEach((t, i) => {
      const k = st[`r${i}`] ?? 0; t.set(k, cam);
      const lit = Math.max(0, Math.min(1, (k - 0.85) / 0.15));
      (this.nodes[i].material as THREE.MeshBasicMaterial).opacity = lit * (0.8 + 0.2 * Math.sin(f * 0.4 + i));
      this.nodes[i].lookAt(cam.position);
      this.lights[i].forEach((m) => m.color.setRGB(0.25 + lit * 1.4, 0.3 + lit * 1.9, 0.38 + lit * 2.1));
    });
    const bd = st.box ?? 1;
    this.box.position.y = 0.08 + (1 - bd) * 5;
    const sq = st.boxSq ?? 0;
    this.box.scale.set(1 + sq * 0.15, 1 - sq * 0.3, 1 + sq * 0.15);
    // city
    this.arcGroup.visible = st.net !== undefined;
    if (st.net !== undefined) {
      const pulse = st.pulse ?? 1;
      this.arcs.forEach((a, i) => {
        a.set(Math.max(0, Math.min(1, (st.net - this.arcAt[i]) * 4)), cam);
        (a.mesh.material as THREE.MeshBasicMaterial).color.setRGB(CYAN[0] * pulse, CYAN[1] * pulse * (0.75 + 0.25 * Math.sin(f * 0.3 + i * 1.7)), CYAN[2] * pulse);
      });
    }
    // globe
    this.globe.rotation.y = (st.spin ?? 0);
    this.nerves.forEach((n, i) => n.set(Math.max(0, Math.min(1, ((st.nerve ?? 0) - this.nerveAt[i]) * 2)), cam));
  }
}
