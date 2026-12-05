import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Billboard, useScroll } from "@react-three/drei";
import * as THREE from "three";
import { COLORS, GOAL_PAGE, PAGES } from "../worldConfig";
import { canvasTexture } from "../textures";

// Manga impact burst with "GOAL!" that pops when the ball hits the net
function makeBurstTexture() {
  return canvasTexture(1024, 768, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    const star = (rOut, rIn, spikes, jitter, fill) => {
      ctx.beginPath();
      for (let i = 0; i < spikes * 2; i++) {
        const a = (i / (spikes * 2)) * Math.PI * 2;
        const r = i % 2 ? rIn : rOut * (1 - jitter * ((i * 37) % 7) / 7);
        ctx.lineTo(cx + Math.cos(a) * r * 1.3, cy + Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.lineWidth = 12;
      ctx.strokeStyle = COLORS.ink;
      ctx.stroke();
    };
    star(370, 250, 18, 0.35, COLORS.orange);
    star(300, 215, 14, 0.3, "#ffd166");
    ctx.save();
    ctx.translate(cx, cy + 10);
    ctx.rotate(-0.12);
    ctx.font = "italic 900 230px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    ctx.lineWidth = 34;
    ctx.strokeStyle = COLORS.ink;
    ctx.strokeText("GOAL!", 0, 0);
    ctx.fillStyle = "#ffffff";
    ctx.fillText("GOAL!", 0, 0);
    ctx.restore();
  });
}

export default function GoalBurst() {
  const ref = useRef();
  const scroll = useScroll();
  const map = useMemo(makeBurstTexture, []);

  useFrame((state) => {
    const page = scroll.offset * (PAGES - 1);
    const t = THREE.MathUtils.clamp((page - GOAL_PAGE) / 0.12, 0, 1);
    // ease out back: overshoot, then settle
    const c = 2.2;
    const s = t === 0 ? 0 : 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
    const wobble = 1 + Math.sin(state.clock.elapsedTime * 6) * 0.025 * t;
    ref.current.scale.setScalar(Math.max(s * wobble, 0.0001));
    ref.current.visible = t > 0;
  });

  return (
    <Billboard ref={ref} position={[-0.6, 4.9, -31]}>
      <mesh>
        <planeGeometry args={[6.4, 4.8]} />
        <meshBasicMaterial map={map} transparent alphaTest={0.05} depthWrite={false} toneMapped={false} />
      </mesh>
    </Billboard>
  );
}
