import { KIT_BAG } from "./techStack";
import { LINEUP } from "./lineup";
import { WEB_APP_PROJECTS } from "./projects/webAppProjects";
import { MOBILE_APP_PROJECTS } from "./projects/mobileAppProjects";
import { DESKTOP_APP_PROJECTS } from "./projects/desktopAppProjects";

/*
  The scouting network: every tool in the kit bag linked to the projects that list it in `technologies`.
  Project tech names are written in many ways ("React.js", "React 19"), so each tool says which spellings count.
*/
const SPELLINGS = {
  "Spring Boot": ["spring boot", "java spring boot"],
  Go: ["go", "golang", "go (golang)"],
  Hono: ["hono", "hono (bun)"],
  FastAPI: ["fastapi"],
  "Node.js · Express": ["node.js", "node"],
  Express: ["express.js", "express"],
  Java: ["java", "kotlin/java"],
  Python: ["python"],
  Flask: ["flask"],
  "Prisma ORM": ["prisma orm", "prisma"],
  RabbitMQ: ["rabbitmq"],
  React: ["react", "react.js", "react 19"],
  Vue: ["vue", "vue.js"],
  TypeScript: ["typescript"],
  "Next.js": ["next.js"],
  Flutter: ["flutter"],
  "Tailwind CSS": ["tailwind css", "tailwindcss"],
  Bootstrap: ["bootstrap"],
  Dart: ["dart"],
  Kotlin: ["kotlin", "kotlin/java"],
  "LLM APIs · OpenRouter": ["openrouter (llm)", "openrouter"],
  ChromaDB: ["chromadb"],
  "Power Platform": ["power apps", "power automate"],
  SharePoint: ["sharepoint"],
  "Office Scripts": ["office scripts"],
  PostgreSQL: ["postgresql"],
  Docker: ["docker"],
  Nginx: ["nginx"],
  MongoDB: ["mongodb"],
  MinIO: ["minio"],
};
// Tools that no project lists by name, matched on the project title instead
const BY_TITLE = {
  RAG: ["ITB Academic Chatbot with RAG"],
};

const ALL_PROJECTS = [...WEB_APP_PROJECTS, ...MOBILE_APP_PROJECTS, ...DESKTOP_APP_PROJECTS];
const STARTERS = Object.fromEntries(LINEUP.flatMap((l) => l.players.map((p) => [p.title, { ...p, line: l.key }])));

const shortTitle = (title) => {
  const starter = STARTERS[title];
  if (starter) return starter.short;
  const head = title.split(/\s[-–(]\s?/)[0];
  return head.length > 20 ? `${head.slice(0, 19)}…` : head;
};

function build() {
  const nodes = [];
  const links = [];
  const projectIndex = new Map();
  const addProject = (p) => {
    if (!projectIndex.has(p.title)) {
      const starter = STARTERS[p.title];
      projectIndex.set(p.title, nodes.length);
      nodes.push({
        id: `p:${p.title}`,
        kind: "project",
        label: shortTitle(p.title),
        number: starter?.number,
        line: starter?.line,
        project: p,
      });
    }
    return nodes[projectIndex.get(p.title)].id;
  };

  for (const gear of KIT_BAG) {
    for (const tool of [...gear.main, ...gear.extras]) {
      const spellings = SPELLINGS[tool.name];
      const titles = BY_TITLE[tool.name];
      const users = ALL_PROJECTS.filter(
        (p) =>
          (spellings && p.technologies?.some((t) => spellings.includes(t.trim().toLowerCase()))) ||
          (titles && titles.includes(p.title))
      );
      if (!users.length) continue;
      const id = `t:${tool.name}`;
      nodes.push({ id, kind: "tech", label: tool.name, Icon: tool.Icon, color: tool.color, ring: gear.color, area: gear.area, main: gear.main.includes(tool) });
      for (const p of users) links.push({ source: id, target: addProject(p) });
    }
  }
  return { nodes, links };
}

export const NETWORK = build();
