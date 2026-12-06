import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/**
 * Regroupe les géométries par matériau puis les fusionne :
 * une seule draw call par matériau, quel que soit le nombre de pièces.
 */
export class Bucket {
  constructor() {
    this.parts = new Map();
  }

  add(key, geometry, matrix) {
    const flatShade = geometry.userData && geometry.userData.flat;
    const g = geometry.index ? geometry.toNonIndexed() : geometry.clone();
    geometry.dispose();
    if (flatShade) g.computeVertexNormals();
    g.clearGroups();
    if (matrix) g.applyMatrix4(matrix);
    for (const name of Object.keys(g.attributes)) {
      if (name !== 'position' && name !== 'normal' && name !== 'uv') g.deleteAttribute(name);
    }
    if (!g.attributes.normal) g.computeVertexNormals();
    if (!g.attributes.uv) {
      g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    }
    if (!this.parts.has(key)) this.parts.set(key, []);
    this.parts.get(key).push(g);
    return this;
  }

  build(materials, { castShadow = true, receiveShadow = true } = {}) {
    const group = new THREE.Group();
    for (const [key, list] of this.parts) {
      const merged = mergeGeometries(list, false);
      list.forEach((g) => g.dispose());
      const mesh = new THREE.Mesh(merged, materials[key]);
      mesh.name = key;
      mesh.castShadow = castShadow;
      mesh.receiveShadow = receiveShadow;
      group.add(mesh);
    }
    this.parts.clear();
    return group;
  }
}

const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _p = new THREE.Vector3();
const _s = new THREE.Vector3();

/** Matrice de placement : position, rotation (Y puis X/Z), échelle. */
export function at(x, y, z, ry = 0, sx = 1, sy = 1, sz = 1, rx = 0, rz = 0) {
  _e.set(rx, ry, rz, 'YXZ');
  _q.setFromEuler(_e);
  _p.set(x, y, z);
  _s.set(sx, sy, sz);
  return _m.clone().compose(_p, _q, _s);
}

export const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);

/** Marque une géométrie pour un ombrage plat (facettes nettes). */
export function flat(geometry) {
  geometry.userData.flat = true;
  return geometry;
}

/** Boîte dont les UV suivent les mètres (texture répétée « à l'échelle »). */
export function boxWorldUV(w, h, d, tileW, tileH) {
  const g = new THREE.BoxGeometry(w, h, d);
  const uv = g.attributes.uv;
  // ordre des faces : +x, -x, +y, -y, +z, -z (4 sommets chacune)
  const sizes = [
    [d, h], [d, h], [w, d], [w, d], [w, h], [w, h],
  ];
  for (let f = 0; f < 6; f++) {
    for (let i = 0; i < 4; i++) {
      const k = f * 4 + i;
      uv.setXY(k, (uv.getX(k) * sizes[f][0]) / tileW, (uv.getY(k) * sizes[f][1]) / tileH);
    }
  }
  return g;
}

/**
 * Tronc de pyramide à base carrée (toitures, flèche), faces planes,
 * UV en mètres le long de la pente.
 */
export function frustum(bottomHalf, topHalf, height, tile = 3) {
  const pos = [];
  const uv = [];
  const slope = Math.hypot(height, bottomHalf - topHalf);
  for (let f = 0; f < 4; f++) {
    const a = (f * Math.PI) / 2;
    const c = Math.cos(a);
    const s = Math.sin(a);
    // face orientée vers +z puis tournée autour de Y
    const pts = [
      [-bottomHalf, 0, bottomHalf],
      [bottomHalf, 0, bottomHalf],
      [topHalf, height, topHalf],
      [-topHalf, height, topHalf],
    ].map(([x, y, z]) => [x * c + z * s, y, -x * s + z * c]);
    const uvs = [
      [-bottomHalf / tile, 0],
      [bottomHalf / tile, 0],
      [topHalf / tile, slope / tile],
      [-topHalf / tile, slope / tile],
    ];
    for (const idx of [0, 1, 2, 0, 2, 3]) {
      pos.push(...pts[idx]);
      uv.push(...uvs[idx]);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return g;
}

/** Pyramide pointue (pinacles, épis) à 4 pans, ombrage plat. */
export function spike(half, height) {
  const g = frustum(half, 0.0001, height, 1);
  return g;
}

/** Toit à deux pans (prisme) de largeur w, hauteur h, longueur L le long de Z. */
export function gableRoof(w, h, L) {
  const shape = new THREE.Shape();
  shape.moveTo(-w / 2, 0);
  shape.lineTo(w / 2, 0);
  shape.lineTo(0, h);
  shape.closePath();
  const g = new THREE.ExtrudeGeometry(shape, { depth: L, bevelEnabled: false });
  g.translate(0, 0, -L / 2);
  // UV en mètres
  const p = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + p.getZ(i)) / 3, p.getY(i) / 3);
  return g;
}

/** Toit en croupe (quatre pans) : faîtage le long du plus grand côté. */
export function hipRoof(w, h, d) {
  const along = d >= w;
  const L = along ? d : w;
  const W = along ? w : d;
  const r = Math.max(0.01, L / 2 - W / 2);
  const A = [-W / 2, 0, -L / 2];
  const B = [W / 2, 0, -L / 2];
  const C = [W / 2, 0, L / 2];
  const D = [-W / 2, 0, L / 2];
  const R1 = [0, h, -r];
  const R2 = [0, h, r];
  const pos = [];
  const v = new THREE.Vector3();
  const tri = (a, b, c, out) => {
    const e1 = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const e2 = new THREE.Vector3(c[0] - a[0], c[1] - a[1], c[2] - a[2]);
    v.crossVectors(e1, e2);
    if (v.dot(new THREE.Vector3(...out)) < 0) pos.push(...a, ...c, ...b);
    else pos.push(...a, ...b, ...c);
  };
  tri(B, C, R2, [1, 1, 0]);
  tri(B, R2, R1, [1, 1, 0]);
  tri(D, A, R1, [-1, 1, 0]);
  tri(D, R1, R2, [-1, 1, 0]);
  tri(A, B, R1, [0, 1, -1]);
  tri(C, D, R2, [0, 1, 1]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const uv = [];
  for (let i = 0; i < pos.length; i += 3) uv.push((pos[i] + pos[i + 2]) / 3, pos[i + 1] / 2.2);
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  if (!along) g.rotateY(Math.PI / 2);
  return g;
}

/** Met à l'échelle les UV d'une géométrie (répétition de texture). */
export function scaleUV(g, su, sv) {
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv);
  return g;
}

export function seeded(seed = 1) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
