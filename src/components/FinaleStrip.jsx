/* eslint-disable react/prop-types */
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import SectionTitle from "./SectionTitle";
import { sfx } from "../audio/sound";

const INK = "#111";
const ORANGE = "#ff8a3d";

// Radiating manga speed lines from a focus point
function SpeedLines({ cx, cy, count = 36, inner = 40, outer = 260, color = INK, opacity = 0.18 }) {
  const lines = [];
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + (i % 3) * 0.03;
    const r0 = inner + (i % 4) * 9;
    lines.push(
      <line
        key={i}
        x1={cx + Math.cos(a) * r0}
        y1={cy + Math.sin(a) * r0}
        x2={cx + Math.cos(a) * outer}
        y2={cy + Math.sin(a) * outer}
        strokeWidth={i % 2 ? 1.5 : 3}
      />
    );
  }
  return (
    <g stroke={color} strokeOpacity={opacity}>
      {lines}
    </g>
  );
}

// A pictogram footballer: ink limbs, orange shirt, round head
function Figure({ p }) {
  const limb = (a, b, w = 9) => <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={INK} strokeWidth={w} strokeLinecap="round" />;
  return (
    <g>
      {limb(p.hip, p.kneeL)}
      {limb(p.kneeL, p.footL)}
      {limb(p.hip, p.kneeR)}
      {limb(p.kneeR, p.footR)}
      {limb(p.neck, p.elbowL, 7)}
      {limb(p.elbowL, p.handL, 7)}
      {limb(p.neck, p.elbowR, 7)}
      {limb(p.elbowR, p.handR, 7)}
      {/* shirt */}
      <line x1={p.neck[0]} y1={p.neck[1]} x2={p.hip[0]} y2={p.hip[1]} stroke={INK} strokeWidth={20} strokeLinecap="round" />
      <line x1={p.neck[0]} y1={p.neck[1]} x2={p.hip[0]} y2={p.hip[1]} stroke={ORANGE} strokeWidth={13} strokeLinecap="round" />
      <circle cx={p.head[0]} cy={p.head[1]} r={11} fill={INK} />
    </g>
  );
}

function Ball({ r = 9 }) {
  return (
    <g>
      <circle r={r} fill="#fff" stroke={INK} strokeWidth={2.5} />
      <path d={`M0 ${-r * 0.45} L${r * 0.43} ${-r * 0.14} L${r * 0.27} ${r * 0.36} L${-r * 0.27} ${r * 0.36} L${-r * 0.43} ${-r * 0.14} Z`} fill={INK} />
    </g>
  );
}

const KICK = {
  head: [66, 92], neck: [70, 108], hip: [66, 150],
  kneeL: [58, 178], footL: [60, 206], kneeR: [92, 170], footR: [118, 186],
  elbowL: [50, 124], handL: [38, 142], elbowR: [90, 118], handR: [104, 102],
};

const OVERHEAD = {
  head: [96, 156], neck: [114, 146], hip: [154, 124],
  kneeL: [180, 148], footL: [204, 164], kneeR: [166, 88], footR: [152, 56],
  elbowL: [106, 172], handL: [90, 190], elbowR: [122, 120], handR: [104, 104],
};

function Panel({ label, number, children, className = "", onEnter }) {
  return (
    <motion.div
      className={`manga-panel relative overflow-hidden p-0 ${className}`}
      viewport={{ once: true, amount: 0.4 }}
      onViewportEnter={onEnter}
    >
      <span className="manga-display absolute left-2 top-2 z-10 bg-[#111] px-1.5 text-xs tracking-wider text-[#ff8a3d]">{number}</span>
      {children}
      <p className="manga-display border-t-[3px] border-[#111] bg-[#fffaf0] px-3 py-1.5 text-lg tracking-wide text-[#111]">{label}</p>
    </motion.div>
  );
}

