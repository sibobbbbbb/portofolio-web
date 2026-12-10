import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import * as THREE from "three";
import { ToonMesh } from "../toon";
import { canvasTexture } from "../textures";
import { FONT_BOLD, FONT_DISPLAY } from "../fonts";
import { COLORS, FORMATION } from "../worldConfig";
import { LINE_COLORS, PLACES } from "../hub";
import useHotspot from "./useHotspot";

const BOARD = { w: 2.55, h: 2.75 };
const DIM = "#8d96a3";

// A whole pitch drawn top to bottom, attacking upwards
function boardTexture() {
  return canvasTexture(512, 552, (ctx, w, h) => {
    for (let i = 0; i < 10; i++) {
      ctx.fillStyle = i % 2 ? "#3fae49" : "#47b852";
      ctx.fillRect(0, (i * h) / 10, w, h / 10);
    }
    ctx.strokeStyle = "rgba(255,255,255,0.9)";
    ctx.lineWidth = 5;
    const m = 22;
    ctx.strokeRect(m, m, w - m * 2, h - m * 2);
    ctx.beginPath();
    ctx.moveTo(m, h / 2);
    ctx.lineTo(w - m, h / 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 58, 0, Math.PI * 2);
    ctx.stroke();
    for (const top of [true, false]) {
      const y = top ? m : h - m;
      const d = top ? 1 : -1;
      ctx.strokeRect(w / 2 - 130, top ? y : y - 96, 260, 96);
      ctx.strokeRect(w / 2 - 60, top ? y : y - 36, 120, 36);
      ctx.beginPath();
      ctx.arc(w / 2, y + d * 96, 40, top ? 0.15 * Math.PI : 1.15 * Math.PI, top ? 0.85 * Math.PI : 1.85 * Math.PI);
      ctx.stroke();
    }
  });
}

// Pitch spot (FORMATION x/z) to board coordinates
const toBoard = (p) => [(p.x / 12) * 1.0, 1.05 - ((p.z - 5) / 22) * 2.15];

// One magnet: drag it around the board; let go and it slides home. A tap opens the project.
function Magnet({ player, active, dim, onSelect, board }) {
  const group = useRef();
  const disc = useRef();
  const home = useMemo(() => new THREE.Vector3(...toBoard(player), 0.075), [player]);
  const drag = useRef({ on: false, moved: 0, offset: new THREE.Vector3() });
  const plane = useMemo(() => new THREE.Plane(), []);
  const hit = useMemo(() => new THREE.Vector3(), []);
  const { handlers: hot, lift } = useHotspot(null, { enabled: active, cursor: "grab" });
  const color = dim ? DIM : LINE_COLORS[player.key];

  useFrame((_, delta) => {
    const g = group.current;
    if (!g) return;
    if (!drag.current.on) g.position.lerp(home, 1 - Math.exp(-delta * 7));
    const s = (dim ? 0.78 : 1) * (1 + lift.current * 0.12 + (drag.current.on ? 0.15 : 0));
    g.scale.setScalar(THREE.MathUtils.lerp(g.scale.x, s, 1 - Math.exp(-delta * 12)));
    g.position.z = drag.current.on ? 0.14 : g.position.z;
  });

  const toLocal = (e) => {
    // intersect the pointer ray with the board surface, in board space
    const b = board.current;
    plane.setFromNormalAndCoplanarPoint(
      new THREE.Vector3(0, 0, 1).applyQuaternion(b.getWorldQuaternion(new THREE.Quaternion())),
      b.localToWorld(new THREE.Vector3(0, 0, 0.075))
    );
    if (!e.ray.intersectPlane(plane, hit)) return null;
    return b.worldToLocal(hit.clone());
  };

  return (
    <group
      ref={group}
      position={home.toArray()}
      {...hot}
      onPointerDown={(e) => {
        if (!active) return;
        e.stopPropagation();
        e.target.setPointerCapture?.(e.pointerId);
        const p = toLocal(e);
        drag.current.on = true;
        drag.current.moved = 0;
        if (p) drag.current.offset.copy(group.current.position).sub(p).setZ(0);
        document.body.style.cursor = "grabbing";
      }}
      onPointerMove={(e) => {
        if (!drag.current.on) return;
        const p = toLocal(e);
        if (!p) return;
        p.add(drag.current.offset);
        p.x = THREE.MathUtils.clamp(p.x, -BOARD.w / 2 + 0.15, BOARD.w / 2 - 0.15);
        p.y = THREE.MathUtils.clamp(p.y, -BOARD.h / 2 + 0.15, BOARD.h / 2 - 0.15);
        drag.current.moved += group.current.position.distanceTo(p.setZ(0.14));
        group.current.position.copy(p);
      }}
      onPointerUp={(e) => {
        if (!drag.current.on) return;
        e.target.releasePointerCapture?.(e.pointerId);
        drag.current.on = false;
        document.body.style.cursor = active ? "grab" : "";
        // barely moved: that was a tap
        if (drag.current.moved < 0.05) onSelect(player.project);
      }}
    >
      <group ref={disc}>
        <ToonMesh rotation={[Math.PI / 2, 0, 0]} color={color} outline={0.015}>
          <cylinderGeometry args={[0.135, 0.135, 0.06, 24]} />
        </ToonMesh>
        <Text position={[0, 0, 0.035]} font={FONT_DISPLAY} fontSize={0.15} color={COLORS.ink} anchorX="center" anchorY="middle">
          {String(player.number)}
        </Text>
      </group>
      {!dim && (
        <Text
          position={[0, -0.2, 0.04]}
          font={FONT_BOLD}
          fontSize={0.068}
          color={COLORS.ink}
          outlineWidth={0.012}
          outlineColor={COLORS.paper}
          anchorX="center"
          anchorY="top"
        >
          {player.label}
        </Text>
      )}
    </group>
  );
}

export default function TacticsBoard({ spot, go, filter, onSelect }) {
  const board = useRef();
  const map = useMemo(boardTexture, []);
  const atBoard = spot === "tactics";
  const { handlers, lift } = useHotspot(() => go("tactics"), { enabled: spot === "hub" });
  const frame = useRef();
  useFrame(() => {
    if (frame.current) frame.current.position.z = PLACES.board[2] + lift.current * 0.06;
  });

  return (
    <group ref={frame} position={PLACES.board} {...handlers}>
      <group ref={board}>
        <ToonMesh color="#3b2416" outline={0.03}>
          <boxGeometry args={[BOARD.w + 0.2, BOARD.h + 0.2, 0.08]} />
        </ToonMesh>
        <mesh position={[0, 0, 0.045]}>
          <planeGeometry args={[BOARD.w, BOARD.h]} />
          <meshToonMaterial map={map} />
        </mesh>
        {FORMATION.map((p) => (
          <Magnet
            key={p.number}
            player={p}
            board={board}
            active={atBoard}
            dim={filter !== "ALL" && filter !== p.key}
            onSelect={onSelect}
          />
        ))}
      </group>
      <Text
        position={[0, BOARD.h / 2 + 0.33, 0.02]}
        font={FONT_DISPLAY}
        fontSize={0.26}
        letterSpacing={0.05}
        color={COLORS.ink}
        anchorX="center"
        anchorY="middle"
      >
        TACTICS · 4-3-3
      </Text>
    </group>
  );
}
