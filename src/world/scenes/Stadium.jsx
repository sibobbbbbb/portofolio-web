import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { COLORS, GOAL, GOAL_PAGE, PITCH } from "../worldConfig";
import { timeline } from "../timeline";
import { canvasTexture } from "../textures";
import { Ink, Toon, ToonMesh } from "../toon";

// Deterministic pseudo random so the crowd is the same on every load
function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// Tablets get a lighter shadow map
const SHADOW_SIZE = typeof navigator !== "undefined" && navigator.maxTouchPoints > 0 ? 1024 : 2048;

const SUN_DIR = new THREE.Vector3(0.12, 0.14, -1).normalize();

// ---------- SKY ----------
function Sky() {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: {
          top: { value: new THREE.Color("#6fb8f5") },
          mid: { value: new THREE.Color("#ffc7a8") },
          horizon: { value: new THREE.Color("#ff9a5c") },
          sunDir: { value: SUN_DIR },
        },
        vertexShader: /* glsl */ `
          varying vec3 vDir;
          void main() {
            vDir = normalize(position);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }`,
        fragmentShader: /* glsl */ `
          uniform vec3 top; uniform vec3 mid; uniform vec3 horizon; uniform vec3 sunDir;
          varying vec3 vDir;
          void main() {
            float h = clamp(vDir.y, 0.0, 1.0);
            float sunSide = dot(normalize(vDir.xz), normalize(sunDir.xz)) * 0.5 + 0.5;
            vec3 low = mix(mid, horizon, sunSide);
            vec3 col = mix(low, top, smoothstep(0.02, 0.45, h));
            // soft band of warm glow around the sun
            float glow = pow(max(dot(normalize(vDir), sunDir), 0.0), 18.0);
            col = mix(col, vec3(1.0, 0.86, 0.6), glow * 0.7);
            gl_FragColor = vec4(col, 1.0);
          }`,
      }),
    []
  );
  return (
    <mesh material={material} renderOrder={-1}>
      <sphereGeometry args={[400, 32, 16]} />
    </mesh>
  );
}

