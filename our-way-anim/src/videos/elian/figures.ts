// Character cards for "The Second Mirror", drawn in the same Canvas2D card language as the Buddha shorts (600 x 1000
// design canvas, soles at y = 975, plum ink outline, one shade tone). Nobody shows a face: Elian is always seen from
// behind, the people of the 2020s from behind or in profile silhouette.
import { INK } from "../buddha/figures";

type G = CanvasRenderingContext2D;
export const fillInk = (g: G, fill: string, w = 7) => {
  g.fillStyle = fill; g.fill();
  g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = "round"; g.lineCap = "round"; g.stroke();
};
export const line = (g: G, pts: [number, number][], color = INK, w = 4) => {
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.strokeStyle = color; g.lineWidth = w; g.lineCap = "round"; g.lineJoin = "round"; g.stroke();
};
export const shade = (g: G, x: number, w: number, color = "rgba(20,15,40,0.28)") => { g.save(); g.clip(); g.fillStyle = color; g.fillRect(x, 0, w, 1000); g.restore(); };

/** Elian from behind: long night-blue archivist's coat with a gold hem, silver hair tied low, hands behind the back.
 *  step 0..1 = walk cycle (feet and hem sway); 0 when standing. */
export const drawElianBack = (g: G, step = 0) => {
  const s = Math.sin(step * Math.PI * 2);
  g.beginPath(); g.moveTo(262 + 12 * s, 930); g.lineTo(256 + 12 * s, 975); g.lineTo(300 + 12 * s, 975); g.lineTo(300 + 12 * s, 930); g.closePath(); fillInk(g, "#1a1424", 4);
  g.beginPath(); g.moveTo(314 - 12 * s, 930); g.lineTo(310 - 12 * s, 975); g.lineTo(352 - 12 * s, 975); g.lineTo(350 - 12 * s, 930); g.closePath(); fillInk(g, "#1a1424", 4);
  // coat
  g.beginPath();
  g.moveTo(232, 300);
  g.quadraticCurveTo(196, 560, 186 + 6 * s, 944);
  g.lineTo(414 + 6 * s, 944);
  g.quadraticCurveTo(404, 560, 368, 300);
  g.quadraticCurveTo(300, 278, 232, 300);
  g.closePath();
  fillInk(g, "#22305e");
  shade(g, 318, 140);
  // gold hem and centre vent
  line(g, [[190 + 6 * s, 930], [410 + 6 * s, 930]], "#d6a94a", 10);
  line(g, [[300, 640], [300 + 3 * s, 940]], "#121a3a", 4);
  // collar
  g.beginPath(); g.moveTo(240, 300); g.quadraticCurveTo(300, 330, 360, 300); g.lineTo(352, 262); g.quadraticCurveTo(300, 280, 248, 262); g.closePath(); fillInk(g, "#2c3a70", 5);
  // arms folded behind: forearms crossing at the small of the back
  g.beginPath(); g.moveTo(238, 330); g.quadraticCurveTo(214, 450, 250, 540); g.lineTo(300, 520); g.lineTo(270, 470); g.quadraticCurveTo(262, 400, 272, 330); g.closePath(); fillInk(g, "#2a3870", 5);
  g.beginPath(); g.moveTo(362, 330); g.quadraticCurveTo(386, 450, 350, 540); g.lineTo(300, 520); g.lineTo(330, 470); g.quadraticCurveTo(338, 400, 328, 330); g.closePath(); fillInk(g, "#26336a", 5);
  g.beginPath(); g.ellipse(300, 528, 26, 18, 0, 0, Math.PI * 2); fillInk(g, "#c9a07a", 4);
  // head from behind, silver hair tied low
  g.beginPath(); g.ellipse(300, 214, 50, 58, 0, 0, Math.PI * 2); fillInk(g, "#c9ccd8", 6);
  line(g, [[268, 190], [300, 250]], "rgba(120,125,150,0.6)", 3);
  line(g, [[332, 190], [300, 250]], "rgba(120,125,150,0.6)", 3);
  g.beginPath(); g.ellipse(300, 268, 14, 18, 0, 0, Math.PI * 2); fillInk(g, "#b4b8c8", 4);
  line(g, [[290, 270], [310, 270]], "#d6a94a", 5);
};

/** A child of 2140 from behind, looking up at something: short tunic, hands clasped behind. */
export const drawChildBack = (g: G, tunic: string, hair: string) => {
  g.beginPath(); g.rect(262, 900, 30, 72); fillInk(g, "#3a3346", 4); g.beginPath(); g.rect(308, 900, 30, 72); fillInk(g, "#3a3346", 4);
  g.beginPath(); g.moveTo(236, 560); g.quadraticCurveTo(214, 760, 226, 910); g.lineTo(374, 910); g.quadraticCurveTo(386, 760, 364, 560); g.quadraticCurveTo(300, 540, 236, 560); g.closePath();
  fillInk(g, tunic); shade(g, 312, 70);
  line(g, [[230, 880], [370, 880]], "#d6a94a", 8);
  g.beginPath(); g.ellipse(300, 470, 74, 84, 0, 0, Math.PI * 2); fillInk(g, hair, 6);
};

