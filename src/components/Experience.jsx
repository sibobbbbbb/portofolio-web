import { EXPERIENCES } from "../constants";
import { useState } from "react";
import { motion } from "framer-motion";
import SectionTitle from "./SectionTitle";

const Experience = () => {
  const [open, setOpen] = useState({});
  return (
    <div className="pb-10">
      <SectionTitle
        tag="01 · The Season"
        title="Experience"
        subtitle="One match per club, most recent first."
      />
      <div className="relative mx-auto max-w-4xl">
        {/* touchline */}
        <div className="absolute bottom-0 left-5 top-0 hidden w-1 bg-[#111] sm:block" />

        {EXPERIENCES.map((experience, index) => {
          const live = experience.period.includes("Present");
          return (
            <motion.div
              key={experience.company}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: index * 0.05 }}
              viewport={{ once: true }}
              className="relative mb-6 sm:mb-10 sm:pl-16"
            >
              {/* match day ball */}
              <div className="manga-display absolute left-0 top-4 hidden h-11 w-11 items-center justify-center rounded-full border-[3px] border-[#111] bg-[#fffaf0] text-lg text-[#111] shadow-[2px_2px_0_#111] sm:flex">
                {index + 1}
              </div>

              <div
                className={`manga-panel p-4 transition-transform duration-200 hover:-translate-y-1 sm:p-6 ${
                  index % 2 ? "hover:rotate-[0.6deg]" : "hover:-rotate-[0.6deg]"
                }`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="manga-display -rotate-2 bg-[#111] px-2 py-0.5 text-sm tracking-[0.12em] text-[#ff8a3d]">
                    MD{index + 1}
                  </span>
                  <span
                    className={`border-2 border-[#111] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-widest ${
                      live ? "bg-[#ff3b3b] text-white" : "bg-[#fffaf0] text-[#111]"
                    }`}
                  >
                    {live ? "Live" : "FT"}
                  </span>
                  <span className="text-xs font-bold text-[#555]">{experience.period}</span>
                </div>
                <div className="mt-2 flex flex-col gap-0.5 sm:mt-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                  <h3 className="text-lg font-extrabold sm:text-xl text-[#111]">{experience.role}</h3>
                  <span className="text-sm font-bold text-[#d9601a] sm:text-right">{experience.company}</span>
                </div>
                {experience.team && (
                  <p className="mt-0.5 text-xs font-bold uppercase tracking-wider text-[#3fae49]">{experience.team}</p>
                )}
                <ul
                  className={`mt-2 space-y-1.5 text-left text-[13px] leading-relaxed text-[#2a2a2a] sm:mt-3 sm:text-sm ${
                    open[index] ? "" : "max-h-28 overflow-hidden sm:max-h-none"
                  }`}
                >
                  {experience.points.map((point) => (
                    <li key={point} className="relative pl-4">
                      <span className="absolute left-0 top-[0.55em] h-2 w-2 rounded-full border-2 border-[#111] bg-[#ff8a3d]" />
                      {point}
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => setOpen((o) => ({ ...o, [index]: !o[index] }))}
                  className="mt-2 text-xs font-extrabold uppercase tracking-widest text-[#d9601a] sm:hidden"
                >
                  {open[index] ? "Show less" : "Read more"}
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default Experience;
