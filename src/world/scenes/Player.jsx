import { forwardRef } from "react";
import { COLORS } from "../worldConfig";
import { ToonMesh } from "../toon";

// Simple faceless player figure (about 1.8 units tall), facing local +z.
// `kickLeg` receives a ref to the left leg pivot so it can be animated.
const Player = forwardRef(function Player({ kit = COLORS.kit, outline = 0.035, ...props }, kickLeg) {
  const leg = () => (
    <ToonMesh color={COLORS.shorts} outline={outline} position={[0, -0.36, 0]}>
      <capsuleGeometry args={[0.11, 0.5, 4, 8]} />
    </ToonMesh>
  );
  return (
    <group {...props}>
      {/* legs hang from hip pivots */}
      <group position={[-0.14, 0.82, 0]}>{leg()}</group>
      <group ref={kickLeg} position={[0.14, 0.82, 0]}>
        {leg()}
      </group>
      <ToonMesh color={kit} outline={outline} position={[0, 1.15, 0]}>
        <capsuleGeometry args={[0.26, 0.42, 4, 10]} />
      </ToonMesh>
      {[-1, 1].map((s) => (
        <ToonMesh key={s} color={kit} outline={outline} position={[s * 0.36, 1.12, 0]} rotation={[0, 0, s * 0.18]}>
          <capsuleGeometry args={[0.085, 0.42, 4, 8]} />
        </ToonMesh>
      ))}
      <ToonMesh color={COLORS.skin} outline={outline} position={[0, 1.66, 0]}>
        <sphereGeometry args={[0.2, 16, 12]} />
      </ToonMesh>
      {/* spiky-ish hair cap */}
      <ToonMesh color="#2b2118" outline={outline} position={[0, 1.74, -0.03]} scale={[1.08, 0.75, 1.1]}>
        <sphereGeometry args={[0.2, 12, 8, 0, Math.PI * 2, 0, Math.PI / 1.8]} />
      </ToonMesh>
    </group>
  );
});

export default Player;
