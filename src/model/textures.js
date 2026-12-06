import * as THREE from 'three';
import { TOWER } from './dimensions.js';
import { seeded } from './builder.js';

/*
 * Toutes les textures sont dessinées ici, en code, sur des <canvas>.
 * Aucune image n'est téléchargée.
 */

export const COLORS = {
  stone: '#d5bc8b', // calcaire d'Anston, couleur miel
  stoneDark: '#8f7449',
  gold: '#d8ac48',
  goldDeep: '#a87a26',
  prussian: '#1f3c70', // bleu de Prusse restauré (2017-2022)
  iron: '#58606d', // tuiles de fonte
  opal: '#f4f0e3',
  red: '#c8282e',
};

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
}

function toTexture(canvas, { repeat = false, srgb = true } = {}) {
  const t = new THREE.CanvasTexture(canvas);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}

/** Appareil de pierre : assises et joints, légères variations de teinte. */
function ashlar(ctx, w, h, ppm, rng, base = COLORS.stone) {
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);
  const course = 0.46 * ppm;
  for (let y = 0, row = 0; y < h; y += course, row++) {
    let x = row % 2 ? -0.6 * ppm : 0;
    while (x < w) {
      const len = (0.9 + rng() * 0.8) * ppm;
      const l = (rng() - 0.5) * 0.09;
      ctx.fillStyle = l > 0 ? `rgba(255,245,220,${l})` : `rgba(70,50,20,${-l})`;
      ctx.fillRect(x, y, len, course);
      ctx.fillStyle = 'rgba(80,60,30,0.16)';
      ctx.fillRect(x, y, 1, course);
      x += len;
    }
    ctx.fillStyle = 'rgba(80,60,30,0.18)';
    ctx.fillRect(0, y, w, 1);
  }
}

/** Arc brisé dessiné sur le canvas (x centre, y base, largeur, hauteur). */
function pointedArch(ctx, cx, base, w, h) {
  const r = w * 0.8;
  const spring = base - (h - Math.sqrt(r * r - (r - w / 2) ** 2));
  const th = Math.acos((r - w / 2) / r);
  ctx.beginPath();
  ctx.moveTo(cx - w / 2, base);
  ctx.lineTo(cx - w / 2, spring);
  ctx.arc(cx - w / 2 + r, spring, r, Math.PI, Math.PI + th, false);
  ctx.arc(cx + w / 2 - r, spring, r, -th, 0, false);
  ctx.lineTo(cx + w / 2, base);
  ctx.closePath();
}

function quatrefoil(ctx, cx, cy, r) {
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    ctx.moveTo(cx + Math.cos(a) * r * 0.5 + r * 0.5, cy + Math.sin(a) * r * 0.5);
    ctx.arc(cx + Math.cos(a) * r * 0.5, cy + Math.sin(a) * r * 0.5, r * 0.5, 0, Math.PI * 2);
  }
}

