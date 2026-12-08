import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import * as THREE from "three";
import { TROPHY_CABINET } from "../../constants";
import { COLORS } from "../worldConfig";
import { FONT_BOLD, FONT_DISPLAY } from "../fonts";
import { Toon, ToonMesh } from "../toon";

const GOLD = "#ffc93c";
const WIDTH = 30;
const ROWS = [20.8, 17.7, 14.6, 11.5, 8.4]; // shelf board heights, top to bottom
const CUP_GAP = 2.35;
const MEDAL_GAP = 1.45;

// Cup bowl and stem as one lathe profile (radius, height)
function makeCupGeometry() {
  const pts = [
    [0.0, 0.0],
    [0.42, 0.0],
    [0.42, 0.12],
    [0.3, 0.16],
    [0.12, 0.26],
    [0.09, 0.55],
    [0.12, 0.62],
    [0.32, 0.72],
    [0.5, 0.95],
    [0.58, 1.3],
    [0.6, 1.5],
    [0.55, 1.5],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  return new THREE.LatheGeometry(pts, 28);
}

function Cup({ geometry, x, name, color }) {
  const ref = useRef();
  return (
    <group position={[x, 0, 0]}>
      <group ref={ref} userData={{ spin: true }}>
        <mesh geometry={geometry} position={[0, 0.32, 0]} castShadow>
          <Toon color={GOLD} side={THREE.DoubleSide} />
        </mesh>
        {/* handles */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.6, 1.45, 0]} rotation={[0, 0, s * 0.35]}>
            <torusGeometry args={[0.22, 0.055, 8, 16, Math.PI * 1.2]} />
            <Toon color={GOLD} />
          </mesh>
        ))}
        {/* crest in the competition colour */}
        <mesh position={[0, 1.42, 0.55]} rotation={[-0.12, 0, 0]}>
          <circleGeometry args={[0.2, 20]} />
          <meshBasicMaterial color={color} toneMapped={false} />
        </mesh>
      </group>
      {/* plinth */}
      <ToonMesh color="#3b2416" outline={0.03} position={[0, 0.16, 0]}>
        <boxGeometry args={[0.95, 0.32, 0.7]} />
      </ToonMesh>
      <Text
        font={FONT_BOLD}
        fontSize={0.4}
        maxWidth={2.3}
        textAlign="center"
        color={COLORS.paper}
        outlineWidth={0.035}
        outlineColor={COLORS.ink}
        anchorX="center"
        anchorY="top"
        position={[0, -0.2, 0.5]}
      >
        {name.toUpperCase()}
      </Text>
    </group>
  );
}

function Medal({ x, name }) {
  return (
    <group position={[x, 0, 0]}>
      {/* ribbon */}
      <mesh position={[0, 1.2, 0.05]}>
        <planeGeometry args={[0.32, 0.5]} />
        <meshBasicMaterial color="#ff3b3b" toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.8, 0.12]}>
        <circleGeometry args={[0.32, 24]} />
        <meshBasicMaterial color={GOLD} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.8, 0.11]}>
        <circleGeometry args={[0.37, 24]} />
        <meshBasicMaterial color={COLORS.ink} toneMapped={false} />
      </mesh>
      <Text
        font={FONT_BOLD}
        fontSize={0.3}
        maxWidth={1.42}
        textAlign="center"
        color="#f3e3cf"
        anchorX="center"
        anchorY="top"
        position={[0, 0.34, 0.8]}
      >
        {name}
      </Text>
    </group>
  );
}

// The trophy room on top of the side stand: one shelf per competition, one cup per core technology
export default function TrophyRoom() {
  const geometry = useMemo(makeCupGeometry, []);
  const root = useRef();

  // the cups turn slowly so the light plays on the gold
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    let i = 0;
    root.current?.traverse((o) => {
      if (o.userData.spin) o.rotation.y = Math.sin(t * 0.8 + i++ * 0.7) * 0.5;
    });
  });

  return (
    <group ref={root} position={[35.6, 0, -1]} rotation={[0, -Math.PI / 2, 0]}>
      {/* the cabinet and its legs */}
      <ToonMesh color="#5c3519" outline={0.12} position={[0, 15.2, -0.9]}>
        <boxGeometry args={[WIDTH + 1, 16.6, 1.2]} />
      </ToonMesh>
      {[-12, 12].map((x) => (
        <ToonMesh key={x} color="#d9d0bf" outline={0.08} position={[x, 3.5, -0.9]}>
          <boxGeometry args={[1, 7, 1]} />
        </ToonMesh>
      ))}
      <mesh position={[0, 24.3, -0.2]}>
        <planeGeometry args={[12, 1.4]} />
        <meshBasicMaterial color={COLORS.ink} toneMapped={false} />
      </mesh>
      <Text font={FONT_DISPLAY} fontSize={1.05} color={COLORS.sun} position={[0, 24.3, -0.15]} anchorX="center">
        THE TROPHY ROOM
      </Text>

      {TROPHY_CABINET.map((shelf, row) => {
        const y = ROWS[row];
        const cupsStart = -WIDTH / 2 + 7.6;
        const medalsStart = cupsStart + shelf.cups.length * CUP_GAP + 0.6;
        return (
          <group key={shelf.key} position={[0, y, 0]}>
            {/* board */}
            <ToonMesh color="#a0673a" outline={0.04} position={[0, -0.12, 0]}>
              <boxGeometry args={[WIDTH, 0.24, 1.3]} />
            </ToonMesh>
            {/* competition plaque */}
            <mesh position={[-WIDTH / 2 + 3.3, 1.0, -0.2]}>
              <planeGeometry args={[6.2, 1.9]} />
              <meshBasicMaterial color={shelf.color} toneMapped={false} />
            </mesh>
            <Text
              font={FONT_DISPLAY}
              fontSize={0.78}
              color={COLORS.ink}
              anchorX="center"
              position={[-WIDTH / 2 + 3.3, 1.32, -0.15]}
            >
              {shelf.competition.toUpperCase()}
            </Text>
            <Text
              font={FONT_BOLD}
              fontSize={0.3}
              maxWidth={5.6}
              textAlign="center"
              color={COLORS.ink}
              anchorX="center"
              position={[-WIDTH / 2 + 3.3, 0.6, -0.15]}
            >
              {shelf.note}
            </Text>
            {shelf.cups.map((c, i) => (
              <Cup key={c.name} geometry={geometry} x={cupsStart + i * CUP_GAP} name={c.name} color={shelf.color} />
            ))}
            {shelf.medals.map((m, i) => (
              <Medal key={m.name} x={medalsStart + i * MEDAL_GAP} name={m.name} />
            ))}
          </group>
        );
      })}
    </group>
  );
}
