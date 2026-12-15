import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { Ink, Toon, ToonMesh } from "../toon";
import { COLORS } from "../worldConfig";
import { makeBallGeometry } from "../ballGeometry";
import { sfx } from "../../audio/sound";
import useHotspot from "./useHotspot";

// Little things to play with in the dressing room: keepy-uppy, the coach's whistle and the light switch.

const R = 0.34; // ball radius
const GRAVITY = 9;
const BEST_KEY = "portfolio-keepy-best";

const ballGeometry = { current: null };

const Tip = ({ children }) => (
  <span className="pointer-events-none whitespace-nowrap border-2 border-[#111] bg-[#fffaf0] px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#111] shadow-[2px_2px_0_#111]">
    {children}
  </span>
);

// Tap the ball to keep it up. Every touch in the air counts; the ball hitting the floor ends the streak.
function KeepyUppy({ enabled, home = [1.3, 0, 1.6] }) {
  const ball = useRef();
  const st = useRef({ y: R, vy: 0, x: home[0], vx: 0, z: home[2], vz: 0, spin: 0 });
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => Number(window.localStorage.getItem(BEST_KEY)) || 0);
  const [dropped, setDropped] = useState(false);
  const geometry = (ballGeometry.current ??= makeBallGeometry());

  const { handlers, lift } = useHotspot(
    () => {
      const s = st.current;
      // a touch: up, with a little random sideways drift so it never repeats
      const inAir = s.y > R + 0.05;
      s.vy = 4.6 + Math.random() * 0.6;
      s.vx = (Math.random() - 0.5) * 0.9 + (home[0] - s.x) * 0.8;
      s.vz = (Math.random() - 0.5) * 0.6 + (home[2] - s.z) * 0.8;
      s.spin = (Math.random() - 0.5) * 18;
      sfx("kick");
      setDropped(false);
      setScore((n) => {
        const next = inAir ? n + 1 : 1;
        if (next > best) {
          setBest(next);
          window.localStorage.setItem(BEST_KEY, String(next));
        }
        return next;
      });
    },
    { enabled }
  );

  useFrame((_, delta) => {
    const s = st.current;
    const dt = Math.min(delta, 0.05);
    if (s.y > R || s.vy > 0) {
      s.vy -= GRAVITY * dt;
      s.y += s.vy * dt;
      s.x += s.vx * dt;
      s.z += s.vz * dt;
      if (s.y <= R) {
        // hit the floor: a small bounce, and the streak is over
        s.y = R;
        if (Math.abs(s.vy) > 1.2) {
          s.vy = -s.vy * 0.35;
          setScore((n) => {
            if (n > 0) setDropped(true);
            return 0;
          });
        } else s.vy = 0;
        s.vx *= 0.6;
        s.vz *= 0.6;
      }
    } else {
      // roll back home slowly
      s.x = THREE.MathUtils.lerp(s.x, home[0], 1 - Math.exp(-dt * 0.8));
      s.z = THREE.MathUtils.lerp(s.z, home[2], 1 - Math.exp(-dt * 0.8));
    }
    const b = ball.current;
    if (!b) return;
    b.position.set(s.x, s.y + lift.current * 0.04, s.z);
    b.rotation.x += s.spin * dt * 0.2;
    b.rotation.z += s.vx * dt * 3;
  });

  return (
    <group>
      <mesh ref={ball} geometry={geometry} castShadow {...handlers}>
        <Toon color="#ffffff" vertexColors />
        <Ink thickness={0.025} />
        {enabled && (
          <Html position={[0, 0.7, 0]} center zIndexRange={[18, 0]}>
            {score > 0 ? (
              <span className="manga-display pointer-events-none whitespace-nowrap text-3xl text-[#ff8a3d] [text-shadow:2px_2px_0_#111]">{score}</span>
            ) : (
              <Tip>{dropped ? `Dropped! Best ${best}` : best ? `Keepy-uppy · best ${best}` : "Tap to juggle"}</Tip>
            )}
          </Html>
        )}
      </mesh>
    </group>
  );
}

