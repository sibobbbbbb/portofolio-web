import { WEB_APP_PROJECTS } from "./projects/webAppProjects";
import { MOBILE_APP_PROJECTS } from "./projects/mobileAppProjects";
import { DESKTOP_APP_PROJECTS } from "./projects/desktopAppProjects";

const ALL = [...WEB_APP_PROJECTS, ...MOBILE_APP_PROJECTS, ...DESKTOP_APP_PROJECTS];
const find = (title) => {
  const project = ALL.find((p) => p.title === title);
  if (!project) throw new Error(`lineup: no project titled "${title}"`);
  return project;
};

// The starting XI: a 4-3-3 where every line is one kind of work.
// Listed attack first; players inside a line run left to right.
export const LINEUP = [
  {
    key: "FW",
    name: "Forwards",
    role: "AI & Algorithms",
    note: "Up front: the AI work that scores the goals.",
    players: [
      { number: 11, pos: "LW", short: "RYOKAN", title: "RYOKAN - AI Risk Accountability System" },
      { number: 9, pos: "ST", short: "RAG Chatbot", title: "ITB Academic Chatbot with RAG" },
      { number: 7, pos: "RW", short: "Magic Cube", title: "Diagonal Magic Cube Solver" },
    ],
  },
  {
    key: "MF",
    name: "Midfield",
    role: "Full-Stack Product",
    note: "The engine room: complete products from database to UI.",
    players: [
      { number: 8, pos: "CM", short: "BEAST", title: "BEAST Community Platform" },
      { number: 6, pos: "CM", short: "Citizen Report", title: "Citizen Reporting System" },
      { number: 14, pos: "CM", short: "LinkInPurry", title: "LinkInPurry" },
    ],
  },
  {
    key: "DF",
    name: "Defence",
    role: "Backend, Security & Infra",
    note: "The back line: APIs, data, and systems that must not break.",
    players: [
      { number: 3, pos: "LB", short: "AHER", title: "Project Management Module (AHER)" },
      { number: 4, pos: "CB", short: "GDGoC LMS", title: "LMS GDGOC ITB" },
      { number: 5, pos: "CB", short: "SecureChat", title: "SecureChat" },
      { number: 2, pos: "RB", short: "BlockTicket", title: "BlockTicket DApp" },
    ],
  },
  {
    key: "GK",
    name: "Goalkeeper",
    role: "Quality & Automation",
    note: "The last line: guarding quality at the plant.",
    players: [{ number: 1, pos: "GK", short: "TMMIN QC", title: "TMMIN QC Digital System" }],
  },
].map((line) => ({
  ...line,
  players: line.players.map((p) => ({ ...p, line: line.key, project: find(p.title) })),
}));

const STARTERS = new Set(LINEUP.flatMap((l) => l.players.map((p) => p.title)));

// Everything else waits on the bench
export const BENCH = ALL.filter((p) => !STARTERS.has(p.title));
