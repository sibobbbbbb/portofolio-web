import { BENCH, EXPERIENCES, HERO_CONTENT, LINEUP, PROFILE, TROPHY_CABINET } from "../constants";
import Contact from "../components/Contact";
import { JOB_PAGES, JOB_SHORT } from "./worldConfig";

// Readable HTML that scrolls on top of the 3D match (also keeps the content in the DOM for SEO)

const at = (page) => ({ position: "absolute", top: `${page * 100}vh`, width: "100%" });

const Panel = ({ children, className = "", tilt = "-rotate-1" }) => (
  <div className={`manga-panel pointer-events-auto p-6 ${tilt} ${className}`}>{children}</div>
);

const Tag = ({ children, className = "" }) => (
  <span
    className={`manga-display inline-block -rotate-2 bg-[#111] px-2.5 py-0.5 text-base tracking-[0.12em] text-[#ff8a3d] ${className}`}
  >
    {children}
  </span>
);

const Heading = ({ as: H = "h2", children, className = "" }) => (
  <H className={`manga-display text-4xl leading-none text-[#111] xl:text-5xl ${className}`}>{children}</H>
);

export default function Overlay({ onSelect, onSwitch2D }) {
  return (
    <div className="pointer-events-none relative w-full text-[#111]">
      {/* 1. KICK-OFF */}
      <section style={at(0)} className="flex h-screen items-center px-10 pt-20 xl:px-24">
        <Panel className="max-w-xl p-8" tilt="-rotate-[0.6deg]">
          <div className="mb-5 flex items-center gap-4">
            <img
              src={PROFILE.image}
              alt={PROFILE.imageAlt}
              className="h-16 w-16 rounded-full border-[3px] border-[#111] object-cover shadow-[3px_3px_0_#ff8a3d]"
            />
            <Tag>Kick-off · No. 10</Tag>
          </div>
          <Heading as="h1" className="text-5xl xl:text-6xl">
            {PROFILE.name}
          </Heading>
          <p className="mt-3 inline-block bg-[#7cc4ff] px-2 py-0.5 text-sm font-extrabold uppercase tracking-wide text-[#111]">
            {PROFILE.headline}
          </p>
          <p className="mt-5 text-[15px] leading-relaxed text-[#2a2a2a]">{HERO_CONTENT}</p>
          <div className="mt-7 flex flex-wrap items-center gap-4">
            {PROFILE.cvs.map((cv, i) => (
              <a
                key={cv.href}
                href={cv.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`manga-button ${i ? "manga-button-alt" : ""}`}
              >
                {cv.label}
              </a>
            ))}
            <span className="manga-display animate-pulse text-lg tracking-wider text-[#ff8a3d] [text-shadow:1px_1px_0_#111]">
              scroll to kick off ↓
            </span>
          </div>
        </Panel>
      </section>

      {/* 2. FORMATION (projects) */}
      <section style={at(2.0)} className="flex h-screen items-center px-10 xl:px-24">
        <Panel className="max-w-sm" tilt="rotate-1">
          <Tag>01 · The Starting XI</Tag>
          <Heading className="mt-3">Projects 4-3-3</Heading>
          <p className="mt-3 text-sm leading-relaxed text-[#2a2a2a]">
            Every player is one project, every line one kind of work. Click a player or a name for the breakdown.
          </p>
          <ul className="mt-4 space-y-3 text-sm">
            {LINEUP.map((l) => (
              <li key={l.key} className="border-l-4 border-[#ff8a3d] pl-3">
                <span className="manga-display text-lg tracking-wide">{l.name}</span>
                <span className="ml-2 text-xs font-bold uppercase text-[#3fae49]">{l.role}</span>
                <span className="mt-1 flex flex-wrap gap-1">
                  {l.players.map((p) => (
                    <button
                      key={p.title}
                      onClick={() => onSelect(p.project)}
                      className="border-2 border-[#111] bg-white px-1.5 text-xs font-semibold transition hover:-translate-y-0.5 hover:bg-[#ff8a3d]"
                    >
                      #{p.number} {p.short}
                    </button>
                  ))}
                </span>
              </li>
            ))}
          </ul>
          <button
            onClick={onSwitch2D}
            className="mt-4 text-xs font-bold text-[#555] underline decoration-2 underline-offset-4 hover:text-[#111]"
          >
            {BENCH.length} more on the bench in the 2D view
          </button>
        </Panel>
      </section>

      {/* 3. SEASON (experience) */}
      <section style={at(3.0)} className="flex px-10 pt-28 xl:px-24">
        <Panel className="max-w-xs" tilt="-rotate-2">
          <Tag>02 · The Season</Tag>
          <Heading className="mt-3">Experience</Heading>
          <p className="mt-2 text-sm text-[#2a2a2a]">One match per club. The board lights up the one you are reading.</p>
        </Panel>
      </section>
      {EXPERIENCES.map((job, i) => (
        <section
          key={job.company}
          style={at(JOB_PAGES[i])}
          className={`flex h-screen items-center px-10 pt-12 ${i % 2 === 0 ? "justify-start" : "justify-end"}`}
        >
          <Panel className="max-w-[22rem]" tilt={i % 2 === 0 ? "-rotate-1" : "rotate-1"}>
            <div className="flex items-center gap-2">
              <Tag>{`MD${i + 1} · vs ${JOB_SHORT[i]}`}</Tag>
              <span className="text-xs font-bold text-[#555]">{job.period}</span>
            </div>
            <h3 className="mt-3 text-xl font-extrabold">{job.role}</h3>
            <p className="text-sm font-semibold text-[#d9601a]">{job.company}</p>
            {job.team && <p className="text-xs font-bold uppercase tracking-wider text-[#3fae49]">{job.team}</p>}
            <ul className="manga-scroll mt-3 max-h-[34vh] space-y-1.5 overflow-y-auto pr-2 text-sm leading-relaxed text-[#2a2a2a]">
              {job.points.map((point) => (
                <li key={point} className="relative pl-4">
                  <span className="absolute left-0 top-[0.55em] h-2 w-2 rounded-full border-2 border-[#111] bg-[#ff8a3d]" />
                  {point}
                </li>
              ))}
            </ul>
          </Panel>
        </section>
      ))}

      {/* 4. TROPHY ROOM (tech stack): a small caption so the cabinet itself has the screen */}
      <section style={at(8.0)} className="flex h-screen items-end justify-end px-10 pb-10 xl:px-16">
        <Panel className="max-w-xs p-4" tilt="-rotate-1">
          <Tag>03 · The Trophy Room</Tag>
          <Heading className="mt-2 text-3xl xl:text-4xl">Tech Stack</Heading>
          <p className="mt-2 text-sm text-[#2a2a2a]">
            Every shelf is a competition. Big cups are the stack I ship real work with, medals the rest.
          </p>
          <ul className="sr-only">
            {TROPHY_CABINET.map((shelf) => (
              <li key={shelf.key}>
                {shelf.competition}: {[...shelf.cups, ...shelf.medals].map((c) => c.name).join(", ")}
              </li>
            ))}
          </ul>
        </Panel>
      </section>

      {/* 5. FINAL WHISTLE (contact) */}
      <section style={at(11)} className="flex h-screen items-center justify-end px-10 pt-16 xl:px-24">
        <Panel className="contact-panel w-full max-w-lg p-0" tilt="rotate-[0.6deg]">
          <div className="px-7 pt-6">
            <Tag>04 · Final Whistle</Tag>
            <Heading className="mt-3">Post-match interview</Heading>
            <p className="mt-2 text-sm text-[#2a2a2a]">Got a question for the player? The mic is yours.</p>
          </div>
          <Contact />
        </Panel>
      </section>
    </div>
  );
}
