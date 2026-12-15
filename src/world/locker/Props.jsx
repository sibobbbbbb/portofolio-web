import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import { FONT_BOLD, FONT_DISPLAY } from "../fonts";
import { COLORS } from "../worldConfig";
import { makeBallGeometry } from "../ballGeometry";
import { Ink, Toon, ToonMesh } from "../toon";

// Set dressing for the dressing room: training gear, a live clock, ceiling fans. All original toon props.

const METAL = "#8b97a8";
const ballGeo = { current: null };
const getBall = () => (ballGeo.current ??= makeBallGeometry());

function Ball({ scale = 1, ...props }) {
  return (
    <mesh geometry={getBall()} scale={scale} castShadow {...props}>
      <Toon color="#ffffff" vertexColors />
      <Ink thickness={0.02} />
    </mesh>
  );
}

// A wheeled cage of training balls
function BallRack(props) {
  const balls = useMemo(
    () => [
      [-0.2, 0.62, -0.12],
      [0.2, 0.62, -0.12],
      [-0.2, 0.62, 0.22],
      [0.2, 0.62, 0.22],
      [0, 0.98, 0.05],
    ],
    []
  );
  return (
    <group {...props}>
      {/* frame */}
      {[
        [-0.45, -0.3],
        [0.45, -0.3],
        [-0.45, 0.42],
        [0.45, 0.42],
      ].map(([x, z]) => (
        <ToonMesh key={`${x}${z}`} position={[x, 0.6, z]} color={METAL} outline={0.012}>
          <cylinderGeometry args={[0.025, 0.025, 1.1, 6]} />
        </ToonMesh>
      ))}
      <ToonMesh position={[0, 0.3, 0.06]} color={METAL} outline={0.012}>
        <boxGeometry args={[0.95, 0.04, 0.78]} />
      </ToonMesh>
      <ToonMesh position={[0, 1.15, 0.06]} color={COLORS.orange} outline={0.015}>
        <boxGeometry args={[0.95, 0.05, 0.78]} />
      </ToonMesh>
      {[-0.4, 0.4].map((x) =>
        [-0.25, 0.37].map((z) => (
          <ToonMesh key={`${x}${z}`} position={[x, 0.08, z]} rotation={[0, 0, Math.PI / 2]} color={COLORS.ink} outline={0}>
            <cylinderGeometry args={[0.08, 0.08, 0.05, 10]} />
          </ToonMesh>
        ))
      )}
      {balls.map((p) => (
        <Ball key={p.join()} position={p} scale={0.55} rotation={[p[0] * 4, p[2] * 5, 0]} />
      ))}
    </group>
  );
}