/** A child from behind looking down at their own raised hands: head bowed, forearms up, both palms showing at the sides. */
export const drawChildHands = (g: G, tunic: string, hair: string) => {
  g.beginPath(); g.rect(262, 900, 30, 72); fillInk(g, "#3a3346", 4); g.beginPath(); g.rect(308, 900, 30, 72); fillInk(g, "#3a3346", 4);
  g.beginPath(); g.moveTo(236, 570); g.quadraticCurveTo(214, 760, 226, 910); g.lineTo(374, 910); g.quadraticCurveTo(386, 760, 364, 570); g.quadraticCurveTo(300, 550, 236, 570); g.closePath();
  fillInk(g, tunic); shade(g, 312, 70);
  line(g, [[230, 880], [370, 880]], "#d6a94a", 8);
  for (const sx of [-1, 1]) {
    g.beginPath(); g.moveTo(300 + sx * 60, 590); g.quadraticCurveTo(300 + sx * 120, 640, 300 + sx * 112, 560); g.lineTo(300 + sx * 96, 556); g.quadraticCurveTo(300 + sx * 96, 610, 300 + sx * 52, 610); g.closePath(); fillInk(g, tunic, 5);
    g.beginPath(); g.ellipse(300 + sx * 106, 528, 20, 30, sx * 0.2, 0, Math.PI * 2); fillInk(g, "#d8a88a", 4);
    for (let f = 0; f < 4; f++) line(g, [[300 + sx * (94 + f * 7), 506], [300 + sx * (92 + f * 8), 482 - (f === 1 || f === 2 ? 6 : 0)]], "#d8a88a", 7);
  }
  g.beginPath(); g.ellipse(300, 500, 74, 80, 0, 0, Math.PI * 2); fillInk(g, hair, 6);
};

/** A hand seen from above, fingers pointing up the canvas (to the keyboard), with a shirt cuff. side -1 left, 1 right. */
export const drawHandTop = (g: G, side: number, sleeve = "#3a4a6a") => {
  const skin = "#d6a07e";
  g.beginPath(); g.roundRect(200, 640, 200, 360, 30); fillInk(g, sleeve, 6);
  g.beginPath(); g.ellipse(300, 560, 110, 120, 0, 0, Math.PI * 2); fillInk(g, skin, 6);
  const xs = [222, 268, 316, 362];
  xs.forEach((x, i) => { const len = [150, 190, 200, 170][side > 0 ? i : 3 - i]; g.beginPath(); g.roundRect(x - 20, 470 - len, 40, len + 40, 20); fillInk(g, skin, 5); });
  const tx = side > 0 ? 180 : 420;
  g.beginPath(); g.ellipse(tx, 560, 30, 80, side * -0.7, 0, Math.PI * 2); fillInk(g, skin, 5);
};

