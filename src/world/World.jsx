import { Suspense, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Loader, Scroll, ScrollControls, useScroll } from "@react-three/drei";
import { SOCIAL_LINKS } from "../constants";
import ProjectModal from "../components/ProjectModal";
import { PAGES } from "./worldConfig";
import CameraRig from "./scenes/CameraRig";
import Stadium from "./scenes/Stadium";
import Ball from "./scenes/Ball";
import Formation from "./scenes/Formation";
import Protagonist from "./scenes/Protagonist";
import Scoreboard from "./scenes/Scoreboard";
import Jumbotrons from "./scenes/Jumbotrons";
import GoalBurst from "./scenes/GoalBurst";
import Overlay from "./Overlay";

// Writes scroll progress and ball speed into DOM elements without re-rendering React
function DomFx({ barRef, linesRef, fx }) {
  const scroll = useScroll();
  useFrame(() => {
    if (barRef.current) barRef.current.style.width = `${scroll.offset * 100}%`;
    const lines = linesRef.current;
    if (lines) {
      const o = Math.min(Math.max((fx.current.speed - 7) / 16, 0), 0.85);
      lines.style.opacity = o.toFixed(3);
      if (o > 0) lines.style.transform = `rotate(${(Math.random() - 0.5) * 4}deg) scale(1.15)`;
    }
  });
  return null;
}

export default function World({ onSwitch2D }) {
  const [selected, setSelected] = useState(null);
  const bar = useRef();
  const lines = useRef();
  const fx = useRef({ speed: 0, page: 0 });

  return (
    <div className="fixed inset-0 bg-[#ffcfae]">
      <Canvas
        flat
        shadows
        dpr={[1, 1.5]}
        camera={{ fov: 50, near: 0.1, far: 900, position: [3.2, 1.4, 1.6] }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
      >
        <Suspense fallback={null}>
          <ScrollControls pages={PAGES} damping={0.2}>
            <CameraRig />
            <Stadium />
            <Protagonist mode="kickoff" />
            <Protagonist mode="final" />
            <Ball fx={fx} />
            <Formation />
            <Scoreboard />
            <Jumbotrons onSelect={setSelected} />
            <GoalBurst />
            <DomFx barRef={bar} linesRef={lines} fx={fx} />
            <Scroll html style={{ width: "100%" }}>
              <Overlay onSelect={setSelected} onSwitch2D={onSwitch2D} />
            </Scroll>
          </ScrollControls>
        </Suspense>
      </Canvas>

      {/* manga speed lines, faded in by the ball speed */}
      <div className="pointer-events-none fixed inset-0 z-10 overflow-hidden">
        <div ref={lines} className="speed-lines absolute -inset-[10%] opacity-0" />
      </div>

      {/* HEADER */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-20">
        <div className="h-2 w-full border-b-2 border-[#111] bg-[#fffaf0]">
          <div ref={bar} className="h-full w-0 bg-[#ff8a3d]" />
        </div>
        <div className="flex items-center justify-between px-10 py-4 xl:px-24">
          <a
            href="/"
            className="manga-display pointer-events-auto -rotate-2 border-2 border-[#111] bg-[#fffaf0] px-3 py-1 text-xl text-[#111] shadow-[3px_3px_0_#111]"
          >
            FARHAN <span className="text-[#ff8a3d]">FC</span>
          </a>
          <div className="pointer-events-auto flex items-center gap-3 text-lg">
            {SOCIAL_LINKS.map(({ Icon, href, label }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#111] bg-[#fffaf0] text-[#111] shadow-[2px_2px_0_#111] transition hover:-translate-y-0.5 hover:bg-[#ff8a3d]"
              >
                <Icon />
              </a>
            ))}
            <button
              onClick={onSwitch2D}
              className="ml-2 border-2 border-[#111] bg-[#111] px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-[#fffaf0] shadow-[2px_2px_0_#ff8a3d] transition hover:bg-[#ff8a3d] hover:text-[#111]"
            >
              2D view
            </button>
          </div>
        </div>
      </header>

      <ProjectModal project={selected} onClose={() => setSelected(null)} />
      <Loader
        containerStyles={{ background: "#111" }}
        barStyles={{ background: "#ff8a3d" }}
        dataStyles={{ fontFamily: "Bangers, sans-serif", fontSize: "18px", letterSpacing: "0.08em" }}
        dataInterpolation={(p) => `warming up ${p.toFixed(0)}%`}
      />
    </div>
  );
}
