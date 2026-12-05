import { useState } from "react";
import { PROJECTS, CATEGORIES } from "../constants";
import { motion, AnimatePresence } from "framer-motion";
import ProjectModal from "./ProjectModal";
import SectionTitle from "./SectionTitle";

const Projects = () => {
  const [activeTab, setActiveTab] = useState("Featured");
  const [selectedProject, setSelectedProject] = useState(null);

  const filteredProjects =
    activeTab === "All"
      ? PROJECTS
      : activeTab === "Featured"
      ? PROJECTS.filter((project) => project.featured)
      : PROJECTS.filter((project) => project.category === activeTab);

  return (
    <div className="pb-10">
      <SectionTitle
        tag="02 · Match Highlights"
        title="Projects"
        subtitle="Pick a replay. Click a card for the full breakdown."
      />

      {/* FILTER */}
      <div className="mb-8 flex flex-wrap justify-center gap-3 px-2">
        {CATEGORIES.map((category) => (
          <button
            key={category}
            onClick={() => setActiveTab(category)}
            className={`border-2 border-[#111] px-4 py-1.5 text-sm font-extrabold uppercase tracking-wide transition-all duration-200 ${
              activeTab === category
                ? "-rotate-2 bg-[#ff8a3d] text-[#111] shadow-[3px_3px_0_#111]"
                : "bg-[#fffaf0] text-[#111] hover:-translate-y-0.5 hover:bg-[#7cc4ff] hover:shadow-[3px_3px_0_#111]"
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {/* GRID */}
      <div className="manga-scroll max-h-[900px] overflow-y-auto px-1 pb-4 pt-2 sm:px-3">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project, index) => (
              <motion.div
                key={project.title}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.25 }}
                onClick={() => {
                  if (project.link) {
                    window.open(project.link, "_blank", "noopener,noreferrer");
                  } else {
                    setSelectedProject(project);
                  }
                }}
                className="manga-card group flex cursor-pointer flex-col overflow-hidden"
              >
                <div className="relative h-48 w-full overflow-hidden border-b-[3px] border-[#111] bg-white">
                  <img
                    src={project.image}
                    alt={project.alt || project.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {/* jersey number */}
                  <span className="manga-display absolute left-3 top-3 flex h-11 w-11 items-center justify-center rounded-full border-[3px] border-[#111] bg-[#ff8a3d] text-xl text-[#111]">
                    {index + 1}
                  </span>
                  <div className="absolute inset-0 flex items-center justify-center bg-[#111]/45 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    <span className="manga-display -rotate-3 border-2 border-[#111] bg-[#fffaf0] px-3 py-1 text-lg tracking-wider text-[#111] shadow-[3px_3px_0_#111]">
                      {project.link ? "Visit Website" : "Click for Details"}
                    </span>
                  </div>
                </div>

                <div className="flex flex-grow flex-col p-5">
                  <div className="mb-3">
                    <span className="bg-[#111] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-widest text-[#7cc4ff]">
                      {project.category}
                    </span>
                  </div>

                  <h3 className="mb-2 text-xl font-extrabold text-[#111]">{project.title}</h3>

                  <div className="mb-4 flex-grow">
                    <p className="line-clamp-3 text-sm leading-relaxed text-[#444]">{project.description}</p>
                  </div>

                  <div className="mt-auto flex flex-wrap gap-2 border-t-2 border-dashed border-[#111]/25 pt-4">
                    {project.technologies.slice(0, 4).map((tech) => (
                      <span key={tech} className="border border-[#111] bg-white px-2 py-0.5 text-xs font-semibold text-[#111]">
                        {tech}
                      </span>
                    ))}
                    {project.technologies.length > 4 && (
                      <span className="px-1 py-0.5 text-xs font-bold text-[#d9601a]">
                        +{project.technologies.length - 4}
                      </span>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* MODAL */}
      <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
    </div>
  );
};

export default Projects;
