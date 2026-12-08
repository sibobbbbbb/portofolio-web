// Kept in sync with the CV (curriculum-vitae/cv/cv-swe.tex)
export const EXPERIENCES = [
  {
    role: "Software Engineer Intern",
    company: "PT Toyota Motor Manufacturing Indonesia (TMMIN)",
    team: "Quality Control Department",
    period: "August 2026 - Present",
    points: [
      "Re-engineered paper-based QC daily management (~53 min of admin per checksheet) into one connected system: 4 Power Apps capture data once at the source and feed a modular KPI dashboard (Vue, Hono, PostgreSQL) built to plug in new modules.",
      "Shifted defect handling from reactive to proactive by prototyping a dashboard that flags machine measurements nearing their tolerance limit (≥80%) before they turn into defects, then aligning the IT division and system vendor on requirements to build it into the plant's measurement system.",
      "Closing a traceability gap of ~148 untracked repair hours in 3 weeks by engineering an offline-first Flutter app that logs rework per engine number.",
      "Centralized supplier quality issues, previously tracked ad hoc with no standard report, follow-up, or performance data, into one automated workflow, handling 30 cases across 23 suppliers since Nov 2026.",
    ],
  },
  {
    role: "Software Engineer Intern",
    company: "PT. Akhdani Reka Solusi",
    period: "June 2025 - September 2025",
    points: [
      "Collaborated with a fellow intern to develop the Project Management Module for AHER (Akhdani HR), giving management unified visibility over project tracking and task ownership across all internal operations for the first time.",
      "Designed the Spring Boot REST backend and PostgreSQL schema for work breakdown structures and task hierarchies behind the module.",
      "Partnered with the UI/UX team to translate design specifications into production-ready Thymeleaf/Bootstrap interfaces, delivering screens that passed stakeholder acceptance testing within the project timeline.",
    ],
  },
  {
    role: "IT Associates",
    company: "Google Developer Groups on Campus ITB",
    period: "April 2025 - October 2025",
    points: [
      "Co-architected and delivered the RESTful API backend for GDGoC ITB's LMS alongside one engineer, enabling core platform operations including user management, course delivery, and event handling.",
      "Designed and built a task submission system, including a Command Line Interface (CLI) tool published globally via npm, to facilitate efficient and standardized problem set submissions for users.",
      "Served as the primary backend liaison to the frontend team, defining API contracts and resolving integration blockers to maintain consistent data flow across the platform.",
    ],
  },
  {
    role: "Frontend Engineer",
    company: "Ganesha Interactive Media (GIM) ITB",
    period: "February 2025 - August 2025",
    points: [
      "Delivered GIM ITB's “Our Works” archive from zero, replacing manually maintained static pages with a fully dynamic, API-driven content system across four categories (Game, Visual Art, Audio Art, Story).",
      "Refactored Visual Art and Audio Art into a shared WorkCard component, eliminating duplicated logic across two sections and ensuring visual consistency without parallel maintenance overhead.",
    ],
  },
  {
    role: "Software Engineer",
    company: "Bandung Tennis Enthusiast (BEAST)",
    period: "January 2025 - May 2025",
    points: [
      "Built BEAST's first digital platform, replacing manual spreadsheet membership tracking, offline event coordination, and trainer notes with a unified web system serving the active sports community.",
      "Implemented secure user authentication and authorization using JWT and Google OAuth 2.0.",
      "Designed a normalized PostgreSQL schema with Prisma ORM and deployed the full stack with Docker, establishing CI/CD pipelines that removed manual deployment steps and enabled continuous delivery.",
    ],
  },
];
