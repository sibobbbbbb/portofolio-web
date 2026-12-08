/* eslint-disable react/prop-types */
import { useId } from "react";
import { motion } from "framer-motion";
import { TROPHY_CABINET } from "../constants";
import SectionTitle from "./SectionTitle";

// A championship cup drawn in SVG: gold body, two handles, stem and a plinth
function CupShape() {
  const id = useId();
  return (
    <svg viewBox="0 0 120 150" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id={`gold${id}`} x1="0" x2="1">
          <stop offset="0" stopColor="#c98a12" />
          <stop offset="0.35" stopColor="#ffe08a" />
          <stop offset="0.6" stopColor="#ffc93c" />
          <stop offset="1" stopColor="#b97a0c" />
        </linearGradient>
      </defs>
      <g stroke="#111" strokeWidth="4" strokeLinejoin="round">
        {/* handles */}
        <path d="M24 22 C2 22 2 62 34 66" fill="none" strokeWidth="7" />
        <path d="M24 22 C2 22 2 62 34 66" fill="none" stroke={`url(#gold${id})`} strokeWidth="3" />
        <path d="M96 22 C118 22 118 62 86 66" fill="none" strokeWidth="7" />
        <path d="M96 22 C118 22 118 62 86 66" fill="none" stroke={`url(#gold${id})`} strokeWidth="3" />
        {/* bowl */}
        <path d="M20 12 H100 C100 58 86 80 60 84 C34 80 20 58 20 12 Z" fill={`url(#gold${id})`} />
        {/* stem and plinth */}
        <path d="M52 84 H68 L66 104 H54 Z" fill={`url(#gold${id})`} />
        <path d="M38 104 H82 L86 116 H34 Z" fill={`url(#gold${id})`} />
        <rect x="26" y="116" width="68" height="26" rx="2" fill="#3b2416" />
      </g>
      {/* shine */}
      <path d="M32 20 C32 46 38 64 50 74" fill="none" stroke="#fff" strokeOpacity="0.7" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

function Cup({ item, index }) {
  const Icon = item.Icon;
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, rotate: -6 }}
      whileInView={{ opacity: 1, y: 0, rotate: 0 }}
      transition={{ type: "spring", damping: 11, stiffness: 170, delay: index * 0.05 }}
      viewport={{ once: true }}
      className="group relative flex w-[5.2rem] flex-col items-center sm:w-28"
      tabIndex={0}
    >
      <div className="relative h-[5.6rem] w-[4.6rem] transition-transform duration-200 group-hover:-translate-y-1.5 group-hover:rotate-2 group-focus:-translate-y-1.5 sm:h-32 sm:w-[6.5rem]">
        <CupShape />
        {/* the crest on the bowl */}
        <span className="absolute left-1/2 top-[13%] flex h-9 w-9 -translate-x-1/2 items-center justify-center rounded-full border-2 border-[#111] bg-[#fffaf0] sm:h-12 sm:w-12">
          <Icon className="text-xl sm:text-2xl" style={{ color: item.color }} aria-hidden="true" />
        </span>
        <span className="cup-sparkle pointer-events-none absolute right-1 top-0 text-sm text-white opacity-0 group-hover:opacity-100">✦</span>
      </div>
      <span className="mt-1 text-center text-[10px] font-extrabold uppercase leading-tight tracking-wide text-[#fffaf0] sm:text-xs">
        {item.name}
      </span>
      {/* engraving: where this cup was won */}
      <span className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-1 w-44 -translate-x-1/2 border-2 border-[#111] bg-[#fffaf0] p-2 text-center text-[11px] leading-snug text-[#111] opacity-0 shadow-[3px_3px_0_#111] transition-opacity group-hover:opacity-100 group-focus:opacity-100">
        <span className="block font-extrabold uppercase tracking-wider text-[#d9601a]">Won at</span>
        {item.usedAt.join(" · ")}
      </span>
    </motion.div>
  );
}

function Medal({ item }) {
  const Icon = item.Icon;
  return (
    <div className="flex flex-col items-center gap-0.5" title={item.name}>
      <span className="relative flex flex-col items-center">
        <span className="h-3 w-4 bg-[linear-gradient(90deg,#ff3b3b_0_33%,#fffaf0_33%_66%,#7cc4ff_66%)] [clip-path:polygon(0_0,100%_0,75%_100%,25%_100%)]" />
        <span className="-mt-0.5 flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#111] bg-[radial-gradient(circle_at_35%_30%,#fff3c4,#d9a521_70%)] sm:h-10 sm:w-10">
          <Icon className="text-base sm:text-lg" style={{ color: item.color }} aria-hidden="true" />
        </span>
      </span>
      <span className="max-w-[4.5rem] text-center text-[9px] font-bold leading-tight text-[#f3e3cf] sm:text-[10px]">{item.name}</span>
    </div>
  );
}

const TechStack = () => {
  let order = 0;
  return (
    <div className="pb-10">
      <SectionTitle
        tag="03 · The Trophy Room"
        title="Tech Stack"
        subtitle="Every shelf is a competition. Big cups are the stack I ship real work with; hover one to see where it was won."
      />

      <div className="trophy-cabinet mx-auto max-w-6xl border-[4px] border-[#111] p-2.5 shadow-[6px_6px_0_#111] sm:p-5">
        <div className="space-y-3 sm:space-y-5">
          {TROPHY_CABINET.map((shelf) => (
            <section key={shelf.key} className="trophy-shelf relative border-[3px] border-[#111] px-2 pb-4 pt-9 sm:px-5 sm:pb-5 sm:pt-10">
              {/* the competition plaque */}
              <div
                className="absolute -top-0.5 left-2 flex items-baseline gap-2 border-[3px] border-t-0 border-[#111] px-2 py-0.5 shadow-[2px_2px_0_#111] sm:left-5 sm:px-3"
                style={{ background: shelf.color }}
              >
                <h3 className="manga-display text-base leading-none tracking-wide text-[#111] sm:text-xl">{shelf.competition}</h3>
                <span className="hidden text-[10px] font-bold uppercase tracking-wider text-[#111]/75 sm:inline">{shelf.note}</span>
              </div>

              <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <div className="flex flex-wrap items-start justify-center gap-x-2 gap-y-4 sm:justify-start sm:gap-x-4">
                  {shelf.cups.map((item) => (
                    <Cup key={item.name} item={item} index={order++} />
                  ))}
                </div>
                {shelf.medals.length > 0 && (
                  <div className="flex flex-wrap justify-center gap-x-2.5 gap-y-2 border-t-2 border-dashed border-[#f3e3cf]/30 pt-3 lg:max-w-[22rem] lg:justify-end lg:border-l-2 lg:border-t-0 lg:pl-4 lg:pt-0">
                    {shelf.medals.map((item) => (
                      <Medal key={item.name} item={item} />
                    ))}
                  </div>
                )}
              </div>
              {/* the wooden board the trophies stand on */}
              <div className="absolute inset-x-0 bottom-0 h-2.5 border-t-[3px] border-[#111] bg-[#a0673a]" />
            </section>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TechStack;
