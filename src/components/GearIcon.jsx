/* eslint-disable react/prop-types */

// Simple ink drawings of the kit bag gear, one per tech area
const INK = { stroke: "#111", strokeWidth: 4, strokeLinejoin: "round", strokeLinecap: "round" };

const SHAPES = {
  boots: (c) => (
    <g {...INK}>
      <path d="M14 30 L40 30 L44 46 C60 48 80 52 92 60 C98 64 96 74 88 74 L16 74 C10 74 8 70 10 64 Z" fill={c} />
      <path d="M40 30 L44 46" fill="none" />
      <path d="M22 40 L38 40 M22 50 L40 50" fill="none" strokeWidth="3" />
      <path d="M12 74 L90 74 L90 80 L12 80 Z" fill="#111" />
      {[20, 34, 62, 78].map((x) => (
        <rect key={x} x={x} y="80" width="6" height="8" fill="#111" />
      ))}
    </g>
  ),
  jersey: (c) => (
    <g {...INK}>
      <path d="M36 14 C42 22 58 22 64 14 L88 24 L96 44 L80 50 L78 88 L22 88 L20 50 L4 44 L12 24 Z" fill={c} />
      <path d="M36 14 C42 26 58 26 64 14" fill="#fffaf0" />
      <text x="50" y="68" textAnchor="middle" fontSize="26" fontWeight="900" fontStyle="italic" fill="#fffaf0" stroke="#111" strokeWidth="2">
        10
      </text>
    </g>
  ),
  armband: (c) => (
    <g {...INK}>
      <ellipse cx="50" cy="50" rx="40" ry="24" fill="#111" />
      <path d="M10 50 C10 28 90 28 90 50 L90 62 C90 84 10 84 10 62 Z" fill={c} />
      <path d="M10 50 C10 72 90 72 90 50" fill="none" />
      <text x="50" y="74" textAnchor="middle" fontSize="22" fontWeight="900" fill="#111" stroke="none">
        C
      </text>
    </g>
  ),
  stopwatch: (c) => (
    <g {...INK}>
      <rect x="42" y="6" width="16" height="10" fill={c} />
      <path d="M74 20 L82 12" fill="none" strokeWidth="6" />
      <circle cx="50" cy="56" r="36" fill={c} />
      <circle cx="50" cy="56" r="27" fill="#fffaf0" />
      <path d="M50 56 L50 36 M50 56 L64 64" fill="none" />
      <circle cx="50" cy="56" r="3" fill="#111" />
    </g>
  ),
  shinguards: (c) => (
    <g {...INK}>
      {[14, 54].map((x) => (
        <g key={x}>
          <path d={`M${x} 16 C${x + 10} 10 ${x + 22} 10 ${x + 32} 16 L${x + 30} 74 C${x + 24} 90 ${x + 8} 90 ${x + 2} 74 Z`} fill={c} />
          <path d={`M${x + 8} 30 L${x + 24} 30 M${x + 8} 44 L${x + 24} 44`} fill="none" strokeWidth="3" />
        </g>
      ))}
    </g>
  ),
};

export default function GearIcon({ gear, color = "#ff8a3d", className = "" }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      {SHAPES[gear]?.(color)}
    </svg>
  );
}
