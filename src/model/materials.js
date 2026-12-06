import * as THREE from 'three';
import {
  COLORS,
  shaftTexture,
  clockStageTexture,
  belfryTexture,
  parapetTexture,
  lanternTextures,
  ironTileTexture,
  dialTexture,
  palaceTextures,
  stoneTexture,
  groundTexture,
  cityTextures,
} from './textures.js';

/**
 * Matériaux partagés. Chaque matériau indique comment il réagit à la nuit :
 * `night` = intensité émissive appliquée quand l'ambiance nocturne est active
 * (projecteurs dorés sur la pierre, cadrans rétroéclairés, fenêtres allumées).
 */
export function createMaterials() {
  const stoneMap = stoneTexture();
  stoneMap.repeat.set(1, 1);
  const lantern = lanternTextures();
  const palace = palaceTextures();
  const tiles = ironTileTexture();
  const city = cityTextures();

  const warm = new THREE.Color('#ffb466');

  const std = (opts, night = 0, nightColor = warm) => {
    const m = new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0, ...opts });
    m.userData.night = night;
    m.userData.nightColor = nightColor.clone();
    m.emissive = nightColor.clone();
    m.emissiveIntensity = 0;
    if (!m.emissiveMap && m.map && night > 0) m.emissiveMap = m.map;
    return m;
  };

  const mats = {
    shaft: std({ map: shaftTexture() }, 0.42),
    clockStage: std({ map: clockStageTexture() }, 0.5),
    belfry: std({ map: belfryTexture() }, 0.45),
    parapet: std({ map: parapetTexture() }, 0.5),
    stone: std({ map: stoneMap, color: '#f2e6cf' }, 0.4),
    stoneShade: std({ map: stoneMap, color: '#d8c4a0' }, 0.45),
    gold: std({ color: COLORS.gold, metalness: 0.25, roughness: 0.45 }, 0.35, new THREE.Color('#ffc15a')),
    green: std({ color: '#2f5e4c', roughness: 0.6 }, 0.15),
    iron: std({ map: tiles, color: '#ffffff', roughness: 0.6, metalness: 0.12 }, 0.12, new THREE.Color('#ffcf8a')),
    dark: std({ color: '#25211c', roughness: 0.9 }),
    lantern: std(
      { map: lantern.map, emissiveMap: lantern.emissive, metalness: 0.2, roughness: 0.5 },
      1.6,
      new THREE.Color('#fff0c0'),
    ),
    dial: std(
      { map: dialTexture(), roughness: 0.35, emissiveMap: null },
      1.25,
      new THREE.Color('#fff2cf'),
    ),
    hands: std({ color: COLORS.prussian, roughness: 0.45, metalness: 0.15 }),
    palace: std({ map: palace.map, emissiveMap: palace.emissive, roughness: 0.9 }, 1.0, new THREE.Color('#ffd08a')),
    palaceStone: std({ map: stoneMap, color: '#eadbbd' }, 0.4),
    slate: std({ map: tiles, color: '#9aa3b2', roughness: 0.7, metalness: 0.08 }, 0.05),
    bridgeGreen: std({ color: '#3d7259', roughness: 0.6, metalness: 0.08 }, 0.1),
    granite: std({ color: '#9b9a96', roughness: 0.9 }, 0.12),
    railing: std({ color: '#1d1f22', roughness: 0.5, metalness: 0.25 }),
    marking: std({ color: '#e8e6df', roughness: 0.8 }),
    lamp: std({ color: '#fff3d0', roughness: 0.3 }, 2.2, new THREE.Color('#ffd98f')),
    grass: new THREE.MeshStandardMaterial({ map: groundTexture('grass'), roughness: 1 }),
    paving: new THREE.MeshStandardMaterial({ map: groundTexture('paving'), roughness: 0.95 }),
    asphalt: new THREE.MeshStandardMaterial({ map: groundTexture('asphalt'), roughness: 0.9 }),
    water: new THREE.MeshStandardMaterial({ color: '#4a6266', roughness: 0.28, metalness: 0.0 }),
    trunk: new THREE.MeshStandardMaterial({ color: '#6b5a48', roughness: 1 }),
    leaves: new THREE.MeshStandardMaterial({ color: '#5d8443', roughness: 0.95, flatShading: true }),
    distant: std({ map: city.map, emissiveMap: city.emissive, roughness: 1 }, 0.9, new THREE.Color('#ffd9a0')),
  };
  // le cadran : l'émission suit la texture (verre opalin clair, remplage sombre)
  mats.dial.emissiveMap = mats.dial.map;
  for (const k of ['grass', 'paving', 'asphalt']) mats[k].map.repeat.set(1, 1);
  return mats;
}

/** Bascule jour / nuit sur tous les matériaux. */
export function applyNight(mats, night) {
  for (const m of Object.values(mats)) {
    if (m.userData && m.userData.night !== undefined) {
      m.emissiveIntensity = night ? m.userData.night : 0;
    }
  }
}