/* ------------------------------------------------------------------ */
/* Fût : panneaux verticaux, lancettes, arcatures aveugles               */
/* ------------------------------------------------------------------ */
export function shaftTexture() {
  const W = 512;
  const ppm = W / TOWER.base;
  const H = Math.round(TOWER.shaft.top * ppm);
  const [c, ctx] = makeCanvas(W, H);
  const rng = seeded(7);
  ashlar(ctx, W, H, ppm, rng);
  const Y = (m) => (TOWER.shaft.top - m) * ppm;
  const X = (m) => m * ppm;

  const x0 = 0.65;
  const x1 = TOWER.base - 0.65;
  const n = 8;
  const pw = (x1 - x0) / n;

  const bands = TOWER.shaft.stringCourses;
  const bottoms = [TOWER.plinth.height, ...bands.map((b) => b + TOWER.shaft.bandHeight)];
  const tops = [...bands, TOWER.shaft.top];

  for (let s = 0; s < bottoms.length; s++) {
    const b = bottoms[s];
    const t = tops[s];
    for (let i = 0; i < n; i++) {
      const cx = x0 + pw * (i + 0.5);
      // panneau en léger retrait
      ctx.fillStyle = 'rgba(90,65,30,0.10)';
      pointedArch(ctx, X(cx), Y(b + 1.0), X(pw - 0.22), (t - b - 1.6) * ppm);
      ctx.fill();
      ctx.strokeStyle = 'rgba(90,65,30,0.45)';
      ctx.lineWidth = 2;
      ctx.stroke();
      // petite arcature trilobée en tête de panneau
      ctx.strokeStyle = 'rgba(95,70,35,0.35)';
      ctx.lineWidth = 1.5;
      pointedArch(ctx, X(cx), Y(t - 1.9), X(pw * 0.5), 0.9 * ppm);
      ctx.stroke();
      // rangée de quadrilobes au-dessus du cordon
      ctx.fillStyle = 'rgba(85,62,30,0.28)';
      quatrefoil(ctx, X(cx), Y(b + 0.5), 0.28 * ppm);
      ctx.fill();
      // lancettes : deux paires au centre de chaque face
      if (i >= 2 && i <= 5) {
        const off = i === 2 || i === 4 ? 0.12 : -0.12;
        ctx.fillStyle = '#2c2620';
        pointedArch(ctx, X(cx + off), Y(b + 1.5), X(0.42), (t - b - 3.6) * ppm);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,240,205,0.35)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }
  }
  // meneaux verticaux : ombre + lumière pour donner du relief
  for (let i = 0; i <= n; i++) {
    const x = X(x0 + pw * i);
    ctx.fillStyle = 'rgba(60,42,18,0.42)';
    ctx.fillRect(x + 2, 0, 3, H);
    ctx.fillStyle = 'rgba(255,244,215,0.40)';
    ctx.fillRect(x - 1, 0, 3, H);
  }
  // patine plus sombre vers le bas
  const g = ctx.createLinearGradient(0, H * 0.75, 0, H);
  g.addColorStop(0, 'rgba(60,45,25,0)');
  g.addColorStop(1, 'rgba(60,45,25,0.18)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  return toTexture(c);
}

/* ------------------------------------------------------------------ */
/* Étage de l'horloge : arcature, inscription, cadre doré, écus          */
/* ------------------------------------------------------------------ */
export function clockStageTexture() {
  const T = TOWER.clock;
  const W = 512;
  const ppm = W / T.width;
  const H = Math.round((T.top - T.bottom) * ppm);
  const [c, ctx] = makeCanvas(W, H);
  const rng = seeded(11);
  ashlar(ctx, W, H, ppm, rng);
  const Y = (m) => (T.top - m) * ppm;
  const X = (m) => m * ppm;
  const mid = T.width / 2;
  const fl = mid - T.frame / 2;
  const fr = mid + T.frame / 2;
  const fb = T.dialCenter - T.frame / 2;
  const ft = T.dialCenter + T.frame / 2;

  // galerie d'arcatures sous le cadran
  const a0 = 1.3;
  const a1 = T.width - 1.3;
  const na = 9;
  const aw = (a1 - a0) / na;
  ctx.fillStyle = 'rgba(80,58,28,0.25)';
  ctx.fillRect(X(a0), Y(48.4), X(a1 - a0), 3);
  for (let i = 0; i < na; i++) {
    const cx = a0 + aw * (i + 0.5);
    ctx.fillStyle = '#2a241d';
    pointedArch(ctx, X(cx), Y(48.4), X(aw * 0.62), 1.6 * ppm);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,240,205,0.45)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  // bandeau de l'inscription latine
  ctx.fillStyle = COLORS.prussian;
  ctx.fillRect(X(fl), Y(fb - 0.05), X(T.frame), 0.6 * ppm);
  const text = 'DOMINE SALVAM FAC REGINAM NOSTRAM VICTORIAM PRIMAM';
  let size = 14;
  ctx.font = `bold ${size}px Georgia, 'DejaVu Serif', serif`;
  const tw = ctx.measureText(text).width;
  size = Math.min(16, (size * X(T.frame - 0.3)) / tw);
  ctx.font = `bold ${size.toFixed(1)}px Georgia, 'DejaVu Serif', serif`;
  ctx.fillStyle = '#e6c463';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, X(mid), Y(fb - 0.05) + 0.3 * ppm);

  // cadre carré doré
  const gg = ctx.createLinearGradient(X(fl), Y(ft), X(fr), Y(fb));
  gg.addColorStop(0, '#e8c66a');
  gg.addColorStop(0.5, COLORS.gold);
  gg.addColorStop(1, '#b98a30');
  ctx.fillStyle = gg;
  ctx.fillRect(X(fl), Y(ft), X(T.frame), X(T.frame));
  ctx.strokeStyle = COLORS.prussian;
  ctx.lineWidth = 3;
  ctx.strokeRect(X(fl) + 5, Y(ft) + 5, X(T.frame) - 10, X(T.frame) - 10);
  ctx.strokeStyle = COLORS.goldDeep;
  ctx.lineWidth = 2;
  ctx.strokeRect(X(fl) + 1, Y(ft) + 1, X(T.frame) - 2, X(T.frame) - 2);
  // fond derrière le cadran
  ctx.fillStyle = '#2b2b30';
  ctx.beginPath();
  ctx.arc(X(mid), Y(T.dialCenter), (T.dialRadius + 0.1) * ppm, 0, Math.PI * 2);
  ctx.fill();
  // écoinçons : rosaces bleues à quadrilobes dorés
  for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const cx = X(mid + sx * (T.frame / 2 - 0.62));
    const cy = Y(T.dialCenter + sy * (T.frame / 2 - 0.62));
    ctx.fillStyle = COLORS.prussian;
    ctx.beginPath();
    ctx.arc(cx, cy, 0.5 * ppm, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#efd27a';
    quatrefoil(ctx, cx, cy, 0.3 * ppm);
    ctx.fill();
    // rinceaux
    ctx.strokeStyle = COLORS.goldDeep;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 0.62 * ppm, 0, Math.PI * 2);
    ctx.stroke();
  }
  // panneaux latéraux : lancettes aveugles
  for (const x of [(1.3 + fl) / 2, (fr + T.width - 1.3) / 2]) {
    for (const dx of [-0.25, 0.25]) {
      ctx.fillStyle = 'rgba(70,50,25,0.38)';
      pointedArch(ctx, X(x + dx), Y(fb + 0.3), X(0.34), (T.frame - 1.0) * ppm);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(70,50,25,0.35)';
    quatrefoil(ctx, X(x), Y(ft - 0.35), 0.3 * ppm);
    ctx.fill();
  }
  // petites arcatures au-dessus du cadre
  for (let i = 0; i < 12; i++) {
    const cx = 1.3 + ((T.width - 2.6) / 12) * (i + 0.5);
    ctx.fillStyle = 'rgba(70,50,25,0.4)';
    pointedArch(ctx, X(cx), Y(ft + 0.1), X(0.5), 0.55 * ppm);
    ctx.fill();
  }
  // frise d'écus de Saint-Georges
  ctx.fillStyle = 'rgba(80,58,28,0.28)';
  ctx.fillRect(0, Y(60.5), W, 0.9 * ppm);
  const ns = 8;
  for (let i = 0; i < ns; i++) {
    const cx = X(1.3 + ((T.width - 2.6) / ns) * (i + 0.5));
    const top = Y(60.38);
    const sw = 0.5 * ppm;
    const sh = 0.66 * ppm;
    ctx.fillStyle = '#f5f1e6';
    ctx.beginPath();
    ctx.moveTo(cx - sw / 2, top);
    ctx.lineTo(cx + sw / 2, top);
    ctx.lineTo(cx + sw / 2, top + sh * 0.55);
    ctx.quadraticCurveTo(cx + sw / 2, top + sh, cx, top + sh);
    ctx.quadraticCurveTo(cx - sw / 2, top + sh, cx - sw / 2, top + sh * 0.55);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = COLORS.red;
    ctx.fillRect(cx - sw * 0.1, top, sw * 0.2, sh * 0.95);
    ctx.fillRect(cx - sw / 2, top + sh * 0.3, sw, sh * 0.18);
  }
  return toTexture(c);
}

