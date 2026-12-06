import * as THREE from 'three';
import { createRenderer } from './renderer.js';
import { createCamera } from './camera.js';
import { createLights } from './lights.js';
import { createSky } from './sky.js';
import { buildGround } from './ground.js';
import { createMaterials, applyNight } from '../model/materials.js';
import { buildTower } from '../model/tower.js';
import { buildPalace } from '../model/palace.js';
import { buildBridge } from '../model/bridge.js';
import { VIEWPOINTS, DEFAULT_VIEW } from '../viewpoints.js';

const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);

/**
 * Monte la scène dans le canvas. RENDU À LA DEMANDE : aucune boucle permanente,
 * une image est calculée au chargement, quand la caméra bouge, au redimensionnement
 * et pendant les courtes transitions (≤ 1,5 s) ou la visite (lancée par un bouton).
 */
export function createWorld(canvas, { initialView = DEFAULT_VIEW, night = false, onTime, onTourEnd } = {}) {
  const renderer = createRenderer(canvas);
  const scene = new THREE.Scene();
  const { camera, controls, clamp } = createCamera(renderer);
  const lights = createLights(scene);
  const sky = createSky(scene);
  const mats = createMaterials();

  const ground = buildGround(mats);
  scene.add(ground.group);
  const tower = buildTower(mats);
  scene.add(tower.group);
  scene.add(buildPalace(mats));
  scene.add(buildBridge(mats));

  let frameRequested = false;
  function renderNow() {
    frameRequested = false;
    sky.follow(camera);
    renderer.render(scene, camera);
  }
  function requestRender() {
    if (frameRequested) return;
    frameRequested = true;
    requestAnimationFrame(renderNow);
  }

  controls.addEventListener('change', () => {
    clamp();
    requestRender();
  });

  // --- points de vue -------------------------------------------------------
  let flight = 0;
  function applyView(vp) {
    camera.position.set(...vp.position);
    controls.target.set(...vp.target);
    camera.fov = vp.fov;
    camera.updateProjectionMatrix();
    controls.update();
  }
  function setView(id, animate = true) {
    const vp = VIEWPOINTS.find((v) => v.id === id) || VIEWPOINTS[0];
    stopTour();
    cancelAnimationFrame(flight);
    if (!animate) {
      applyView(vp);
      requestRender();
      return;
    }
    const p0 = camera.position.clone();
    const t0 = controls.target.clone();
    const f0 = camera.fov;
    const p1 = new THREE.Vector3(...vp.position);
    const t1 = new THREE.Vector3(...vp.target);
    const start = performance.now();
    const duration = 1200;
    const step = (now) => {
      const k = Math.min(1, (now - start) / duration);
      const e = ease(k);
      camera.position.lerpVectors(p0, p1, e);
      controls.target.lerpVectors(t0, t1, e);
      camera.fov = f0 + (vp.fov - f0) * e;
      camera.updateProjectionMatrix();
      controls.update(); // déclenche 'change' → une image
      if (k < 1) flight = requestAnimationFrame(step);
    };
    flight = requestAnimationFrame(step);
  }

  // --- visite : rotation lente, désactivée par défaut -------------------------
  let tour = 0;
  let touring = false;
  function startTour() {
    if (touring) return;
    touring = true;
    let last = performance.now();
    const step = (now) => {
      if (!touring) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const off = camera.position.clone().sub(controls.target);
      off.applyAxisAngle(new THREE.Vector3(0, 1, 0), dt * 0.18);
      camera.position.copy(controls.target).add(off);
      controls.update();
      tour = requestAnimationFrame(step);
    };
    tour = requestAnimationFrame(step);
  }
  function stopTour() {
    if (!touring) return;
    touring = false;
    cancelAnimationFrame(tour);
    if (onTourEnd) onTourEnd();
  }
  controls.addEventListener('start', () => {
    cancelAnimationFrame(flight);
    stopTour();
  });

  // --- jour / nuit -------------------------------------------------------------
  function setNight(on) {
    sky.setNight(on);
    lights.setNight(on);
    applyNight(mats, on);
    ground.reflection.visible = on;
    ground.reflection.material.opacity = on ? 0.55 : 0;
    mats.water.color.set(on ? '#1c2a3a' : '#4a6266');
    renderer.toneMappingExposure = on ? 1.15 : 1.0;
    requestRender();
  }

  // --- heure de Londres sur les cadrans -----------------------------------------
  function tick() {
    const t = tower.clock.setTime(new Date());
    if (onTime) onTime(t);
    requestRender();
  }
  const clockTimer = setInterval(tick, 20000);

  // --- redimensionnement -------------------------------------------------------
  function onResize() {
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    requestRender();
  }
  window.addEventListener('resize', onResize);

  // première image complète dès le chargement
  setNight(night);
  applyView(VIEWPOINTS.find((v) => v.id === initialView) || VIEWPOINTS[0]);
  if (onTime) onTime(tower.clock.londonTime());
  renderNow();

  return {
    setView,
    setNight,
    startTour,
    stopTour,
    isTouring: () => touring,
    dispose() {
      clearInterval(clockTimer);
      cancelAnimationFrame(flight);
      stopTour();
      window.removeEventListener('resize', onResize);
      controls.dispose();
      renderer.dispose();
    },
  };
}
