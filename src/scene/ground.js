import * as THREE from 'three';
import { SITE } from '../model/dimensions.js';
import { Bucket, at, box, boxWorldUV, seeded } from '../model/builder.js';
import { reflectionTexture } from '../model/textures.js';

/** Plan horizontal dont les UV suivent les mètres. */
function slab(x0, x1, z0, z1, tile) {
  const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0);
  g.rotateX(-Math.PI / 2);
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * (x1 - x0)) / tile, (uv.getY(i) * (z1 - z0)) / tile);
  g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
  return g;
}

/**
 * Sol et contexte d'après la vue aérienne : Tamise et quai à l'est,
 * Bridge Street au nord, New Palace Yard (platanes, grilles noir et or) à l'ouest,
 * pelouse de Parliament Square plus loin.
 */
export function buildGround(mats) {
  const group = new THREE.Group();
  const b = new Bucket();
  const E = SITE.riverEdge;
  const W = SITE.waterLevel;

  // sol urbain (dallage), routes, pelouse
  b.add('paving', slab(-900, E, -900, 900, 6), at(0, 0, 0));
  b.add('asphalt', slab(-900, E, SITE.road.zMin, SITE.road.zMax, 8), at(0, 0.02, 0));
  b.add('asphalt', slab(-78, -64, SITE.road.zMax, 900, 8), at(0, 0.02, 0));
  b.add('grass', slab(-200, -86, -10, 90, 5), at(0, 0.03, 0));
  // allées de Parliament Square
  b.add('paving', slab(-200, -86, 36, 40, 6), at(0, 0.04, 0));
  b.add('paving', slab(-145, -141, -10, 90, 6), at(0, 0.04, 0));
  // marquages au sol de Bridge Street
  for (let x = -400; x < E - 4; x += 9) {
    b.add('marking', box(4.5, 0.02, 0.18), at(x, 0.04, (SITE.road.zMin + SITE.road.zMax) / 2));
  }

  // quai de la Tamise (granit)
  b.add('granite', boxWorldUV(2.4, -W + 0.9, 1800, 4, 4), at(E - 1.2, (W + 0.9) / 2, 0));
  // rive opposée (South Bank), loin dans la brume
  const far = E + 290;
  b.add('paving', slab(far, 1200, -900, 900, 6), at(0, 0, 0));
  b.add('granite', boxWorldUV(2.4, -W + 0.9, 1800, 4, 4), at(far + 1.2, (W + 0.9) / 2, 0));
  const rng = seeded(77);
  for (let z = -520; z < 520; z += 46 + rng() * 30) {
    const h = 14 + rng() * 22;
    b.add('distant', boxWorldUV(30 + rng() * 25, h, 28 + rng() * 10, 6, 6), at(far + 40 + rng() * 30, h / 2, z));
  }
  // immeubles génériques du voisinage (Whitehall, Victoria Embankment, Millbank)
  for (const [x, z, w, d, h] of [
    [-215, -110, 60, 46, 24], [-300, -95, 80, 46, 28], [-250, 20, 50, 90, 24], [-255, 140, 60, 80, 28],
    [25, -215, 50, 60, 30], [-10, -300, 60, 60, 26], [-60, -235, 90, 60, 30], [-170, -200, 70, 70, 24],
    [-140, 160, 60, 60, 20], [-60, 175, 40, 60, 18], [-95, 270, 70, 70, 24], [-30, 330, 50, 70, 26],
  ]) {
    b.add('distant', boxWorldUV(w, h, d, 6, 4), at(x, h / 2, z));
    b.add('slate', boxWorldUV(w - 2, 1.2, d - 2, 4, 4), at(x, h + 0.6, z));
  }
  // jardins de la tour Victoria, au sud du palais, le long du fleuve
  b.add('grass', slab(0, E - 3, 322, 900, 5), at(0, 0.03, 0));
  // lampadaires de Bridge Street et du quai
  const lampPost = (x, z) => {
    b.add('railing', new THREE.CylinderGeometry(0.09, 0.16, 5, 6), at(x, 2.5, z));
    b.add('lamp', new THREE.SphereGeometry(0.34, 10, 8), at(x, 5.2, z));
  };
  for (let x = -300; x < E - 6; x += 24) {
    lampPost(x, SITE.road.zMin - 1.6);
    if (x < -14 || x > 14) lampPost(x, SITE.road.zMax + 1.6);
  }
  for (let z = -60; z > -320; z -= 24) lampPost(E - 2.5, z);

  // grilles gothiques noir et or autour de New Palace Yard
  const rail = (xa, za, xb, zb) => {
    const len = Math.hypot(xb - xa, zb - za);
    const n = Math.floor(len / 0.6);
    const ry = Math.atan2(-(zb - za), xb - xa);
    b.add('railing', box(len, 0.1, 0.08), at((xa + xb) / 2, 0.4, (za + zb) / 2, ry));
    b.add('railing', box(len, 0.1, 0.08), at((xa + xb) / 2, 2.0, (za + zb) / 2, ry));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = xa + (xb - xa) * t;
      const z = za + (zb - za) * t;
      b.add('railing', box(0.06, 2.3, 0.06), at(x, 1.15, z));
      b.add('gold', box(0.1, 0.18, 0.1), at(x, 2.35, z, Math.PI / 4));
    }
  };
  rail(-62, -14.5, -9, -14.5);
  rail(-62, -14.5, -62, 36);

  group.add(b.build(mats, { castShadow: false }));

  // la Tamise
  const water = new THREE.Mesh(slab(E - 2, E + 292, -900, 900, 10), mats.water);
  water.position.y = W;
  water.receiveShadow = true;
  group.add(water);

  // reflets dorés des projecteurs sur l'eau (nuit uniquement)
  const reflMat = new THREE.MeshBasicMaterial({
    map: reflectionTexture(),
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const reflGeo = new THREE.PlaneGeometry(300, 70);
  reflGeo.rotateX(-Math.PI / 2);
  reflGeo.rotateY(Math.PI / 2);
  const refl = new THREE.Mesh(reflGeo, reflMat);
  refl.position.set(E + 36, W + 0.05, 140);
  refl.visible = false;
  group.add(refl);

  // platanes (deux InstancedMesh : troncs et houppiers)
  const trees = [];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) trees.push([-54 + i * 11, 2 + j * 11, 5.5]);
  for (let i = 0; i < 9; i++) trees.push([-196 + i * 14, -6, 7]);
  for (let i = 0; i < 9; i++) trees.push([-196 + i * 14, 86, 7]);
  for (let i = 0; i < 6; i++) trees.push([-90, -4 + i * 17, 7]);
  for (let i = 0; i < 10; i++) trees.push([E - 6, -60 - i * 16, 8]);
  const trunkGeo = new THREE.CylinderGeometry(0.22, 0.32, 1, 6);
  trunkGeo.translate(0, 0.5, 0);
  const crownGeo = new THREE.IcosahedronGeometry(1, 1);
  const trunks = new THREE.InstancedMesh(trunkGeo, mats.trunk, trees.length);
  const crowns = new THREE.InstancedMesh(crownGeo, mats.leaves, trees.length);
  const tr = seeded(5);
  trees.forEach(([x, z, s], i) => {
    const k = s * (0.85 + tr() * 0.3);
    trunks.setMatrixAt(i, at(x, 0, z, 0, 1, k * 0.55, 1));
    crowns.setMatrixAt(i, at(x, k * 0.55 + k * 0.42, z, tr() * 3, k * 0.55, k * 0.5, k * 0.55));
  });
  trunks.castShadow = crowns.castShadow = true;
  crowns.receiveShadow = true;
  group.add(trunks, crowns);

  return { group, reflection: refl };
}
