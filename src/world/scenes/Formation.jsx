import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Billboard, Text, useScroll } from "@react-three/drei";
import * as THREE from "three";
import { COLORS, FORMATION, PAGES } from "../worldConfig";
import { FONT_BOLD, FONT_DISPLAY } from "../fonts";
import { Toon } from "../toon";
import Player from "./Player";

const smooth = THREE.MathUtils.smoothstep;

// The striker at the centre spot who takes the kick-off
export function Kicker() {
  const leg = useRef();
  const scroll = useScroll();
  useFrame(() => {
    const page = scroll.offset * (PAGES - 1);
    // back swing, strike, then settle
    const back = smooth(page, 0.0, 0.07) * 0.9;
    const strike = smooth(page, 0.07, 0.13) * 1.9;
    const settle = smooth(page, 0.25, 0.6) * 1.0;
    leg.current.rotation.x = back - strike + settle;
  });
  return <Player ref={leg} position={[-0.42, 0, -0.62]} rotation={[0, 0.45, 0]} />;
}

// 4-3-3 on the own half: every player is one area of the tech stack
export default function Formation() {
  const labels = useRef([]);
  const scroll = useScroll();

  useFrame((_, delta) => {
    const page = scroll.offset * (PAGES - 1);
    const show = smooth(page, 1.2, 1.6) * (1 - smooth(page, 2.65, 3.05));
    labels.current.forEach((g, i) => {
      if (!g) return;
      // pop in one line after another
      const s = THREE.MathUtils.clamp(show * 1.4 - i * 0.03, 0, 1);
      const next = THREE.MathUtils.lerp(g.scale.x, s, 1 - Math.exp(-delta * 10));
      g.scale.setScalar(Math.max(next, 0.0001));
      g.visible = next > 0.01;
    });
  });

  return (
    <group>
      {FORMATION.map((p, i) => (
        <group key={`${p.pos}${p.tech}`} position={[p.x, 0, p.z]}>
          {/* token base */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]} receiveShadow>
            <circleGeometry args={[1.25, 32]} />
            <Toon color={COLORS.paper} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.035, 0]}>
            <ringGeometry args={[1.25, 1.45, 32]} />
            <meshBasicMaterial color={COLORS.ink} />
          </mesh>
          <Player scale={1.45} rotation={[0, Math.PI, 0]} kit={p.pos === "GK" ? COLORS.keeper : COLORS.kit} outline={0.03} />
          <Billboard ref={(el) => (labels.current[i] = el)} position={[0, 0.4, -2.3]}>
            <Text
              font={FONT_DISPLAY}
              fontSize={0.95}
              color={COLORS.orange}
              outlineWidth={0.09}
              outlineColor={COLORS.ink}
              anchorY="bottom"
              position={[0, 0.15, 0]}
            >
              {`${p.pos} · ${p.line}`}
            </Text>
            <Text
              font={FONT_BOLD}
              fontSize={0.95}
              color="#ffffff"
              outlineWidth={0.1}
              outlineColor={COLORS.ink}
              anchorY="top"
            >
              {p.tech}
            </Text>
          </Billboard>
        </group>
      ))}
    </group>
  );
}