// The coach's whistle on a hook: blows, and the lights flash
function Whistle({ enabled, flash, ...props }) {
  const group = useRef();
  const { handlers, lift } = useHotspot(
    () => {
      sfx("whistle", 0, true);
      flash.current = 1;
    },
    { enabled }
  );
  useFrame((state) => {
    if (group.current) group.current.rotation.z = Math.sin(state.clock.elapsedTime * 2) * 0.08 + lift.current * 0.3;
  });
  return (
    <group {...props}>
      <ToonMesh position={[0, 0.25, 0.02]} color={COLORS.ink} outline={0}>
        <cylinderGeometry args={[0.02, 0.02, 0.05, 6]} />
      </ToonMesh>
      <group ref={group} position={[0, 0.25, 0.04]} {...handlers}>
        {/* lanyard */}
        <ToonMesh position={[0, -0.18, 0]} color={COLORS.orange} outline={0.008}>
          <torusGeometry args={[0.16, 0.012, 6, 20, Math.PI * 1.15]} />
        </ToonMesh>
        <group position={[0, -0.36, 0.02]}>
          <ToonMesh rotation={[0, 0, Math.PI / 2]} color="#d9dde3" outline={0.012}>
            <cylinderGeometry args={[0.07, 0.07, 0.1, 14]} />
          </ToonMesh>
          <ToonMesh position={[0.1, 0.03, 0]} color="#d9dde3" outline={0.012}>
            <boxGeometry args={[0.12, 0.05, 0.06]} />
          </ToonMesh>
        </group>
        {/* bigger tap target */}
        <mesh visible={false} position={[0, -0.25, 0]}>
          <boxGeometry args={[0.4, 0.5, 0.2]} />
        </mesh>
      </group>
      {enabled && (
        <Html position={[0.5, 0.0, 0.1]} center zIndexRange={[18, 0]}>
          <Tip>Whistle</Tip>
        </Html>
      )}
    </group>
  );
}

function LightSwitch({ enabled, night, setNight, ...props }) {
  const toggle = useRef();
  const { handlers } = useHotspot(
    () => {
      setNight((n) => !n);
      sfx("click");
    },
    { enabled }
  );
  useFrame((_, delta) => {
    if (toggle.current) toggle.current.rotation.x = THREE.MathUtils.lerp(toggle.current.rotation.x, night ? 0.45 : -0.45, 1 - Math.exp(-delta * 12));
  });
  return (
    <group {...props} {...handlers}>
      <ToonMesh color="#1d2433" outline={0.015}>
        <boxGeometry args={[0.24, 0.34, 0.03]} />
      </ToonMesh>
      <group ref={toggle} position={[0, 0, 0.03]}>
        <ToonMesh color={night ? COLORS.orange : COLORS.paper} outline={0.01}>
          <boxGeometry args={[0.07, 0.14, 0.05]} />
        </ToonMesh>
      </group>
      {enabled && (
        <Html position={[0.55, 0, 0.05]} center zIndexRange={[18, 0]}>
          <Tip>{night ? "Lights on" : "Night match"}</Tip>
        </Html>
      )}
    </group>
  );
}

export default function Play({ enabled, night, setNight, flash }) {
  // the whistle's flash fades out
  useFrame((_, delta) => {
    if (flash.current > 0) flash.current = Math.max(0, flash.current - delta * 2.5);
  });
  return (
    <group>
      <KeepyUppy enabled={enabled} />
      {/* on the back wall, between the lockers and the club wall */}
      <Whistle enabled={enabled} flash={flash} position={[2.78, 2.35, -4.36]} />
      <LightSwitch enabled={enabled} night={night} setNight={setNight} position={[2.78, 1.45, -4.36]} />
    </group>
  );
}
