import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import * as THREE from "three";
import { ToonMesh } from "../toon";
import { FONT_BOLD, FONT_DISPLAY } from "../fonts";
import { COLORS } from "../worldConfig";
import { CLUBS, PLACES, seasonOf } from "../hub";
import { EXPERIENCES } from "../../constants";
import Jersey from "./Jersey";
import useHotspot from "./useHotspot";

const SLOTS = [
  [-1.05, 0.6],
  [0, 0.6],
  [1.05, 0.6],
  [-0.52, -0.66],
  [0.52, -0.66],
];

function Frame({ index, club, job, selected, enabled, onPick }) {
  const group = useRef();
  const { handlers, lift } = useHotspot(() => onPick(index), { enabled });
  const [x, y] = SLOTS[index];

  useFrame((s, delta) => {
    const g = group.current;
    if (!g) return;
    const k = 1 - Math.exp(-delta * 8);
    g.position.z = THREE.MathUtils.lerp(g.position.z, (selected ? 0.22 : 0.04) + lift.current * 0.06, k);
    g.scale.setScalar(THREE.MathUtils.lerp(g.scale.x, selected ? 1.1 : 1 + lift.current * 0.04, k));
    g.rotation.z = selected ? Math.sin(s.clock.elapsedTime * 1.5) * 0.015 : 0;
  });

  return (
    <group ref={group} position={[x, y, 0.04]} {...handlers}>
      <ToonMesh color={selected ? COLORS.orange : "#3b2416"} outline={0.02}>
        <boxGeometry args={[0.92, 1.1, 0.06]} />
      </ToonMesh>
      <mesh position={[0, 0, 0.032]}>
        <planeGeometry args={[0.8, 0.98]} />
        <meshToonMaterial color={COLORS.paper} />
      </mesh>
      <Jersey position={[0, 0.1, 0.07]} rotation={[0, 0, 0]} scale={0.68} color={club.color} trim={club.trim} chest={club.short} outline={0.012} />
      <Text position={[0, -0.34, 0.04]} font={FONT_BOLD} fontSize={0.06} letterSpacing={0.08} color={COLORS.ink} anchorX="center" anchorY="middle">
        {seasonOf(job.period)}
      </Text>
    </group>
  );
}

export default function ClubWall({ spot, go, club, setClub }) {
  const atWall = spot === "clubs";
  const { handlers, lift } = useHotspot(() => go("clubs"), { enabled: spot === "hub" });
  const wall = useRef();
  useFrame(() => {
    if (wall.current) wall.current.position.z = PLACES.clubs[2] + lift.current * 0.05;
  });

  return (
    <group ref={wall} position={PLACES.clubs} {...handlers}>
      <Text position={[0, 1.55, 0.02]} font={FONT_DISPLAY} fontSize={0.26} letterSpacing={0.05} color={COLORS.ink} anchorX="center" anchorY="middle">
        CLUB CAREER
      </Text>
      {EXPERIENCES.map((job, i) => (
        <Frame key={job.company} index={i} club={CLUBS[i]} job={job} selected={atWall && club === i} enabled={atWall} onPick={setClub} />
      ))}
    </group>
  );
}