function Sun() {
  const glow = useMemo(
    () =>
      canvasTexture(256, 256, (ctx) => {
        const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
        g.addColorStop(0, "rgba(255,240,200,1)");
        g.addColorStop(0.35, "rgba(255,214,140,0.65)");
        g.addColorStop(1, "rgba(255,170,90,0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 256, 256);
      }),
    []
  );
  const pos = SUN_DIR.clone().multiplyScalar(320);
  return (
    <group position={pos} onUpdate={(g) => g.lookAt(0, 0, 0)}>
      <mesh renderOrder={-1}>
        <planeGeometry args={[150, 150]} />
        <meshBasicMaterial map={glow} transparent depthWrite={false} fog={false} toneMapped={false} />
      </mesh>
      <mesh renderOrder={-1} position={[0, 0, 1]}>
        <circleGeometry args={[20, 48]} />
        <meshBasicMaterial color="#fff4d6" fog={false} toneMapped={false} />
      </mesh>
    </group>
  );
}

// ---------- PITCH ----------
const PX = 22; // canvas pixels per world unit
const MARGIN = 5;

function makePitchTexture() {
  const W = PITCH.width + MARGIN * 2;
  const L = PITCH.length + MARGIN * 2;
  return canvasTexture(W * PX, L * PX, (ctx) => {
    // mowing stripes across the pitch
    const stripe = 4;
    for (let i = 0; i * stripe < L; i++) {
      ctx.fillStyle = i % 2 ? COLORS.grass : COLORS.grassDark;
      ctx.fillRect(0, i * stripe * PX, W * PX, stripe * PX);
    }
    ctx.strokeStyle = "#fbfbf2";
    ctx.fillStyle = "#fbfbf2";
    ctx.lineWidth = 0.16 * PX;
    const u = (v) => v * PX;
    const x0 = MARGIN;
    const z0 = MARGIN;
    const w = PITCH.width;
    const l = PITCH.length;
    const cx = x0 + w / 2;
    const cz = z0 + l / 2;
    ctx.strokeRect(u(x0), u(z0), u(w), u(l));
    ctx.beginPath();
    ctx.moveTo(u(x0), u(cz));
    ctx.lineTo(u(x0 + w), u(cz));
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(u(cx), u(cz), u(5), 0, Math.PI * 2);
    ctx.stroke();
    const dot = (x, z) => {
      ctx.beginPath();
      ctx.arc(u(x), u(z), u(0.3), 0, Math.PI * 2);
      ctx.fill();
    };
    dot(cx, cz);
    for (const end of [0, 1]) {
      const zl = end ? z0 + l : z0; // goal line
      const dir = end ? -1 : 1; // into the pitch
      const box = (bw, bd) => {
        ctx.strokeRect(u(cx - bw / 2), u(dir > 0 ? zl : zl - bd), u(bw), u(bd));
      };
      box(22, 9);
      box(10, 3.5);
      dot(cx, zl + dir * 6.5);
      ctx.beginPath();
      const a0 = Math.acos(2.5 / 5);
      if (dir > 0) ctx.arc(u(cx), u(zl + 6.5), u(5), a0, Math.PI - a0);
      else ctx.arc(u(cx), u(zl - 6.5), u(5), Math.PI + a0, Math.PI * 2 - a0);
      ctx.stroke();
    }
    // corner arcs
    for (const [x, z, s, e] of [
      [x0, z0, 0, Math.PI / 2],
      [x0 + w, z0, Math.PI / 2, Math.PI],
      [x0, z0 + l, -Math.PI / 2, 0],
      [x0 + w, z0 + l, Math.PI, Math.PI * 1.5],
    ]) {
      ctx.beginPath();
      ctx.arc(u(x), u(z), u(1), s, e);
      ctx.stroke();
    }
  });
}

function Pitch() {
  const map = useMemo(makePitchTexture, []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[PITCH.width + MARGIN * 2, PITCH.length + MARGIN * 2]} />
        <Toon color="#ffffff" map={map} />
      </mesh>
      {/* ground around the pitch, under the stands */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[150, 170]} />
        <Toon color="#2f8a3a" />
      </mesh>
    </group>
  );
}

// ---------- STANDS ----------
const TIERS = 4;
const TIER_H = 1.15;
const TIER_D = 2.3;
const CROWD_COLORS = ["#ff8a3d", "#7cc4ff", "#fffaf0", "#ff7aa2", "#ffd166", "#1d2433", "#ff8a3d", "#fffaf0"];

// One stand: front edge at local z = 0, rising away from the pitch towards +z
// Pitch-side boards: original slogans only, no real sponsors
const BOARD_LINES = ["FARHAN FC", "BUILD · SHIP · SCORE", "No. 10", "BACKEND & AI", "READ THE GAME", "FARHAN FC", "MADE IN BANDUNG"];
const BOARD_COLORS = [COLORS.orange, "#1d2433", "#7cc4ff", "#1d2433", COLORS.orange, "#1d2433", "#3fae49"];
let boardTexture;
function adBoardTexture() {
  if (boardTexture) return boardTexture;
  boardTexture = canvasTexture(4096, 128, (ctx, w, h) => {
    const seg = w / BOARD_LINES.length;
    BOARD_LINES.forEach((line, i) => {
      ctx.fillStyle = BOARD_COLORS[i];
      ctx.fillRect(i * seg, 0, seg, h);
      ctx.fillStyle = BOARD_COLORS[i] === "#1d2433" ? "#fffaf0" : "#111111";
      // largest size that still fits the panel
      let size = 46;
      ctx.font = `900 ${size}px Inter, sans-serif`;
      while (ctx.measureText(line).width > seg * 0.86 && size > 16) {
        size -= 2;
        ctx.font = `900 ${size}px Inter, sans-serif`;
      }
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(line, i * seg + seg / 2, h / 2 + 2);
      ctx.fillStyle = "#111";
      ctx.fillRect(i * seg, 0, 4, h);
    });
  });
  boardTexture.wrapS = THREE.RepeatWrapping;
  return boardTexture;
}

