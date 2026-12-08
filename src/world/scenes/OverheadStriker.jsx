import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useScroll } from "@react-three/drei";
import * as THREE from "three";
import { GOAL_PAGE, OVERHEAD as O, PAGES } from "../worldConfig";
import { celebrate, idle, overhead, rest } from "../poses";
import { finale } from "../finale";
import Player from "./Player";

const smooth = THREE.MathUtils.smoothstep;
const lerp = THREE.MathUtils.lerp;
const HIP = 0.95; // hip height of the rig

/*
  The No. 10 finishes the move: back to goal, he waits for the spinning pass,
  jumps, flips over the ball and volleys it overhead into the top corner, then celebrates.
*/
export default function OverheadStriker() {
  const rig = useRef();
  const scroll = useScroll();
  const turn = useRef(O.rotation);
  const footLocal = useMemo(() => new THREE.Vector3(0, -0.44, 0.08), []);

  useFrame((state, delta) => {
    const r = rig.current;
    if (!r?.root) return;
    const page = scroll.offset * (PAGES - 1);
    const t = state.clock.elapsedTime + 2.3;
    rest(r);

    const load = smooth(page, O.crouchFrom, O.takeOff);
    const flip = smooth(page, O.takeOff, O.contact);
    const strike = smooth(page, O.contact - 0.07, O.contact);
    const fall = smooth(page, O.contact + 0.02, O.land);
    const up = smooth(page, O.standUp, O.standDone);

    // body angle: lean back past horizontal over the ball, land flat on the back, then stand up
    const theta = lerp(lerp(lerp(0, -2.25, flip), -Math.PI / 2, fall), 0, up);
    // hip height: a jump that peaks just before contact, then down to the grass
    const jump = Math.sin(flip * Math.PI * 0.62) * 1.15;
    const hipY = lerp(lerp(HIP - 0.25 * load * (1 - flip) + jump, 0.24, fall), HIP, up);
    // rotate the body around the hips instead of the feet
    r.root.rotation.x = theta;
    r.root.position.y = hipY - HIP * Math.cos(theta);
    r.root.position.z = -HIP * Math.sin(theta) - 0.4 * fall * (1 - up);

    if (load === 0) idle(r, t, 1);
    overhead(r, load, flip, strike, fall * (1 - up));

    let face = load > 0.2 && fall < 0.5 ? "shout" : "focus";
    let targetTurn = O.rotation;
    const party = smooth(page, GOAL_PAGE + 0.18, GOAL_PAGE + 0.3);
    if (party > 0) {
      celebrate(r, t, party);
      targetTurn = O.celebrateRotation;
      face = "happy";
    }
    turn.current = lerp(turn.current, targetTurn, 1 - Math.exp(-delta * 6));
    r.root.parent.rotation.y = turn.current;
    r.setExpression(face);

    // share the boot position so the ball meets it exactly at contact
    r.root.updateWorldMatrix(true, true);
    r.shinR.localToWorld(finale.foot.copy(footLocal));
    const d = page - O.contact;
    finale.stick = THREE.MathUtils.clamp(1 - Math.abs(d) / (d < 0 ? 0.06 : 0.025), 0, 1);
  });

  return (
    <group position={O.position}>
      <Player ref={rig} captain number={10} expression="focus" iris="#6b3a1c" />
    </group>
  );
}
