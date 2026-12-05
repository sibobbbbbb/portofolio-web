import { useLayoutEffect, useMemo, useRef } from "react";
import { Grid } from "@react-three/drei";
import * as THREE from "three";
import { COLORS } from "../worldConfig";

// Deterministic pseudo random so the skyline is the same on every load
function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function Skyline() {
  const bodies = useRef();
  const roofs = useRef();
  const buildings = useMemo(() => {
    const rand = seeded(42);
    const list = [];
    for (let z = 15; z > -170; z -= 4.5) {
      for (const side of [-1, 1]) {
        for (let row = 0; row < 3; row++) {
          if (rand() < 0.25) continue;
          const x = side * (15 + row * 9 + rand() * 4);
          const h = 4 + rand() * (row === 0 ? 10 : 22);
          const w = 2.5 + rand() * 3;
          const d = 2.5 + rand() * 3;
          list.push({ x, z: z + rand() * 2, h, w, d, accent: rand() > 0.6 });
        }
      }
    }
    return list;
  }, []);

  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const cyan = new THREE.Color(COLORS.cyan);
    const purple = new THREE.Color(COLORS.purple);
    buildings.forEach((b, i) => {
      m.compose(new THREE.Vector3(b.x, b.h / 2, b.z), q, new THREE.Vector3(b.w, b.h, b.d));
      bodies.current.setMatrixAt(i, m);
      m.compose(new THREE.Vector3(b.x, b.h + 0.06, b.z), q, new THREE.Vector3(b.w * 1.02, 0.12, b.d * 1.02));
      roofs.current.setMatrixAt(i, m);
      roofs.current.setColorAt(i, b.accent ? purple : cyan);
    });
    bodies.current.instanceMatrix.needsUpdate = true;
    roofs.current.instanceMatrix.needsUpdate = true;
    roofs.current.instanceColor.needsUpdate = true;
  }, [buildings]);

  return (
    <group>
      <instancedMesh ref={bodies} args={[null, null, buildings.length]}>
        <boxGeometry />
        <meshStandardMaterial color="#070b14" roughness={0.9} />
      </instancedMesh>
      <instancedMesh ref={roofs} args={[null, null, buildings.length]}>
        <boxGeometry />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
    </group>
  );
}

export default function Environment() {
  return (
    <>
      <color attach="background" args={[COLORS.background]} />
      <fog attach="fog" args={[COLORS.background, 14, 75]} />
      <ambientLight intensity={0.35} />
      <directionalLight position={[10, 20, 10]} intensity={0.6} color="#93c5fd" />
      <Grid
        infiniteGrid
        cellSize={1}
        sectionSize={5}
        cellThickness={0.5}
        sectionThickness={1}
        cellColor="#0c2733"
        sectionColor="#0e7490"
        fadeDistance={70}
        fadeStrength={1.5}
        followCamera
        position={[0, 0.001, 0]}
      />
      <Skyline />
    </>
  );
}
