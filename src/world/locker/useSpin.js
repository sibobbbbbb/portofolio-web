import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";

const TAU = Math.PI * 2;

/*
  Drag to spin an object around its vertical axis (mouse or touch), with a little momentum.
  After a moment without input it eases back to `rest`, so it always ends up facing the camera.
  Returns pointer handlers for the mesh and a ref whose `.angle` the caller applies.
*/
export default function useSpin({ enabled = true, rest = 0, idleSpin = 0 } = {}) {
  const st = useRef({ drag: false, x: 0, v: 0, angle: rest, idle: 0 });

  useFrame((_, delta) => {
    const s = st.current;
    if (s.drag) return;
    s.idle += delta;
    s.angle += s.v;
    s.v *= Math.pow(0.04, delta); // momentum dies out in about a second
    if (s.idle > 1.6 && Math.abs(s.v) < 0.002) {
      if (idleSpin) s.angle += idleSpin * delta;
      else {
        // ease back to the nearest turn of `rest`
        const target = rest + Math.round((s.angle - rest) / TAU) * TAU;
        s.angle += (target - s.angle) * (1 - Math.exp(-delta * 3));
      }
    }
  });

  const handlers = useMemo(
    () => ({
      onPointerDown: (e) => {
        if (!enabled) return;
        e.stopPropagation();
        e.target.setPointerCapture?.(e.pointerId);
        Object.assign(st.current, { drag: true, x: e.clientX, v: 0, idle: 0, moved: 0 });
      },
      onPointerMove: (e) => {
        const s = st.current;
        if (!s.drag) return;
        const dx = e.clientX - s.x;
        s.x = e.clientX;
        s.v = dx * 0.012;
        s.angle += s.v;
        s.moved += Math.abs(dx);
      },
      onPointerUp: (e) => {
        st.current.drag = false;
        st.current.idle = 0;
        e.target.releasePointerCapture?.(e.pointerId);
      },
    }),
    [enabled]
  );

  return { handlers, state: st };
}