function Stand({ length, position, rotationY }) {
  const crowd = useRef();
  const group = useRef();
  const board = useMemo(() => {
    const t = adBoardTexture().clone();
    t.repeat.set(Math.max(1, Math.round(length / 22)), 1);
    t.needsUpdate = true;
    return t;
  }, [length]);
  const fans = useMemo(() => {
    const rand = seeded(Math.round(length * 100 + rotationY * 1000) || 7);
    const list = [];
    for (let t = 0; t < TIERS; t++) {
      for (let x = -length / 2 + 0.8; x < length / 2 - 0.6; x += 0.85) {
        if (rand() < 0.18) continue;
        list.push({
          x: x + (rand() - 0.5) * 0.15,
          y: (t + 1) * TIER_H + 0.4,
          z: t * TIER_D + 0.9,
          h: 0.7 + rand() * 0.25,
          color: CROWD_COLORS[Math.floor(rand() * CROWD_COLORS.length)],
        });
      }
    }
    return list;
  }, [length, rotationY]);

  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const c = new THREE.Color();
    fans.forEach((f, i) => {
      m.compose(new THREE.Vector3(f.x, f.y, f.z), q, new THREE.Vector3(0.55, f.h, 0.45));
      crowd.current.setMatrixAt(i, m);
      crowd.current.setColorAt(i, c.set(f.color));
    });
    crowd.current.instanceMatrix.needsUpdate = true;
    crowd.current.instanceColor.needsUpdate = true;
  }, [fans]);

  // the crowd bounces, and jumps for joy after the goal
  const tmp = useMemo(() => ({ m: new THREE.Matrix4(), q: new THREE.Quaternion(), p: new THREE.Vector3(), s: new THREE.Vector3() }), []);
  useFrame((state) => {
    // skip the work while the pitch is hidden
    for (let o = group.current; o; o = o.parent) if (!o.visible) return;
    const t = state.clock.elapsedTime;
    const party = THREE.MathUtils.smoothstep(timeline.page, GOAL_PAGE, GOAL_PAGE + 0.15);
    fans.forEach((f, i) => {
      const phase = f.x * 1.7 + f.z;
      const hop = Math.max(0, Math.sin(t * (3 + party * 5) + phase)) * (0.06 + party * 0.35);
      tmp.p.set(f.x, f.y + hop, f.z);
      tmp.s.set(0.55, f.h, 0.45);
      tmp.m.compose(tmp.p, tmp.q, tmp.s);
      crowd.current.setMatrixAt(i, tmp.m);
    });
    crowd.current.instanceMatrix.needsUpdate = true;
  });

  const backZ = TIERS * TIER_D;
  return (
    <group ref={group} position={position} rotation={[0, rotationY, 0]}>
      {Array.from({ length: TIERS }, (_, t) => (
        <ToonMesh
          key={t}
          color={t % 2 ? "#e9e2d3" : "#f4efe4"}
          outline={0.06}
          position={[0, ((t + 1) * TIER_H) / 2, t * TIER_D + TIER_D / 2]}
        >
          <boxGeometry args={[length, (t + 1) * TIER_H, TIER_D]} />
        </ToonMesh>
      ))}
      {/* back wall with an orange band */}
      <ToonMesh color="#d9d0bf" outline={0.07} position={[0, (TIERS * TIER_H + 2.2) / 2, backZ + 0.4]}>
        <boxGeometry args={[length, TIERS * TIER_H + 2.2, 0.8]} />
      </ToonMesh>
      <ToonMesh color={COLORS.orange} outline={0.04} position={[0, TIERS * TIER_H + 1.6, backZ - 0.05]}>
        <boxGeometry args={[length, 0.6, 0.1]} />
      </ToonMesh>
      {/* advertising board along the front */}
      <ToonMesh color={COLORS.paper} outline={0.04} position={[0, 0.45, -0.6]}>
        <boxGeometry args={[length, 0.9, 0.2]} />
      </ToonMesh>
      <mesh position={[0, 0.45, -0.71]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[length - 0.2, 0.8]} />
        <meshBasicMaterial map={board} toneMapped={false} />
      </mesh>
      {/* club flags waving along the top of the stand */}
      {Array.from({ length: Math.floor(length / 9) }, (_, i) => (
        <Flag key={i} position={[-length / 2 + 4.5 + i * 9, TIERS * TIER_H + 2.4, backZ - 0.3]} color={i % 2 ? COLORS.orange : "#1d2433"} phase={i} />
      ))}
      <instancedMesh ref={crowd} args={[null, null, fans.length]} castShadow>
        <boxGeometry />
        <Toon color="#ffffff" />
        <Ink thickness={0.03} />
      </instancedMesh>
    </group>
  );
}

