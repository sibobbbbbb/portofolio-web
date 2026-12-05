import { HERO_CONTENT, PROFILE } from "../constants";
import { motion } from "framer-motion";

const containerVariants = {
  hidden: { opacity: 0, x: -60 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.5, staggerChildren: 0.25 } },
};

const childVariants = {
  hidden: { opacity: 0, x: -60 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.45 } },
};

const Profile = () => {
  return (
    <div className="pb-4 pt-4 lg:pt-10">
      <div className="flex flex-wrap items-center gap-y-10 lg:flex-row-reverse">
        {/* PLAYER CARD */}
        <div className="w-full lg:w-5/12">
          <motion.div
            initial={{ y: 40, opacity: 0, rotate: 6 }}
            animate={{ y: 0, opacity: 1, rotate: 2 }}
            transition={{ type: "spring", damping: 14, stiffness: 120, delay: 0.6 }}
            className="manga-panel mx-auto w-64 bg-[#fffaf0] p-3 sm:w-72 lg:w-[22rem]"
          >
            <div className="relative overflow-hidden border-[3px] border-[#111]">
              <img
                src={PROFILE.image}
                alt={PROFILE.imageAlt}
                className="aspect-[4/5] w-full object-cover"
                width={370}
                height={462}
                loading="eager"
              />
              <span className="manga-display absolute left-2 top-2 border-2 border-[#111] bg-[#ff8a3d] px-2 text-3xl leading-tight text-[#111]">
                10
              </span>
            </div>
            <div className="mt-3 flex items-center justify-between">
              <span className="manga-display text-2xl leading-none">FARHAN FC</span>
              <span className="bg-[#111] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-widest text-[#7cc4ff]">
                Backend · AI
              </span>
            </div>
          </motion.div>
        </div>

        {/* INTRO */}
        <div className="w-full lg:w-7/12 lg:pr-10">
          <motion.div
            className="manga-panel -rotate-[0.5deg] p-6 sm:p-8"
            initial="hidden"
            animate="visible"
            variants={containerVariants}
          >
            <motion.span
              variants={childVariants}
              className="manga-display inline-block -rotate-2 bg-[#111] px-2.5 py-0.5 text-base tracking-[0.12em] text-[#ff8a3d]"
            >
              Kick-off · {PROFILE.greeting}
            </motion.span>
            <motion.h1 variants={childVariants} className="manga-display mt-3 text-5xl leading-none text-[#111] sm:text-6xl">
              {PROFILE.name}
            </motion.h1>
            <motion.p
              variants={childVariants}
              className="mt-3 inline-block bg-[#7cc4ff] px-2 py-0.5 text-xs font-extrabold uppercase tracking-wide text-[#111] sm:text-sm"
            >
              Software Engineer · Backend & AI Systems
            </motion.p>

            <div className="sr-only">
              <h2>{PROFILE.seo.name}</h2>
              <h3>{PROFILE.seo.title}</h3>
              <p>{PROFILE.seo.description}</p>
            </div>

            <motion.p variants={childVariants} className="mt-5 text-base leading-relaxed text-[#2a2a2a] lg:text-lg">
              {HERO_CONTENT}
            </motion.p>

            <motion.div variants={childVariants} className="mt-7">
              <a
                href={PROFILE.cvLink}
                rel="noopener noreferrer"
                target="_blank"
                className="manga-button"
                aria-label={`View CV ${PROFILE.name}`}
              >
                {PROFILE.cvLabel}
              </a>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