/* ------------------------------------------------------------------ */
/* Beffroi : six arcades par face                                       */
/* ------------------------------------------------------------------ */
export function belfryTexture() {
  const B = TOWER.belfry;
  const W = 512;
  const ppm = W / B.width;
  const H = Math.round((B.top - B.bottom) * ppm);
  const [c, ctx] = makeCanvas(W, H);
  ashlar(ctx, W, H, ppm, seeded(5));
  const Y = (m) => (B.top - m) * ppm;
  const X = (m) => m * ppm;
  const m0 = 0.5;
  const step = (B.width - 2 * m0) / B.arches;
  for (let i = 0; i < B.arches; i++) {
    const cx = m0 + step * (i + 0.5);
    ctx.fillStyle = '#1b1814';
    pointedArch(ctx, X(cx), Y(61.6), X(step * 0.66), 3.3 * ppm);
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = 'rgba(120,105,85,0.45)';
    for (let y = 61.7; y < 65; y += 0.26) ctx.fillRect(X(cx - step), Y(y), X(step * 2), 2);
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,240,205,0.5)';
    ctx.lineWidth = 2;
    pointedArch(ctx, X(cx), Y(61.6), X(step * 0.66), 3.3 * ppm);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(80,58,28,0.3)';
  ctx.fillRect(0, Y(B.top), W, 0.35 * ppm);
  return toTexture(c);
}