function Cone({ stack = 1, ...props }) {
  return (
    <group {...props}>
      {Array.from({ length: stack }, (_, i) => (
        <group key={i} position={[0, i * 0.07, 0]}>
          <ToonMesh position={[0, 0.02, 0]} color={COLORS.orange} outline={0.015}>
            <boxGeometry args={[0.36, 0.03, 0.36]} />
          </ToonMesh>
          <ToonMesh position={[0, 0.2, 0]} color={COLORS.orange} outline={0.015}>
            <coneGeometry args={[0.13, 0.36, 14]} />
          </ToonMesh>
          <mesh position={[0, 0.2, 0]}>
            <cylinderGeometry args={[0.08, 0.1, 0.06, 14]} />
            <meshBasicMaterial color={COLORS.paper} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// A crate of water bottles
function BottleCrate(props) {
  return (
    <group {...props}>
      <ToonMesh position={[0, 0.18, 0]} color="#2f6fd1" outline={0.02}>
        <boxGeometry args={[0.6, 0.36, 0.42]} />
      </ToonMesh>
      {[-0.2, 0, 0.2].map((x) =>
        [-0.1, 0.1].map((z) => (
          <group key={`${x}${z}`} position={[x, 0.36, z]}>
            <ToonMesh position={[0, 0.12, 0]} color={x === 0 && z > 0 ? COLORS.orange : "#7cc4ff"} outline={0.01}>
              <cylinderGeometry args={[0.055, 0.055, 0.24, 10]} />
            </ToonMesh>
            <ToonMesh position={[0, 0.27, 0]} color={COLORS.ink} outline={0}>
              <cylinderGeometry args={[0.025, 0.035, 0.06, 8]} />
            </ToonMesh>
          </group>
        ))
      )}
    </group>
  );
}

// Wall clock showing the visitor's real time
function WallClock(props) {
  const hour = useRef();
  const minute = useRef();
  const second = useRef();
  useFrame(() => {
    const d = new Date();
    const s = d.getSeconds() + d.getMilliseconds() / 1000;
    const m = d.getMinutes() + s / 60;
    const h = (d.getHours() % 12) + m / 60;
    if (second.current) second.current.rotation.z = -(s / 60) * Math.PI * 2;
    if (minute.current) minute.current.rotation.z = -(m / 60) * Math.PI * 2;
    if (hour.current) hour.current.rotation.z = -(h / 12) * Math.PI * 2;
  });
  const hand = (ref, len, w, color, z) => (
    <group ref={ref} position={[0, 0, z]}>
      <mesh position={[0, len / 2, 0]}>
        <planeGeometry args={[w, len]} />
        <meshBasicMaterial color={color} />
      </mesh>
    </group>
  );
  return (
    <group {...props}>
      <ToonMesh rotation={[Math.PI / 2, 0, 0]} color={COLORS.ink} outline={0}>
        <cylinderGeometry args={[0.32, 0.32, 0.06, 32]} />
      </ToonMesh>
      <mesh position={[0, 0, 0.032]}>
        <circleGeometry args={[0.28, 32]} />
        <meshBasicMaterial color={COLORS.paper} />
      </mesh>
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.sin(a) * 0.23, Math.cos(a) * 0.23, 0.034]} rotation={[0, 0, -a]}>
            <planeGeometry args={[i % 3 ? 0.012 : 0.025, 0.05]} />
            <meshBasicMaterial color={COLORS.ink} />
          </mesh>
        );
      })}
      {hand(hour, 0.13, 0.03, COLORS.ink, 0.036)}
      {hand(minute, 0.2, 0.02, COLORS.ink, 0.038)}
      {hand(second, 0.22, 0.008, COLORS.orange, 0.04)}
      <Text position={[0, -0.12, 0.035]} font={FONT_DISPLAY} fontSize={0.05} color={COLORS.orange} anchorX="center">
        FARHAN FC
      </Text>
    </group>
  );
}

function CeilingFan(props) {
  const blades = useRef();
  useFrame((_, delta) => {
    if (blades.current) blades.current.rotation.y += delta * 4.2;
  });
  return (
    <group {...props}>
      <ToonMesh position={[0, 0.12, 0]} color={METAL} outline={0.01}>
        <cylinderGeometry args={[0.02, 0.02, 0.24, 6]} />
      </ToonMesh>
      <ToonMesh color={COLORS.paper} outline={0.015}>
        <cylinderGeometry args={[0.1, 0.12, 0.1, 12]} />
      </ToonMesh>
      <group ref={blades}>
        {[0, 1, 2, 3].map((i) => (
          <ToonMesh key={i} rotation={[0, (i * Math.PI) / 2, 0]} position={[0, -0.02, 0]} color={WOOD} outline={0.01}>
            <boxGeometry args={[0.06, 0.015, 0.9]} />
          </ToonMesh>
        ))}
      </group>
    </group>
  );
}
const WOOD = "#c98a4b";

