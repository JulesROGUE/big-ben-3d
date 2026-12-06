import * as THREE from 'three';
import { Bucket, at, boxWorldUV, gableRoof, hipRoof, spike, flat, scaleUV } from './builder.js';

/**
 * Contexte : une version simplifiée du palais de Westminster (Barry & Pugin),
 * d'après la vue aérienne prise depuis la rive sud : aile nord accolée à la tour,
 * Speaker's House à l'angle de la Tamise, longue façade sur le fleuve,
 * Westminster Hall, tour centrale et tour Victoria au loin.
 * Repère : +x = est (Tamise), -z = nord (Bridge Street), tour au centre.
 */

const pstone = (w, h, d) => boxWorldUV(w, h, d, 4, 4);

function block(b, x0, x1, z0, z1, h, { roofH = 5, pinnacles = 'all', turrets = false } = {}) {
  const w = x1 - x0;
  const d = z1 - z0;
  const cx = (x0 + x1) / 2;
  const cz = (z0 + z1) / 2;
  b.add('palace', boxWorldUV(w, h, d, 9, 6), at(cx, h / 2, cz));
  b.add('palaceStone', pstone(w + 0.6, 1.0, d + 0.6), at(cx, h + 0.5, cz));
  if (roofH > 0) b.add('slate', hipRoof(w - 1.2, roofH, d - 1.2), at(cx, h + 1.0, cz));
  // pinacles le long du parapet, un par travée (4,5 m)
  const sides = pinnacles === 'all' ? ['n', 's', 'e', 'w'] : pinnacles;
  const pin = (x, z) => {
    b.add('palaceStone', pstone(0.55, 2.0, 0.55), at(x, h + 2.0, z));
    b.add('palaceStone', spike(0.38, 1.9), at(x, h + 3.0, z));
  };
  for (const s of sides) {
    const horizontal = s === 'n' || s === 's';
    const len = horizontal ? w : d;
    const n = Math.max(1, Math.round(len / 4.5));
    for (let i = 0; i <= n; i++) {
      const t = -len / 2 + (len / n) * i;
      if (s === 'n') pin(cx + t, z0);
      if (s === 's') pin(cx + t, z1);
      if (s === 'e') pin(x1, cz + t);
      if (s === 'w') pin(x0, cz + t);
    }
  }
  if (turrets) {
    for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) {
      b.add('palaceStone', flat(new THREE.CylinderGeometry(1.5, 1.5, h + 6, 8)), at(x, (h + 6) / 2, z));
      b.add('slate', spike(1.5, 5.5), at(x, h + 6, z, Math.PI / 8));
      b.add('gold', spike(0.08, 1.6), at(x, h + 11.3, z));
    }
  }
}

function octagonalTower(b, x, z, drumTop, spireTop, r) {
  // tour centrale : tambour octogonal ajouré puis flèche de pierre à pinacles
  const drum = scaleUV(new THREE.CylinderGeometry(r, r, drumTop, 8, 1), (2 * Math.PI * r) / 9, drumTop / 6);
  b.add('palace', flat(drum), at(x, drumTop / 2, z, Math.PI / 8));
  b.add('palaceStone', flat(new THREE.CylinderGeometry(r + 0.4, r + 0.4, 1.2, 8)), at(x, drumTop + 0.6, z, Math.PI / 8));
  b.add('palaceStone', flat(new THREE.CylinderGeometry(0.25, r * 0.7, spireTop - drumTop - 1.2, 8)), at(x, (drumTop + 1.2 + spireTop) / 2, z, Math.PI / 8));
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const px = x + Math.cos(a) * (r + 0.1);
    const pz = z + Math.sin(a) * (r + 0.1);
    b.add('palaceStone', boxWorldUV(0.9, 4, 0.9, 4, 4), at(px, drumTop + 3, pz));
    b.add('palaceStone', spike(0.55, 4.5), at(px, drumTop + 5, pz));
  }
  b.add('gold', spike(0.1, 2.5), at(x, spireTop, z));
}

function victoriaTower(b, x, z) {
  const w = 23;
  const h = 96;
  b.add('palace', boxWorldUV(w, h, w, 9, 6), at(x, h / 2, z));
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const px = x + (sx * w) / 2;
    const pz = z + (sz * w) / 2;
    b.add('palaceStone', flat(new THREE.CylinderGeometry(1.8, 1.8, h + 4, 8)), at(px, (h + 4) / 2, pz));
    b.add('slate', spike(1.6, 6), at(px, h + 4, pz, Math.PI / 4));
  }
  b.add('dark', new THREE.CylinderGeometry(0.15, 0.2, 14, 6), at(x, h + 7, z));
}

export function buildPalace(mats) {
  const b = new Bucket();
  // aile nord, accolée à la face est de la tour
  block(b, 6.1, 44, -5, 22, 18, { pinnacles: ['n', 'e'] });
  // aile ouest, au sud de la tour (côté New Palace Yard)
  block(b, -7, 6.1, 6.1, 44, 18, { pinnacles: ['w'] });
  // Speaker's House, à l'angle du fleuve
  block(b, 44, 61, -6, 34, 24, { roofH: 7, turrets: true });
  // façade sur la Tamise, avec pavillons
  block(b, 47, 61, 34, 285, 18, { pinnacles: ['e'] });
  for (const z of [80, 140, 205, 262]) block(b, 45, 61.5, z, z + 16, 24, { roofH: 6, turrets: true });
  // masses intérieures (cours)
  block(b, 6.1, 44, 22, 70, 18, { roofH: 4, pinnacles: [] });
  block(b, 8, 44, 76, 128, 18, { roofH: 4, pinnacles: [] });
  block(b, 8, 44, 152, 285, 18, { roofH: 4, pinnacles: [] });
  block(b, -20, 6, 50, 128, 15, { roofH: 4, pinnacles: [] });
  // Westminster Hall (grand toit à forte pente)
  b.add('palace', boxWorldUV(22, 24, 74, 9, 6), at(-31, 12, 77));
  b.add('slate', gableRoof(22.6, 14, 73), at(-31, 24, 77));
  for (const gz of [40.4, 113.6]) b.add('palaceStone', gableRoof(22, 14.6, 0.9), at(-31, 24, gz));
  for (const x of [-40, -22]) {
    b.add('palaceStone', pstone(5, 32, 5), at(x, 16, 39));
    b.add('palaceStone', spike(2.6, 4), at(x, 32, 39));
  }
  // tour centrale (flèche octogonale, ~91 m) et tour Victoria (~98,5 m)
  octagonalTower(b, 24, 140, 62, 91, 6.5);
  victoriaTower(b, 18, 305);
  return b.build(mats);
}
