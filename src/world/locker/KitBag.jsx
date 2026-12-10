import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import * as THREE from "three";
import { ToonMesh } from "../toon";
import { FONT_DISPLAY } from "../fonts";
import { COLORS } from "../worldConfig";
import { PLACES } from "../hub";
import { KIT_BAG } from "../../constants";
import Jersey from "./Jersey";
import useSpin from "./useSpin";
import useHotspot from "./useHotspot";

const DOUBLE = { side: THREE.DoubleSide };

// ---------- the gear, each about 0.45 across, front facing +z ----------

function Boot({ color }) {
  return (
    <group rotation={[0, -0.9, 0]} position={[0, -0.06, 0]}>
      <ToonMesh position={[0, 0.09, -0.02]} color={color} outline={0.015}>
        <boxGeometry args={[0.18, 0.15, 0.36]} />
      </ToonMesh>
      <ToonMesh position={[0, 0.07, 0.17]} scale={[1, 0.8, 1.35]} color={color} outline={0.015}>
        <sphereGeometry args={[0.09, 16, 10]} />
      </ToonMesh>
      <ToonMesh position={[0, 0.2, -0.13]} color={color} outline={0.015}>
        <cylinderGeometry args={[0.085, 0.09, 0.14, 14]} />
      </ToonMesh>
      {/* laces */}
      {[0.02, 0.07, 0.12].map((z) => (
        <mesh key={z} position={[0, 0.17, z - 0.02]}>
          <boxGeometry args={[0.12, 0.012, 0.015]} />
          <meshBasicMaterial color={COLORS.paper} />
        </mesh>
      ))}
      <ToonMesh position={[0, 0, 0.03]} color={COLORS.ink} outline={0}>
        <boxGeometry args={[0.2, 0.03, 0.5]} />
      </ToonMesh>
      {[-0.17, -0.06, 0.1, 0.2].map((z) => (
        <ToonMesh key={z} position={[0, -0.035, z]} color={COLORS.ink} outline={0}>
          <cylinderGeometry args={[0.02, 0.015, 0.05, 6]} />
        </ToonMesh>
      ))}
    </group>
  );
}

function Armband({ color }) {
  return (
    <group rotation={[0.35, 0, 0]}>
      <ToonMesh color={color} outline={0.015} matProps={DOUBLE}>
        <cylinderGeometry args={[0.17, 0.17, 0.12, 28, 1, true]} />
      </ToonMesh>
      <Text position={[0, 0, 0.175]} font={FONT_DISPLAY} fontSize={0.12} color={COLORS.ink} anchorX="center" anchorY="middle">
        C
      </Text>
    </group>
  );
}

function Stopwatch({ color }) {
  const hand = useRef();
  useFrame((s) => {
    if (hand.current) hand.current.rotation.z = -s.clock.elapsedTime * 2;
  });
  return (
    <group>
      <ToonMesh rotation={[Math.PI / 2, 0, 0]} color={color} outline={0.015}>
        <cylinderGeometry args={[0.17, 0.17, 0.07, 28]} />
      </ToonMesh>
      <mesh position={[0, 0, 0.037]}>
        <circleGeometry args={[0.13, 28]} />
        <meshBasicMaterial color={COLORS.paper} />
      </mesh>
      {Array.from({ length: 12 }, (_, i) => (
        <mesh key={i} position={[Math.sin((i / 12) * Math.PI * 2) * 0.11, Math.cos((i / 12) * Math.PI * 2) * 0.11, 0.039]} rotation={[0, 0, -(i / 12) * Math.PI * 2]}>
          <planeGeometry args={[0.008, 0.025]} />
          <meshBasicMaterial color={COLORS.ink} />
        </mesh>
      ))}
      <group ref={hand} position={[0, 0, 0.041]}>
        <mesh position={[0, 0.045, 0]}>
          <planeGeometry args={[0.012, 0.1]} />
          <meshBasicMaterial color="#d8343a" />
        </mesh>
      </group>
      <ToonMesh position={[0, 0.21, 0]} color={COLORS.ink} outline={0}>
        <cylinderGeometry args={[0.03, 0.03, 0.06, 10]} />
      </ToonMesh>
      <ToonMesh position={[0, 0.25, 0]} rotation={[Math.PI / 2, 0, 0]} color={color} outline={0.01}>
        <torusGeometry args={[0.04, 0.012, 6, 14]} />
      </ToonMesh>
    </group>
  );
}

