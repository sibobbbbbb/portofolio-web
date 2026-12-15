/* eslint-disable react/prop-types */
import { useEffect, useMemo, useRef, useState } from "react";
import { NETWORK } from "../constants/network";
import { KIT_BAG } from "../constants";
import { LINE_COLORS } from "../world/hub";

/*
  The scouting network: a living graph of which tool was used in which project (think Obsidian's graph view,
  drawn on a tactics board). Tools are round crests, projects are numbered magnets.
  Drag anything, hover a tool to light up its projects, click a project to open it.
*/

const AREAS = KIT_BAG.map((g) => g.area);
const BENCH_COLOR = "#ffd27a";

// neighbours of every node, for highlighting
function neighbourMap(links) {
  const m = new Map();
  for (const { source, target } of links) {
    if (!m.has(source)) m.set(source, new Set());
    if (!m.has(target)) m.set(target, new Set());
    m.get(source).add(target);
    m.get(target).add(source);
  }
  return m;
}

// deterministic pseudo random, so the layout starts the same every time
function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export default function ScoutingNetwork({ onSelect, height = 560, className = "" }) {
  const wrap = useRef();
  const nodeEls = useRef({});
  const linkEls = useRef([]);
  const [size, setSize] = useState({ w: 800, h: height });
  const [hover, setHover] = useState(null);
  const [pinned, setPinned] = useState(null);
  const [area, setArea] = useState(null);
  const neighbours = useMemo(() => neighbourMap(NETWORK.links), []);
  const index = useMemo(() => Object.fromEntries(NETWORK.nodes.map((n, i) => [n.id, i])), []);

  // simulation state lives outside React; the loop moves DOM nodes directly
  const sim = useRef(null);
  if (!sim.current) {
    const rand = seeded(7);
    sim.current = {
      alpha: 1,
      nodes: NETWORK.nodes.map((n) => {
        const a = n.kind === "tech" ? (AREAS.indexOf(n.area) / AREAS.length) * Math.PI * 2 + rand() * 0.6 : rand() * Math.PI * 2;
        const r = n.kind === "tech" ? 0.42 : 0.15 + rand() * 0.15;
        return { ...n, x: 0.5 + Math.cos(a) * r, y: 0.5 + Math.sin(a) * r * 0.8, vx: 0, vy: 0, fixed: false, r0: n.kind === "tech" ? (n.main ? 19 : 14) : 15, r: 15 };
      }),
      drag: null,
    };
  }

  // keep the board as wide as its container
  useEffect(() => {
    const el = wrap.current;
    const ro = new ResizeObserver(([e]) => {
      const w = Math.max(320, e.contentRect.width);
      const h = w < 640 ? Math.max(height, 660) : height;
      setSize((s) => (s.w === w && s.h === h ? s : { w, h }));
      sim.current.alpha = Math.max(sim.current.alpha, 0.5);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [height]);

  // the force layout: nodes push apart, links pull together, tools drift towards their area's corner
  useEffect(() => {
    const S = sim.current;
    const { w, h } = size;
    const small = w < 640;
    const top = small ? 140 : 58; // keep nodes clear of the header
    const side = small ? 34 : 6; // room for labels at the edges
    for (const n of S.nodes) n.r = n.r0 * (small ? 0.68 : 1);
    // unit positions -> pixels on first run
    for (const n of S.nodes) {
      if (n.x <= 1 && n.y <= 1) {
        n.x *= w;
        n.y *= h;
      }
    }
    const anchors = AREAS.map((_, i) => {
      const a = (i / AREAS.length) * Math.PI * 2 - Math.PI / 2;
      return { x: w / 2 + Math.cos(a) * w * 0.33, y: h / 2 + Math.sin(a) * h * 0.34 };
    });
    let raf;
    const tick = () => {
      const N = S.nodes;
      const a = S.alpha;
      if (a > 0.005) {
        for (let i = 0; i < N.length; i++) {
          const p = N[i];
          for (let j = i + 1; j < N.length; j++) {
            const q = N[j];
            let dx = q.x - p.x;
            let dy = q.y - p.y;
            let d2 = dx * dx + dy * dy || 0.01;
            const min = (p.r + q.r) * 2.6;
            const f = (Math.min((small ? 2600 : 6500) / d2, 6) + (d2 < min * min ? 2 : 0)) * a;
            const d = Math.sqrt(d2);
            dx /= d;
            dy /= d;
            p.vx -= dx * f;
            p.vy -= dy * f;
            q.vx += dx * f;
            q.vy += dy * f;
          }
        }
        for (const l of NETWORK.links) {
          const p = N[index[l.source]];
          const q = N[index[l.target]];
          const dx = q.x - p.x;
          const dy = q.y - p.y;
          const d = Math.sqrt(dx * dx + dy * dy) || 1;
          const f = (d - (small ? 70 : Math.min(w, 900) * 0.16)) * 0.01 * a;
          p.vx += (dx / d) * f;
          p.vy += (dy / d) * f;
          q.vx -= (dx / d) * f;
          q.vy -= (dy / d) * f;
        }
        for (const n of N) {
          if (n.kind === "tech") {
            const t = anchors[AREAS.indexOf(n.area)];
            n.vx += (t.x - n.x) * 0.004 * a;
            n.vy += (t.y - n.y) * 0.004 * a;
          } else {
            n.vx += (w / 2 - n.x) * 0.002 * a;
            n.vy += (h / 2 - n.y) * 0.002 * a;
          }
          if (n.fixed) {
            n.vx = n.vy = 0;
            continue;
          }
          n.vx *= 0.82;
          n.vy *= 0.82;
          n.x = Math.min(w - n.r - side, Math.max(n.r + side, n.x + n.vx));
          n.y = Math.min(h - n.r - 18, Math.max(n.r + top, n.y + n.vy));
        }
        S.alpha *= S.drag ? 1 : 0.992;
      }
      // write positions straight into the SVG
      for (const n of N) {
        const el = nodeEls.current[n.id];
        if (el) el.setAttribute("transform", `translate(${n.x.toFixed(1)},${n.y.toFixed(1)})`);
      }
      NETWORK.links.forEach((l, i) => {
        const el = linkEls.current[i];
        if (!el) return;
        const p = N[index[l.source]];
        const q = N[index[l.target]];
        el.setAttribute("x1", p.x.toFixed(1));
        el.setAttribute("y1", p.y.toFixed(1));
        el.setAttribute("x2", q.x.toFixed(1));
        el.setAttribute("y2", q.y.toFixed(1));
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [size, index]);

  // which node is in focus: the hovered one, else the pinned one; an area chip lights all its tools
  const focus = hover ?? pinned;
  const lit = useMemo(() => {
    if (focus) return new Set([focus, ...(neighbours.get(focus) ?? [])]);
    if (area) {
      const set = new Set();
      for (const n of NETWORK.nodes) if (n.kind === "tech" && n.area === area) {
        set.add(n.id);
        for (const m of neighbours.get(n.id) ?? []) set.add(m);
      }
      return set;
    }
    return null;
  }, [focus, area, neighbours]);

  const toLocal = (e) => {
    const r = wrap.current.querySelector("svg").getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const onDown = (e, n) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    const p = toLocal(e);
    const node = sim.current.nodes[index[n.id]];
    sim.current.drag = { node, dx: node.x - p.x, dy: node.y - p.y, moved: 0 };
    node.fixed = true;
    sim.current.alpha = Math.max(sim.current.alpha, 0.6);
  };
  const onMove = (e) => {
    const d = sim.current.drag;
    if (!d) return;
    const p = toLocal(e);
    const nx = p.x + d.dx;
    const ny = p.y + d.dy;
    d.moved += Math.abs(nx - d.node.x) + Math.abs(ny - d.node.y);
    d.node.x = nx;
    d.node.y = ny;
    sim.current.alpha = Math.max(sim.current.alpha, 0.4);
  };
  const onUp = (n) => {
    const d = sim.current.drag;
    if (!d) return;
    d.node.fixed = false;
    sim.current.drag = null;
    if (d.moved < 4) {
      // a tap: projects open, tools pin their highlight
      if (n.kind === "project") onSelect?.(n.project);
      else setPinned((p) => (p === n.id ? null : n.id));
    }
  };

  const stats = useMemo(() => {
    const tools = NETWORK.nodes.filter((n) => n.kind === "tech").length;
    return { tools, projects: NETWORK.nodes.length - tools, links: NETWORK.links.length };
  }, []);

  return (
    <div className={`network-board relative overflow-hidden border-[3px] border-[#111] shadow-[5px_5px_0_#111] ${className}`} ref={wrap}>
      {/* header: what this is and the area filters */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex flex-wrap items-start justify-between gap-2 p-3">
        <div className="pointer-events-auto">
          <span className="manga-display inline-block -rotate-2 bg-[#ff8a3d] px-2 py-0.5 text-sm tracking-[0.12em] text-[#111]">Scouting Network</span>
          <p className="mt-1 text-[11px] font-semibold text-[#f3e3cf]/80">
            {stats.tools} tools · {stats.projects} projects · {stats.links} links. Drag anything; tap a tool or a project.
          </p>
        </div>
        <div className="pointer-events-auto flex flex-wrap gap-1">
          {AREAS.map((a) => (
            <button
              key={a}
              onClick={() => {
                setArea((cur) => (cur === a ? null : a));
                setPinned(null);
              }}
              aria-pressed={area === a}
              className={`border-2 border-[#111] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider transition hover:-translate-y-0.5 ${
                area === a ? "bg-[#ff8a3d] text-[#111]" : "bg-[#fffaf0] text-[#111]"
              }`}
              style={{ boxShadow: `inset 0 -3px 0 ${KIT_BAG.find((g) => g.area === a).color}` }}
            >
              {a}
            </button>
          ))}
        </div>
      </div>

      <svg
        width={size.w}
        height={size.h}
        className="block touch-none select-none"
        onPointerMove={onMove}
        onPointerLeave={() => setHover(null)}
        onClick={() => {
          setPinned(null);
          setArea(null);
        }}
        role="img"
        aria-label="Graph linking each tool to the projects that use it"
      >
        <g>
          {NETWORK.links.map((l, i) => {
            const on = lit && lit.has(l.source) && lit.has(l.target);
            return (
              <line
                key={`${l.source}-${l.target}`}
                ref={(el) => (linkEls.current[i] = el)}
                stroke={on ? "#ff8a3d" : "#fffaf0"}
                strokeOpacity={lit ? (on ? 0.95 : 0.06) : 0.28}
                strokeWidth={on ? 2.6 : 1.4}
              />
            );
          })}
        </g>
        {sim.current.nodes.map((n) => {
          const dim = lit && !lit.has(n.id);
          const r = n.r0 * (size.w < 640 ? 0.68 : 1);
          const Icon = n.Icon;
          return (
            <g
              key={n.id}
              ref={(el) => (nodeEls.current[n.id] = el)}
              style={{ opacity: dim ? 0.18 : 1, cursor: "pointer", transition: "opacity 0.2s" }}
              onPointerDown={(e) => onDown(e, n)}
              onPointerUp={() => onUp(n)}
              onPointerEnter={() => setHover(n.id)}
              onPointerLeave={() => setHover((h) => (h === n.id ? null : h))}
              onClick={(e) => e.stopPropagation()}
            >
              {n.kind === "tech" ? (
                <>
                  <circle r={r + 3} fill={n.ring} stroke="#111" strokeWidth={2.5} />
                  <circle r={r - 1} fill="#fffaf0" />
                  <Icon x={-r * 0.55} y={-r * 0.55} width={r * 1.1} height={r * 1.1} color={n.color} />
                  <text y={r + 13} textAnchor="middle" className="network-label" fontSize={(n.main ? 11 : 9.5) * (size.w < 640 ? 0.85 : 1)}>
                    {n.label}
                  </text>
                </>
              ) : (
                <>
                  <circle r={r} fill={n.line ? LINE_COLORS[n.line] : BENCH_COLOR} stroke="#111" strokeWidth={3} />
                  <text y={4} textAnchor="middle" className="manga-display" fontSize={n.number ? 13 : 9} fill="#111">
                    {n.number ?? "SUB"}
                  </text>
                  <text x={r + 5} y={4} className="network-label" fontSize={11} textAnchor="start">
                    {n.label}
                  </text>
                </>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
