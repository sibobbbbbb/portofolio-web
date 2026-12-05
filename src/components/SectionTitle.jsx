/* eslint-disable react/prop-types */
import { motion } from "framer-motion";

// Manga style section heading shared by the 2D sections: a black tag plus a big display title
const SectionTitle = ({ tag, title, subtitle }) => (
  <motion.div
    initial={{ opacity: 0, y: -20, rotate: -2 }}
    whileInView={{ opacity: 1, y: 0, rotate: 0 }}
    transition={{ type: "spring", damping: 14, stiffness: 160 }}
    viewport={{ once: true }}
    className="mb-8 mt-16 flex sm:mb-12 sm:mt-24 flex-col items-center text-center"
  >
    <span className="manga-display -rotate-2 bg-[#111] px-3 py-0.5 text-sm tracking-[0.14em] sm:text-base text-[#ff8a3d]">
      {tag}
    </span>
    <h2 className="manga-display mt-3 text-4xl text-[#111] sm:text-5xl [text-shadow:3px_3px_0_#ff8a3d] lg:text-6xl">{title}</h2>
    {subtitle && <p className="mt-3 max-w-xl text-sm text-[#444]">{subtitle}</p>}
  </motion.div>
);

export default SectionTitle;
