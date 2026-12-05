import * as THREE from "three";

// Smooth path through keyframes where key i is reached exactly at keys[i].page
export function makePath(keys, field = "pos") {
  return new THREE.CatmullRomCurve3(
    keys.map((k) => new THREE.Vector3(...k[field])),
    false,
    "catmullrom",
    0.15
  );
}

export function sampleAt(keys, curve, page, target) {
  let i = 0;
  while (i < keys.length - 2 && page > keys[i + 1].page) i++;
  const a = keys[i];
  const b = keys[i + 1];
  const frac = THREE.MathUtils.clamp((page - a.page) / (b.page - a.page), 0, 1);
  return curve.getPoint((i + frac) / (keys.length - 1), target);
}
