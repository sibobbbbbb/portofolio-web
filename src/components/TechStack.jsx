import { motion } from "framer-motion";
import { TECH_CATEGORIES } from "../constants";
import SectionTitle from "./SectionTitle";

// Same categories and icons as before, lined up like a squad sheet (attack first, keeper last)
const DATA_ITEMS = ["PostgreSQL", "MongoDB", "Prisma ORM", "MinIO Object Storage", "RabbitMQ"];
const byTitle = (title) => TECH_CATEGORIES.find((c) => c.title === title);

const backend = byTitle("Backend & Database");
const LINES = [
  { pos: "FW", name: "Attack", note: "Frontend and AI", groups: [byTitle("Frontend & Web"), byTitle("AI & RAG")] },
  {
    pos: "MF",
    name: "Midfield",
    note: "Backend and apps",
    groups: [
      backend && { title: "Backend", items: backend.items.filter((i) => !DATA_ITEMS.includes(i.title)) },
      byTitle("Mobile"),
      byTitle("Desktop"),
    ],
  },
  {
    pos: "DF",
    name: "Defence",
    note: "Data and messaging",
    groups: [backend && { title: "Database & Messaging", items: backend.items.filter((i) => DATA_ITEMS.includes(i.title)) }],
  },
  { pos: "GK", name: "Goalkeeper", note: "DevOps and infra", groups: [byTitle("DevOps & Infra")] },
];

// White logos would vanish on the light cards
const iconClass = (cls) => cls.replace("text-white", "text-[#111]").replace("text-4xl", "text-3xl sm:text-4xl");

const TechStack = () => {
  return (
    <div className="pb-10">
      <SectionTitle tag="03 · The Formation" title="Tech Stack" subtitle="The squad sheet: every line of the team is one layer of the stack." />

      <div className="mx-auto max-w-5xl space-y-5 sm:space-y-6">
        {LINES.map((line, li) => (
          <motion.div
            key={line.pos}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: li * 0.05 }}
            viewport={{ once: true }}
            className="pitch-strip flex flex-col gap-3 border-[3px] border-[#111] p-3 shadow-[4px_4px_0_#111] sm:gap-4 sm:p-5 sm:shadow-[6px_6px_0_#111] lg:flex-row lg:items-stretch"
          >
            <div className="flex items-center gap-3 lg:w-48 lg:flex-col lg:items-start lg:justify-center">
              <span className="manga-display flex h-10 w-10 flex-shrink-0 sm:h-12 sm:w-12 items-center justify-center rounded-full border-[3px] border-[#111] bg-[#fffaf0] text-xl text-[#111]">
                {line.pos}
              </span>
              <div>
                <p className="manga-display text-xl leading-none text-[#fffaf0] sm:text-2xl [text-shadow:2px_2px_0_#111]">{line.name}</p>
                <p className="text-xs font-bold uppercase tracking-wider text-[#fffaf0]">{line.note}</p>
              </div>
            </div>
            <div className="grid flex-1 grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {line.groups.filter(Boolean).map((group) => (
                <div key={group.title} className={`manga-card p-3 sm:col-span-1 sm:p-4 ${group.items.length > 4 ? "col-span-2" : "col-span-1"}`}>
                  <h3 className="mb-2 text-[11px] font-extrabold sm:mb-3 sm:text-xs uppercase tracking-widest text-[#d9601a]">{group.title}</h3>
                  <div className="flex flex-wrap gap-2.5 sm:gap-3">
                    {group.items.map((item) => (
                      <div key={item.title} title={item.title} className="flex flex-col items-center gap-1">
                        {item.Icon ? (
                          <item.Icon className={iconClass(item.className)} title={item.title} />
                        ) : (
                          <img src={item.src} className={item.imgClassName} alt={item.title} title={item.title} />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default TechStack;