function Plant(props) {
  const leaves = useMemo(() => Array.from({ length: 7 }, (_, i) => ({ a: (i / 7) * Math.PI * 2, tilt: 0.5 + (i % 3) * 0.15, h: 0.55 + (i % 2) * 0.15 })), []);
  return (
    <group {...props}>
      <ToonMesh position={[0, 0.2, 0]} color="#d9601a" outline={0.02}>
        <cylinderGeometry args={[0.2, 0.15, 0.4, 14]} />
      </ToonMesh>
      {leaves.map((l, i) => (
        <group key={i} position={[0, 0.38, 0]} rotation={[0, l.a, 0]}>
          <ToonMesh position={[0, l.h / 2, 0.12]} rotation={[l.tilt, 0, 0]} color={i % 2 ? "#3fae49" : "#2f8a3a"} outline={0.012}>
            <coneGeometry args={[0.07, l.h, 6]} />
          </ToonMesh>
        </group>
      ))}
    </group>
  );
}

// A motivational poster (original text)
function Poster({ lines, color = COLORS.orange, ...props }) {
  return (
    <group {...props}>
      <ToonMesh color={COLORS.paper} outline={0.02}>
        <boxGeometry args={[0.9, 1.2, 0.02]} />
      </ToonMesh>
      <mesh position={[0, 0.32, 0.012]}>
        <planeGeometry args={[0.8, 0.42]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <Text position={[0, 0.32, 0.015]} font={FONT_DISPLAY} fontSize={0.16} color={COLORS.ink} anchorX="center" anchorY="middle">
        No. 10
      </Text>
      {lines.map((l, i) => (
        <Text key={l} position={[0, -0.05 - i * 0.16, 0.015]} font={FONT_BOLD} fontSize={0.085} color={COLORS.ink} anchorX="center" anchorY="middle">
          {l}
        </Text>
      ))}
    </group>
  );
}

// Boots kicked off under the bench
function BootPair(props) {
  return (
    <group {...props}>
      {[-0.09, 0.09].map((x, i) => (
        <group key={x} position={[x, 0, i * 0.06]} rotation={[0, i ? 0.25 : -0.15, 0]}>
          <ToonMesh position={[0, 0.06, 0]} color={COLORS.ink} outline={0.01}>
            <boxGeometry args={[0.11, 0.1, 0.28]} />
          </ToonMesh>
          <ToonMesh position={[0, 0.05, 0.14]} scale={[1, 0.7, 1.2]} color={COLORS.ink} outline={0.01}>
            <sphereGeometry args={[0.055, 10, 8]} />
          </ToonMesh>
          <mesh position={[0, 0.112, 0.02]}>
            <boxGeometry args={[0.07, 0.005, 0.12]} />
            <meshBasicMaterial color={COLORS.orange} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export default function Props() {
  const halfPi = Math.PI / 2;
  return (
    <group>
      <BallRack position={[-5.3, 0, -1.4]} rotation={[0, 0.5, 0]} />
      <Cone position={[-4.1, 0, 0.7]} stack={3} />
      <Cone position={[-3.4, 0, 1.4]} />
      <Cone position={[2.6, 0, 2.9]} stack={2} />
      <BottleCrate position={[3.2, 0, -2.45]} rotation={[0, -0.2, 0]} />
      <WallClock position={[2.55, 3.45, -4.33]} />
      <CeilingFan position={[-2.6, 3.95, 0.8]} />
      <CeilingFan position={[2.6, 3.95, 0.8]} />
      <Plant position={[-6.05, 0, -3.95]} />
      <Poster position={[-6.45, 2.25, 0.6]} rotation={[0, halfPi, 0]} lines={["TRAIN.", "SHIP.", "REPEAT."]} />
      <Poster position={[-6.45, 2.25, 2.0]} rotation={[0, halfPi, 0]} color="#7cc4ff" lines={["READ THE", "GAME. WRITE", "THE CODE."]} />
      <BootPair position={[-1.3, 0, -2.3]} />
      <BootPair position={[0.6, 0, -2.25]} rotation={[0, 0.4, 0]} />
      {/* a spare ball by the bench */}
      <Ball position={[-2.7, 0.34, -1.9]} />
    </group>
  );
}

