import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import * as THREE from "three";
import { BALL_RADIUS, COLORS, FREE_KICK as FK, GOAL } from "../worldConfig";
import { makeBallGeometry } from "../ballGeometry";
import { Ink, Toon, ToonMesh } from "../toon";
import { FONT_DISPLAY } from "../fonts";
import { sfx } from "../../audio/sound";

const SPOT = new THREE.Vector3(...FK.spot);
const AFTER = 1.5; // seconds the ball stays in the net (or rolls away) before it comes back

// Where a shot that reaches the goal line at (x, y) ends up
function judge(x, y) {
  const hit = FK.targets.find((t) => Math.hypot(t.x - x, t.y - y) < FK.radius + BALL_RADIUS * 0.6);
  if (hit) return { kind: "target", key: hit.key };
  const inside = Math.abs(x) < GOAL.width / 2 - 0.12 && y > 0 && y < GOAL.height - 0.1;
  return { kind: inside ? "goal" : "miss" };
}

function Target({ target, flash }) {
  const group = useRef();
  useFrame((s) => {
    const f = flash.current[target.key] ?? 0;
    const pulse = 1 + Math.sin(s.clock.elapsedTime * 3 + target.x) * 0.05;
    group.current.scale.setScalar(pulse + f * 0.6);
  });
  return (
    <group ref={group} position={[target.x, target.y, FK.lineZ + 0.05]}>
      <ToonMesh color={target.color} outline={0.03}>
        <torusGeometry args={[FK.radius, 0.07, 10, 32]} />
      </ToonMesh>
      <mesh>
        <circleGeometry args={[FK.radius - 0.05, 32]} />
        <meshBasicMaterial color={target.color} transparent opacity={0.55} side={THREE.DoubleSide} />
      </mesh>
      <Text
        position={[0, 0, 0.02]}
        font={FONT_DISPLAY}
        fontSize={target.label.length > 4 ? 0.2 : 0.3}
        color={COLORS.ink}
        outlineWidth={0.02}
        outlineColor={COLORS.paper}
        anchorX="center"
        anchorY="middle"
      >
        {target.label}
      </Text>
    </group>
  );
}

/*
  The visitor's turn: hold anywhere to aim (the crosshair drifts a little, like nerves),
  let go to shoot. Hitting a target reports its key through onResult.
*/
export default function FreeKick({ active, onResult }) {
  const ball = useRef();
  const reticle = useRef();
  const geometry = useMemo(makeBallGeometry, []);
  const flash = useRef({});
  const sway = useMemo(() => new THREE.Vector3(), []);
  const st = useRef({
    aiming: false,
    flying: false,
    done: false,
    t: 0,
    aim: new THREE.Vector3(0, 1.3, FK.lineZ),
    to: new THREE.Vector3(),
    out: new THREE.Vector3(),
    result: null,
  });

  // a fresh turn puts the ball back on the spot; a shot already in the air finishes its flight
  useEffect(() => {
    const s = st.current;
    s.aiming = false;
    if (active && !s.flying && ball.current) ball.current.position.copy(SPOT);
  }, [active]);

  useFrame((state, delta) => {
    const s = st.current;
    const time = state.clock.elapsedTime;
    for (const k of Object.keys(flash.current)) flash.current[k] = Math.max(0, flash.current[k] - delta * 1.2);

    // the crosshair drifts in a small loop while aiming
    sway.set(Math.sin(time * 2.3) * 0.26, Math.cos(time * 1.7) * 0.2, 0);
    if (reticle.current) {
      reticle.current.visible = s.aiming;
      reticle.current.position.copy(s.aim).add(sway).setZ(FK.lineZ + 0.1);
    }

    const b = ball.current;
    if (!b || !s.flying) return;
    s.t += delta;
    if (s.t <= FK.flight) {
      // a lifted, slightly bending shot from the spot to the aimed point
      const u = s.t / FK.flight;
      b.position.lerpVectors(SPOT, s.to, u);
      b.position.y += Math.sin(u * Math.PI) * (0.7 + s.to.y * 0.15);
      b.position.x += Math.sin(u * Math.PI) * s.to.x * -0.12;
    } else {
      if (!s.done) {
        s.done = true;
        s.result = judge(s.to.x, s.to.y);
        if (s.result.kind === "target") {
          flash.current[s.result.key] = 1;
          sfx("cheer");
        } else if (s.result.kind === "goal") sfx("whistle");
        onResult?.(s.result);
        // into the net, or on past the post
        const reach = s.result.kind === "miss" ? 7 : GOAL.depth - 0.4;
        s.out.copy(s.to).sub(SPOT).normalize().multiplyScalar(reach).add(s.to);
      }
      const v = Math.min((s.t - FK.flight) / 0.45, 1);
      b.position.lerpVectors(s.to, s.out, 1 - (1 - v) * (1 - v));
      b.position.y = THREE.MathUtils.lerp(s.to.y, BALL_RADIUS, v);
      if (s.t > FK.flight + AFTER) {
        s.flying = false;
        b.position.copy(SPOT);
      }
    }
    b.rotation.x -= delta * 18;
  });

  const point = (e) => {
    const p = e.point;
    st.current.aim.set(THREE.MathUtils.clamp(p.x, -6, 6), THREE.MathUtils.clamp(p.y, 0.15, 4.5), FK.lineZ);
  };

  return (
    <group>
      <mesh ref={ball} geometry={geometry} position={FK.spot} castShadow>
        <Toon color="#ffffff" vertexColors />
        <Ink thickness={0.025} />
      </mesh>
      {FK.targets.map((t) => (
        <Target key={t.key} target={t} flash={flash} />
      ))}
      {/* crosshair */}
      <group ref={reticle} visible={false}>
        <mesh>
          <ringGeometry args={[0.2, 0.27, 28]} />
          <meshBasicMaterial color={COLORS.ink} side={THREE.DoubleSide} depthTest={false} />
        </mesh>
        <mesh>
          <ringGeometry args={[0.11, 0.16, 28]} />
          <meshBasicMaterial color={COLORS.orange} side={THREE.DoubleSide} depthTest={false} />
        </mesh>
      </group>
      {/* invisible wall at the goal line that catches the pointer for aiming */}
      <mesh
        position={[0, 3, FK.lineZ]}
        visible={false}
        onPointerDown={(e) => {
          const s = st.current;
          if (!active || s.flying) return;
          e.stopPropagation();
          e.target.setPointerCapture?.(e.pointerId);
          s.aiming = true;
          point(e);
          document.body.style.cursor = "crosshair";
        }}
        onPointerMove={(e) => {
          if (st.current.aiming) point(e);
        }}
        onPointerUp={(e) => {
          const s = st.current;
          if (!s.aiming) return;
          e.target.releasePointerCapture?.(e.pointerId);
          document.body.style.cursor = "";
          s.aiming = false;
          s.to.copy(s.aim).add(sway).setZ(FK.lineZ);
          s.t = 0;
          s.done = false;
          s.flying = true;
          sfx("kick");
        }}
      >
        <planeGeometry args={[60, 24]} />
      </mesh>
    </group>
  );
}
