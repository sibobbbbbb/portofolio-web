import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useScroll } from "@react-three/drei";
import * as THREE from "three";
import { CAMERA_KEYS, PAGES } from "../worldConfig";
import { makePath, sampleAt } from "../path";

// Moves the camera along the keyframed path as the user scrolls
export default function CameraRig() {
  const scroll = useScroll();
  const posCurve = useMemo(() => makePath(CAMERA_KEYS, "pos"), []);
  const lookCurve = useMemo(() => makePath(CAMERA_KEYS, "look"), []);
  const look = useRef(new THREE.Vector3(...CAMERA_KEYS[0].look));
  const targetPos = useMemo(() => new THREE.Vector3(), []);
  const targetLook = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const page = scroll.offset * (PAGES - 1);
    sampleAt(CAMERA_KEYS, posCurve, page, targetPos);
    sampleAt(CAMERA_KEYS, lookCurve, page, targetLook);

    // Small parallax from the pointer
    targetPos.x += state.pointer.x * 0.4;
    targetPos.y += state.pointer.y * 0.2;

    const k = 1 - Math.exp(-delta * 5);
    state.camera.position.lerp(targetPos, k);
    look.current.lerp(targetLook, k);
    state.camera.lookAt(look.current);
  });

  return null;
}
