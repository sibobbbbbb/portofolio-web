/* eslint-disable react/prop-types */
import { useState } from "react";
import { motion } from "framer-motion";
import { BENCH, LINEUP } from "../constants";
import ProjectModal from "./ProjectModal";
import SectionTitle from "./SectionTitle";

const LINE_COLORS = { FW: "#ff8a3d", MF: "#7cc4ff", DF: "#ffd27a", GK: "#ff7aa2" };

// One starter: a round photo token with the shirt number, like a TV line-up graphic
function PlayerToken({ player, index, onSelect }) {
  const { project } = player;
  return (
    <motion.button
      type="button"
      onClick={() => onSelect(project)}
      initial={{ opacity: 0, y: 18, scale: 0.8 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", damping: 12, stiffness: 180, delay: index * 0.06 }}
      viewport={{ once: true }}
      className="group flex w-[4.6rem] flex-col items-center gap-1 sm:w-32 lg:w-40"
      title={project.title}
      aria-label={`${player.pos} number ${player.number}: ${project.title}`}
    >
      <span className="relative block">
        <span className="block h-14 w-14 overflow-hidden rounded-full border-[3px] border-[#111] bg-white shadow-[3px_3px_0_#111] transition-transform duration-200 group-hover:-translate-y-1 group-hover:-rotate-3 sm:h-24 sm:w-24 lg:h-28 lg:w-28">
          <img src={project.image} alt={project.alt || project.title} className="h-full w-full object-cover" loading="lazy" />
        </span>
        <span
          className="manga-display absolute -right-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#111] text-sm text-[#111] sm:h-9 sm:w-9 sm:text-lg"
          style={{ background: LINE_COLORS[player.line] }}
        >
          {player.number}
        </span>
      </span>
      <span className="mt-0.5 border-2 border-[#111] bg-[#fffaf0] px-1 text-[9px] font-extrabold uppercase leading-tight tracking-wide text-[#111] shadow-[2px_2px_0_#111] sm:px-2 sm:py-0.5 sm:text-xs">
        <span className="text-[#d9601a]">{player.pos}</span> {player.short}
      </span>
    </motion.button>
  );
}

// Pitch markings drawn in SVG so they scale with the panel
const PitchLines = () => (
  <svg viewBox="0 0 100 140" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
    <g fill="none" stroke="rgba(255,255,255,0.75)" strokeWidth="0.6" vectorEffect="non-scaling-stroke">
      <rect x="3" y="3" width="94" height="134" />
      <line x1="3" y1="70" x2="97" y2="70" />
      <circle cx="50" cy="70" r="11" />
      <rect x="25" y="3" width="50" height="19" />
      <rect x="38" y="3" width="24" height="7" />
      <rect x="25" y="118" width="50" height="19" />
      <rect x="38" y="130" width="24" height="7" />
    </g>
  </svg>
);

const Projects = () => {
  const [selected, setSelected] = useState(null);
  let order = 0;

  return (
    <div className="pb-10">
      <SectionTitle
        tag="02 · The Starting XI"
        title="Projects"
        subtitle="A 4-3-3 where every line is one kind of work. Tap a player for the full breakdown."
      />

      <div className="mx-auto flex max-w-6xl flex-col gap-6 lg:flex-row lg:items-start">
        {/* THE PITCH */}
        <div className="manga-panel relative flex-1 overflow-hidden p-0">
          <div className="pitch-vertical relative px-1 py-5 sm:px-6 sm:py-8">
            <PitchLines />
            <div className="relative flex flex-col gap-5 sm:gap-9">
              {LINEUP.map((line) => (
                <div key={line.key}>
                  <div className="mb-2 flex justify-center sm:mb-3">
                    <span
                      className="manga-display -rotate-1 border-2 border-[#111] px-2 text-xs tracking-wider text-[#111] shadow-[2px_2px_0_#111] sm:text-sm"
                      style={{ background: LINE_COLORS[line.key] }}
                    >
                      {line.name} · {line.role}
                    </span>
                  </div>
                  <div className="flex items-start justify-around">
                    {line.players.map((player) => (
                      <PlayerToken key={player.title} player={player} index={order++} onSelect={setSelected} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* TEAM SHEET */}
        <div className="manga-panel p-4 sm:p-6 lg:w-80" style={{ transform: "rotate(0.6deg)" }}>
          <h3 className="manga-display text-2xl leading-none">Team sheet</h3>
          <p className="mt-1 text-xs text-[#555]">Formation 4-3-3 · attacking upwards</p>
          <ul className="mt-4 space-y-3">
            {LINEUP.map((line) => (
              <li key={line.key} className="border-l-4 pl-3" style={{ borderColor: LINE_COLORS[line.key] }}>
                <p className="manga-display text-lg leading-none tracking-wide">
                  {line.name} <span className="text-sm text-[#3fae49]">{line.role}</span>
                </p>
                <p className="mt-0.5 text-xs text-[#444]">{line.note}</p>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {line.players.map((p) => (
                    <button
                      key={p.title}
                      type="button"
                      onClick={() => setSelected(p.project)}
                      className="border border-[#111] bg-white px-1.5 text-[11px] font-semibold transition hover:bg-[#ff8a3d]"
                    >
                      #{p.number} {p.short}
                    </button>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* THE BENCH */}
      <div className="mx-auto mt-10 max-w-6xl">
        <div className="mb-3 flex items-baseline justify-between gap-3">
          <h3 className="manga-display text-2xl sm:text-3xl">The bench</h3>
          <span className="text-xs font-bold uppercase tracking-widest text-[#d9601a]">{BENCH.length} subs ready · swipe →</span>
        </div>
        <div className="manga-scroll -mx-5 flex snap-x gap-3 overflow-x-auto px-5 pb-4 pt-1 sm:mx-0 sm:gap-4 sm:px-1">
          {BENCH.map((project, i) => (
            <button
              key={project.title}
              type="button"
              onClick={() => setSelected(project)}
              className="manga-card group flex w-40 flex-shrink-0 snap-start flex-col overflow-hidden text-left sm:w-48"
            >
              <span className="relative block h-24 w-full overflow-hidden border-b-[3px] border-[#111] bg-white sm:h-28">
                <img src={project.image} alt={project.alt || project.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" />
                <span className="manga-display absolute left-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#111] bg-[#fffaf0] text-sm">
                  {15 + i}
                </span>
              </span>
              <span className="flex flex-1 flex-col p-2.5">
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#3fae49]">{project.category}</span>
                <span className="line-clamp-2 text-sm font-extrabold leading-snug text-[#111]">{project.title}</span>
              </span>
            </button>
          ))}
        </div>
      </div>

      <ProjectModal project={selected} onClose={() => setSelected(null)} />
    </div>
  );
};

export default Projects;
