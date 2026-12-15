import { Suspense, forwardRef, useImperativeHandle, useMemo, useRef } from "react";
import * as THREE from "three";
import { COLORS } from "../worldConfig";
import { faceTexture, numberTexture } from "../textures";
import { Toon } from "../toon";
import { Outlines } from "@react-three/drei";
import AnimeModel from "./AnimeModel";

// Original anime-style footballer, about 2 units tall, facing local +z.
// Built from simple shapes with real joints so it can run, kick and celebrate.
// The ref exposes the joints plus setExpression("focus" | "shout" | "happy").
// With `model`, the shapes stay hidden and only steer the generated anime body (see AnimeModel):
// call sync() after posing each frame, and read footR for where the right boot is.

const HAIR = "#1c1d2b";

function Part({ color, outline = 0.025, children, ...props }) {
  return (
    <mesh castShadow {...props}>
      {children}
      <Toon color={color} />
      {outline > 0 && <Outlines thickness={outline} color={COLORS.ink} />}
    </mesh>
  );
}

// Spiky hair: a cap plus cones pointing out and back, deterministic layout
function Hair({ spikes = 11 }) {
  const cones = useMemo(() => {
    const list = [];
    const up = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i < spikes; i++) {
      const a = (i / spikes) * Math.PI * 1.5 + Math.PI * 0.75; // around the back and sides
      const lift = 0.35 + (i % 3) * 0.2;
      const dir = new THREE.Vector3(Math.sin(a) * 0.9, lift + 0.4, Math.cos(a) * 0.9 - 0.35).normalize();
      const q = new THREE.Quaternion().setFromUnitVectors(up, dir);
      list.push({ pos: dir.clone().multiplyScalar(0.17).toArray(), q: q.toArray(), h: 0.2 + (i % 4) * 0.035 });
    }
    // crown spikes
    for (const [x, z] of [
      [0, -0.02],
      [0.08, 0.03],
      [-0.08, 0.03],
    ]) {
      const dir = new THREE.Vector3(x * 2, 1, z * 2 - 0.2).normalize();
      list.push({
        pos: dir.clone().multiplyScalar(0.17).toArray(),
        q: new THREE.Quaternion().setFromUnitVectors(up, dir).toArray(),
        h: 0.24,
      });
    }
    // bangs falling over the forehead
    for (const x of [-0.11, -0.04, 0.04, 0.11]) {
      const dir = new THREE.Vector3(x * 1.5, -0.35, 1).normalize();
      list.push({
        pos: [x, 0.13, 0.14],
        q: new THREE.Quaternion().setFromUnitVectors(up, dir).toArray(),
        h: 0.12,
        r: 0.045,
      });
    }
    return list;
  }, [spikes]);

  return (
    <group>
      <Part color={HAIR} outline={0.02} position={[0, 0.03, -0.015]}>
        <sphereGeometry args={[0.205, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.52]} />
      </Part>
      {cones.map((c, i) => (
        <Part key={i} color={HAIR} outline={0.015} position={c.pos} quaternion={c.q}>
          <coneGeometry args={[c.r || 0.07, c.h, 5]} />
        </Part>
      ))}
    </group>
  );
}

