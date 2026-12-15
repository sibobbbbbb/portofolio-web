import * as THREE from "three";

// Procedural animation for the Player rig. Every function writes joint rotations directly.
// Conventions (player faces local +z): rotation.x < 0 swings a limb forward,
// arm rotation.z > 0 lifts the left arm outward (mirrored for the right arm).

const lerp = THREE.MathUtils.lerp;

export function rest(rig) {
  for (const k of ["hips", "torso", "head", "armL", "armR", "foreL", "foreR", "thighL", "thighR", "shinL", "shinR"]) {
    rig[k].rotation.set(0, 0, 0);
  }
  // arms hang close to the body (the anime body's shoulders flare a little on their own)
  rig.armL.rotation.z = 0.03;
  rig.armR.rotation.z = -0.03;
  rig.root.position.set(0, 0, 0);
  rig.root.rotation.set(0, 0, 0);
}

// Breathing and a little weight shift
export function idle(rig, t, amount = 1) {
  const b = Math.sin(t * 2.2);
  rig.torso.rotation.x += 0.03 * b * amount;
  rig.head.rotation.x += -0.03 * b * amount;
  rig.head.rotation.y += Math.sin(t * 0.7) * 0.15 * amount;
  rig.armL.rotation.z += (0.02 + 0.02 * b) * amount;
  rig.armR.rotation.z -= (0.02 + 0.02 * b) * amount;
  rig.foreL.rotation.x -= 0.25 * amount;
  rig.foreR.rotation.x -= 0.25 * amount;
  rig.root.position.y += Math.abs(Math.sin(t * 1.1)) * 0.015 * amount;
}

// Run cycle; phase advances with distance travelled
export function run(rig, phase, amount = 1) {
  const s = Math.sin(phase);
  const c = Math.cos(phase);
  rig.thighL.rotation.x += -s * 0.85 * amount;
  rig.thighR.rotation.x += s * 0.85 * amount;
  rig.shinL.rotation.x += (0.3 + Math.max(0, c) * 1.1) * amount;
  rig.shinR.rotation.x += (0.3 + Math.max(0, -c) * 1.1) * amount;
  rig.armL.rotation.x += s * 0.8 * amount;
  rig.armR.rotation.x += -s * 0.8 * amount;
  rig.foreL.rotation.x += -1.2 * amount;
  rig.foreR.rotation.x += -1.2 * amount;
  rig.torso.rotation.x += 0.2 * amount;
  rig.torso.rotation.y += s * 0.12 * amount;
  rig.root.position.y += Math.abs(c) * 0.08 * amount;
}

// Kick with the right leg. wind: 0..1 back swing, strike: 0..1 follow through.
// The arms stay low and counter-swing against the kicking leg, like a real pass, instead of flying out sideways.
export function kick(rig, wind, strike) {
  const back = wind * (1 - strike);
  rig.thighR.rotation.x += lerp(0, 0.95, back) + lerp(0, -1.55, strike);
  rig.shinR.rotation.x += lerp(0, 1.5, back) + lerp(0, 0.1, strike) * wind;
  rig.thighL.rotation.x += -0.25 * wind;
  rig.shinL.rotation.x += 0.35 * wind;
  rig.torso.rotation.x += 0.12 * back - 0.3 * strike;
  rig.torso.rotation.y += 0.3 * back - 0.4 * strike;
  // balance arm (left) opens a little and leads forward on the strike; the right arm swings back
  rig.armL.rotation.z += 0.2 * wind;
  rig.armR.rotation.z -= 0.08 * wind;
  rig.armL.rotation.x += 0.4 * back - 0.8 * strike;
  rig.armR.rotation.x += -0.35 * back + 0.6 * strike;
  rig.foreL.rotation.x += -0.8 * wind;
  rig.foreR.rotation.x += -0.7 * wind;
  rig.head.rotation.x += 0.15 * back + 0.1 * strike;
  rig.root.position.y += -0.06 * back + 0.05 * strike;
}

// Jumping celebration with both fists in the air
export function celebrate(rig, t, amount = 1) {
  const hop = Math.abs(Math.sin(t * 5));
  rig.root.position.y += hop * 0.45 * amount;
  rig.armL.rotation.z += 2.5 * amount;
  rig.armR.rotation.z -= 2.5 * amount;
  rig.armL.rotation.x += Math.sin(t * 10) * 0.2 * amount;
  rig.armR.rotation.x += Math.cos(t * 10) * 0.2 * amount;
  rig.foreL.rotation.z += 0.6 * amount;
  rig.foreR.rotation.z -= 0.6 * amount;
  rig.thighL.rotation.x += -0.5 * hop * amount;
  rig.thighR.rotation.x += -0.3 * hop * amount;
  rig.shinL.rotation.x += 0.9 * hop * amount;
  rig.shinR.rotation.x += 0.7 * hop * amount;
  rig.torso.rotation.x += -0.15 * amount;
  rig.head.rotation.x += -0.3 * amount;
}

/*
  Overhead (bicycle) kick, original choreography.
  load: 0..1 crouch before the jump, flip: 0..1 from take-off to contact,
  strike: 0..1 the kicking leg whipping over, fall: 0..1 coming down onto the back.
  recover: 0..1 getting back on his feet; at 1 the move is fully gone, so he stands straight to celebrate.
  Writes leg/arm/torso joints; the body rotation itself is set by the caller.
*/
export function overhead(rig, load, flip, strike, fall, recover = 0) {
  // every joint is scaled by k, so the whole move fades out while he stands up (and never replays)
  const k = 1 - recover;
  const air = flip * (1 - fall);
  // crouch
  rig.thighL.rotation.x += -0.7 * load * (1 - flip) * k;
  rig.thighR.rotation.x += -0.7 * load * (1 - flip) * k;
  rig.shinL.rotation.x += 1.2 * load * (1 - flip) * k;
  rig.shinR.rotation.x += 1.2 * load * (1 - flip) * k;
  rig.torso.rotation.x += 0.35 * load * (1 - flip) * k;
  // scissor: the left leg swings up first and drops, the right leg loads then whips over
  const scissor = Math.sin(Math.min(flip * 1.4, 1) * Math.PI);
  rig.thighL.rotation.x += (-1.7 * scissor * (1 - fall) + 0.5 * strike * (1 - fall)) * k;
  rig.shinL.rotation.x += 0.8 * scissor * (1 - fall) * k;
  rig.thighR.rotation.x += lerp(0.5 * air, -2.3, strike) * (1 - fall) * k;
  rig.shinR.rotation.x += lerp(1.5 * air, 0.05, strike) * (1 - fall) * k;
  // arms thrown out for balance, chest open to the sky
  rig.armL.rotation.z += 0.7 * air * k;
  rig.armR.rotation.z -= 0.7 * air * k;
  rig.armL.rotation.x += -0.6 * air * k;
  rig.armR.rotation.x += -0.6 * air * k;
  rig.foreL.rotation.x += -0.7 * air * k;
  rig.foreR.rotation.x += -0.7 * air * k;
  rig.torso.rotation.x += -0.25 * air * k;
  rig.head.rotation.x += 0.45 * air * k;
  // landing: arms down to cushion, knees up
  rig.armL.rotation.z += 0.2 * fall * k;
  rig.armR.rotation.z -= 0.2 * fall * k;
  rig.thighL.rotation.x += -0.9 * fall * k;
  rig.thighR.rotation.x += -0.6 * fall * k;
  rig.shinL.rotation.x += 1.0 * fall * k;
  rig.shinR.rotation.x += 0.8 * fall * k;
}
