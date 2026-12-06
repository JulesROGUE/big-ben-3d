import * as THREE from 'three';
import { cloudTexture } from '../model/textures.js';
import { seeded } from '../model/builder.js';

const DAY = { top: '#4f88d0', horizon: '#cfe0ef', bottom: '#dfe7ee', fog: '#cad9e8' };
const NIGHT = { top: '#040817', horizon: '#26355a', bottom: '#0c1222', fog: '#1b2540' };

/** Ciel en dégradé (sphère + shader), nuages, étoiles, brouillard léger. */
export function createSky(scene) {
  const uniforms = {
    top: { value: new THREE.Color(DAY.top) },
    horizon: { value: new THREE.Color(DAY.horizon) },
    bottom: { value: new THREE.Color(DAY.bottom) },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 top; uniform vec3 horizon; uniform vec3 bottom;
      varying vec3 vDir;
      void main() {
        float h = vDir.y;
        vec3 c = h > 0.0 ? mix(horizon, top, pow(min(h * 1.6, 1.0), 0.75)) : mix(horizon, bottom, min(-h * 4.0, 1.0));
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(2500, 32, 16), mat);
  dome.renderOrder = -1;
  dome.frustumCulled = false;
  scene.add(dome);

  scene.fog = new THREE.Fog(DAY.fog, 320, 1500);

  // nuages (sprites)
  const clouds = new THREE.Group();
  const tex = cloudTexture();
  const rng = seeded(3);
  for (let i = 0; i < 9; i++) {
    const m = new THREE.SpriteMaterial({ map: tex, fog: false, depthWrite: false, opacity: 0.85, transparent: true });
    const s = new THREE.Sprite(m);
    const a = rng() * Math.PI * 2;
    const r = 700 + rng() * 500;
    s.position.set(Math.cos(a) * r, 220 + rng() * 260, Math.sin(a) * r);
    s.scale.set(380 + rng() * 260, 150 + rng() * 80, 1);
    clouds.add(s);
  }
  scene.add(clouds);

  // étoiles
  const pts = [];
  const sr = seeded(8);
  for (let i = 0; i < 700; i++) {
    const a = sr() * Math.PI * 2;
    const y = 0.08 + sr() * 0.92;
    const r = Math.sqrt(1 - y * y);
    pts.push(Math.cos(a) * r * 2200, y * 2200, Math.sin(a) * r * 2200);
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#ffffff', size: 1.6, sizeAttenuation: false, fog: false }));
  stars.visible = false;
  scene.add(stars);

  function setNight(night) {
    const p = night ? NIGHT : DAY;
    uniforms.top.value.set(p.top);
    uniforms.horizon.value.set(p.horizon);
    uniforms.bottom.value.set(p.bottom);
    scene.fog.color.set(p.fog);
    scene.fog.near = night ? 260 : 320;
    scene.fog.far = night ? 1300 : 1500;
    clouds.visible = !night;
    stars.visible = night;
  }

  /** Le dôme suit la caméra (pas de bord visible). */
  function follow(camera) {
    dome.position.copy(camera.position);
    stars.position.copy(camera.position);
  }
  return { setNight, follow };
}
