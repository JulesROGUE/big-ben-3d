import * as THREE from 'three';
import { TOWER } from './dimensions.js';
import { Bucket, at, box, boxWorldUV, frustum, spike, flat } from './builder.js';
import { buildClock } from './clock.js';

/** Boîte en pierre dont l'appareil suit l'échelle réelle (tuile de 4 m). */
const sbox = (w, h, d) => boxWorldUV(w, h, d, 4, 4);

/** Matrice d'un élément posé sur la face f (0 : sud +z, 1 : est +x, 2 : nord -z, 3 : ouest -x). */
export function onFace(f, lx, ly, lz, extra = {}) {
  const a = (f * Math.PI) / 2;
  const c = Math.cos(a);
  const s = Math.sin(a);
  return at(lx * c + lz * s, ly, -lx * s + lz * c, a + (extra.ry || 0), extra.sx, extra.sy, extra.sz, extra.rx || 0, extra.rz || 0);
}

const faces = [0, 1, 2, 3];

function shaft(b) {
  const T = TOWER;
  const half = T.base / 2;
  b.add('stoneShade', sbox(T.plinth.width, T.plinth.height, T.plinth.width), at(0, T.plinth.height / 2, 0));
  b.add('shaft', box(T.base, T.shaft.top, T.base), at(0, T.shaft.top / 2, 0));
  // contreforts d'angle sur toute la hauteur du fût
  const bw = T.shaft.buttress;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const o = half - bw / 2 + 0.22;
      b.add('stone', sbox(bw, T.shaft.top, bw), at(sx * o, T.shaft.top / 2, sz * o));
    }
  }
  // meneaux en relief : 7 nervures verticales par face (8 panneaux)
  const x0 = -half + 0.65;
  const pw = (T.base - 1.3) / 8;
  const rh = T.shaft.top - T.plinth.height;
  for (const f of faces) {
    for (let i = 1; i < 8; i++) {
      b.add('stone', sbox(0.2, rh, 0.16), onFace(f, x0 + pw * i, T.plinth.height + rh / 2, half + 0.08));
    }
  }
  // cordons horizontaux (≈ tous les 9,8 m)
  for (const y of T.shaft.stringCourses) {
    b.add('stone', sbox(T.base + 0.6, T.shaft.bandHeight, T.base + 0.6), at(0, y + T.shaft.bandHeight / 2, 0));
  }
}

function corbels(b) {
  const C = TOWER.corbels;
  const half = TOWER.base / 2;
  for (const f of faces) {
    for (let i = 0; i < C.perFace; i++) {
      const lx = -half + 0.8 + ((TOWER.base - 1.6) / (C.perFace - 1)) * i;
      b.add('stone', sbox(0.42, 0.7, 0.35), onFace(f, lx, C.bottom + 0.45, half + 0.15));
      b.add('stone', sbox(0.42, 0.7, 0.6), onFace(f, lx, C.bottom + 1.05, half + 0.3));
      b.add('stone', sbox(0.42, 0.6, 0.85), onFace(f, lx, C.bottom + 1.6, half + 0.42));
    }
  }
  b.add('stone', sbox(TOWER.clock.width + 0.3, 0.45, TOWER.clock.width + 0.3), at(0, C.top - 0.2, 0));
}

