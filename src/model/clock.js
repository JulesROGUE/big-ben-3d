import * as THREE from 'three';
import { TOWER } from './dimensions.js';
import { Bucket } from './builder.js';

/**
 * Les quatre cadrans (6,9 m) et leurs aiguilles :
 * heures 2,7 m (bronze à canon), minutes 4,3 m (cuivre), peintes en bleu de Prusse.
 * Les aiguilles affichent l'heure de Londres.
 */

function handShape(length, width, tail, spade) {
  const s = new THREE.Shape();
  s.moveTo(-width * 0.5, -tail);
  s.lineTo(width * 0.5, -tail);
  s.lineTo(width * 0.32, length * 0.55);
  if (spade) {
    s.lineTo(width * 1.1, length * 0.72);
    s.lineTo(width * 0.2, length * 0.84);
  } else {
    s.lineTo(width * 0.55, length * 0.86);
  }
  s.lineTo(0, length);
  if (spade) {
    s.lineTo(-width * 0.2, length * 0.84);
    s.lineTo(-width * 1.1, length * 0.72);
  } else {
    s.lineTo(-width * 0.55, length * 0.86);
  }
  s.lineTo(-width * 0.32, length * 0.55);
  s.closePath();
  // contrepoids
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: false });
  const cw = new THREE.CircleGeometry(width * 0.9, 16);
  cw.translate(0, -tail, 0.07);
  return [g, cw];
}

export function buildClock(mats) {
  const K = TOWER.clock;
  const group = new THREE.Group();
  const b = new Bucket();
  const out = K.width / 2;
  const faces = [];

  for (let f = 0; f < 4; f++) {
    const a = (f * Math.PI) / 2;
    const pivot = new THREE.Group();
    pivot.rotation.y = a;
    pivot.position.set(0, K.dialCenter, 0);
    group.add(pivot);

    const m = new THREE.Matrix4().makeRotationY(a).setPosition(0, K.dialCenter, 0);
    const dial = new THREE.CircleGeometry(K.dialRadius, 72);
    dial.translate(0, 0, out + 0.04);
    b.add('dial', dial, m);
    const ring = new THREE.TorusGeometry(K.dialRadius + 0.04, 0.13, 6, 72);
    ring.translate(0, 0, out + 0.08);
    b.add('gold', ring, m);
    const hub = new THREE.CylinderGeometry(0.28, 0.28, 0.4, 16);
    hub.rotateX(Math.PI / 2);
    hub.translate(0, 0, out + 0.3);
    b.add('gold', hub, m);

    // longueur totale = aiguille + contrepoids (4,3 m et 2,7 m)
    const [mg, mcw] = handShape(K.minuteHand - 0.9, 0.26, 0.9, false);
    const [hg, hcw] = handShape(K.hourHand - 0.6, 0.36, 0.6, true);
    const mb = new Bucket().add('h', mg).add('h', mcw).build({ h: mats.hands });
    const hb = new Bucket().add('h', hg).add('h', hcw).build({ h: mats.hands });
    const minute = mb.children[0];
    const hour = hb.children[0];
    minute.position.z = out + 0.2;
    hour.position.z = out + 0.11;
    minute.castShadow = hour.castShadow = false;
    pivot.add(minute, hour);
    faces.push({ minute, hour });
  }
  const static_ = b.build(mats, { castShadow: false });
  group.add(static_);

  const fmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/London',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
    hour12: false,
  });

  function londonTime(date = new Date()) {
    const parts = Object.fromEntries(fmt.formatToParts(date).map((p) => [p.type, p.value]));
    return { h: Number(parts.hour) % 24, m: Number(parts.minute), s: Number(parts.second) };
  }

  function setTime(date) {
    const { h, m, s } = londonTime(date);
    const minutes = m + s / 60;
    const hours = (h % 12) + minutes / 60;
    for (const fc of faces) {
      fc.minute.rotation.z = -(minutes / 60) * Math.PI * 2;
      fc.hour.rotation.z = -(hours / 12) * Math.PI * 2;
    }
    return { h, m };
  }

  setTime();
  return { group, setTime, londonTime };
}