const Player = forwardRef(function Player(
  { kit = COLORS.kit, number = 10, expression = "focus", iris, captain = false, detail = true, model = false, ...props },
  ref
) {
  const j = {
    root: useRef(),
    hips: useRef(),
    torso: useRef(),
    head: useRef(),
    armL: useRef(),
    armR: useRef(),
    foreL: useRef(),
    foreR: useRef(),
    thighL: useRef(),
    thighR: useRef(),
    shinL: useRef(),
    shinR: useRef(),
    face: useRef(),
    footR: useRef(),
  };
  const body = useRef();
  const faces = useMemo(
    () => ({
      focus: faceTexture("focus", iris),
      shout: faceTexture("shout", iris),
      happy: faceTexture("happy", iris),
    }),
    [iris]
  );

  useImperativeHandle(ref, () => {
    const joints = Object.fromEntries(Object.entries(j).map(([k, r]) => [k, r.current]));
    return {
    ...joints,
    // the anime body's boot when it is loaded, otherwise the shapes' boot
    get footR() {
      return body.current?.footR ?? j.footR.current;
    },
    sync: () => body.current?.sync(joints),
    setExpression: (e) => {
      const mat = j.face.current?.material;
      if (mat && faces[e] && mat.map !== faces[e]) {
        mat.map = faces[e];
        mat.needsUpdate = true;
      }
    },
    };
  });

  const leg = (side, thigh, shin) => (
    <group ref={thigh} position={[side * 0.11, -0.08, 0]}>
      <Part color={COLORS.skin} position={[0, -0.2, 0]}>
        <capsuleGeometry args={[0.085, 0.26, 4, 8]} />
      </Part>
      <group ref={shin} position={[0, -0.42, 0]}>
        <Part color={kit} position={[0, -0.2, 0]}>
          <capsuleGeometry args={[0.078, 0.26, 4, 8]} />
        </Part>
        <mesh position={[0, -0.08, 0]}>
          <cylinderGeometry args={[0.082, 0.082, 0.05, 10]} />
          <Toon color={COLORS.paper} />
        </mesh>
        <Part color="#15151c" position={[0, -0.42, 0.05]}>
          <boxGeometry args={[0.13, 0.09, 0.27]} />
        </Part>
        {side < 0 && <object3D ref={j.footR} position={[0, -0.44, 0.08]} />}
      </group>
    </group>
  );

  const arm = (side, upper, fore) => (
    <group ref={upper} position={[side * 0.29, 0.45, 0]} rotation={[0, 0, side * 0.12]}>
      <Part color={kit} position={[0, -0.13, 0]}>
        <capsuleGeometry args={[0.075, 0.16, 4, 8]} />
      </Part>
      {captain && side > 0 && (
        <mesh position={[0, -0.14, 0]}>
          <cylinderGeometry args={[0.084, 0.084, 0.06, 10]} />
          <Toon color="#ffd166" />
        </mesh>
      )}
      <group ref={fore} position={[0, -0.29, 0]}>
        <Part color={COLORS.skin} position={[0, -0.14, 0]}>
          <capsuleGeometry args={[0.062, 0.2, 4, 8]} />
        </Part>
      </group>
    </group>
  );

  return (
    <group {...props}>
      {model && (
        <Suspense fallback={null}>
          <AnimeModel ref={body} number={number} />
        </Suspense>
      )}
      <group ref={j.root} visible={!model}>
        <group ref={j.hips} position={[0, 0.95, 0]}>
          {/* shorts */}
          <Part color={COLORS.shorts} position={[0, -0.03, 0]}>
            <cylinderGeometry args={[0.2, 0.23, 0.26, 10]} />
          </Part>
          {leg(1, j.thighL, j.shinL)}
          {leg(-1, j.thighR, j.shinR)}

          <group ref={j.torso} position={[0, 0.05, 0]}>
            <Part color={kit} outline={0.03} position={[0, 0.27, 0]} scale={[1.08, 1, 0.85]}>
              <capsuleGeometry args={[0.22, 0.28, 4, 12]} />
            </Part>
            {/* collar */}
            <mesh position={[0, 0.53, 0]}>
              <torusGeometry args={[0.09, 0.025, 6, 14]} />
              <Toon color={COLORS.paper} />
            </mesh>
            {detail && (
              <>
                <mesh position={[0, 0.32, -0.195]} rotation={[0, Math.PI, 0]}>
                  <planeGeometry args={[0.3, 0.3]} />
                  <meshBasicMaterial map={numberTexture(number)} transparent alphaTest={0.3} />
                </mesh>
                <mesh position={[0.09, 0.4, 0.192]}>
                  <circleGeometry args={[0.04, 12]} />
                  <meshBasicMaterial color={COLORS.ink} />
                </mesh>
              </>
            )}
            {arm(1, j.armL, j.foreL)}
            {arm(-1, j.armR, j.foreR)}
            <mesh position={[0, 0.58, 0]}>
              <cylinderGeometry args={[0.065, 0.07, 0.1, 8]} />
              <Toon color={COLORS.skin} />
            </mesh>
            <group ref={j.head} position={[0, 0.62, 0]}>
              <group position={[0, 0.18, 0]} scale={[1, 1.08, 1]}>
                <Part color={COLORS.skin}>
                  <sphereGeometry args={[0.19, 20, 16]} />
                </Part>
                {detail && (
                  <mesh ref={j.face}>
                    <sphereGeometry args={[0.192, 20, 12, Math.PI * 0.1, Math.PI * 0.8, Math.PI * 0.3, Math.PI * 0.5]} />
                    <meshBasicMaterial map={faces[expression]} transparent alphaTest={0.2} />
                  </mesh>
                )}
                {/* ears */}
                {[-1, 1].map((s) => (
                  <mesh key={s} position={[s * 0.185, 0, 0]} scale={[0.5, 1, 0.8]}>
                    <sphereGeometry args={[0.05, 8, 6]} />
                    <Toon color={COLORS.skin} />
                  </mesh>
                ))}
                <Hair />
              </group>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
});

export default Player;