/** Garde-corps ajouré (quadrilobes) au pied du beffroi. */
export function parapetTexture() {
  const [c, ctx] = makeCanvas(512, 40);
  ctx.fillStyle = COLORS.stone;
  ctx.fillRect(0, 0, 512, 40);
  ctx.fillStyle = '#3a3026';
  for (let i = 0; i < 18; i++) {
    quatrefoil(ctx, 14 + i * 28.6, 22, 11);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(80,58,28,0.35)';
  ctx.fillRect(0, 0, 512, 5);
  ctx.fillRect(0, 36, 512, 4);
  return toTexture(c);
}

/* ------------------------------------------------------------------ */
/* Lanterne dorée (Ayrton Light) + masque lumineux de nuit              */
/* ------------------------------------------------------------------ */
export function lanternTextures() {
  const L = TOWER.lantern;
  const W = 256;
  const ppm = W / L.width;
  const H = Math.round((L.top - L.bottom) * ppm);
  const [c, ctx] = makeCanvas(W, H);
  const [e, ex] = makeCanvas(W, H);
  const Y = (m) => (L.top - m) * ppm;
  const X = (m) => m * ppm;
  const g = ctx.createLinearGradient(0, 0, W, 0);
  g.addColorStop(0, '#b98a30');
  g.addColorStop(0.5, '#e9c868');
  g.addColorStop(1, '#b98a30');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ex.fillStyle = '#000';
  ex.fillRect(0, 0, W, H);
  const m0 = 0.35;
  const step = (L.width - 2 * m0) / L.openings;
  for (let i = 0; i < L.openings; i++) {
    const cx = m0 + step * (i + 0.5);
    ctx.fillStyle = '#2a2117';
    pointedArch(ctx, X(cx), Y(L.bottom + 1.0), X(step * 0.55), 4.0 * ppm);
    ctx.fill();
    ex.fillStyle = '#fff1c4';
    pointedArch(ex, X(cx), Y(L.bottom + 1.0), X(step * 0.55), 4.0 * ppm);
    ex.fill();
  }
  // bandeau vert et or sous la corniche
  ctx.fillStyle = '#2f5e4c';
  ctx.fillRect(0, Y(L.top - 0.15), W, 0.35 * ppm);
  ctx.fillStyle = '#f0d27a';
  for (let x = 6; x < W; x += 14) ctx.fillRect(x, Y(L.top - 0.15) + 3, 5, 5);
  // galerie dorée en pied
  ctx.fillStyle = '#9a6f22';
  ctx.fillRect(0, Y(L.bottom + 0.9), W, 3);
  return { map: toTexture(c), emissive: toTexture(e) };
}

/** Tuiles de fonte (écailles) pour la toiture et la flèche. */
export function ironTileTexture() {
  const S = 256;
  const [c, ctx] = makeCanvas(S, S);
  ctx.fillStyle = COLORS.iron;
  ctx.fillRect(0, 0, S, S);
  const rows = 8;
  const cols = 8;
  const rh = S / rows;
  const cw = S / cols;
  for (let r = 0; r < rows; r++) {
    for (let k = -1; k <= cols; k++) {
      const x = k * cw + (r % 2 ? cw / 2 : 0);
      const y = r * rh;
      ctx.fillStyle = 'rgba(255,255,255,0.07)';
      ctx.beginPath();
      ctx.arc(x + cw / 2, y, cw / 2 - 1, 0, Math.PI);
      ctx.fill();
      ctx.strokeStyle = 'rgba(20,24,30,0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x + cw / 2, y, cw / 2 - 1, 0, Math.PI);
      ctx.stroke();
    }
  }
  return toTexture(c, { repeat: true });
}

/* ------------------------------------------------------------------ */
/* Cadran : verre opalin, chiffres romains et remplage bleu de Prusse   */
/* ------------------------------------------------------------------ */
export function dialTexture() {
  const S = 1024;
  const [c, ctx] = makeCanvas(S, S);
  const cx = S / 2;
  const R = S / 2 - 4;
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, S, S);
  ctx.fillStyle = COLORS.opal;
  ctx.beginPath();
  ctx.arc(cx, cx, R, 0, Math.PI * 2);
  ctx.fill();
  const ring = (r, w, col) => {
    ctx.strokeStyle = col;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.arc(cx, cx, r, 0, Math.PI * 2);
    ctx.stroke();
  };
  // remplage : rayons et cercles (les 324 vitres du cadran)
  ctx.strokeStyle = 'rgba(31,60,112,0.55)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 110, cx + Math.sin(a) * 110);
    ctx.lineTo(cx + Math.cos(a) * 300, cx + Math.sin(a) * 300);
    ctx.stroke();
  }
  ring(110, 4, 'rgba(31,60,112,0.7)');
  ring(205, 3, 'rgba(31,60,112,0.55)');
  // rosace centrale
  ctx.strokeStyle = COLORS.prussian;
  ctx.lineWidth = 5;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.ellipse(cx + Math.cos(a) * 60, cx + Math.sin(a) * 60, 50, 18, a, 0, Math.PI * 2);
    ctx.stroke();
  }
  // couronne des chiffres
  ring(300, 10, COLORS.prussian);
  ring(432, 8, COLORS.prussian);
  ctx.fillStyle = COLORS.prussian;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = "bold 84px Georgia, 'DejaVu Serif', serif";
  const numerals = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  numerals.forEach((n, i) => {
    const a = (i / 12) * Math.PI * 2;
    ctx.save();
    ctx.translate(cx + Math.sin(a) * 366, cx - Math.cos(a) * 366);
    ctx.rotate(a);
    const w = ctx.measureText(n).width;
    if (w > 150) ctx.scale(150 / w, 1);
    ctx.fillText(n, 0, 4);
    ctx.restore();
  });
  // piste des minutes
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    const big = i % 5 === 0;
    ctx.beginPath();
    ctx.arc(cx + Math.sin(a) * 452, cx - Math.cos(a) * 452, big ? 9 : 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ring(474, 10, COLORS.prussian);
  ring(492, 26, COLORS.prussian);
  ring(R - 2, 5, COLORS.gold);
  return toTexture(c);
}

