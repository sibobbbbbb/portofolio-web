import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/*
  Makes a group clickable: pointer cursor on hover, a small "lift" while hovered,
  and the click only counts when the pointer did not travel (so drags elsewhere are not clicks).
  Apply `lift.current` (0..1) in the caller to scale or raise the object.
*/
export default function useHotspot(onClick, { enabled = true, cursor = "pointer" } = {}) {
  const hovered = useRef(false);
  const lift = useRef(0);

  useFrame((_, delta) => {
    lift.current = THREE.MathUtils.lerp(lift.current, hovered.current && enabled ? 1 : 0, 1 - Math.exp(-delta * 12));
  });

  useEffect(() => {
    if (!enabled && hovered.current) {
      hovered.current = false;
      document.body.style.cursor = "";
    }
  }, [enabled]);

  const handlers = useMemo(
    () => ({
      onPointerOver: (e) => {
        if (!enabled) return;
        e.stopPropagation();
        hovered.current = true;
        document.body.style.cursor = cursor;
      },
      onPointerOut: () => {
        if (!hovered.current) return;
        hovered.current = false;
        document.body.style.cursor = "";
      },
      onClick: (e) => {
        if (!enabled || e.delta > 8) return;
        e.stopPropagation();
        onClick?.(e);
      },
    }),
    [enabled, onClick, cursor]
  );

  return { handlers, lift, hovered };
}
