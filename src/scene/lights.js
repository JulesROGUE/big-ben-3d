import * as THREE from 'three';

/**
 * Lumières : soleil (DirectionalLight avec ombres 2048) venu du nord-est,
 * comme un matin d'été, et HemisphereLight. La nuit : ciel bleu nuit,
 * projecteurs chauds venus d'en bas et halo au pied de la tour.
 */
export function createLights(scene) {
  const hemi = new THREE.HemisphereLight('#dce9ff', '#8a7a5c', 1.15);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight('#fff0d8', 3.1);
  sun.position.set(170, 230, -190);
  sun.target.position.set(10, 20, 20);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera;
  sc.left = -150;
  sc.right = 150;
  sc.top = 150;
  sc.bottom = -150;
  sc.near = 50;
  sc.far = 700;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.06;
  scene.add(sun, sun.target);

  const glow = new THREE.PointLight('#ffb35c', 0, 170, 1.3);
  glow.position.set(-12, 8, -26);
  scene.add(glow);

  function setNight(night) {
    if (night) {
      hemi.color.set('#30406e');
      hemi.groundColor.set('#0d0d14');
      hemi.intensity = 0.55;
      // la nuit, la « lumière principale » devient un projecteur chaud venu d'en bas,
      // côté Tamise, comme l'éclairage des façades du palais
      sun.color.set('#ffb56b');
      sun.intensity = 2.2;
      sun.position.set(150, -95, -170);
      sun.castShadow = false;
      glow.intensity = 150;
    } else {
      hemi.color.set('#dce9ff');
      hemi.groundColor.set('#8a7a5c');
      hemi.intensity = 1.15;
      sun.color.set('#fff0d8');
      sun.intensity = 3.1;
      sun.position.set(170, 230, -190);
      sun.castShadow = true;
      glow.intensity = 0;
    }
  }
  return { hemi, sun, glow, setNight };
}
