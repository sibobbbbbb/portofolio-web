/* eslint-disable react/prop-types */
import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { sfx } from "../audio/sound";
import { FaGithub, FaTimes, FaExternalLinkAlt } from "react-icons/fa";

// Project detail modal, shared by the 2D Projects grid and the 3D city
const ProjectModal = ({ project, onClose }) => {
  // a little tap when a project opens
  useEffect(() => {
    if (project) sfx("click");
  }, [project]);

  return (
          <AnimatePresence>
      {project && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          {/* BACKDROP */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={() => onClose()}
            className="absolute inset-0 bg-[#111]/75"
          />

          {/* MODAL CONTENT */}
          <motion.div
            layoutId={`modal-${project.title}`}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="manga-scroll relative w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-[#fffaf0] border-[3px] border-[#111] shadow-[8px_8px_0_#ff8a3d] flex flex-col will-change-transform text-[#111]"
          >
            {/* CLOSE BUTTON */}
            <button
              onClick={() => onClose()}
              aria-label="Close"
              className="absolute top-4 right-4 z-10 p-2 bg-[#fffaf0] text-[#111] hover:bg-[#ff8a3d] rounded-full transition-colors border-2 border-[#111] shadow-[2px_2px_0_#111]"
            >
              <FaTimes size={20} />
            </button>

            {/* IMAGE */}
            <div className="w-full h-56 sm:h-80 relative flex-shrink-0 bg-white border-b-[3px] border-[#111]">
              <img
                src={project.image}
                alt={project.title}
                className="w-full h-full object-cover"
                loading="lazy"
              />
                          </div>

            {/* DETAIL */}
            <div className="p-6 sm:p-8 space-y-6">
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-xs font-extrabold uppercase tracking-widest bg-[#111] text-[#7cc4ff] px-3 py-1">
                    {project.category}
                  </span>
                </div>
                <h2 className="manga-display text-4xl leading-none text-[#111] mb-2">
                  {project.title}
                </h2>
              </div>

              <div className="max-w-none">
                <p className="text-[#2a2a2a] text-base leading-relaxed whitespace-pre-line text-justify">
                  {project.description}
                </p>
              </div>

              <div>
                <h4 className="text-xs font-extrabold text-[#d9601a] uppercase tracking-widest mb-3">
                  Technologies Used
                </h4>
                <div className="flex flex-wrap gap-2">
                  {project.technologies.map((tech, i) => (
                    <span
                      key={i}
                      className="text-sm font-semibold text-[#111] bg-white border-2 border-[#111] px-3 py-1"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {(project.github || project.link) && (
                <div className="pt-6 border-t-2 border-dashed border-[#111]/30 flex flex-wrap gap-4">
                  {project.github && (
                    <a
                      href={project.github}
                      target="_blank"
                      rel="noreferrer"
                      className="manga-button flex items-center gap-2"
                    >
                      <FaGithub size={20} /> View Source Code
                    </a>
                  )}
                  {project.link && (
                    <a
                      href={project.link}
                      target="_blank"
                      rel="noreferrer"
                      className="manga-button flex items-center gap-2 !bg-[#7cc4ff]"
                    >
                      <FaExternalLinkAlt size={18} /> Visit Website
                    </a>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default ProjectModal;