function clockStage(b) {
  const K = TOWER.clock;
  const h = K.top - K.bottom;
  b.add('clockStage', box(K.width, h, K.width), at(0, K.bottom + h / 2, 0));
  // relief du cadre carré doré autour de chaque cadran
  const fw = K.frame;
  const out = K.width / 2 + 0.07;
  for (const f of faces) {
    b.add('gold', box(fw, 0.22, 0.14), onFace(f, 0, K.dialCenter + fw / 2, out));
    b.add('gold', box(fw, 0.22, 0.14), onFace(f, 0, K.dialCenter - fw / 2, out));
    b.add('gold', box(0.22, fw, 0.14), onFace(f, -fw / 2, K.dialCenter, out));
    b.add('gold', box(0.22, fw, 0.14), onFace(f, fw / 2, K.dialCenter, out));
  }
  // piliers d'angle, puis pinacles octogonaux à boule et croix dorées
  const p = K.pier;
  const o = K.width / 2 - p / 2 + 0.2;
  const pierTop = 61.0;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const x = sx * o;
      const z = sz * o;
      b.add('stone', sbox(p, pierTop - TOWER.corbels.bottom, p), at(x, (pierTop + TOWER.corbels.bottom) / 2, z));
      b.add('stone', flat(new THREE.CylinderGeometry(0.5, 0.58, 3.2, 8)), at(x, pierTop + 1.6, z));
      b.add('stone', flat(new THREE.CylinderGeometry(0.7, 0.62, 0.3, 8)), at(x, pierTop + 3.3, z));
      b.add('gold', new THREE.SphereGeometry(0.34, 12, 8), at(x, pierTop + 3.75, z));
      b.add('gold', new THREE.CylinderGeometry(0.04, 0.11, 2.8, 6), at(x, pierTop + 5.4, z));
      b.add('gold', box(0.75, 0.1, 0.1), at(x, pierTop + 6.2, z, Math.PI / 4));
      b.add('gold', box(0.1, 0.1, 0.75), at(x, pierTop + 6.2, z, Math.PI / 4));
    }
  }
  // corniche
  b.add('stone', sbox(K.width + 0.45, 0.35, K.width + 0.45), at(0, K.top + 0.17, 0));
}

function belfry(b) {
  const B = TOWER.belfry;
  const h = B.top - B.bottom;
  b.add('belfry', box(B.width, h, B.width), at(0, B.bottom + h / 2, 0));
  // garde-corps ajouré
  const pz = TOWER.clock.width / 2 - 0.05;
  for (const f of faces) {
    b.add('parapet', box(TOWER.clock.width - 0.2, B.parapet, 0.24), onFace(f, 0, 60.85 + B.parapet / 2, pz));
  }
  // corniche, bandeau vert et crête dorée à l'égout du toit
  b.add('stone', sbox(B.width + 0.7, 0.35, B.width + 0.7), at(0, B.top + 0.17, 0));
  b.add('green', box(B.width + 0.76, 0.16, B.width + 0.76), at(0, B.top + 0.1, 0));
  b.add('gold', box(B.width + 0.8, 0.18, B.width + 0.8), at(0, B.top + 0.42, 0));
  const half = (B.width + 0.8) / 2;
  for (const f of faces) {
    for (let i = 0; i < 20; i++) {
      const lx = -half + 0.3 + ((2 * half - 0.6) / 19) * i;
      b.add('gold', spike(0.08, 0.38), onFace(f, lx, B.top + 0.5, half - 0.05));
    }
  }
  // petits pinacles aux angles du beffroi
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const o = B.width / 2 + 0.05;
      b.add('stone', flat(new THREE.CylinderGeometry(0.26, 0.3, h, 8)), at(sx * o, B.bottom + h / 2, sz * o));
      b.add('gold', spike(0.22, 1.5), at(sx * o, B.top + 0.35, sz * o));
    }
  }
}

/** Lucarnes posées sur un tronc de pyramide. */
function dormers(b, bottom, top, baseHalf, topHalf, rows, size) {
  const H = top - bottom;
  rows.forEach(([n, t]) => {
    const s = baseHalf + (topHalf - baseHalf) * t;
    const y = bottom + H * t;
    for (const f of faces) {
      for (let i = 0; i < n; i++) {
        const lx = (-1 + (2 * i + 1) / n) * s * 0.72;
        b.add('iron', box(size, size * 1.2, size * 1.4), onFace(f, lx, y + size * 0.6, s - size * 0.35));
        b.add('dark', box(size * 0.55, size * 0.75, 0.05), onFace(f, lx, y + size * 0.55, s + size * 0.36));
        b.add('iron', spike(size * 0.62, size * 0.9), onFace(f, lx, y + size * 1.2, s - size * 0.3));
        b.add('gold', spike(size * 0.09, size * 0.7), onFace(f, lx, y + size * 1.9, s - size * 0.3));
      }
    }
  });
}

