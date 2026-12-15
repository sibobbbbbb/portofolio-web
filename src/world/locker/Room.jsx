import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html, Text } from "@react-three/drei";
import * as THREE from "three";
import { ToonMesh } from "../toon";
import { canvasTexture } from "../textures";
import { FONT_BOLD, FONT_DISPLAY } from "../fonts";
import { COLORS } from "../worldConfig";
import { PLACES, ROOM } from "../hub";
import { PROFILE } from "../../constants";
import Jersey from "./Jersey";
import useSpin from "./useSpin";
import useHotspot from "./useHotspot";
import { LOCKER_FACTS } from "./facts";
import { sfx } from "../../audio/sound";

const WALL = "#f2e4c8";
const DADO = "#1d2433";
const METAL = "#3d4d66";
const WOOD = "#c98a4b";

// Blue and white floor tiles
function floorTexture() {
  const t = canvasTexture(256, 256, (ctx, w, h) => {
    const n = 4;
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        ctx.fillStyle = (x + y) % 2 ? "#a9bed3" : "#c7d6e4";
        ctx.fillRect((x * w) / n, (y * h) / n, w / n, h / n);
      }
    ctx.strokeStyle = "rgba(17,17,17,0.25)";
    ctx.lineWidth = 2;
    for (let i = 0; i <= n; i++) {
      ctx.beginPath();
      ctx.moveTo((i * w) / n, 0);
      ctx.lineTo((i * w) / n, h);
      ctx.moveTo(0, (i * h) / n);
      ctx.lineTo(w, (i * h) / n);
      ctx.stroke();
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(6.5, 17.2);
  return t;
}

function Shell() {
  const floor = useMemo(floorTexture, []);
  const { halfWidth: W, back, front, height } = ROOM;
  const depth = front - back;
  const midZ = (front + back) / 2;
  return (
    <group>
      {/* floor and ceiling */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, midZ]} receiveShadow>
        <planeGeometry args={[W * 2, depth]} />
        <meshToonMaterial map={floor} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, height, midZ]}>
        <planeGeometry args={[W * 2, depth]} />
        <meshBasicMaterial color="#e9dcc2" />
      </mesh>
      {[-2.6, 2.6].map((x) => (
        <mesh key={x} position={[x, height - 0.02, -1]}>
          <boxGeometry args={[1.6, 0.04, 0.5]} />
          <meshBasicMaterial color="#fff8e1" toneMapped={false} />
        </mesh>
      ))}

      {/* back wall: cream above, navy dado below, an orange stripe between */}
      <ToonMesh position={[0, height / 2, back - 0.05]} color={WALL} outline={0}>
        <boxGeometry args={[W * 2, height, 0.1]} />
      </ToonMesh>
      <ToonMesh position={[0, 0.45, back + 0.01]} color={DADO} outline={0}>
        <boxGeometry args={[W * 2, 0.9, 0.04]} />
      </ToonMesh>
      <ToonMesh position={[0, 0.96, back + 0.02]} color={COLORS.orange} outline={0}>
        <boxGeometry args={[W * 2, 0.12, 0.04]} />
      </ToonMesh>
      {/* side walls */}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * W, 0, midZ]}>
          <ToonMesh position={[side * 0.05, height / 2, 0]} color={WALL} outline={0}>
            <boxGeometry args={[0.1, height, depth]} />
          </ToonMesh>
          <ToonMesh position={[-side * 0.01, 0.45, 0]} color={DADO} outline={0}>
            <boxGeometry args={[0.04, 0.9, depth]} />
          </ToonMesh>
          <ToonMesh position={[-side * 0.02, 0.96, 0]} color={COLORS.orange} outline={0}>
            <boxGeometry args={[0.04, 0.12, depth]} />
          </ToonMesh>
        </group>
      ))}

      {/* the club name over the lockers */}
      <Text
        position={[0, 3.45, back + 0.02]}
        font={FONT_DISPLAY}
        fontSize={0.62}
        letterSpacing={0.04}
        color={COLORS.orange}
        outlineWidth={0.035}
        outlineColor={COLORS.ink}
        anchorX="center"
        anchorY="middle"
      >
        FARHAN FC
      </Text>
      <Text position={[0, 2.95, back + 0.02]} font={FONT_BOLD} fontSize={0.12} letterSpacing={0.3} color={DADO} anchorX="center">
        DRESSING ROOM
      </Text>
    </group>
  );
}