/** A teacher at the board, side silhouette facing left. pose 0 = arm raised with chalk, 1 = both hands on the head. */
export const drawTeacher = (g: G, pose: number) => {
  const body = "#5a4a5e", hair = "#2b1d1a", skin = "#c99a78";
  // skirt and legs
  g.beginPath(); g.moveTo(250, 600); g.lineTo(220, 900); g.lineTo(380, 900); g.lineTo(350, 600); g.closePath(); fillInk(g, "#3a3346");
  g.beginPath(); g.rect(256, 896, 30, 70); fillInk(g, skin, 4); g.beginPath(); g.rect(316, 896, 30, 70); fillInk(g, skin, 4);
  g.beginPath(); g.moveTo(246, 960); g.lineTo(292, 960); g.lineTo(296, 975); g.lineTo(236, 975); g.closePath(); fillInk(g, "#1a1424", 4);
  g.beginPath(); g.moveTo(306, 960); g.lineTo(352, 960); g.lineTo(356, 975); g.lineTo(296, 975); g.closePath(); fillInk(g, "#1a1424", 4);
  // torso (cardigan)
  g.beginPath(); g.moveTo(250, 330); g.quadraticCurveTo(226, 470, 246, 620); g.lineTo(356, 620); g.quadraticCurveTo(372, 470, 350, 330); g.quadraticCurveTo(300, 310, 250, 330); g.closePath();
  fillInk(g, body); shade(g, 320, 80);
  // head in profile (facing left), hair in a bun
  g.beginPath(); g.ellipse(300, 240, 50, 60, 0, 0, Math.PI * 2); fillInk(g, skin, 6);
  g.beginPath(); g.moveTo(262, 210); g.quadraticCurveTo(300, 168, 352, 206); g.quadraticCurveTo(360, 260, 344, 290); g.quadraticCurveTo(336, 240, 300, 222); g.quadraticCurveTo(276, 214, 262, 210); g.closePath(); fillInk(g, hair, 5);
  g.beginPath(); g.arc(352, 196, 24, 0, Math.PI * 2); fillInk(g, hair, 5);
  // nose bump on the left edge
  g.beginPath(); g.moveTo(252, 238); g.lineTo(240, 256); g.lineTo(252, 262); fillInk(g, skin, 4);
  if (pose < 0.5) {
    // right arm up to the board with chalk, left arm down
    g.beginPath(); g.moveTo(268, 350); g.lineTo(170, 230); g.lineTo(190, 214); g.lineTo(292, 336); g.closePath(); fillInk(g, body, 5);
    g.beginPath(); g.arc(176, 218, 16, 0, Math.PI * 2); fillInk(g, skin, 4);
    g.beginPath(); g.moveTo(330, 350); g.quadraticCurveTo(350, 460, 336, 560); g.lineTo(310, 556); g.quadraticCurveTo(318, 460, 306, 350); g.closePath(); fillInk(g, body, 5);
  } else {
    // both hands on the head, elbows out
    for (const sx of [-1, 1]) {
      g.beginPath(); g.moveTo(300 + sx * 40, 350); g.lineTo(300 + sx * 120, 270); g.lineTo(300 + sx * 46, 190); g.lineTo(300 + sx * 30, 206); g.lineTo(300 + sx * 92, 270); g.lineTo(300 + sx * 22, 336); g.closePath(); fillInk(g, body, 5);
      g.beginPath(); g.arc(300 + sx * 36, 196, 17, 0, Math.PI * 2); fillInk(g, skin, 4);
    }
  }
};

/** Someone at a desk seen from behind, from the waist up (the desk hides the rest): hoodie or shirt, headphones optional.
 *  lean -1..1 tilts the back (laughing back = -1). Canvas rows 300..975 show the torso; the desk is in the world. */
export const drawSeatedBack = (g: G, o: { top: string; hair: string; headphones?: boolean; hood?: boolean; lean?: number }) => {
  const L = (o.lean ?? 0) * 26;
  // chair back
  g.beginPath(); g.roundRect(196, 560, 208, 330, 30); fillInk(g, "#2a2a32", 6);
  // torso
  g.beginPath();
  g.moveTo(214 + L * 0.6, 470); g.quadraticCurveTo(196, 700, 200, 975); g.lineTo(400, 975); g.quadraticCurveTo(404, 700, 386 + L * 0.6, 470); g.quadraticCurveTo(300 + L, 440, 214 + L * 0.6, 470); g.closePath();
  fillInk(g, o.top); shade(g, 320 + L, 110);
  if (o.hood) { g.beginPath(); g.moveTo(240 + L, 470); g.quadraticCurveTo(300 + L, 520, 360 + L, 470); g.quadraticCurveTo(300 + L, 455, 240 + L, 470); g.closePath(); fillInk(g, o.top, 5); }
  // head
  g.beginPath(); g.ellipse(300 + L, 395, 52, 62, L * 0.004, 0, Math.PI * 2); fillInk(g, o.hair, 6);
  if (o.headphones) {
    g.beginPath(); g.arc(300 + L, 392, 62, Math.PI * 1.05, Math.PI * 1.95); g.strokeStyle = "#1a1424"; g.lineWidth = 12; g.stroke();
    for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(300 + L + sx * 56, 400, 16, 26, 0, 0, Math.PI * 2); fillInk(g, "#3a3a46", 4); }
  }
};

/** A woman at the window from behind, drinking her morning coffee: cardigan, hair in a loose knot, mug raised to the
 *  face in her right hand (only its edge shows past the head). sip 0..1 raises the arm a little. */