const FinaleStrip = () => {
  const reduce = useReducedMotion();
  const [take, setTake] = useState(0);
  // timing of the three panels, in seconds after each scrolls into view.
  // Side by side they play as one sequence; stacked on a phone each plays as you reach it.
  const [stacked] = useState(() => typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches);
  const T = stacked ? { pass: 0.2, flip: 0.6, goal: 0.3 } : { pass: 0.2, flip: 1.5, goal: 2.6 };
  const anim = (from, to, delay, duration = 0.8, extra = {}) =>
    reduce
      ? { initial: to, animate: to }
      : { initial: from, whileInView: to, viewport: { once: true, amount: 0.4 }, transition: { delay, duration, ...extra } };

  return (
    <div className="pb-6">
      <SectionTitle tag="04 · The Winning Goal" title="Last-minute winner" subtitle="A spinning pass from the No. 8, an overhead kick from the No. 10. Every project above was built for a moment like this." />

      <div key={take} className="mx-auto grid max-w-6xl gap-4 sm:gap-5 md:grid-cols-3">
        {/* 1. SPIN PASS */}
        <Panel number="01" label="The spin pass" className="md:-rotate-1" onEnter={() => (sfx("kick", T.pass), sfx("whoosh", T.pass + 0.05, 1.1))}>
          <svg viewBox="0 0 300 220" className="block w-full bg-[#7cc4ff]" role="img" aria-label="The number 8 strikes a spinning pass that curls through the air">
            <SpeedLines cx={300} cy={60} outer={360} />
            <rect y="196" width="300" height="24" fill="#3fae49" />
            <Figure p={KICK} />
            {/* spiral trail */}
            <motion.path
              d="M124 186 C170 150 190 70 292 56"
              fill="none"
              stroke={ORANGE}
              strokeWidth={6}
              strokeDasharray="2 10"
              strokeLinecap="round"
              {...anim({ pathLength: 0 }, { pathLength: 1 }, T.pass, 0.9)}
            />
            <motion.path
              d="M124 186 C176 160 182 64 292 56"
              fill="none"
              stroke="#fff"
              strokeWidth={4}
              strokeDasharray="1 9"
              strokeLinecap="round"
              {...anim({ pathLength: 0 }, { pathLength: 1 }, T.pass + 0.05, 0.9)}
            />
            <motion.g
              {...anim({ x: 124, y: 186, rotate: 0 }, { x: [124, 175, 230, 292], y: [186, 140, 76, 56], rotate: 1080 }, T.pass, 0.9, { ease: "easeIn" })}
            >
              <Ball />
            </motion.g>
            <motion.text
              x="150"
              y="44"
              textAnchor="middle"
              className="manga-display"
              fontSize="30"
              fill={ORANGE}
              stroke={INK}
              strokeWidth="1.5"
              {...anim({ opacity: 0, scale: 2 }, { opacity: 1, scale: 1 }, T.pass + 0.15, 0.3)}
              style={{ transformOrigin: "150px 40px" }}
            >
              SPIN PASS!!
            </motion.text>
          </svg>
        </Panel>

        {/* 2. OVERHEAD KICK */}
        <Panel number="02" label="The overhead kick" className="md:mt-6 md:rotate-1" onEnter={() => sfx("impact", T.flip + 0.45)}>
          <svg viewBox="0 0 300 220" className="block w-full bg-[#fffaf0]" role="img" aria-label="The number 10 flips upside down and volleys the ball overhead">
            <SpeedLines cx={150} cy={56} outer={360} opacity={0.3} count={44} />
            <rect y="196" width="300" height="24" fill="#3fae49" />
            <motion.g
              {...anim({ rotate: 70, y: 50, opacity: 0 }, { rotate: 0, y: 0, opacity: 1 }, T.flip, 0.5, { ease: "backOut" })}
              style={{ transformOrigin: "154px 124px" }}
            >
              <Figure p={OVERHEAD} />
            </motion.g>
            <motion.g {...anim({ x: -40, y: 120, opacity: 0 }, { x: 146, y: 46, opacity: 1 }, T.flip - 0.3, 0.55, { ease: "easeOut" })}>
              <Ball />
            </motion.g>
            {/* impact flash */}
            <motion.g
              {...anim({ opacity: 0, scale: 0.3 }, { opacity: [0, 1, 0.9], scale: [0.3, 1.2, 1] }, T.flip + 0.45, 0.35)}
              style={{ transformOrigin: "150px 50px" }}
            >
              <path d="M150 20 L158 40 L180 30 L166 50 L188 62 L162 62 L164 86 L150 68 L136 86 L138 62 L112 62 L134 50 L120 30 L142 40 Z" fill="#ffd27a" stroke={INK} strokeWidth="3" />
            </motion.g>
            <motion.text
              x="226"
              y="128"
              textAnchor="middle"
              className="manga-display"
              fontSize="26"
              fill={ORANGE}
              stroke={INK}
              strokeWidth="1.5"
              {...anim({ opacity: 0, scale: 2 }, { opacity: 1, scale: 1 }, T.flip + 0.5, 0.25)}
              style={{ transformOrigin: "226px 120px" }}
            >
              <tspan x="226">OVERHEAD</tspan>
              <tspan x="226" dy="26">KICK!!</tspan>
            </motion.text>
          </svg>
        </Panel>

        {/* 3. GOAL */}
        <Panel number="03" label="Top corner. Game over." className="md:-rotate-1" onEnter={() => (sfx("cheer", T.goal + 0.5), sfx("whistle", T.goal + 1.8, true))}>
          <svg viewBox="0 0 300 220" className="block w-full bg-[#ffcfae]" role="img" aria-label="The ball flies into the top corner of the net: goal">
            <SpeedLines cx={226} cy={70} outer={360} opacity={0.15} />
            <rect y="196" width="300" height="24" fill="#3fae49" />
            {/* the goal and its net */}
            <motion.g {...anim({ scale: 1 }, { scale: [1, 1.04, 1] }, T.goal + 0.45, 0.4)} style={{ transformOrigin: "160px 130px" }}>
              <g stroke="#999" strokeWidth="1">
                {Array.from({ length: 13 }, (_, i) => (
                  <line key={`v${i}`} x1={60 + i * 16} y1="74" x2={60 + i * 16} y2="196" />
                ))}
                {Array.from({ length: 8 }, (_, i) => (
                  <line key={`h${i}`} x1="60" y1={74 + i * 16} x2="252" y2={74 + i * 16} />
                ))}
              </g>
              <path d="M52 198 V66 H260 V198" fill="none" stroke={INK} strokeWidth="12" strokeLinejoin="round" />
              <path d="M52 198 V66 H260 V198" fill="none" stroke="#fff" strokeWidth="6" strokeLinejoin="round" />
            </motion.g>
            <motion.g {...anim({ x: 10, y: 210, scale: 1.6 }, { x: 232, y: 88, scale: 1 }, T.goal, 0.5, { ease: "easeIn" })}>
              <Ball r={10} />
            </motion.g>
            <motion.g
              {...anim({ opacity: 0, scale: 0.2, rotate: -20 }, { opacity: 1, scale: 1, rotate: -8 }, T.goal + 0.55, 0.45, { type: "spring", damping: 9, stiffness: 160 })}
              style={{ transformOrigin: "140px 120px" }}
            >
              <path
                d="M140 62 L156 92 L190 80 L176 108 L214 118 L178 132 L196 162 L160 150 L146 182 L132 150 L96 164 L112 132 L72 120 L110 108 L96 80 L126 92 Z"
                fill={ORANGE}
                stroke={INK}
                strokeWidth="4"
              />
              <text x="142" y="134" textAnchor="middle" className="manga-display" fontSize="40" fill="#fff" stroke={INK} strokeWidth="2.5">
                GOAL!
              </text>
            </motion.g>
          </svg>
        </Panel>
      </div>

      {!reduce && (
        <div className="mt-5 text-center">
          <button
            type="button"
            onClick={() => setTake((n) => n + 1)}
            className="text-xs font-extrabold uppercase tracking-widest text-[#d9601a] underline decoration-2 underline-offset-4 hover:text-[#111]"
          >
            ↻ watch the replay
          </button>
        </div>
      )}
    </div>
  );
};

export default FinaleStrip;
