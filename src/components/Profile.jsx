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
      <div className="flex flex-wrap items-center gap-y-7 sm:gap-y-10 lg:flex-row-reverse">
        {/* PLAYER CARD */}
        <div className="w-full lg:w-5/12">
          <motion.div
            initial={{ y: 40, opacity: 0, rotate: 6 }}
            animate={{ y: 0, opacity: 1, rotate: 2 }}
            transition={{ type: "spring", damping: 14, stiffness: 120, delay: 0.6 }}
            className="manga-panel mx-auto w-48 bg-[#fffaf0] p-2 sm:w-72 sm:p-3 lg:w-[22rem]"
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
              <span className="manga-display absolute left-2 top-2 border-2 border-[#111] bg-[#ff8a3d] px-2 text-2xl leading-tight sm:text-3xl text-[#111]">
                10
              </span>
            </div>
            <div className="mt-2 flex items-center justify-between sm:mt-3">
              <span className="manga-display whitespace-nowrap text-xl leading-none sm:text-2xl">FARHAN FC</span>
              <span className="whitespace-nowrap bg-[#111] px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-[#7cc4ff] sm:px-2 sm:text-[10px] sm:tracking-widest">
                SWE · AI
              </span>
            </div>
          </motion.div>
        </div>

        {/* INTRO */}
        <div className="w-full lg:w-7/12 lg:pr-10">
          <motion.div
            className="manga-panel -rotate-[0.5deg] p-5 sm:p-8"
            initial="hidden"
            animate="visible"
            variants={containerVariants}
          >
            <motion.span
              variants={childVariants}
              className="manga-display inline-block -rotate-2 bg-[#111] px-2.5 py-0.5 text-sm tracking-[0.12em] text-[#ff8a3d] sm:text-base"
            >
              Kick-off · {PROFILE.greeting}
            </motion.span>
            <motion.h1 variants={childVariants} className="manga-display mt-3 text-4xl leading-none text-[#111] sm:text-6xl">
              {PROFILE.name}
            </motion.h1>
            <motion.p
              variants={childVariants}
              className="mt-3 inline-block bg-[#7cc4ff] px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-[#111] sm:text-sm"
            >
              {PROFILE.headline}
            </motion.p>

            <div className="sr-only">
              <h2>{PROFILE.seo.name}</h2>
              <h3>{PROFILE.seo.title}</h3>
              <p>{PROFILE.seo.description}</p>
            </div>

            <motion.p variants={childVariants} className="mt-4 text-sm leading-relaxed text-[#2a2a2a] sm:mt-5 sm:text-base lg:text-lg">
              {HERO_CONTENT}
            </motion.p>

            <motion.div variants={childVariants} className="mt-5 flex flex-wrap gap-3 sm:mt-7 sm:gap-4">
              {PROFILE.cvs.map((cv, i) => (
                <a
                  key={cv.href}
                  href={cv.href}
                  rel="noopener noreferrer"
                  target="_blank"
                  className={`manga-button ${i ? "manga-button-alt" : ""}`}
                  aria-label={`${cv.label} of ${PROFILE.name}`}
                >
                  {cv.label}
                </a>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