/** Crochets dorés le long des arêtes d'un tronc de pyramide. */
function crockets(b, bottom, top, baseHalf, topHalf, n, size) {
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      for (let i = 1; i <= n; i++) {
        const t = i / (n + 1);
        const s = baseHalf + (topHalf - baseHalf) * t;
        b.add('gold', spike(size * 0.35, size), at(sx * s, bottom + (top - bottom) * t, sz * s));
      }
    }
  }
}

function roofs(b) {
  const R = TOWER.roof;
  b.add('iron', frustum(R.baseHalf, R.topHalf, R.top - R.bottom, 1.5), at(0, R.bottom, 0));
  dormers(b, R.bottom, R.top, R.baseHalf, R.topHalf, [[4, 0.16], [3, 0.45], [2, 0.72]], 0.72);
  crockets(b, R.bottom, R.top, R.baseHalf, R.topHalf, 6, 0.45);

  // lanterne dorée (Ayrton Light)
  const L = TOWER.lantern;
  const lh = L.top - L.bottom;
  b.add('gold', box(L.width + 0.9, 0.55, L.width + 0.9), at(0, L.bottom + 0.27, 0));
  b.add('lantern', box(L.width, lh, L.width), at(0, L.bottom + lh / 2, 0));
  b.add('gold', box(L.width + 0.6, 0.35, L.width + 0.6), at(0, L.top - 0.05, 0));
  const lo = L.width / 2 + 0.12;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      b.add('gold', new THREE.CylinderGeometry(0.15, 0.2, 6.8, 8), at(sx * lo, L.bottom + 3.4, sz * lo));
      b.add('gold', spike(0.2, 1.8), at(sx * lo, L.bottom + 6.8, sz * lo));
    }
  }
  // meneaux dorés en relief devant les baies
  for (const f of faces) {
    for (let i = 0; i <= L.openings; i++) {
      const lx = -L.width / 2 + 0.35 + ((L.width - 0.7) / L.openings) * i;
      b.add('gold', box(0.12, lh - 0.8, 0.12), onFace(f, lx, L.bottom + 0.4 + (lh - 0.8) / 2, L.width / 2 + 0.05));
    }
  }

  // flèche
  const S = TOWER.spire;
  b.add('gold', box(S.baseHalf * 2 + 0.3, 0.25, S.baseHalf * 2 + 0.3), at(0, S.bottom + 0.05, 0));
  b.add('iron', frustum(S.baseHalf, S.topHalf, S.top - S.bottom, 1.2), at(0, S.bottom, 0));
  dormers(b, S.bottom, S.top, S.baseHalf, S.topHalf, [[3, 0.1], [2, 0.3], [1, 0.52]], 0.5);
  crockets(b, S.bottom, S.top, S.baseHalf, S.topHalf, 11, 0.4);

  // épi de faîtage : tige, orbe et croix fleuronnée
  const F = TOWER.finial;
  b.add('gold', new THREE.CylinderGeometry(0.1, 0.32, 1.4, 10), at(0, F.bottom + 0.7, 0));
  b.add('gold', new THREE.SphereGeometry(0.4, 16, 12), at(0, F.bottom + 1.55, 0));
  b.add('gold', box(0.16, 2.3, 0.16), at(0, F.top - 1.15, 0));
  for (const ry of [0, Math.PI / 2]) {
    b.add('gold', box(1.3, 0.16, 0.16), at(0, F.top - 0.8, 0, ry));
    for (const s of [-1, 1]) {
      b.add('gold', new THREE.SphereGeometry(0.13, 8, 6), at(Math.cos(ry) * s * 0.68, F.top - 0.8, -Math.sin(ry) * s * 0.68));
    }
  }
  b.add('gold', new THREE.SphereGeometry(0.13, 8, 6), at(0, F.top - 0.02, 0));
}

/** Construit la tour complète. Renvoie le groupe et l'horloge (aiguilles animables). */
export function buildTower(mats) {
  const b = new Bucket();
  shaft(b);
  corbels(b);
  clockStage(b);
  belfry(b);
  roofs(b);
  const group = b.build(mats);
  const clock = buildClock(mats);
  group.add(clock.group);
  group.name = 'elizabeth-tower';
  return { group, clock };
}