/* ------------------------------------------------------------------ */
/* Palais de Westminster (contexte) : travées gothiques répétées         */
/* tuile = 9 m × 6 m (deux travées, un étage)                           */
/* ------------------------------------------------------------------ */
export function palaceTextures() {
  const W = 384;
  const H = 256;
  const ppm = W / 9;
  const [c, ctx] = makeCanvas(W, H);
  const [e, ex] = makeCanvas(W, H);
  ashlar(ctx, W, H, ppm, seeded(3), '#d0b788');
  ex.fillStyle = '#000';
  ex.fillRect(0, 0, W, H);
  const rng = seeded(21);
  for (let b = 0; b < 2; b++) {
    const x0 = b * 4.5;
    // contrefort
    ctx.fillStyle = 'rgba(255,244,215,0.35)';
    ctx.fillRect(x0 * ppm, 0, 3, H);
    ctx.fillStyle = 'rgba(70,50,25,0.4)';
    ctx.fillRect(x0 * ppm + 3, 0, 4, H);
    for (const dx of [1.45, 3.05]) {
      const cx = (x0 + dx) * ppm;
      ctx.fillStyle = '#2b2722';
      pointedArch(ctx, cx, H - 0.9 * ppm, 1.0 * ppm, 3.9 * ppm);
      ctx.fill();
      ctx.fillStyle = 'rgba(205,180,130,0.9)';
      ctx.fillRect(cx - 1.5, H - 4.6 * ppm, 3, 3.7 * ppm);
      ctx.fillRect(cx - 0.5 * ppm, H - 2.6 * ppm, 1.0 * ppm, 3);
      const lit = 0.55 + rng() * 0.45;
      ex.fillStyle = `rgba(255,${Math.round(200 + rng() * 40)},${Math.round(120 + rng() * 40)},${lit})`;
      pointedArch(ex, cx, H - 0.9 * ppm, 1.0 * ppm, 3.9 * ppm);
      ex.fill();
    }
    // panneau d'allège
    ctx.fillStyle = 'rgba(80,58,28,0.25)';
    ctx.fillRect((x0 + 0.7) * ppm, H - 0.7 * ppm, 3.1 * ppm, 0.35 * ppm);
  }
  ctx.fillStyle = 'rgba(80,58,28,0.3)';
  ctx.fillRect(0, 0, W, 4);
  const map = toTexture(c, { repeat: true });
  const emissive = toTexture(e, { repeat: true });
  return { map, emissive };
}

