import { useMemo, useState } from "react";
import { Text, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { PROJECTS } from "../../constants";
import { COLORS, SCREENS } from "../worldConfig";
import { FONT_DISPLAY } from "../fonts";
import { canvasTexture } from "../textures";
import { ToonMesh } from "../toon";

const SW = 8.4; // screen width
const SH = 4.7; // screen height
const COLS = [-9.4, 0, 9.4];
const ROWS = [17.2, 10.9];

// Manga style title card for projects whose image can't be used as a texture (e.g. SVG logos)
function makeTitleTexture(title, subtitle) {
  return canvasTexture(1024, 574, (ctx, w, h) => {
    ctx.fillStyle = COLORS.paper;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "rgba(255,138,61,0.35)";
    for (let y = 0; y < h; y += 18) {
      for (let x = (y / 18) % 2 ? 9 : 0; x < w; x += 18) {
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 14;
    ctx.strokeRect(20, 20, w - 40, h - 40);
    ctx.fillStyle = COLORS.ink;
    ctx.textAlign = "center";
    ctx.font = "italic 900 150px Inter, sans-serif";
    ctx.fillText(title, w / 2, h / 2 + 30);
    ctx.font = "600 44px Inter, sans-serif";
    ctx.fillText(subtitle, w / 2, h / 2 + 110);
  });
}

const isRaster = (src) => !/\.svg(\?|$)/i.test(src) && !src.startsWith("data:image/svg");

function Screen({ item, texture, position, onSelect }) {
  const [hovered, setHovered] = useState(false);
  const handlers = {
    onPointerOver: (e) => {
      e.stopPropagation();
      setHovered(true);
      document.body.style.cursor = "pointer";
    },
    onPointerOut: () => {
      setHovered(false);
      document.body.style.cursor = "auto";
    },
    onClick: (e) => {
      e.stopPropagation();
      onSelect(item.project);
    },
  };
  return (
    <group position={position}>
      <ToonMesh color={hovered ? COLORS.orange : "#1b1f2b"} outline={0.1} position={[0, 0, -0.25]} {...handlers}>
        <boxGeometry args={[SW + 0.7, SH + 0.7, 0.4]} />
      </ToonMesh>
      <mesh position={[0, 0, 0.0]} {...handlers}>
        <planeGeometry args={[SW, SH]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
      {/* caption strip */}
      <mesh position={[0, -SH / 2 - 0.05, 0.05]}>
        <planeGeometry args={[SW * 0.62, 0.9]} />
        <meshBasicMaterial color={hovered ? COLORS.paper : COLORS.orange} toneMapped={false} />
      </mesh>
      <Text font={FONT_DISPLAY} fontSize={0.7} color={COLORS.ink} position={[0, -SH / 2 - 0.05, 0.1]} anchorX="center">
        {hovered ? "CLICK FOR THE REPLAY" : item.screen.label.toUpperCase()}
      </Text>
    </group>
  );
}

// Jumbotron wall on top of the side stand: one screen per featured project
export default function Jumbotrons({ onSelect }) {
  const items = useMemo(
    () =>
      SCREENS.map((screen) => ({ screen, project: PROJECTS.find((p) => p.title === screen.title) })).filter(
        (i) => i.project
      ),
    []
  );
  const rasterItems = items.filter((i) => isRaster(i.project.image));
  const loaded = useTexture(rasterItems.map((i) => i.project.image));
  const textures = useMemo(() => {
    let k = 0;
    return items.map((i) => {
      if (isRaster(i.project.image)) {
        const t = loaded[k++];
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 4;
        return t;
      }
      return makeTitleTexture(i.screen.label, i.screen.subtitle || "Featured project");
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded]);

  return (
    <group position={[35.6, 0, -1]} rotation={[0, -Math.PI / 2, 0]}>
      {/* the wall and its legs */}
      <ToonMesh color="#e9e2d3" outline={0.12} position={[0, 14, -0.9]}>
        <boxGeometry args={[30, 14.6, 1]} />
      </ToonMesh>
      {[-12, 12].map((x) => (
        <ToonMesh key={x} color="#d9d0bf" outline={0.08} position={[x, 3.5, -0.9]}>
          <boxGeometry args={[1, 7, 1]} />
        </ToonMesh>
      ))}
      <mesh position={[0, 20.6, -0.35]}>
        <planeGeometry args={[12, 1.3]} />
        <meshBasicMaterial color={COLORS.ink} toneMapped={false} />
      </mesh>
      <Text font={FONT_DISPLAY} fontSize={1.0} color={COLORS.sun} position={[0, 20.6, -0.3]} anchorX="center">
        MATCH HIGHLIGHTS
      </Text>
      {items.map((item, i) => (
        <Screen
          key={item.screen.title}
          item={item}
          texture={textures[i]}
          position={[COLS[i % 3], ROWS[Math.floor(i / 3)], 0]}
          onSelect={onSelect}
        />
      ))}
    </group>
  );
}
