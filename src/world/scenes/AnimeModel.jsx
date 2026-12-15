import { forwardRef, useImperativeHandle, useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import * as THREE from "three";
import { canvasTexture } from "../textures";

/*
  The generated No. 10 (a skinned glTF in T-pose), driven as a puppet by the procedural Player rig.
  Every frame `sync(rig)` copies each rig joint's orientation onto the matching bone, so all the
  existing poses (run, kick, overhead kick, celebrate) keep working on the new body.
  Bone names in the file match the rig joints: hips, torso, head, armL/R, foreL/R, thighL/R, shinL/R.
*/

export const MODEL_URL = "/models/no10.glb";
const SCALE = 1.12; // 1.8 m model -> about 2 units, like the rig
const RIG_HIP = 0.95; // hip height of the procedural rig

const JOINTS = ["hips", "torso", "head", "armL", "foreL", "armR", "foreR", "thighL", "shinL", "thighR", "shinR"];
const PARENT = { torso: "hips", head: "torso", armL: "torso", foreL: "armL", armR: "torso", foreR: "armR", thighL: "hips", shinL: "thighL", thighR: "hips", shinR: "thighR" };

// The rig's arms hang down at rest; the model's arms point sideways (T-pose). T turns "down" into the model's rest direction.
const Z = new THREE.Vector3(0, 0, 1);
const REST_TURN = {
  armL: new THREE.Quaternion().setFromAxisAngle(Z, Math.PI / 2),
  foreL: new THREE.Quaternion().setFromAxisAngle(Z, Math.PI / 2),
  armR: new THREE.Quaternion().setFromAxisAngle(Z, -Math.PI / 2),
  foreR: new THREE.Quaternion().setFromAxisAngle(Z, -Math.PI / 2),
};

// Orange patch with a crisp number, stuck on the chest (covers the baked "10" for other numbers)
const patchCache = {};
function numberPatch(n) {
  if (patchCache[n]) return patchCache[n];
  patchCache[n] = canvasTexture(128, 128, (ctx) => {
    ctx.fillStyle = "#f2741c";
    ctx.fillRect(0, 0, 128, 128);
    ctx.font = "900 88px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#f4efe6";
    ctx.fillText(String(n), 64, 70);
  });
  return patchCache[n];
}

const AnimeModel = forwardRef(function AnimeModel({ number = 10 }, ref) {
  const { scene } = useGLTF(MODEL_URL);

  const model = useMemo(() => {
    const root = clone(scene);
    root.scale.setScalar(SCALE);
    root.updateMatrixWorld(true);
    const inv = new THREE.Quaternion();
    root.getWorldQuaternion(inv).invert();
    const bones = {};
    root.traverse((o) => {
      if (o.isBone && JOINTS.includes(o.name)) bones[o.name] = o;
      if (o.isMesh) {
        o.castShadow = true;
        o.frustumCulled = false; // the skinned bounds don't follow the poses
      }
    });
    // rest orientation of every bone, in the model root's space
    const bind = {};
    for (const k of JOINTS) bind[k] = inv.clone().multiply(bones[k].getWorldQuaternion(new THREE.Quaternion()));
    const hipsParentQ = inv.clone().multiply(bones.hips.parent.getWorldQuaternion(new THREE.Quaternion()));
    // where the hips sit at rest, in the container's space (the root is at the container's origin)
    const hipsRest = bones.hips.getWorldPosition(new THREE.Vector3());
    const modelHip = hipsRest.y / SCALE;
    // a marker at the right ankle, for the ball to stick to
    const footR = new THREE.Object3D();
    const shin = bones.shinR;
    const shinLen = 0.31; // knee to ankle in the model (metres, before scaling)
    footR.position.set(0, shinLen, 0.06);
    shin.add(footR);
    return { root, bones, bind, hipsParentQ, hipsRest, modelHip, footR };
  }, [scene]);

  useImperativeHandle(ref, () => {
    const q = new THREE.Quaternion();
    const base = new THREE.Quaternion();
    const want = {};
    for (const k of JOINTS) want[k] = new THREE.Quaternion();
    const hipPos = new THREE.Vector3();
    const target = new THREE.Vector3();
    return {
      footR: model.footR,
      // copy the rig's pose onto the bones (call after the pose functions ran this frame)
      sync(rig) {
        const container = model.root.parent;
        if (!container) return;
        container.updateWorldMatrix(true, true);
        container.getWorldQuaternion(base).invert();
        for (const k of JOINTS) {
          // the rig joint's orientation in the container's space
          rig[k].getWorldQuaternion(q);
          q.premultiply(base);
          if (REST_TURN[k]) q.multiply(REST_TURN[k].clone().invert());
          want[k].copy(q).multiply(model.bind[k]);
        }
        const { bones } = model;
        for (const k of JOINTS) {
          const parent = PARENT[k] ? want[PARENT[k]] : model.hipsParentQ;
          bones[k].quaternion.copy(parent.clone().invert().multiply(want[k]));
        }
        // hips follow the rig's hips: jumps at full height, crouches and lying down scaled to the shorter legs
        rig.hips.getWorldPosition(hipPos);
        container.worldToLocal(hipPos);
        const dy = hipPos.y - RIG_HIP;
        const k = (model.modelHip * SCALE) / RIG_HIP;
        target.set(hipPos.x, dy > 0 ? dy : dy * k, hipPos.z).add(model.hipsRest);
        // container space -> world -> the hips bone's parent space
        container.localToWorld(target);
        bones.hips.parent.updateWorldMatrix(true, false);
        bones.hips.position.copy(bones.hips.parent.worldToLocal(target));
      },
    };
  }, [model]);

  return (
    <group>
      <primitive object={model.root} />
      {number !== 10 && <ChestNumber bone={model.bones.torso} number={number} />}
    </group>
  );
});

// A number patch parented to the chest bone
function ChestNumber({ bone, number }) {
  const mesh = useMemo(() => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(0.17, 0.17),
      new THREE.MeshBasicMaterial({ map: numberPatch(number), toneMapped: false })
    );
    return m;
  }, [number]);
  useMemo(() => {
    // torso bone runs from the waist up; the chest sits about two thirds up, just in front of the shirt
    bone.add(mesh);
    mesh.position.set(0, 0.36, 0.13);
  }, [bone, mesh]);
  return null;
}

useGLTF.preload(MODEL_URL);

export default AnimeModel;
