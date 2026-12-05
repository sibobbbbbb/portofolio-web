import { Outlines } from "@react-three/drei";
import { toonGradient } from "./textures";
import { COLORS } from "./worldConfig";

export function Toon({ color, ...props }) {
  return <meshToonMaterial color={color} gradientMap={toonGradient()} {...props} />;
}

// Thick black ink line around a mesh (inverted hull)
export function Ink({ thickness = 0.05 }) {
  return <Outlines thickness={thickness} color={COLORS.ink} />;
}

// Mesh with toon material + outline, casting and receiving shadows
export function ToonMesh({ color, outline = 0.05, children, matProps, ...props }) {
  return (
    <mesh castShadow receiveShadow {...props}>
      {children}
      <Toon color={color} {...matProps} />
      {outline > 0 && <Ink thickness={outline} />}
    </mesh>
  );
}
