import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Billboard, Text, useScroll } from "@react-three/drei";
import * as THREE from "three";
import { COLORS, FORMATION, PAGES } from "../worldConfig";
import { FONT_BOLD, FONT_DISPLAY } from "../fonts";
import { Toon } from "../toon";
import Player from "./Player";
import { idle, rest } from "../poses";

const smooth = THREE.MathUtils.smoothstep;

// 4-3-3 on the own half: every player is one project
export default function Formation({ onSelect }) {
  const labels = useRef([]);
  const rigs = useRef([]);
  const scroll = useScroll();

  useFrame((state, delta) => {
    const page = scroll.offset * (PAGES - 1);
    const t = state.clock.elapsedTime;
    // everyone breathes, bounces on their toes and glances around
    rigs.current.forEach((r, i) => {
      if (!r?.root) return;
      rest(r);
      idle(r, t + i * 0.9, 1);
      r.root.position.y += Math.abs(Math.sin(t * 3 + i)) * 0.04;
    });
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
        <group
          key={p.project.title}
          position={[p.x, 0, p.z]}
          onClick={(e) => {
            e.stopPropagation();
            onSelect?.(p.project);
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => (document.body.style.cursor = "auto")}
        >
          {/* token base, also the click target that opens the project */}
          <mesh
            rotation={[-Math.PI / 2, 0, 0]}
            position={[0, 0.03, 0]}
            receiveShadow
          >
            <circleGeometry args={[1.25, 32]} />
            <Toon color={COLORS.paper} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.035, 0]}>
            <ringGeometry args={[1.25, 1.45, 32]} />
            <meshBasicMaterial color={COLORS.ink} />
          </mesh>
          <Player
            ref={(el) => (rigs.current[i] = el)}
            scale={1.3}
            rotation={[0, Math.PI, 0]}
            kit={p.pos === "GK" ? COLORS.keeper : COLORS.kit}
            number={p.number}
            expression={i % 3 === 0 ? "happy" : "focus"}
            iris={["#6b3a1c", "#2c4a7a", "#3b5a2a"][i % 3]}
          />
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
              {p.label}
            </Text>
          </Billboard>
        </group>
      ))}
    </group>
  );
}