function ShinGuards({ color }) {
  return (
    <group>
      {[-0.1, 0.1].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <ToonMesh rotation={[0, 0, 0]} color={color} outline={0.012} matProps={DOUBLE}>
            <cylinderGeometry args={[0.1, 0.075, 0.38, 14, 1, true, -1.15, 2.3]} />
          </ToonMesh>
          {[0.06, -0.04].map((y) => (
            <mesh key={y} position={[0, y, 0.1]}>
              <boxGeometry args={[0.11, 0.015, 0.01]} />
              <meshBasicMaterial color={COLORS.ink} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

function Gear({ gear, color }) {
  if (gear === "boots") return <Boot color={color} />;
  if (gear === "jersey") return <Jersey color={color} trim={COLORS.ink} number={10} scale={0.48} outline={0.012} />;
  if (gear === "armband") return <Armband color={color} />;
  if (gear === "stopwatch") return <Stopwatch color={color} />;
  return <ShinGuards color={color} />;
}

// One item: tucked in the bag until the bag is open, then floating in its slot
function Item({ item, index, open, selected, onPick }) {
  const outer = useRef();
  const inner = useRef();
  const { handlers: spin, state } = useSpin({ enabled: selected, rest: 0 });
  const { handlers: hot, lift } = useHotspot(() => onPick(index), { enabled: open && !selected });
  const [bx, by, bz] = PLACES.bag;
  const slot = new THREE.Vector3(bx + (index - 2) * 0.62, 1.52, bz + 0.05);
  const tucked = new THREE.Vector3(bx, by + 0.05, bz);
  const target = useRef(new THREE.Vector3());

  useFrame((s, delta) => {
    const g = outer.current;
    if (!g) return;
    const t = s.clock.elapsedTime;
    if (open) {
      // the picked item comes to the front, in the middle; the rest wait in a row behind it
      if (selected) target.current.set(bx, 1.32, bz + 0.85);
      else target.current.copy(slot);
      target.current.y += Math.sin(t * 1.6 + index) * 0.025 + lift.current * 0.06;
    } else target.current.copy(tucked);
    // items leave the bag one after another
    const k = 1 - Math.exp(-delta * (open ? 7 - index * 0.8 : 9));
    g.position.lerp(target.current, k);
    const scale = open ? (selected ? 1.5 : 0.8) + lift.current * 0.12 : 0.001;
    g.scale.setScalar(THREE.MathUtils.lerp(g.scale.x, scale, k));
    g.visible = g.scale.x > 0.01;
    if (inner.current) inner.current.rotation.y = selected ? state.current.angle : Math.sin(t * 0.8 + index) * 0.35;
  });

  return (
    <group ref={outer} position={tucked.toArray()} scale={0.001} {...hot}>
      <group ref={inner} {...spin}>
        <Gear gear={item.gear} color={item.color} />
      </group>
      {/* invisible, larger target so small gear is easy to tap */}
      <mesh visible={false}>
        <boxGeometry args={[0.5, 0.5, 0.4]} />
      </mesh>
    </group>
  );
}

// A red duffel bag on the bench; open in the kit bag spot
function Bag({ open, enabled, onOpen }) {
  const flap = useRef();
  const group = useRef();
  const { handlers, lift } = useHotspot(onOpen, { enabled });
  useFrame((_, delta) => {
    if (flap.current) flap.current.scale.y = THREE.MathUtils.lerp(flap.current.scale.y, open ? 0.16 : 0.02, 1 - Math.exp(-delta * 6));
    if (group.current) group.current.position.y = PLACES.bag[1] + 0.2 + lift.current * 0.04;
  });
  return (
    <group ref={group} position={[PLACES.bag[0], PLACES.bag[1] + 0.2, PLACES.bag[2]]} {...handlers}>
      <ToonMesh rotation={[0, 0, Math.PI / 2]} color="#d8343a" outline={0.025}>
        <capsuleGeometry args={[0.2, 0.62, 6, 16]} />
      </ToonMesh>
      {/* orange stripe and the name tag */}
      <ToonMesh rotation={[0, 0, Math.PI / 2]} color={COLORS.paper} outline={0}>
        <cylinderGeometry args={[0.205, 0.205, 0.1, 20, 1, true]} />
      </ToonMesh>
      <Text position={[0, -0.02, 0.21]} font={FONT_DISPLAY} fontSize={0.1} color={COLORS.ink} anchorX="center" anchorY="middle">
        KIT BAG
      </Text>
      {/* handles */}
      {[-0.18, 0.18].map((x) => (
        <ToonMesh key={x} position={[x, 0.2, 0]} color={COLORS.ink} outline={0}>
          <torusGeometry args={[0.08, 0.018, 6, 14, Math.PI]} />
        </ToonMesh>
      ))}
      {/* zip along the top: it opens into a dark gap */}
      <mesh ref={flap} position={[0, 0.2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.66, 1]} />
        <meshBasicMaterial color={COLORS.ink} />
      </mesh>
    </group>
  );
}

export default function KitBag({ spot, go, gear, setGear }) {
  const open = spot === "kitbag";
  return (
    <group>
      <Bag open={open} enabled={spot === "hub"} onOpen={() => go("kitbag")} />
      {KIT_BAG.map((item, i) => (
        <Item key={item.key} item={item} index={i} open={open} selected={open && gear === i} onPick={setGear} />
      ))}
    </group>
  );
}
