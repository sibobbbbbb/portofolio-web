import Navbar from "./components/Navbar";
import Profile from "./components/Profile";
import Experience from "./components/Experience";
import Projects from "./components/Projects";
import TechStack from "./components/TechStack";
import Contact from "./components/Contact";
import FinaleStrip from "./components/FinaleStrip";
import SectionTitle from "./components/SectionTitle";
import { lazy, Suspense } from "react";
import useViewMode from "./hooks/useViewMode";
import SoundToggle from "./components/SoundToggle";
import { MUSIC_CREDIT } from "./audio/sound";

const World = lazy(() => import("./world/World"));

const Booting = () => (
  <div className="fixed inset-0 flex items-center justify-center bg-[#111] text-sm font-bold uppercase tracking-[0.3em] text-[#ff8a3d]">
    warming up...
  </div>
);

export default function App() {
  const { mode, capable, choose } = useViewMode();

  if (mode === "3d") {
    return (
      <Suspense fallback={<Booting />}>
        <World onSwitch2D={() => choose("2d")} />
      </Suspense>
    );
  }

  return (
    <div className="relative overflow-x-hidden text-[#111] antialiased scrollbar-hide">
      <div className="page-2d fixed inset-0 -z-10" />
      <div className="sunset-top pointer-events-none absolute inset-x-0 top-0 -z-10 h-[115vh]" />
      <SoundToggle className="fixed bottom-5 left-5 z-40" />
      {capable && (
        <button
          onClick={() => choose("3d")}
          className="manga-display fixed bottom-5 right-5 z-40 flex items-center gap-2 border-[3px] border-[#111] bg-[#ff8a3d] px-4 py-2 text-lg tracking-wider text-[#111] shadow-[4px_4px_0_#111] transition hover:-translate-y-0.5 hover:-rotate-2"
        >
          <span aria-hidden="true">⚽</span> enter 3D world
        </button>
      )}
      <div className="container mx-auto px-5 sm:px-8">
        <Navbar />
        <section id="profile">
          <Profile />
        </section>
        <section id="experience">
          <Experience />
        </section>
        <section id="projects">
          <Projects />
        </section>
        <section id="techstack">
          <TechStack />
        </section>
        <section id="finale">
          <FinaleStrip />
        </section>
        <section id="contact" className="pb-24">
          <SectionTitle tag="05 · Final Whistle" title="Post-match interview" subtitle="Got a question for the player? The mic is yours." />
          <Contact />
          <p className="mt-10 text-center text-[11px] text-[#777]">{MUSIC_CREDIT}</p>
        </section>
      </div>
    </div>
  );
}
