import * as THREE from "three";

// Shared between the overhead kicker and the ball, written every frame:
// where the kicking boot is, and how strongly the ball should stick to it (0..1) around contact.
export const finale = {
  foot: new THREE.Vector3(),
  stick: 0,
};
