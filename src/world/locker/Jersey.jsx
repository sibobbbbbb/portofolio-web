import { useMemo } from "react";
import * as THREE from "three";
import { Text } from "@react-three/drei";
import { ToonMesh } from "../toon";
import { numberTexture } from "../textures";
import { FONT_BOLD, FONT_DISPLAY } from "../fonts";

const DEPTH = 0.05;

// Flat jersey silhouette, about 0.92 wide and 0.76 tall, centred on the origin, front facing +z
function jerseyGeometry() {
  const p = (x, y) => [x, y - 0.49];
  const s = new THREE.Shape();
  s.moveTo(...p(-0.14, 0.86));
  s.quadraticCurveTo(...p(0, 0.76), ...p(0.14, 0.86));
  s.lineTo(...p(0.38, 0.76));
  s.lineTo(...p(0.46, 0.56));
  s.lineTo(...p(0.3, 0.5));
  s.lineTo(...p(0.28, 0.12));
  s.lineTo(...p(-0.28, 0.12));
  s.lineTo(...p(-0.3, 0.5));
  s.lineTo(...p(-0.46, 0.56));
  s.lineTo(...p(-0.38, 0.76));
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, {
    depth: DEPTH,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 1,
  });
  g.translate(0, 0, -DEPTH / 2);
  return g;
}

let shared;
const getGeometry = () => (shared ??= jerseyGeometry());

/*
  An original kit: plain colour with a contrasting collar.
  `chest` writes a word across the front, `name` and `number` go on the back.
*/
export default function Jersey({ color = "#ff8a3d", trim = "#fffaf0", number, name, chest, outline = 0.02, ...props }) {
  const geometry = getGeometry();
  const front = DEPTH / 2 + 0.014;
  const map = useMemo(() => (number ? numberTexture(number) : null), [number]);

  return (
    <group {...props}>
      <ToonMesh geometry={geometry} color={color} outline={outline} />
      {/* collar */}
      <ToonMesh position={[0, 0.33, 0]} rotation={[Math.PI / 2, 0, 0]} color={trim} outline={0}>
        <torusGeometry args={[0.13, 0.022, 6, 18, Math.PI]} />
      </ToonMesh>
      {/* front: a small number on the chest, or a word across it */}
      {chest ? (
        <Text position={[0, 0.08, front]} font={FONT_DISPLAY} fontSize={0.1} color={trim} anchorX="center" anchorY="middle" maxWidth={0.5}>
          {chest}
        </Text>
      ) : (
        map && (
          <mesh position={[0.13, 0.16, front]}>
            <planeGeometry args={[0.13, 0.13]} />
            <meshBasicMaterial map={map} transparent toneMapped={false} />
          </mesh>
        )
      )}
      {/* back: name over a big number */}
      <group rotation={[0, Math.PI, 0]}>
        {name && (
          <Text position={[0, 0.2, front]} font={FONT_BOLD} fontSize={0.075} letterSpacing={0.08} color={trim} anchorX="center" anchorY="middle">
            {name}
          </Text>
        )}
        {map && (
          <mesh position={[0, -0.04, front]}>
            <planeGeometry args={[0.36, 0.36]} />
            <meshBasicMaterial map={map} transparent toneMapped={false} />
          </mesh>
        )}
      </group>
    </group>
  );
}
