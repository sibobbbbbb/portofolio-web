import * as THREE from "three";
import { BALL_RADIUS } from "./worldConfig";

// Classic black and white ball: black pentagons centred on the 12 icosahedron vertices
export function makeBallGeometry() {
  const geo = new THREE.IcosahedronGeometry(BALL_RADIUS, 5);
  const ico = new THREE.IcosahedronGeometry(1, 0);
  const p = ico.attributes.position;
  const centres = [];
  for (let i = 0; i < p.count; i++) {
    const v = new THREE.Vector3().fromBufferAttribute(p, i).normalize();
    if (!centres.some((c) => c.distanceTo(v) < 1e-3)) centres.push(v);
  }
  // for each centre, a tangent pointing to its nearest neighbour gives the pentagon orientation
  const frames = centres.map((c) => {
    let best = null;
    for (const o of centres) {
      if (o === c) continue;
      if (!best || o.distanceTo(c) < best.distanceTo(c)) best = o;
    }
    const u = best.clone().sub(c.clone().multiplyScalar(best.dot(c))).normalize();
    const v = new THREE.Vector3().crossVectors(c, u);
    return { c, u, v };
  });
  const R = 0.36;
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const a = new THREE.Vector3();
  const centroid = new THREE.Vector3();
  for (let i = 0; i < pos.count; i += 3) {
    centroid.set(0, 0, 0);
    for (let k = 0; k < 3; k++) centroid.add(a.fromBufferAttribute(pos, i + k));
    centroid.normalize();
    let black = false;
    for (const { c, u, v } of frames) {
      const theta = Math.acos(THREE.MathUtils.clamp(centroid.dot(c), -1, 1));
      if (theta > R * 1.3) continue;
      const phi = Math.atan2(centroid.dot(v), centroid.dot(u));
      const seg = (2 * Math.PI) / 5;
      const local = (((phi % seg) + seg) % seg) - seg / 2;
      if (theta < (R * Math.cos(Math.PI / 5)) / Math.cos(local)) {
        black = true;
        break;
      }
    }
    const col = black ? 0.08 : 1;
    for (let k = 0; k < 3; k++) colors.set([col, col, col], (i + k) * 3);
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return geo;
}
