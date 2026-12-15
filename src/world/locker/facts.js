import { EXPERIENCES, LINEUP, BENCH, KIT_BAG, PROJECTS } from "../../constants";

// Small, true facts hidden in the team-mates' lockers. All counted from the site's own data.
const starters = LINEUP.reduce((n, l) => n + l.players.length, 0);
const tools = KIT_BAG.reduce((n, g) => n + g.main.length + g.extras.length, 0);

// the technology listed by the most projects (spellings like "React.js" and "React" count together)
const counts = new Map();
for (const p of PROJECTS)
  for (const t of p.technologies ?? []) {
    const key = t.trim().toLowerCase().replace(/\.js$/, "");
    counts.set(key, { label: counts.get(key)?.label ?? t.trim(), n: (counts.get(key)?.n ?? 0) + 1 });
  }
const busiest = [...counts.values()].sort((a, b) => b.n - a.n)[0];
const current = EXPERIENCES[0];

export const LOCKER_FACTS = {
  4: { title: "Squad size", text: `${starters} projects in the starting XI and ${BENCH.length} more on the bench.` },
  8: { title: "Most capped tool", text: `${busiest.label} has played in ${busiest.n} projects, more than any other tool.` },
  9: { title: "Current club", text: `${current.company.replace(/\s*\(.*\)/, "")}, ${current.team ?? current.role}. ${EXPERIENCES.length} clubs so far.` },
  1: { title: "In the kit bag", text: `${tools} tools across ${KIT_BAG.length} areas. Tap the kit bag on the bench to see them.` },
};
