import { FaJava, FaMicrosoft, FaNodeJs, FaPython, FaVuejs } from "react-icons/fa";
import { RiReactjsLine } from "react-icons/ri";
import {
  SiMongodb,
  SiFlutter,
  SiDocker,
  SiHtml5,
  SiCss3,
  SiJavascript,
  SiDart,
  SiTailwindcss,
  SiPostgresql,
  SiTypescript,
  SiKotlin,
  SiSpringboot,
  SiNextdotjs,
  SiRabbitmq,
  SiNginx,
  SiBootstrap,
  SiPrometheus,
  SiGrafana,
  SiMinio,
  SiFlask,
  SiGo,
  SiFastapi,
  SiHono,
  SiPrisma,
  SiExpress,
  SiPandas,
  SiStreamlit,
  SiGit,
  SiVercel,
} from "react-icons/si";
import { TbBrain, TbBrandOffice, TbDatabaseSearch, TbFileSearch } from "react-icons/tb";
import { PiMicrosoftExcelLogoBold } from "react-icons/pi";

/*
  The trophy cabinet: every shelf is one (made up) competition.
  `cups` are the big trophies, the stack I ship real work with; `usedAt` says where.
  `medals` are the smaller wins: tools I have used, but less often.
*/
export const TROPHY_CABINET = [
  {
    key: "backend",
    competition: "Backend League",
    note: "REST APIs, services and the data behind them",
    color: "#ffd27a",
    cups: [
      { name: "Spring Boot", Icon: SiSpringboot, color: "#6db33f", usedAt: ["AHER (Akhdani)"] },
      { name: "Go", Icon: SiGo, color: "#00add8", usedAt: ["Citizen Reporting"] },
      { name: "Hono", Icon: SiHono, color: "#ff5b11", usedAt: ["TMMIN KPI dashboard"] },
      { name: "FastAPI", Icon: SiFastapi, color: "#009688", usedAt: ["RAG Academic Chatbot"] },
      { name: "Node.js · Express", Icon: FaNodeJs, color: "#5fa04e", usedAt: ["GDGoC LMS", "BEAST", "LinkInPurry"] },
    ],
    medals: [
      { name: "Java", Icon: FaJava, color: "#e76f00" },
      { name: "Python", Icon: FaPython, color: "#3776ab" },
      { name: "Express", Icon: SiExpress, color: "#111111" },
      { name: "Flask", Icon: SiFlask, color: "#111111" },
      { name: "Prisma ORM", Icon: SiPrisma, color: "#2d3748" },
      { name: "RabbitMQ", Icon: SiRabbitmq, color: "#ff6600" },
    ],
  },
  {
    key: "ai",
    competition: "AI Cup",
    note: "LLM features people can trust",
    color: "#ff8a3d",
    cups: [
      { name: "RAG", Icon: TbFileSearch, color: "#d9601a", usedAt: ["RAG Academic Chatbot"] },
      { name: "LLM APIs · OpenRouter", Icon: TbBrain, color: "#e0457b", usedAt: ["RYOKAN"] },
      { name: "ChromaDB", Icon: TbDatabaseSearch, color: "#c48a00", usedAt: ["RAG Academic Chatbot"] },
    ],
    medals: [
      { name: "pandas", Icon: SiPandas, color: "#150458" },
      { name: "Streamlit", Icon: SiStreamlit, color: "#ff4b4b" },
    ],
  },
  {
    key: "frontend",
    competition: "Frontend Shield",
    note: "Web, mobile and desktop interfaces",
    color: "#7cc4ff",
    cups: [
      { name: "React", Icon: RiReactjsLine, color: "#1fa9c9", usedAt: ["RAG Academic Chatbot", "LinkInPurry"] },
      { name: "Vue", Icon: FaVuejs, color: "#42b883", usedAt: ["TMMIN KPI dashboard", "BEAST"] },
      { name: "TypeScript", Icon: SiTypescript, color: "#3178c6", usedAt: ["TMMIN", "RYOKAN", "BEAST"] },
      { name: "Next.js", Icon: SiNextdotjs, color: "#111111", usedAt: ["RYOKAN"] },
      { name: "Flutter", Icon: SiFlutter, color: "#02569b", usedAt: ["TMMIN rework app"] },
    ],
    medals: [
      { name: "JavaScript", Icon: SiJavascript, color: "#c9a800" },
      { name: "Tailwind CSS", Icon: SiTailwindcss, color: "#06b6d4" },
      { name: "Bootstrap", Icon: SiBootstrap, color: "#7952b3" },
      { name: "HTML5", Icon: SiHtml5, color: "#e34f26" },
      { name: "CSS3", Icon: SiCss3, color: "#1572b6" },
      { name: "Dart", Icon: SiDart, color: "#0175c2" },
      { name: "Kotlin", Icon: SiKotlin, color: "#7f52ff" },
    ],
  },
  {
    key: "automation",
    competition: "Automation Trophy",
    note: "Turning paper and manual steps into workflows",
    color: "#ff7aa2",
    cups: [
      { name: "Power Platform", Icon: FaMicrosoft, color: "#742774", usedAt: ["TMMIN QC apps", "Supplier workflow"] },
      { name: "SharePoint", Icon: TbBrandOffice, color: "#038387", usedAt: ["TMMIN"] },
      { name: "Office Scripts", Icon: PiMicrosoftExcelLogoBold, color: "#217346", usedAt: ["TMMIN supplier workflow"] },
    ],
    medals: [],
  },
  {
    key: "infra",
    competition: "Infra Super Cup",
    note: "Databases, containers and shipping it",
    color: "#3fae49",
    cups: [
      { name: "PostgreSQL", Icon: SiPostgresql, color: "#336791", usedAt: ["TMMIN", "AHER", "RAG Chatbot", "BEAST"] },
      { name: "Docker", Icon: SiDocker, color: "#2496ed", usedAt: ["BEAST", "Citizen Reporting", "RAG Chatbot"] },
      { name: "Nginx", Icon: SiNginx, color: "#009639", usedAt: ["Citizen Reporting"] },
    ],
    medals: [
      { name: "MongoDB", Icon: SiMongodb, color: "#47a248" },
      { name: "MinIO", Icon: SiMinio, color: "#c72e49" },
      { name: "Prometheus", Icon: SiPrometheus, color: "#e6522c" },
      { name: "Grafana", Icon: SiGrafana, color: "#f46800" },
      { name: "Git", Icon: SiGit, color: "#f05032" },
      { name: "Vercel", Icon: SiVercel, color: "#111111" },
    ],
  },
];
