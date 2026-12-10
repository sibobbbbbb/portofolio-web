import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Loader } from "@react-three/drei";
import { SOCIAL_LINKS } from "../constants";
import ProjectModal from "../components/ProjectModal";
import { GOAL_PAGE, MATCH, OVERHEAD, SFX, STRIKER } from "./worldConfig";
import { spotFromHash } from "./hub";
import { timeline } from "./timeline";
import { sfx } from "../audio/sound";
import SoundToggle from "../components/SoundToggle";
import CameraRig from "./scenes/CameraRig";
import MatchClock from "./scenes/MatchClock";
import Stadium from "./scenes/Stadium";
import Ball from "./scenes/Ball";
import Protagonist from "./scenes/Protagonist";
import OverheadStriker from "./scenes/OverheadStriker";
import GoalBurst from "./scenes/GoalBurst";
import FreeKick from "./scenes/FreeKick";
import LockerRoom from "./locker/LockerRoom";
import HubOverlay, { Dock } from "./HubOverlay";

const clamp01 = (v) => Math.min(Math.max(v, 0), 1);
const FADE_MS = 420;

// Sound cues fired once when the match clock passes them
const CUES = [
  { page: STRIKER.pass.strikeFrom + 0.03, play: () => (sfx("kick"), sfx("whoosh", 0.05, 2.6)) },
  { page: OVERHEAD.contact - 0.008, play: () => sfx("impact") },
  { page: GOAL_PAGE, play: () => (sfx("cheer"), sfx("whistle", 1.6, true)) },
];

// Writes the finale's screen effects into DOM elements without re-rendering React
function DomFx({ barRef, linesRef, impactRef, sfxRefs, fx }) {
  const last = useRef(timeline.page);
  useFrame(() => {
    const page = timeline.page;
    if (page > last.current) {
      CUES.forEach((c) => {
        if (last.current < c.page && page >= c.page) c.play();
      });
    }
    last.current = page;
    if (barRef.current) barRef.current.style.width = `${clamp01((page - MATCH.start) / (MATCH.end - MATCH.start)) * 100}%`;
    // manga impact frame: the picture inverts for a beat when the boot meets the ball
    if (impactRef.current) {
      const o = clamp01(1 - Math.abs(page - OVERHEAD.contact) / 0.035);
      impactRef.current.style.opacity = o.toFixed(3);
      impactRef.current.style.visibility = o > 0 ? "visible" : "hidden";
    }
    // sound effect lettering slams in, holds, then fades
    SFX.forEach((s, i) => {
      const el = sfxRefs.current[i];
      if (!el) return;
      const inn = clamp01((page - s.from) / 0.06);
      const out = clamp01((s.to - page) / 0.08);
      const o = Math.min(inn, out);
      el.style.opacity = o.toFixed(3);
      el.style.visibility = o > 0 ? "visible" : "hidden";
      el.style.transform = `rotate(${s.side === "left" ? -8 : 7}deg) scale(${(2.2 - 1.2 * inn).toFixed(3)})`;
    });
    const lines = linesRef.current;
    if (lines) {
      const o = Math.min(Math.max((fx.current.speed - 7) / 16, 0), 0.85);
      lines.style.opacity = o.toFixed(3);
      if (o > 0) lines.style.transform = `rotate(${(Math.random() - 0.5) * 4}deg) scale(1.15)`;
    }
  });
  return null;
}

function useWide() {
  const query = "(min-width: 1024px)";
  const [wide, setWide] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const m = window.matchMedia(query);
    const on = () => setWide(m.matches);
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);
  return wide;
}

