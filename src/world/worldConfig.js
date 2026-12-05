// Layout of the "one football match" world.
// One stadium; the pitch runs along z (own goal at +z, the goal we score in at -z).
// Scroll position (in pages) drives both the camera and the ball.

export const PAGES = 11;

export const COLORS = {
  orange: "#ff8a3d",
  grass: "#3fae49",
  grassDark: "#359a3f",
  sky: "#7cc4ff",
  ink: "#111111",
  paper: "#fffaf0",
  pink: "#ff7aa2",
  sun: "#ffd27a",
  kit: "#ff8a3d",
  shorts: "#1d2433",
  keeper: "#7cc4ff",
  skin: "#f1c9a5",
};

export const PITCH = { width: 40, length: 64 }; // x by z
export const GOAL = { width: 7.2, height: 2.6, depth: 2.2 };
export const BALL_RADIUS = 0.34;

// Camera keyframes. `page` is the scroll position measured in viewport heights.
export const CAMERA_KEYS = [
  { page: 0.0, pos: [3.2, 1.4, 1.6], look: [-1.17, 1.1, 1.01] }, // kick-off: facing the No. 10
  { page: 0.9, pos: [2, 9, -3], look: [3, 0, 9] }, // follow the kick
  { page: 1.7, pos: [9, 31, -2], look: [8, 0, 13.5] }, // formation, top down
  { page: 2.5, pos: [9, 31, -1], look: [8, 0, 14] },
  { page: 3.3, pos: [0, 8, 4], look: [0, 11.5, 46] }, // season: the scoreboard
  { page: 6.6, pos: [0, 8.4, 6], look: [0, 11, 46] },
  { page: 7.5, pos: [2, 6, 1], look: [34, 12.6, -6] }, // highlights: the jumbotrons
  { page: 8.6, pos: [2, 6, -1], look: [34, 12.6, -7] },
  { page: 9.4, pos: [3, 3, -12], look: [1, 1.8, -32] }, // run at goal
  { page: 10.0, pos: [5.2, 2.6, -16], look: [2.2, 1.9, -30] }, // final whistle
];

// Ball keyframes (same `page` scale). The ball leads the camera through the match.
export const BALL_KEYS = [
  { page: 0.0, pos: [0, BALL_RADIUS, 0] },
  { page: 0.12, pos: [0, BALL_RADIUS, 0] },
  { page: 0.55, pos: [1.5, 3.2, 5] },
  { page: 1.0, pos: [3, BALL_RADIUS, 8.5] },
  { page: 2.5, pos: [3, BALL_RADIUS, 9] },
  { page: 3.3, pos: [-2.5, BALL_RADIUS, 27] },
  { page: 6.6, pos: [2.5, BALL_RADIUS, 27] },
  { page: 7.5, pos: [20, BALL_RADIUS, 2] },
  { page: 8.6, pos: [20, BALL_RADIUS, -3] },
  { page: 9.4, pos: [1.2, BALL_RADIUS, -24] },
  { page: 9.52, pos: [1.2, BALL_RADIUS, -24] },
  { page: 9.82, pos: [1.2, 1.7, -32.2] },
  { page: 10.0, pos: [1, 1.4, -33.2] },
];

// The No. 10 striker: one at kick-off, one for the winning goal
export const STRIKER = {
  kickoff: {
    position: [-0.22, 0, -0.52],
    rotation: 0.6,
    phase: 0,
    runUp: 0,
    runFrom: -2,
    windFrom: 0,
    strikeFrom: 0.06,
    strikeTo: 0.13,
  },
  final: {
    position: [1.0, 0, -23.45],
    rotation: Math.PI,
    celebrateRotation: 0.49,
    phase: 1.7,
    runUp: 3,
    runFrom: 9.0,
    windFrom: 9.35,
    strikeFrom: 9.5,
    strikeTo: 9.6,
  },
};

// Page where the ball crosses the line: the GOAL! burst pops after this
export const GOAL_PAGE = 9.78;

// Scroll page where each experience card is centred (same order as EXPERIENCES)
export const JOB_PAGES = [3.6, 4.35, 5.1, 5.85, 6.6];

// Short names for the scoreboard (same order as EXPERIENCES)
export const JOB_SHORT = ["TMMIN", "AKHDANI", "GDGoC ITB", "GIM ITB", "BEAST"];

// The 4-3-3: every player is one area of the stack. Own goal is at +z.
export const FORMATION = [
  { number: 1, pos: "GK", line: "INFRA", tech: "Docker · Nginx · CI/CD", x: 0, z: 27 },
  { number: 3, pos: "LB", line: "DATA", tech: "PostgreSQL", x: -12, z: 20 },
  { number: 4, pos: "CB", line: "DATA", tech: "MongoDB", x: 4.5, z: 21.5 },
  { number: 5, pos: "CB", line: "DATA", tech: "ChromaDB", x: -4.5, z: 21.5 },
  { number: 2, pos: "RB", line: "DATA", tech: "Prisma", x: 12, z: 20 },
  { number: 8, pos: "CM", line: "BACKEND", tech: "Spring Boot", x: -8, z: 12.5 },
  { number: 6, pos: "CM", line: "BACKEND", tech: "Node.js · Hono", x: 0, z: 14 },
  { number: 14, pos: "CM", line: "BACKEND", tech: "Go · FastAPI", x: 8, z: 12.5 },
  { number: 11, pos: "LW", line: "FRONTEND", tech: "React · Next.js", x: -11, z: 5 },
  { number: 9, pos: "ST", line: "AI / RAG", tech: "LLM · RAG", x: 0, z: 5.5 },
  { number: 7, pos: "RW", line: "FRONTEND", tech: "Vue · TypeScript", x: 11, z: 5 },
];

export const LINES = [
  { name: "FORWARDS", role: "Frontend + AI / RAG", techs: "React · Next.js · Vue · TypeScript · LLM · RAG" },
  { name: "MIDFIELD", role: "Backend", techs: "Spring Boot · Go · Node.js · Hono · FastAPI" },
  { name: "DEFENCE", role: "Data", techs: "PostgreSQL · MongoDB · ChromaDB · Prisma" },
  { name: "GOALKEEPER", role: "Infra", techs: "Docker · Nginx · CI/CD" },
];

// Featured projects on the jumbotron wall (titles must match the project constants)
export const SCREENS = [
  { title: "ITB Academic Chatbot with RAG", label: "Academic Chatbot" },
  { title: "RYOKAN - AI Risk Accountability System", label: "RYOKAN", subtitle: "AI pre-trade risk system" },
  { title: "Citizen Reporting System", label: "Citizen Reporting" },
  { title: "Project Management Module (AHER)", label: "AHER" },
  { title: "LMS GDGOC ITB", label: "GDGoC LMS" },
  { title: "BEAST Community Platform", label: "BEAST" },
];