// A team-mate's locker. With a `fact`, a tap swings the door open and shows what is inside.
function Locker({ x, number, children, open = false, fact, enabled = false, opened = false, onToggle }) {
  const z = PLACES.lockers.z + 0.3;
  const door = useRef();
  const { handlers, lift } = useHotspot(() => {
    onToggle?.(number);
    sfx("click");
  }, { enabled: enabled && !!fact });
  useFrame((_, delta) => {
    if (!door.current) return;
    const target = opened ? -1.9 : -lift.current * 0.12;
    door.current.rotation.y = THREE.MathUtils.lerp(door.current.rotation.y, target, 1 - Math.exp(-delta * 9));
  });
  return (
    <group position={[x, 0, z]}>
      {/* plinth */}
      <ToonMesh position={[0, 0.07, 0]} color={DADO} outline={0.02}>
        <boxGeometry args={[0.86, 0.14, 0.56]} />
      </ToonMesh>
      {open ? (
        // hollow body so the inside shows
        <group position={[0, 1.24, 0]}>
          <ToonMesh position={[0, 0, -0.26]} color="#151a26" outline={0}>
            <boxGeometry args={[0.84, 2.2, 0.04]} />
          </ToonMesh>
          {[-0.41, 0.41].map((sx) => (
            <ToonMesh key={sx} position={[sx, 0, 0]} color={METAL} outline={0.02}>
              <boxGeometry args={[0.03, 2.2, 0.56]} />
            </ToonMesh>
          ))}
          <ToonMesh position={[0, 1.09, 0]} color={METAL} outline={0.02}>
            <boxGeometry args={[0.84, 0.03, 0.56]} />
          </ToonMesh>
          <ToonMesh position={[0, 0.62, 0]} color={METAL} outline={0.015}>
            <boxGeometry args={[0.8, 0.025, 0.5]} />
          </ToonMesh>
          {/* the open door, swung out to the left */}
          <group position={[-0.42, 0, 0.28]} rotation={[0, -1.95, 0]}>
            <ToonMesh position={[0.41, 0, 0]} color={COLORS.orange} outline={0.02}>
              <boxGeometry args={[0.82, 2.18, 0.03]} />
            </ToonMesh>
          </group>
        </group>
      ) : (
        <group position={[0, 1.24, 0]} {...handlers}>
          {/* dark inside, seen when the door swings open */}
          <ToonMesh color="#151a26" outline={0.02}>
            <boxGeometry args={[0.84, 2.2, 0.5]} />
          </ToonMesh>
          {fact && (
            <ToonMesh position={[0, -0.85, 0.05]} color="#ffffff" outline={0.015}>
              <sphereGeometry args={[0.15, 16, 12]} />
            </ToonMesh>
          )}
          {/* the door, hinged on its left edge */}
          <group ref={door} position={[-0.42, 0, 0.265]}>
            <group position={[0.42, 0, 0]}>
              <ToonMesh color={METAL} outline={0.02}>
                <boxGeometry args={[0.84, 2.2, 0.04]} />
              </ToonMesh>
              {/* vents and handle */}
              {[0.78, 0.7, 0.62].map((y) => (
                <mesh key={y} position={[0, y, 0.025]}>
                  <boxGeometry args={[0.46, 0.025, 0.01]} />
                  <meshBasicMaterial color="#1b2230" />
                </mesh>
              ))}
              <mesh position={[0.3, 0, 0.03]}>
                <boxGeometry args={[0.04, 0.2, 0.02]} />
                <meshBasicMaterial color="#d9dde3" />
              </mesh>
            </group>
          </group>
          {opened && fact && (
            // high on the locker, clear of the kit bag tag on the bench below
            <Html position={[0, 0.62, 0.45]} center zIndexRange={[25, 0]}>
              <div className="w-44 border-2 border-[#111] bg-[#fffaf0] p-2 text-left text-[#111] shadow-[3px_3px_0_#ff8a3d]">
                <p className="manga-display text-sm tracking-wide text-[#d9601a]">{fact.title}</p>
                <p className="text-[11px] font-semibold leading-snug">{fact.text}</p>
              </div>
            </Html>
          )}
        </group>
      )}
      {/* number plate */}
      <ToonMesh position={[0, 2.5, 0.2]} color={COLORS.paper} outline={0.015}>
        <boxGeometry args={[0.36, 0.2, 0.02]} />
      </ToonMesh>
      <Text position={[0, 2.5, 0.215]} font={FONT_DISPLAY} fontSize={0.15} color={COLORS.ink} anchorX="center" anchorY="middle">
        {String(number)}
      </Text>
      {children}
    </group>
  );
}

