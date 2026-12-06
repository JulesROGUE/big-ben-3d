import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

/** Caméra perspective + OrbitControls bornés (jamais sous le sol). */
export function createCamera(renderer) {
  const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.5, 4000);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = false; // rendu à la demande : pas de boucle permanente
  controls.minDistance = 14;
  controls.maxDistance = 650;
  controls.maxPolarAngle = Math.PI * 0.6;
  controls.zoomSpeed = 0.9;
  controls.rotateSpeed = 0.7;
  controls.panSpeed = 0.8;

  /** Garde la caméra au-dessus du sol et la cible dans le décor. */
  function clamp() {
    const t = controls.target;
    t.x = THREE.MathUtils.clamp(t.x, -250, 300);
    t.z = THREE.MathUtils.clamp(t.z, -250, 320);
    t.y = THREE.MathUtils.clamp(t.y, 0, 100);
    if (camera.position.y < 1.6) camera.position.y = 1.6;
  }
  return { camera, controls, clamp };
}