export default function World({ onSwitch2D }) {
  const wide = useWide();
  const [spot, setSpot] = useState(spotFromHash);
  const [fading, setFading] = useState(false);
  const [selected, setSelected] = useState(null);
  const [gear, setGear] = useState(0);
  const [club, setClub] = useState(0);
  const [filter, setFilter] = useState("ALL");
  const [run, setRun] = useState(0);
  const [ended, setEnded] = useState(false);
  // free kick: `reward` is what the panel shows (a hit target's key, or "menu"); `shot` the last near miss
  const [reward, setReward] = useState(null);
  const [shot, setShot] = useState(null);
  const spotRef = useRef(spot);
  const bar = useRef();
  const lines = useRef();
  const impact = useRef();
  const sfxEls = useRef([]);
  const fx = useRef({ speed: 0, page: 0 });

  // Change spot. Going through the tunnel (to or from the pitch) fades to black first.
  const apply = useCallback((next) => {
    const prev = spotRef.current;
    if (next === prev) return;
    const tunnel = (next === "pitch") !== (prev === "pitch");
    spotRef.current = next;
    if (!tunnel) {
      setSpot(next);
      sfx("whoosh", 0, 0.6);
      return;
    }
    setFading(true);
    window.setTimeout(() => {
      setEnded(false);
      setReward(null);
      setShot(null);
      setRun((r) => r + 1);
      setSpot(next);
      if (next === "pitch") sfx("whistle");
      window.setTimeout(() => setFading(false), 120);
    }, FADE_MS);
  }, []);

  // Every spot has its own address (#kitbag, #tactics...), so the back button and shared links work
  const go = useCallback(
    (next) => {
      const url = next === "hub" ? window.location.pathname + window.location.search : `#${next}`;
      window.history.pushState(null, "", url);
      apply(next);
    },
    [apply]
  );

  useEffect(() => {
    const onPop = () => apply(spotFromHash());
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [apply]);

  // Escape walks back to the overview (the project modal handles its own Escape first)
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape" && !selected && spotRef.current !== "hub") go("hub");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, selected]);

  const replay = () => {
    setFading(true);
    window.setTimeout(() => {
      setEnded(false);
      setReward(null);
      setShot(null);
      setRun((r) => r + 1);
      window.setTimeout(() => setFading(false), 120);
    }, FADE_MS);
  };
  const onShot = useCallback((result) => {
    if (result.kind === "target") {
      setShot(null);
      setReward(result.key);
    } else setShot({ kind: result.kind, at: Date.now() });
  }, []);
  const skip = () => {
    timeline.page = MATCH.end - 0.001;
  };

  const pitch = spot === "pitch";
  // where the HTML panel sits, so the camera can frame around it (the hub card on desktop sits low on the left, over the floor)
  const panel = (pitch && !reward) || (spot === "hub" && wide) ? null : wide ? "right" : "bottom";

  return (
    <div className="fixed inset-0 bg-[#1d2433]">
      <Canvas
        flat
        shadows
        dpr={[1, 1.5]}
        camera={{ fov: 50, near: 0.1, far: 900, position: [0, 2.6, 9.6] }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
        onPointerMissed={() => (document.body.style.cursor = "")}
      >
        <Suspense fallback={null}>
          <CameraRig spot={spot} panel={panel} freeKick={ended} />
          <MatchClock playing={pitch} run={run} onEnd={() => setEnded(true)} />
          <group visible={!pitch}>
            <LockerRoom
              spot={spot}
              go={go}
              gear={gear}
              setGear={setGear}
              club={club}
              setClub={setClub}
              filter={filter}
              onSelect={setSelected}
            />
          </group>
          <group visible={pitch}>
            <Stadium />
            <group visible={!ended}>
              <Protagonist mode="pass" />
              <OverheadStriker />
              <Ball fx={fx} />
              <GoalBurst />
            </group>
            <group visible={ended}>
              <FreeKick active={pitch && ended && !reward} onResult={onShot} />
            </group>
          </group>
          <DomFx barRef={bar} linesRef={lines} impactRef={impact} sfxRefs={sfxEls} fx={fx} />
        </Suspense>
      </Canvas>

      {/* manga speed lines, faded in by the ball speed */}
      <div className="pointer-events-none fixed inset-0 z-10 overflow-hidden" hidden={!pitch}>
        <div ref={lines} className="speed-lines absolute -inset-[10%] opacity-0" />
      </div>

      {/* manga impact frame and sound effects for the finale */}
      <div ref={impact} className="impact-frame pointer-events-none fixed inset-0 z-10" style={{ opacity: 0, visibility: "hidden" }} />
      <div className="pointer-events-none fixed inset-0 z-10 overflow-hidden">
        {SFX.map((s, i) => (
          <span
            key={s.text}
            ref={(el) => (sfxEls.current[i] = el)}
            className={`sfx-text absolute ${s.side === "left" ? "left-[8%] top-[18%]" : "right-[7%] top-[14%]"}`}
            style={{ opacity: 0, visibility: "hidden" }}
          >
            {s.text}
          </span>
        ))}
      </div>

      {/* HEADER */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-30">
        <div className="h-2 w-full border-b-2 border-[#111] bg-[#fffaf0]" hidden={!pitch}>
          <div ref={bar} className="h-full w-0 bg-[#ff8a3d]" />
        </div>
        <div className="flex items-center justify-between gap-2 px-3 py-3 sm:px-6 lg:px-10 lg:py-4 xl:px-24">
          <button
            onClick={() => go("hub")}
            className="manga-display pointer-events-auto -rotate-2 border-2 border-[#111] bg-[#fffaf0] px-3 py-1 text-lg text-[#111] shadow-[3px_3px_0_#111] sm:text-xl"
            aria-label="Back to the dressing room"
          >
            FARHAN <span className="text-[#ff8a3d]">FC</span>
          </button>
          <div className="pointer-events-auto flex items-center gap-2 text-lg sm:gap-3">
            {SOCIAL_LINKS.map(({ Icon, href, label }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="hidden h-9 w-9 items-center justify-center rounded-full border-2 border-[#111] bg-[#fffaf0] text-[#111] shadow-[2px_2px_0_#111] transition hover:-translate-y-0.5 hover:bg-[#ff8a3d] sm:flex"
              >
                <Icon />
              </a>
            ))}
            <SoundToggle className="sm:ml-2" />
            <button
              onClick={onSwitch2D}
              className="border-2 border-[#111] bg-[#111] px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-[#fffaf0] shadow-[2px_2px_0_#ff8a3d] transition hover:bg-[#ff8a3d] hover:text-[#111] sm:ml-2"
            >
              2D view
            </button>
          </div>
        </div>
      </header>

      <HubOverlay
        spot={spot}
        go={go}
        wide={wide}
        gear={gear}
        setGear={setGear}
        club={club}
        setClub={setClub}
        filter={filter}
        setFilter={setFilter}
        onSelect={setSelected}
        ended={ended}
        onReplay={replay}
        onSkip={skip}
        reward={reward}
        setReward={(r) => {
          setShot(null);
          setReward(r);
        }}
        shot={shot}
      />
      <Dock spot={spot} go={go} wide={wide} />

      {/* the tunnel: a quick fade to black between the dressing room and the pitch */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center bg-[#111] transition-opacity"
        style={{ opacity: fading ? 1 : 0, transitionDuration: `${FADE_MS}ms` }}
      >
        <span className="manga-display text-3xl tracking-[0.2em] text-[#ff8a3d]">{spot === "pitch" ? "BACK INSIDE..." : "WALKING OUT..."}</span>
      </div>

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