export const drawWomanCoffee = (g: G, sip = 0) => {
  const top = "#c8735a", skirt = "#3e4a6a", hair = "#5a3826", skin = "#d6a07e";
  g.beginPath(); g.rect(262, 880, 30, 84); fillInk(g, skin, 4); g.beginPath(); g.rect(310, 880, 30, 84); fillInk(g, skin, 4);
  g.beginPath(); g.moveTo(250, 960); g.lineTo(294, 960); g.lineTo(298, 975); g.lineTo(242, 975); g.closePath(); fillInk(g, "#2a2232", 4);
  g.beginPath(); g.moveTo(306, 960); g.lineTo(350, 960); g.lineTo(358, 975); g.lineTo(302, 975); g.closePath(); fillInk(g, "#2a2232", 4);
  g.beginPath(); g.moveTo(238, 600); g.lineTo(214, 890); g.lineTo(388, 890); g.lineTo(364, 600); g.closePath(); fillInk(g, skirt); shade(g, 318, 90);
  // cardigan
  g.beginPath(); g.moveTo(236, 330); g.quadraticCurveTo(208, 480, 226, 640); g.lineTo(376, 640); g.quadraticCurveTo(392, 480, 364, 330); g.quadraticCurveTo(300, 306, 236, 330); g.closePath();
  fillInk(g, top); shade(g, 318, 90);
  // left arm hangs, right arm bent up to the face
  g.beginPath(); g.moveTo(240, 350); g.quadraticCurveTo(214, 470, 226, 600); g.lineTo(254, 600); g.quadraticCurveTo(250, 470, 262, 360); g.closePath(); fillInk(g, top, 5);
  g.beginPath(); g.ellipse(240, 612, 17, 21, 0, 0, Math.PI * 2); fillInk(g, skin, 4);
  const up = sip * 30;
  g.beginPath(); g.moveTo(360, 350); g.quadraticCurveTo(410, 440, 398, 500 - up); g.lineTo(372, 330 - up); g.lineTo(350, 340 - up * 0.5); g.quadraticCurveTo(376, 420, 340, 380); g.closePath(); fillInk(g, top, 5);
  g.beginPath(); g.roundRect(352, 250 - up, 56, 64, 8); fillInk(g, "#f2ede2", 5);
  g.beginPath(); g.ellipse(372, 318 - up, 18, 14, 0, 0, Math.PI * 2); fillInk(g, skin, 4);
  // head from behind, hair in a loose knot
  g.beginPath(); g.ellipse(300, 236, 52, 62, 0, 0, Math.PI * 2); fillInk(g, hair, 6);
  g.beginPath(); g.arc(300, 176, 28, 0, Math.PI * 2); fillInk(g, hair, 5);
  line(g, [[276, 210], [296, 280]], "rgba(30,15,10,0.5)", 3); line(g, [[322, 206], [310, 284]], "rgba(30,15,10,0.5)", 3);
};

/** A hand seen from above holding a phone from below: palm at the bottom, thumb on the left edge, four fingertips
 *  curling round the right edge. The phone itself is a separate mesh laid over the middle of the card. */
export const drawHandPhone = (g: G, sleeve = "#3e5a7a") => {
  const skin = "#d6a07e";
  g.beginPath(); g.moveTo(250, 1000); g.lineTo(240, 700); g.lineTo(380, 700); g.lineTo(390, 1000); g.closePath(); fillInk(g, sleeve, 6);
  g.beginPath(); g.roundRect(250, 500, 130, 220, 40); fillInk(g, skin, 6);
  g.beginPath(); g.ellipse(310, 440, 140, 120, 0, 0, Math.PI * 2); fillInk(g, skin, 6);
  for (let i = 0; i < 4; i++) { g.beginPath(); g.roundRect(424, 250 + i * 66, 50, 54, 24); fillInk(g, skin, 5); }
  g.beginPath(); g.ellipse(150, 420, 30, 86, 0.2, 0, Math.PI * 2); fillInk(g, skin, 5);
};

/** A small tin toy robot, front on: box head with round eyes, antenna, box body with a dial. off 0..1 dims the eyes. */
export const drawRobotToy = (g: G, off = 0) => {
  const tin = "#9aa6b4", dark = "#5a6474";
  g.beginPath(); g.rect(250, 860, 40, 110); fillInk(g, dark, 5); g.beginPath(); g.rect(310, 860, 40, 110); fillInk(g, dark, 5);
  g.beginPath(); g.roundRect(200, 560, 200, 310, 20); fillInk(g, tin); shade(g, 320, 80);
  g.beginPath(); g.arc(300, 700, 44, 0, Math.PI * 2); fillInk(g, "#e8c26a", 5);
  line(g, [[300, 700], [326, 676]], INK, 6);
  for (const sx of [-1, 1]) { g.beginPath(); g.roundRect(300 + sx * 100 - (sx > 0 ? 0 : 50), 600, 50, 180, 20); fillInk(g, dark, 5); }
  g.beginPath(); g.roundRect(220, 330, 160, 220, 24); fillInk(g, tin); shade(g, 320, 60);
  line(g, [[300, 330], [300, 260]], INK, 6);
  g.beginPath(); g.arc(300, 250, 18, 0, Math.PI * 2); fillInk(g, "#d0605a", 5);
  const eye = off > 0.5 ? "#3a3f4a" : "#bff4ff";
  for (const sx of [-1, 1]) { g.beginPath(); g.arc(300 + sx * 40, 420, 26, 0, Math.PI * 2); fillInk(g, eye, 5); }
  g.beginPath(); g.roundRect(256, 480, 88, 24, 8); fillInk(g, dark, 4);
};
