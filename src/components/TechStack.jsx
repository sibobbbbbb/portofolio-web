/* eslint-disable react/prop-types */
import { useState } from "react";
import { motion } from "framer-motion";
import { KIT_BAG } from "../constants";
import SectionTitle from "./SectionTitle";
import GearIcon from "./GearIcon";
import ScoutingNetwork from "./ScoutingNetwork";
import ProjectModal from "./ProjectModal";

// One tool I ship real work with, and where I used it
function MainTool({ item }) {
  const Icon = item.Icon;
  return (
    <li className="flex items-start gap-2.5">
      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md border-2 border-[#111] bg-[#fffaf0]">
        <Icon className="text-lg" style={{ color: item.color }} aria-hidden="true" />
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-extrabold leading-tight text-[#111]">{item.name}</span>
        <span className="block text-[11px] leading-snug text-[#555]">Used in {item.usedAt.join(" · ")}</span>
      </span>
    </li>
  );
}

function GearCard({ item, index }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", damping: 14, stiffness: 160, delay: index * 0.06 }}
      viewport={{ once: true, amount: 0.2 }}
      className="kit-card relative flex flex-col border-[3px] border-[#111] bg-[#fffaf0] p-4 shadow-[4px_4px_0_#111]"
    >
      {/* the tag stitched onto the gear */}
      <div className="flex items-center gap-3">
        <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-[3px] border-[#111]" style={{ background: item.color }}>
          <GearIcon gear={item.gear} color="#fffaf0" className="h-11 w-11" />
        </span>
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#777]">{item.gearName}</p>
          <h3 className="manga-display text-2xl leading-none tracking-wide text-[#111]">{item.area}</h3>
          <p className="mt-1 text-xs font-semibold text-[#555]">{item.note}</p>
        </div>
      </div>

      <ul className="mt-4 space-y-2.5">
        {item.main.map((tool) => (
          <MainTool key={tool.name} item={tool} />
        ))}
      </ul>

      {item.extras.length > 0 && (
        <div className="mt-4 border-t-2 border-dashed border-[#111]/25 pt-3">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#777]">Also in the bag</p>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {item.extras.map((tool) => {
              const Icon = tool.Icon;
              return (
                <li key={tool.name} className="flex items-center gap-1 border-2 border-[#111] bg-white px-1.5 py-0.5 text-[11px] font-bold text-[#111]">
                  <Icon style={{ color: tool.color }} aria-hidden="true" />
                  {tool.name}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </motion.section>
  );
}

const TechStack = () => {
  const [selected, setSelected] = useState(null);
  return (
    <div className="pb-10">
      <SectionTitle
        tag="03 · The Kit Bag"
        title="Tech Stack"
        subtitle="Everything I pack for a match. Each piece of gear holds one area of the stack, with where I actually used it."
      />
      <div className="kit-bag mx-auto max-w-6xl border-[4px] border-[#111] p-3 shadow-[6px_6px_0_#111] sm:p-5">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {KIT_BAG.map((item, i) => (
            <GearCard key={item.key} item={item} index={i} />
          ))}
        </div>
      </div>

      {/* which tool went into which project */}
      <div className="mx-auto mt-8 max-w-6xl">
        <h3 className="manga-display text-2xl tracking-wide text-[#111] sm:text-3xl">Scouting network</h3>
        <p className="mb-3 text-sm text-[#555]">Every tool linked to the projects it was used in. Tap a tool to see its projects, tap a project to open it.</p>
        <ScoutingNetwork onSelect={setSelected} />
      </div>
      <ProjectModal project={selected} onClose={() => setSelected(null)} />
    </div>
  );
};

export default TechStack;