// A flag on a pole, rippling in the wind
function Flag({ color, phase = 0, ...props }) {
  const cloth = useRef();
  const geo = useMemo(() => new THREE.PlaneGeometry(1.6, 1, 10, 4), []);
  const base = useMemo(() => Float32Array.from(geo.attributes.position.array), [geo]);
  useFrame((state) => {
    const pos = geo.attributes.position;
    const t = state.clock.elapsedTime * 3 + phase;
    for (let i = 0; i < pos.count; i++) {
      const x = base[i * 3];
      const k = (x + 0.8) / 1.6; // 0 at the pole, 1 at the free end
      pos.setZ(i, Math.sin(t + x * 3) * 0.18 * k);
      pos.setY(i, base[i * 3 + 1] - k * k * 0.08);
    }
    pos.needsUpdate = true;
  });
  return (
    <group {...props}>
      <ToonMesh position={[0, -0.6, 0]} color="#d9dde3" outline={0.02}>
        <cylinderGeometry args={[0.04, 0.04, 2.6, 6]} />
      </ToonMesh>
      <mesh ref={cloth} geometry={geo} position={[0.82, 0.2, 0]}>
        <meshToonMaterial color={color} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function Stands() {
  const side = PITCH.width / 2 + 4.5;
  const end = PITCH.length / 2 + 4.5;
  return (
    <group>
      <Stand length={PITCH.length + 6} position={[side, 0, 0]} rotationY={Math.PI / 2} />
      <Stand length={PITCH.length + 6} position={[-side, 0, 0]} rotationY={-Math.PI / 2} />
      <Stand length={PITCH.width + 6} position={[0, 0, end]} rotationY={0} />
      <Stand length={PITCH.width + 6} position={[0, 0, -end]} rotationY={Math.PI} />
    </group>
  );
}

// ---------- FLOODLIGHTS ----------
function Floodlight({ position }) {
  const facing = Math.atan2(-position[0], -position[2]);
  return (
    <group position={position} rotation={[0, facing, 0]}>
      <ToonMesh color="#e9e2d3" outline={0.06} position={[0, 11, 0]}>
        <cylinderGeometry args={[0.35, 0.55, 22, 8]} />
      </ToonMesh>
      <group position={[0, 22.6, 0.4]} rotation={[-0.35, 0, 0]}>
        <ToonMesh color="#2a2f3d" outline={0.08}>
          <boxGeometry args={[5, 2.6, 0.6]} />
        </ToonMesh>
        {[-1.6, 0, 1.6].flatMap((x) =>
          [-0.6, 0.6].map((y) => (
            <mesh key={`${x}${y}`} position={[x, y, 0.31]}>
              <planeGeometry args={[1.2, 0.9]} />
              <meshBasicMaterial color="#fff6d8" toneMapped={false} />
            </mesh>
          ))
        )}
      </group>
    </group>
  );
}

// ---------- GOALS + FLAGS ----------
function makeNetTexture() {
  const t = canvasTexture(128, 128, (ctx) => {
    ctx.clearRect(0, 0, 128, 128);
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 5;
    ctx.beginPath();
    for (let i = 0; i <= 128; i += 32) {
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 128);
      ctx.moveTo(0, i);
      ctx.lineTo(128, i);
    }
    ctx.stroke();
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

function Goal({ z, dir }) {
  const net = useMemo(makeNetTexture, []);
  const nets = useMemo(() => {
    const mk = (rx, ry) => {
      const t = net.clone();
      t.repeat.set(rx, ry);
      t.needsUpdate = true;
      return t;
    };
    return { back: mk(GOAL.width * 2, GOAL.height * 2), side: mk(GOAL.depth * 2, GOAL.height * 2), top: mk(GOAL.width * 2, GOAL.depth * 2) };
  }, [net]);
  const { width: w, height: h, depth: d } = GOAL;
  const post = 0.12;
  const netMat = (map) => (
    <meshBasicMaterial map={map} transparent alphaTest={0.4} side={THREE.DoubleSide} color="#ffffff" />
  );
  return (
    <group position={[0, 0, z]} rotation={[0, dir > 0 ? 0 : Math.PI, 0]}>
      {/* local +z points out of the pitch */}
      {[-w / 2, w / 2].map((x) => (
        <ToonMesh key={x} color="#ffffff" outline={0.04} position={[x, h / 2, 0]}>
          <cylinderGeometry args={[post, post, h, 10]} />
        </ToonMesh>
      ))}
      <ToonMesh color="#ffffff" outline={0.04} position={[0, h, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[post, post, w + post * 2, 10]} />
      </ToonMesh>
      <mesh position={[0, h / 2, d]}>
        <planeGeometry args={[w, h]} />
        {netMat(nets.back)}
      </mesh>
      <mesh position={[0, h, d / 2]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[w, d]} />
        {netMat(nets.top)}
      </mesh>
      {[-w / 2, w / 2].map((x) => (
        <mesh key={x} position={[x, h / 2, d / 2]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[d, h]} />
          {netMat(nets.side)}
        </mesh>
      ))}
    </group>
  );
}

function CornerFlag({ position }) {
  return (
    <group position={position}>
      <ToonMesh color="#ffffff" outline={0.03} position={[0, 0.9, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 1.8, 6]} />
      </ToonMesh>
      <mesh position={[0.3, 1.55, 0]} castShadow>
        <shapeGeometry
          args={[new THREE.Shape([new THREE.Vector2(-0.3, 0.25), new THREE.Vector2(0.35, 0), new THREE.Vector2(-0.3, -0.25)])]}
        />
        <Toon color={COLORS.orange} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

export default function Stadium() {
  const shadowTarget = useMemo(() => new THREE.Object3D(), []);
  const sunLight = SUN_DIR.clone().setY(0.55).normalize().multiplyScalar(60);
  const hw = PITCH.width / 2;
  const hl = PITCH.length / 2;
  return (
    <>
      <fog attach="fog" args={["#ffcfae", 90, 260]} />
      <Sky />
      <Sun />
      <hemisphereLight args={["#bfe3ff", "#6a8f4e", 1.1]} />
      <primitive object={shadowTarget} position={[0, 0, 0]} />
      <directionalLight
        position={sunLight.toArray()}
        target={shadowTarget}
        intensity={2.4}
        color="#ffe2bd"
        castShadow
        shadow-mapSize={[SHADOW_SIZE, SHADOW_SIZE]}
        shadow-bias={-0.0006}
        shadow-camera-left={-55}
        shadow-camera-right={55}
        shadow-camera-top={60}
        shadow-camera-bottom={-60}
        shadow-camera-near={1}
        shadow-camera-far={140}
      />
      <Pitch />
      <Stands />
      {[
        [-hw - 9, 0, -hl - 9],
        [hw + 9, 0, -hl - 9],
        [-hw - 9, 0, hl + 9],
        [hw + 9, 0, hl + 9],
      ].map((p) => (
        <Floodlight key={p.join()} position={p} />
      ))}
      <Goal z={-hl} dir={-1} />
      <Goal z={hl} dir={1} />
      {[
        [-hw, 0, -hl],
        [hw, 0, -hl],
        [-hw, 0, hl],
        [hw, 0, hl],
      ].map((p) => (
        <CornerFlag key={p.join()} position={p} />
      ))}
    </>
  );
}
