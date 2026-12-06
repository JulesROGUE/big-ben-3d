import * as THREE from 'three';
import { SITE } from './dimensions.js';
import { Bucket, at, box, boxWorldUV, flat } from './builder.js';

/**
 * Pont de Westminster (1862) : sept arches surbaissées peintes en vert,
 * piles en pierre, parapets et lampadaires à trois lanternes.
 * Version simplifiée, pour situer la tour dans son décor.
 */
export function buildBridge(mats) {
  const b = new Bucket();
  const { spans, pier, width, z } = SITE.bridge;
  const water = SITE.waterLevel;
  const deck = 0.3;
  const x0 = SITE.riverEdge - 1;
  const total = spans.reduce((s, v) => s + v, 0) + pier * (spans.length + 1);

  // élévation latérale percée de sept arches, extrudée sur la largeur du pont
  const shape = new THREE.Shape();
  shape.moveTo(0, water - 1.2);
  shape.lineTo(total, water - 1.2);
  shape.lineTo(total, deck);
  shape.lineTo(0, deck);
  shape.closePath();
  let x = pier;
  const piers = [0];
  for (const span of spans) {
    const spring = water + 1.4;
    const crown = deck - 1.4;
    const rise = crown - spring;
    const r = (span * span) / 4 / (2 * rise) + rise / 2;
    const cy = crown - r;
    const half = Math.asin(span / 2 / r);
    const hole = new THREE.Path();
    hole.moveTo(x, water - 0.5);
    hole.lineTo(x + span, water - 0.5);
    hole.lineTo(x + span, spring);
    hole.absarc(x + span / 2, cy, r, Math.PI / 2 - half, Math.PI / 2 + half, false);
    hole.lineTo(x, water - 0.5);
    shape.holes.push(hole);
    x += span;
    piers.push(x);
    x += pier;
  }
  const body = new THREE.ExtrudeGeometry(shape, { depth: width - 2, bevelEnabled: false, curveSegments: 18 });
  b.add('bridgeGreen', body, at(x0, 0, z - (width - 2) / 2));

  // piles en pierre avec avant-becs
  for (const px of piers) {
    b.add('granite', boxWorldUV(pier + 0.6, 2.6, width + 2.5, 4, 4), at(x0 + px + pier / 2, water + 0.6, z));
    for (const s of [-1, 1]) {
      const nose = flat(new THREE.CylinderGeometry((pier + 0.6) / 2, (pier + 0.6) / 2, 2.6, 4, 1));
      b.add('granite', nose, at(x0 + px + pier / 2, water + 0.6, z + s * (width / 2 + 1.25), 0, 1, 1, 0.8));
    }
  }

  // tablier : chaussée et trottoirs
  b.add('asphalt', boxWorldUV(total, 0.12, width - 7, 8, 8), at(x0 + total / 2, deck + 0.06, z));
  for (const s of [-1, 1]) {
    b.add('granite', boxWorldUV(total, 0.3, 3.4, 4, 4), at(x0 + total / 2, deck + 0.15, z + s * (width / 2 - 1.8)));
    // parapet ajouré vert
    b.add('bridgeGreen', box(total, 0.25, 0.35), at(x0 + total / 2, deck + 1.25, z + s * (width / 2 - 0.2)));
    b.add('bridgeGreen', box(total, 0.2, 0.25), at(x0 + total / 2, deck + 0.4, z + s * (width / 2 - 0.2)));
    for (let i = 0; i < total; i += 1.2) {
      b.add('bridgeGreen', box(0.12, 0.8, 0.12), at(x0 + i, deck + 0.85, z + s * (width / 2 - 0.2)));
    }
    // lampadaires à trois lanternes
    for (let i = 12; i < total; i += 26) {
      const lx = x0 + i;
      const lz = z + s * (width / 2 - 0.3);
      b.add('bridgeGreen', new THREE.CylinderGeometry(0.12, 0.22, 6.2, 8), at(lx, deck + 3.1, lz));
      b.add('bridgeGreen', box(2.2, 0.12, 0.12), at(lx, deck + 5.6, lz));
      for (const dx of [-1.05, 0, 1.05]) {
        b.add('lamp', new THREE.SphereGeometry(0.32, 10, 8), at(lx + dx, deck + (dx === 0 ? 6.6 : 5.9), lz));
      }
    }
  }
  return b.build(mats);
}
