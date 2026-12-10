import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { CAMERA_KEYS, FREE_KICK } from "../worldConfig";
import { SPOTS } from "../hub";
import { timeline } from "../timeline";
import { makePath, sampleAt } from "../path";

/*
  In the dressing room the camera glides to the chosen spot; on the pitch it follows the finale's keyframes,
  then settles behind the ball for the free kick.
  `panel` says where the HTML panel sits ("right", "bottom" or null): the picture is shifted so
  the subject stays in the free part of the screen. Narrow screens pull the camera back to fit.
*/
export default function CameraRig({ spot, panel, freeKick = false }) {
  const posCurve = useMemo(() => makePath(CAMERA_KEYS, "pos"), []);
  const lookCurve = useMemo(() => makePath(CAMERA_KEYS, "look"), []);
  const look = useRef(new THREE.Vector3(...SPOTS.hub.look));
  const targetPos = useMemo(() => new THREE.Vector3(), []);
  const targetLook = useMemo(() => new THREE.Vector3(), []);
  const offset = useRef({ x: 0, y: 0 });
  const lastPitch = useRef(null);

  useFrame((state, delta) => {
    const { camera, size, pointer } = state;
    const pitch = spot === "pitch";
    const aspect = size.width / size.height;

    if (pitch && freeKick) {
      // behind the ball for the visitor's free kick
      targetPos.set(...FREE_KICK.camera.pos);
      targetLook.set(...FREE_KICK.camera.look);
    } else if (pitch) {
      sampleAt(CAMERA_KEYS, posCurve, timeline.page, targetPos);
      sampleAt(CAMERA_KEYS, lookCurve, timeline.page, targetLook);
    } else {
      targetPos.set(...SPOTS[spot].pos);
      targetLook.set(...SPOTS[spot].look);
      // a little parallax from the pointer in the overview
      if (spot === "hub") {
        targetPos.x += pointer.x * 0.35;
        targetPos.y += pointer.y * 0.15;
      }
    }

    // portrait or narrow: step back along the view line so the subject still fits
    const ref = pitch ? 1.3 : 1.55;
    const fit = THREE.MathUtils.clamp(Math.pow(ref / aspect, 0.85), 1, pitch ? 1.8 : 2.4);
    if (fit > 1) targetPos.sub(targetLook).multiplyScalar(fit).add(targetLook);

    // jumping between the room and the pitch happens behind the tunnel fade: snap instead of gliding
    const snap = lastPitch.current !== pitch;
    lastPitch.current = pitch;
    const k = snap ? 1 : 1 - Math.exp(-delta * (pitch ? 6 : 3.2));
    camera.position.lerp(targetPos, k);
    look.current.lerp(targetLook, k);
    camera.lookAt(look.current);

    // shift the picture away from the panel
    const o = offset.current;
    const wantX = panel === "right" ? Math.min(size.width * 0.2, 240) : 0;
    const wantY = panel === "bottom" ? size.height * 0.2 : 0;
    o.x = THREE.MathUtils.lerp(o.x, wantX, snap ? 1 : 1 - Math.exp(-delta * 5));
    o.y = THREE.MathUtils.lerp(o.y, wantY, snap ? 1 : 1 - Math.exp(-delta * 5));
    if (Math.abs(o.x) + Math.abs(o.y) > 0.5) camera.setViewOffset(size.width, size.height, o.x, o.y, size.width, size.height);
    else if (camera.view?.enabled) camera.clearViewOffset();
  });

  return null;
}
