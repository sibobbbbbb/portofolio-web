import profilePict from "../assets/profile.jpg";

export const PROFILE = {
  name: "Farhan Raditya Aji",
  greeting: "Hi, I'm",
  headline: "Software Engineer · Backend & AI Applications",
  image: profilePict,
  imageAlt:
    "Profile photo of Farhan Raditya Aji with a beach background at sunset.",
  cvLink: "/CV-Farhan-Raditya-Aji-SWE.pdf",
  cvLabel: "View Resume",
  // the CV comes in two positionings
  cvs: [
    { label: "CV · Software Engineer", href: "/CV-Farhan-Raditya-Aji-SWE.pdf" },
    { label: "CV · AI Engineer", href: "/CV-Farhan-Raditya-Aji-AI.pdf" },
  ],
  seo: {
    name: "Farhan Raditya Aji - Software Engineer",
    title: "Software Engineer | Backend & Full-Stack | AI Applications",
    description:
      "Portfolio of Farhan Raditya Aji, an Informatics Engineering graduate from Institut Teknologi Bandung (ITB) who turns manual operations into connected digital systems and builds AI applications people can trust, such as a RAG academic chatbot and an LLM-gated risk system.",
  },
};

export const HERO_CONTENT = `Software engineer who turns manual, paper-based operations into connected digital systems, and builds AI applications people can trust. Now in the Quality Control department at Toyota Motor Manufacturing Indonesia (TMMIN), re-engineering QC daily management into linked apps and a KPI dashboard. Before that I built REST backends with Spring Boot, TypeScript, and Go on PostgreSQL, Docker, and CI/CD for HR, learning, and community platforms, plus a RAG academic chatbot whose every answer traces back to official sources. Informatics Engineering graduate from Institut Teknologi Bandung (ITB).`;
