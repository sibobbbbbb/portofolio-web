import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useScroll } from "@react-three/drei";
import * as THREE from "three";
import { GOAL_PAGE, PAGES, STRIKER } from "../worldConfig";
import { celebrate, idle, kick, rest, run } from "../poses";
import Player from "./Player";

const smooth = THREE.MathUtils.smoothstep;

// Rings of wind that burst out of the boot on a power shot
function WindBurst({ refs }) {
  return (
    <group>
      {[0, 1, 2].map((i) => (
        <mesh key={i} ref={(el) => (refs.current[i] = el)} visible={false}>
          <torusGeometry args={[0.5, 0.035, 6, 32]} />
          <meshBasicMaterial color="#ffffff" transparent depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

function updateWind(rings, strike, origin, dir) {
  rings.forEach((ring, i) => {
    if (!ring) return;
    const k = THREE.MathUtils.clamp(strike * 1.6 - i * 0.18, 0, 1);
    ring.visible = k > 0 && k < 1;
    if (!ring.visible) return;
    ring.position.copy(origin).addScaledVector(dir, 0.3 + k * 1.6);
    ring.lookAt(ring.position.clone().add(dir));
    ring.scale.setScalar(0.4 + k * 1.4);
    ring.material.opacity = (1 - k) * 0.9;
  });
}

/*
  An original anime-style kicker of Farhan FC.
  mode "kickoff": the No. 10 idles at the centre spot, then strikes the ball when the user starts scrolling.
  mode "pass": the No. 8 runs up and whips a spinning pass into the box, then celebrates the goal.
*/
export default function Protagonist({ mode }) {
  const rig = useRef();
  const wind = useRef([]);
  const scroll = useScroll();
  const cfg = STRIKER[mode];
  const origin = useMemo(() => new THREE.Vector3(), []);
  const dir = useMemo(() => new THREE.Vector3(), []);
  const turn = useRef(cfg.rotation);

  useFrame((state, delta) => {
    const r = rig.current;
    if (!r?.root) return;
    const page = scroll.offset * (PAGES - 1);
    const t = state.clock.elapsedTime + cfg.phase;
    rest(r);

    // run up to the ball, then wind up and strike
    const approach = smooth(page, cfg.runFrom, cfg.windFrom);
    const windUp = smooth(page, cfg.windFrom, cfg.strikeFrom);
    const strike = smooth(page, cfg.strikeFrom, cfg.strikeTo);
    const settle = smooth(page, cfg.strikeTo + 0.12, cfg.strikeTo + 0.4);

    const runAmount = approach > 0 && approach < 1 ? Math.sin(approach * Math.PI) : 0;
    r.root.position.z = THREE.MathUtils.lerp(-cfg.runUp, 0, approach);
    if (runAmount > 0) run(r, approach * 9, runAmount);
    else idle(r, t, 1 - windUp);
    kick(r, windUp * (1 - settle), strike * (1 - settle));

    let face = windUp > 0.05 && settle < 0.5 ? "shout" : "focus";

    // finale: turn to the crowd and celebrate after the goal
    const targetTurn = cfg.rotation;
    if (mode === "pass") {
      const party = smooth(page, GOAL_PAGE, GOAL_PAGE + 0.1);
      if (party > 0) {
        celebrate(r, t, party);
        face = "happy";
      }
    }
    turn.current = THREE.MathUtils.lerp(turn.current, targetTurn, 1 - Math.exp(-delta * 6));
    r.root.parent.rotation.y = turn.current;
    r.setExpression(face);

    // wind rings from the kicking boot towards the shot direction
    r.shinR.getWorldPosition(origin);
    origin.y = 0.35;
    dir.set(Math.sin(cfg.rotation), 0.15, Math.cos(cfg.rotation)).normalize();
    updateWind(wind.current, strike * (1 - settle), origin, dir);
  });

  return (
    <>
      <group position={cfg.position}>
        <Player ref={rig} captain={cfg.captain} number={cfg.number} expression="focus" iris={cfg.captain ? "#6b3a1c" : "#2c4a7a"} />
      </group>
      <WindBurst refs={wind} />
    </>
  );
}