// The No. 10's locker: open, his jersey hanging in front of it. Click it to open the profile; drag the jersey to turn it.
function MyLocker({ spot, go }) {
  const jersey = useRef();
  const group = useRef();
  const atLocker = spot === "locker";
  const { handlers: spin, state } = useSpin({ enabled: atLocker, rest: Math.PI });
  const { handlers: hot, lift } = useHotspot(() => go("locker"), { enabled: spot === "hub" });
  const shirtName = PROFILE.name.split(" ")[1].toUpperCase(); // "RADITYA"

  useFrame((s) => {
    if (jersey.current) {
      jersey.current.rotation.y = state.current.angle;
      jersey.current.rotation.z = Math.sin(s.clock.elapsedTime * 1.3) * 0.02;
    }
    if (group.current) group.current.position.y = lift.current * 0.05;
  });

  return (
    <group ref={group} {...hot}>
      <Locker x={0} number={10} open>
        {/* a ball and boots inside */}
        <ToonMesh position={[0.18, 0.32, -0.05]} color="#ffffff" outline={0.02}>
          <sphereGeometry args={[0.17, 20, 14]} />
        </ToonMesh>
        <ToonMesh position={[-0.2, 0.22, 0]} color="#ffd27a" outline={0.015}>
          <boxGeometry args={[0.14, 0.12, 0.3]} />
        </ToonMesh>
        {/* hanger rail and the jersey */}
        <ToonMesh position={[0, 2.12, 0.34]} rotation={[Math.PI / 2, 0, 0]} color="#d9dde3" outline={0.01}>
          <cylinderGeometry args={[0.015, 0.015, 0.3, 8]} />
        </ToonMesh>
        <group position={[0, 1.62, 0.5]}>
          <ToonMesh position={[0, 0.43, 0]} color="#d9dde3" outline={0.01}>
            <torusGeometry args={[0.05, 0.01, 6, 12, Math.PI * 1.4]} />
          </ToonMesh>
          <group ref={jersey} {...spin}>
            <Jersey color={COLORS.orange} trim={COLORS.paper} number={10} name={shirtName} scale={1.05} />
          </group>
        </group>
      </Locker>
    </group>
  );
}

function Bench() {
  const { x, z } = PLACES.bench;
  return (
    <group position={[x, 0, z]}>
      <ToonMesh position={[0, 0.43, 0]} color={WOOD} outline={0.025}>
        <boxGeometry args={[4.6, 0.08, 0.46]} />
      </ToonMesh>
      {[-2, 0, 2].map((lx) => (
        <ToonMesh key={lx} position={[lx, 0.2, 0]} color={DADO} outline={0.02}>
          <boxGeometry args={[0.08, 0.4, 0.36]} />
        </ToonMesh>
      ))}
      {/* a towel and a water bottle */}
      <ToonMesh position={[-1.4, 0.5, 0.02]} color="#7cc4ff" outline={0.015}>
        <boxGeometry args={[0.55, 0.06, 0.36]} />
      </ToonMesh>
      <ToonMesh position={[-0.6, 0.6, 0.05]} color="#ff7aa2" outline={0.015}>
        <cylinderGeometry args={[0.05, 0.05, 0.26, 12]} />
      </ToonMesh>
    </group>
  );
}

