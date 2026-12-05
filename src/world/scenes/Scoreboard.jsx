import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Text, useScroll } from "@react-three/drei";
import * as THREE from "three";
import { EXPERIENCES } from "../../constants";
import { COLORS, JOB_PAGES, JOB_SHORT, PAGES } from "../worldConfig";
import { FONT_BOLD, FONT_DISPLAY } from "../fonts";
import { ToonMesh } from "../toon";

const W = 24;
const ROW_H = 1.65;
const IDLE = new THREE.Color("#22283a");
const ACTIVE = new THREE.Color(COLORS.orange);

// Short "Aug 2026" style period
const shortPeriod = (period) =>
  period
    .split(" - ")
    .map((part) => (part === "Present" ? "Now" : part.replace(/^(\w{3})\w*/, "$1")))
    .join(" to ");

// Fixture board above the stand behind our goal: one "match" per job
export default function Scoreboard() {
  const rows = useRef([]);
  const scroll = useScroll();

  useFrame((_, delta) => {
    const page = scroll.offset * (PAGES - 1);
    let active = -1;
    if (page > 3.2 && page < 7.0) {
      let best = Infinity;
      JOB_PAGES.forEach((p, i) => {
        const d = Math.abs(page - p);
        if (d < best) {
          best = d;
          active = i;
        }
      });
    }
    rows.current.forEach((m, i) => {
      if (!m) return;
      m.material.color.lerp(i === active ? ACTIVE : IDLE, 1 - Math.exp(-delta * 8));
      const s = i === active ? 1.04 : 1;
      m.scale.x = THREE.MathUtils.lerp(m.scale.x, s, 1 - Math.exp(-delta * 8));
    });
  });

  const top = 5.2;
  return (
    <group position={[0, 13.2, 47.5]} rotation={[0, Math.PI, 0]}>
      {/* supports down to the top of the stand */}
      {[-8, 8].map((x) => (
        <ToonMesh key={x} color="#3a4052" outline={0.08} position={[x, -9.95, -0.6]}>
          <boxGeometry args={[0.8, 6.5, 0.8]} />
        </ToonMesh>
      ))}
      <ToonMesh color="#151925" outline={0.14} position={[0, 0, -0.45]}>
        <boxGeometry args={[W + 1.4, 13.4, 0.8]} />
      </ToonMesh>
      {/* orange header band */}
      <mesh position={[0, top + 0.2, 0.05]}>
        <planeGeometry args={[W, 1.9]} />
        <meshBasicMaterial color={COLORS.orange} toneMapped={false} />
      </mesh>
      <Text font={FONT_DISPLAY} fontSize={1.4} color={COLORS.ink} position={[-W / 2 + 0.6, top + 0.2, 0.1]} anchorX="left">
        FARHAN FC · SEASON FIXTURES
      </Text>
      <Text font={FONT_DISPLAY} fontSize={1.0} color={COLORS.paper} position={[W / 2 - 0.6, top + 0.2, 0.1]} anchorX="right">
        CAREER
      </Text>
      {EXPERIENCES.map((job, i) => {
        const y = top - 1.9 - i * (ROW_H + 0.3);
        const live = job.period.includes("Present");
        return (
          <group key={job.company} position={[0, y, 0.05]}>
            <mesh ref={(el) => (rows.current[i] = el)}>
              <planeGeometry args={[W, ROW_H]} />
              <meshBasicMaterial color={IDLE} toneMapped={false} />
            </mesh>
            <Text font={FONT_DISPLAY} fontSize={0.8} color={COLORS.sun} position={[-W / 2 + 0.6, 0, 0.05]} anchorX="left">
              {`MD${i + 1}`}
            </Text>
            <Text font={FONT_BOLD} fontSize={0.72} color="#ffffff" position={[-W / 2 + 2.6, 0, 0.05]} anchorX="left">
              {`vs ${JOB_SHORT[i]}`}
            </Text>
            <Text font={FONT_BOLD} fontSize={0.55} color="#d7dbe6" position={[3.2, 0, 0.05]} anchorX="center">
              {shortPeriod(job.period)}
            </Text>
            <mesh position={[W / 2 - 1.6, 0, 0.04]}>
              <planeGeometry args={[2.4, 1.05]} />
              <meshBasicMaterial color={live ? "#ff3b3b" : COLORS.paper} toneMapped={false} />
            </mesh>
            <Text
              font={FONT_DISPLAY}
              fontSize={0.7}
              color={live ? "#ffffff" : COLORS.ink}
              position={[W / 2 - 1.6, 0, 0.08]}
              anchorX="center"
            >
              {live ? "LIVE" : "FT"}
            </Text>
          </group>
        );
      })}
    </group>
  );
}