/** Texture de pierre générique (répétée). */
export function stoneTexture() {
  const S = 256;
  const [c, ctx] = makeCanvas(S, S);
  ashlar(ctx, S, S, S / 4, seeded(9));
  return toTexture(c, { repeat: true });
}

/** Sols : pelouse, dallage, chaussée. */
export function groundTexture(kind) {
  const S = 256;
  const [c, ctx] = makeCanvas(S, S);
  const rng = seeded(kind.length * 13);
  if (kind === 'grass') {
    ctx.fillStyle = '#5f8a45';
    ctx.fillRect(0, 0, S, S);
    for (let i = 0; i < 2600; i++) {
      const l = rng();
      ctx.fillStyle = l > 0.5 ? 'rgba(130,170,80,0.35)' : 'rgba(40,70,30,0.35)';
      ctx.fillRect(rng() * S, rng() * S, 2, 3);
    }
  } else if (kind === 'paving') {
    ctx.fillStyle = '#b9b2a6';
    ctx.fillRect(0, 0, S, S);
    for (let y = 0; y < S; y += 32) {
      for (let x = (y / 32) % 2 ? -32 : 0; x < S; x += 64) {
        ctx.fillStyle = `rgba(${rng() > 0.5 ? '255,255,255' : '60,55,50'},${0.04 + rng() * 0.06})`;
        ctx.fillRect(x, y, 64, 32);
        ctx.strokeStyle = 'rgba(70,65,58,0.35)';
        ctx.strokeRect(x + 0.5, y + 0.5, 64, 32);
      }
    }
  } else {
    ctx.fillStyle = '#4a4b4f';
    ctx.fillRect(0, 0, S, S);
    for (let i = 0; i < 3000; i++) {
      ctx.fillStyle = rng() > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.08)';
      ctx.fillRect(rng() * S, rng() * S, 2, 2);
    }
  }
  return toTexture(c, { repeat: true });
}

/** Petit nuage doux (sprite). */
export function cloudTexture() {
  const S = 256;
  const [c, ctx] = makeCanvas(S, S / 2);
  const rng = seeded(31);
  for (let i = 0; i < 14; i++) {
    const x = 40 + rng() * 176;
    const y = 50 + rng() * 40;
    const r = 22 + rng() * 30;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(255,255,255,0.85)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, S, S / 2);
  }
  return toTexture(c);
}

/** Reflets dorés sur l'eau, la nuit. */
export function reflectionTexture() {
  const [c, ctx] = makeCanvas(256, 256);
  const rng = seeded(41);
  for (let i = 0; i < 40; i++) {
    const x = rng() * 256;
    const w = 2 + rng() * 6;
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, 'rgba(255,200,110,0.9)');
    g.addColorStop(1, 'rgba(255,200,110,0)');
    ctx.fillStyle = g;
    for (let y = 0; y < 256; y += 6 + rng() * 6) ctx.fillRect(x + (rng() - 0.5) * 6, y, w, 2 + rng() * 2);
  }
  return toTexture(c);
}

/** Immeubles du voisinage (génériques) : tuile 6 m × 4 m, fenêtres allumées la nuit. */
export function cityTextures() {
  const W = 192;
  const H = 128;
  const ppm = W / 6;
  const [c, ctx] = makeCanvas(W, H);
  const [e, ex] = makeCanvas(W, H);
  ashlar(ctx, W, H, ppm, seeded(17), '#c9c1b2');
  ex.fillStyle = '#000';
  ex.fillRect(0, 0, W, H);
  const rng = seeded(23);
  for (const x of [1.0, 3.9]) {
    ctx.fillStyle = '#3a3f47';
    ctx.fillRect(x * ppm, 0.9 * ppm, 1.1 * ppm, 2.0 * ppm);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(x * ppm, 0.9 * ppm, 1.1 * ppm, 3);
    if (rng() > 0.35) {
      ex.fillStyle = `rgba(255,${200 + Math.round(rng() * 30)},140,${0.5 + rng() * 0.5})`;
      ex.fillRect(x * ppm, 0.9 * ppm, 1.1 * ppm, 2.0 * ppm);
    }
  }
  return { map: toTexture(c, { repeat: true }), emissive: toTexture(e, { repeat: true }) };
}