// The tunnel door in the right wall: light pours in from the pitch
function TunnelDoor({ spot, go }) {
  const glow = useRef();
  const sign = useRef();
  const { handlers, lift } = useHotspot(() => go("pitch"), { enabled: spot === "hub" });
  const [x, , z] = PLACES.door;

  useFrame((s) => {
    const pulse = 0.85 + Math.sin(s.clock.elapsedTime * 2.4) * 0.08 + lift.current * 0.2;
    if (glow.current) glow.current.color.setScalar(1).multiplyScalar(pulse);
    if (sign.current) sign.current.position.x = 0.04 * Math.sin(s.clock.elapsedTime * 4) * lift.current;
  });

  return (
    <group position={[x - 0.01, 0, z]} rotation={[0, -Math.PI / 2, 0]} {...handlers}>
      {/* the frame */}
      <ToonMesh position={[0, 2.62, 0.04]} color={DADO} outline={0.02}>
        <boxGeometry args={[1.9, 0.16, 0.12]} />
      </ToonMesh>
      {[-0.9, 0.9].map((fx) => (
        <ToonMesh key={fx} position={[fx, 1.27, 0.04]} color={DADO} outline={0.02}>
          <boxGeometry args={[0.14, 2.54, 0.12]} />
        </ToonMesh>
      ))}
      {/* sunlight from the pitch: in front of the wall's stripe and dado, so they can't flicker through */}
      <mesh position={[0, 1.27, 0.07]}>
        <planeGeometry args={[1.66, 2.54]} />
        <meshBasicMaterial ref={glow} color="#fff1c9" toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.6, 0.08]}>
        <planeGeometry args={[1.66, 1.2]} />
        <meshBasicMaterial color="#7fd36b" transparent opacity={0.55} toneMapped={false} />
      </mesh>
      {/* the sign */}
      <group ref={sign} position={[0, 3.1, 0.08]}>
        <ToonMesh color={COLORS.ink} outline={0}>
          <boxGeometry args={[1.9, 0.42, 0.05]} />
        </ToonMesh>
        <Text position={[0, 0, 0.03]} font={FONT_DISPLAY} fontSize={0.24} letterSpacing={0.05} color={COLORS.orange} anchorX="center" anchorY="middle">
          TO THE PITCH →
        </Text>
      </group>
    </group>
  );
}

// `night` dims the room to a stadium-at-night mood; `flash` (0..1) pops the lights white for the whistle
export default function Room({ spot, go, night = false, flash }) {
  // one team-mate's locker open at a time, all shut when leaving the overview
  const [openLocker, setOpenLocker] = useState(null);
  useEffect(() => {
    if (spot !== "hub") setOpenLocker(null);
  }, [spot]);
  const hemi = useRef();
  const sun = useRef();
  const neon = useRef();
  useFrame((_, delta) => {
    const k = 1 - Math.exp(-delta * 4);
    const f = flash?.current ?? 0;
    if (hemi.current) hemi.current.intensity = THREE.MathUtils.lerp(hemi.current.intensity, (night ? 0.45 : 1.25) + f * 1.5, k);
    if (sun.current) sun.current.intensity = THREE.MathUtils.lerp(sun.current.intensity, (night ? 0.35 : 1.5) + f, k);
    if (neon.current) neon.current.intensity = THREE.MathUtils.lerp(neon.current.intensity, night ? 9 : 0, k);
  });
  return (
    <group>
      <hemisphereLight ref={hemi} args={["#fff4e0", "#5a6578", 1.25]} />
      <directionalLight
        ref={sun}
        position={[3, 6.5, 6]}
        intensity={1.5}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={6}
        shadow-camera-bottom={-4}
        shadow-bias={-0.0004}
      />
      <pointLight position={[5.6, 1.6, -2.55]} color="#ffd9a0" intensity={4} distance={6} />
      {/* orange glow over the lockers at night */}
      <pointLight ref={neon} position={[0, 3.3, -3.2]} color="#ff8a3d" intensity={0} distance={9} />

      <Shell />
      {[-1.8, -0.9, 0.9, 1.8].map((x, i) => {
        const number = [4, 8, 9, 1][i];
        return (
          <Locker
            key={x}
            x={x}
            number={number}
            fact={LOCKER_FACTS[number]}
            enabled={spot === "hub"}
            opened={openLocker === number}
            onToggle={(n) => setOpenLocker((cur) => (cur === n ? null : n))}
          />
        );
      })}
      <MyLocker spot={spot} go={go} />
      <Bench />
      <TunnelDoor spot={spot} go={go} />
    </group>
  );
}
