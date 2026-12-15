import { BENCH, EXPERIENCES, HERO_CONTENT, KIT_BAG, LINEUP, PROFILE, SOCIAL_LINKS } from "../constants";
import Contact from "../components/Contact";
import GearIcon from "../components/GearIcon";
import ScoutingNetwork from "../components/ScoutingNetwork";
import { useState } from "react";
import { CLUBS, LINE_COLORS, SPOTS, SPOT_ORDER, seasonOf } from "./hub";

// The readable side of the 3D dressing room: one panel per spot, plus the navigation dock.

const Tag = ({ children, className = "" }) => (
  <span className={`manga-display inline-block -rotate-2 bg-[#111] px-2.5 py-0.5 text-sm tracking-[0.12em] text-[#ff8a3d] ${className}`}>
    {children}
  </span>
);

const Heading = ({ as: H = "h2", children, className = "" }) => (
  <H className={`manga-display text-3xl leading-none text-[#111] lg:text-4xl ${className}`}>{children}</H>
);

const Hint = ({ children }) => <p className="mt-1 text-xs font-semibold text-[#777]">{children}</p>;

// `compact`: the hub intro is a short card, so the room itself keeps the screen
function Panel({ wide, onBack, children, label, compact = false }) {
  const place = wide
    ? compact
      ? "left-6 bottom-20 w-[25rem] xl:left-10"
      : "right-6 top-24 bottom-24 w-[26rem] xl:right-10"
    : "inset-x-2 bottom-[4.25rem] max-h-[42vh] sm:inset-x-6";

  return (
    <section aria-label={label} className={`fixed z-20 flex ${place}`}>
      <div className="hub-panel manga-panel flex min-h-0 w-full flex-col p-0 text-[#111]">
        {onBack && (
          <button
            onClick={onBack}
            className="self-start border-b-2 border-r-2 border-[#111] bg-[#111] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#fffaf0] transition hover:bg-[#ff8a3d] hover:text-[#111]"
          >
            ← Dressing room
          </button>
        )}
        <div className="manga-scroll min-h-0 flex-1 overflow-y-auto px-5 pb-5 pt-3">{children}</div>
      </div>
    </section>
  );
}

function HubIntro() {
  return (
    <>
      <div className="flex items-center gap-3">
        <img src={PROFILE.image} alt={PROFILE.imageAlt} className="h-12 w-12 rounded-full border-[3px] border-[#111] object-cover shadow-[2px_2px_0_#ff8a3d]" />
        <Tag>Welcome to the dressing room</Tag>
      </div>
      <Heading as="h1" className="mt-3">
        {PROFILE.name}
      </Heading>
      <p className="mt-2 inline-block bg-[#7cc4ff] px-2 py-0.5 text-xs font-extrabold uppercase tracking-wide">{PROFILE.headline}</p>
      <p className="mt-3 text-sm leading-relaxed text-[#2a2a2a]">
        Look around before the match: my locker, my kit bag, the tactics board and the clubs I have played for. Click anything in the
        room, or pick a spot below. When you are ready, the tunnel leads out to the pitch.
      </p>
      <p className="mt-2 text-xs font-bold text-[#d9601a]">
        Also try: juggle the ball, open the other lockers, blow the whistle, flip the light switch.
      </p>
    </>
  );
}

function ProfilePanel() {
  return (
    <>
      <Tag>Locker No. 10</Tag>
      <Heading className="mt-3">{PROFILE.name}</Heading>
      <p className="mt-2 inline-block bg-[#7cc4ff] px-2 py-0.5 text-xs font-extrabold uppercase tracking-wide">{PROFILE.headline}</p>
      <Hint>Drag the jersey to turn it around.</Hint>
      <p className="mt-3 text-sm leading-relaxed text-[#2a2a2a]">{HERO_CONTENT}</p>
      <div className="mt-4 flex flex-wrap gap-3">
        {PROFILE.cvs.map((cv, i) => (
          <a key={cv.href} href={cv.href} target="_blank" rel="noopener noreferrer" className={`manga-button text-base ${i ? "manga-button-alt" : ""}`}>
            {cv.label}
          </a>
        ))}
      </div>
      <div className="mt-4 flex gap-2">
        {SOCIAL_LINKS.map(({ Icon, href, label }) => (
          <a
            key={label}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 border-2 border-[#111] bg-white px-2 py-1 text-xs font-bold transition hover:-translate-y-0.5 hover:bg-[#ff8a3d]"
          >
            <Icon aria-hidden="true" /> {label}
          </a>
        ))}
      </div>
    </>
  );
}

// Full-screen scouting network over the dressing room
function NetworkOverlay({ onClose, onSelect }) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#111]/70 p-3 sm:p-8" onClick={onClose}>
      <div className="w-full max-w-6xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-2 flex justify-end">
          <button onClick={onClose} className="border-2 border-[#111] bg-[#fffaf0] px-3 py-1 text-xs font-bold uppercase tracking-wider shadow-[2px_2px_0_#111] hover:bg-[#ff8a3d]">
            Close ✕
          </button>
        </div>
        <ScoutingNetwork onSelect={onSelect} height={Math.min(640, window.innerHeight - 140)} />
      </div>
    </div>
  );
}

function KitBagPanel({ gear, setGear, onSelect }) {
  const item = KIT_BAG[gear];
  const [network, setNetwork] = useState(false);
  return (
    <>
      <button
        onClick={() => setNetwork(true)}
        className="manga-display mb-3 w-full border-[3px] border-[#111] bg-[#1d2433] px-3 py-2 text-left text-lg tracking-wider text-[#fffaf0] shadow-[3px_3px_0_#ff8a3d] transition hover:-translate-y-0.5"
      >
        🗺 Open the scouting network
        <span className="block font-sans text-[11px] font-semibold normal-case tracking-normal text-[#f3e3cf]/80">Which tool went into which project, as a live graph</span>
      </button>
      {network && <NetworkOverlay onClose={() => setNetwork(false)} onSelect={onSelect} />}
      <Tag>The Kit Bag · Tech Stack</Tag>
      <Hint>Pick a piece of gear; drag the one in front to turn it.</Hint>
      <div className="mt-3 flex flex-wrap gap-1.5" role="tablist">
        {KIT_BAG.map((g, i) => (
          <button
            key={g.key}
            role="tab"
            aria-selected={i === gear}
            onClick={() => setGear(i)}
            className={`flex items-center gap-1 border-2 border-[#111] px-1.5 py-0.5 text-xs font-bold transition hover:-translate-y-0.5 ${
              i === gear ? "bg-[#111] text-[#fffaf0]" : "bg-white text-[#111]"
            }`}
          >
            <GearIcon gear={g.gear} color={g.color} className="h-5 w-5" />
            {g.area}
          </button>
        ))}
      </div>
      <div className="mt-4 flex items-center gap-3">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-[3px] border-[#111]" style={{ background: item.color }}>
          <GearIcon gear={item.gear} color="#fffaf0" className="h-8 w-8" />
        </span>
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#777]">{item.gearName}</p>
          <Heading className="text-2xl lg:text-3xl">{item.area}</Heading>
          <p className="text-xs font-semibold text-[#555]">{item.note}</p>
        </div>
      </div>
      <ul className="mt-4 space-y-2.5">
        {item.main.map((tool) => {
          const Icon = tool.Icon;
          return (
            <li key={tool.name} className="flex items-start gap-2.5">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md border-2 border-[#111] bg-[#fffaf0]">
                <Icon className="text-lg" style={{ color: tool.color }} aria-hidden="true" />
              </span>
              <span>
                <span className="block text-sm font-extrabold leading-tight">{tool.name}</span>
                <span className="block text-[11px] leading-snug text-[#555]">Used in {tool.usedAt.join(" · ")}</span>
              </span>
            </li>
          );
        })}
      </ul>
      {item.extras.length > 0 && (
        <>
          <p className="mt-4 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#777]">Also in the bag</p>
          <ul className="mt-1.5 flex flex-wrap gap-1.5">
            {item.extras.map((tool) => {
              const Icon = tool.Icon;
              return (
                <li key={tool.name} className="flex items-center gap-1 border-2 border-[#111] bg-white px-1.5 py-0.5 text-[11px] font-bold">
                  <Icon style={{ color: tool.color }} aria-hidden="true" />
                  {tool.name}
                </li>
              );
            })}
          </ul>
        </>
      )}
    </>
  );
}

const FILTERS = [{ key: "ALL", name: "All", role: "Whole XI" }, ...LINEUP.map((l) => ({ key: l.key, name: l.name, role: l.role }))];

function TacticsPanel({ filter, setFilter, onSelect }) {
  const lines = filter === "ALL" ? LINEUP : LINEUP.filter((l) => l.key === filter);
  return (
    <>
      <Tag>The Tactics Board · Projects</Tag>
      <Hint>Every magnet is a project, every line one kind of work. Tap one for the breakdown, or drag it around.</Hint>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            aria-pressed={filter === f.key}
            className={`border-2 border-[#111] px-2 py-0.5 text-xs font-bold transition hover:-translate-y-0.5 ${
              filter === f.key ? "bg-[#111] text-[#fffaf0]" : "bg-white"
            }`}
            title={f.role}
          >
            {f.key === "ALL" ? "All" : `${f.key} · ${f.role}`}
          </button>
        ))}
      </div>
      <ul className="mt-4 space-y-3 text-sm">
        {lines.map((l) => (
          <li key={l.key} className="border-l-4 pl-3" style={{ borderColor: LINE_COLORS[l.key] }}>
            <span className="manga-display text-lg tracking-wide">{l.name}</span>
            <span className="ml-2 text-xs font-bold uppercase text-[#3fae49]">{l.role}</span>
            <p className="text-xs text-[#555]">{l.note}</p>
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
      <p className="mt-5 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#777]">On the bench ({BENCH.length})</p>
      <div className="mt-1.5 flex flex-wrap gap-1">
        {BENCH.map((p) => (
          <button
            key={p.title}
            onClick={() => onSelect(p)}
            className="border-2 border-dashed border-[#111] bg-[#fffaf0] px-1.5 text-[11px] font-semibold transition hover:bg-[#7cc4ff]"
          >
            {p.title}
          </button>
        ))}
      </div>
    </>
  );
}

function ClubsPanel({ club, setClub }) {
  const job = EXPERIENCES[club];
  return (
    <>
      <Tag>The Club Wall · Experience</Tag>
      <Hint>One framed shirt for every club I have played for.</Hint>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {EXPERIENCES.map((j, i) => (
          <button
            key={j.company}
            onClick={() => setClub(i)}
            aria-pressed={club === i}
            className={`flex items-center gap-1.5 border-2 border-[#111] px-2 py-0.5 text-xs font-bold transition hover:-translate-y-0.5 ${
              club === i ? "bg-[#111] text-[#fffaf0]" : "bg-white"
            }`}
          >
            <span className="h-2.5 w-2.5 rounded-full border border-[#111]" style={{ background: CLUBS[i].color }} />
            {CLUBS[i].short}
          </button>
        ))}
      </div>
      <h3 className="mt-4 text-xl font-extrabold leading-tight">{job.role}</h3>
      <p className="text-sm font-semibold text-[#d9601a]">{job.company}</p>
      {job.team && <p className="text-xs font-bold uppercase tracking-wider text-[#3fae49]">{job.team}</p>}
      <p className="text-xs font-bold text-[#555]">
        {job.period} · season {seasonOf(job.period)}
      </p>
      <ul className="mt-3 space-y-1.5 text-sm leading-relaxed text-[#2a2a2a]">
        {job.points.map((point) => (
          <li key={point} className="relative pl-4">
            <span className="absolute left-0 top-[0.55em] h-2 w-2 rounded-full border-2 border-[#111] bg-[#ff8a3d]" />
            {point}
          </li>
        ))}
      </ul>
    </>
  );
}

const GITHUB = SOCIAL_LINKS.find((l) => l.label === "Github");
const LINKEDIN = SOCIAL_LINKS.find((l) => l.label === "LinkedIn");

const SmallButton = ({ onClick, children, className = "" }) => (
  <button onClick={onClick} className={`border-2 border-[#111] px-2 py-0.5 text-xs font-bold transition hover:-translate-y-0.5 ${className}`}>
    {children}
  </button>
);

const LinkOut = ({ link, text }) => (
  <a href={link.href} target="_blank" rel="noopener noreferrer" className="manga-button inline-flex items-center gap-2 text-base">
    <link.Icon aria-hidden="true" /> {text}
  </a>
);

// What a target in the goal opens. "menu" lists all of them, for anyone who skips the game.
function Reward({ reward, setReward, onReplay }) {
  const body = {
    github: (
      <>
        <Heading className="mt-3">Top bins: GitHub</Heading>
        <p className="mt-2 text-sm text-[#2a2a2a]">The code behind the projects on the tactics board, and more.</p>
        <div className="mt-4">
          <LinkOut link={GITHUB} text="Open my GitHub" />
        </div>
      </>
    ),
    linkedin: (
      <>
        <Heading className="mt-3">Top bins: LinkedIn</Heading>
        <p className="mt-2 text-sm text-[#2a2a2a]">Connect with me, or send a message there.</p>
        <div className="mt-4">
          <LinkOut link={LINKEDIN} text="Open my LinkedIn" />
        </div>
      </>
    ),
    cv: (
      <>
        <Heading className="mt-3">Low and hard: my CV</Heading>
        <p className="mt-2 text-sm text-[#2a2a2a]">Two versions, depending on the role.</p>
        <div className="mt-4 flex flex-wrap gap-3">
          {PROFILE.cvs.map((cv, i) => (
            <a key={cv.href} href={cv.href} target="_blank" rel="noopener noreferrer" className={`manga-button text-base ${i ? "manga-button-alt" : ""}`}>
              {cv.label}
            </a>
          ))}
        </div>
      </>
    ),
    contact: (
      <div className="contact-panel">
        <Heading className="mt-3">Post-match interview</Heading>
        <p className="mt-1 text-sm text-[#2a2a2a]">Got a question for the player? The mic is yours.</p>
        <Contact />
      </div>
    ),
    menu: (
      <>
        <Heading className="mt-3">No time for a free kick?</Heading>
        <p className="mt-2 text-sm text-[#2a2a2a]">Everything in the goal, one tap away.</p>
        <div className="mt-4 flex flex-col gap-2">
          <SmallButton onClick={() => setReward("contact")} className="bg-[#ff8a3d] py-1.5 text-sm">
            ✉ Contact me
          </SmallButton>
          <SmallButton onClick={() => setReward("cv")} className="bg-[#ff7aa2] py-1.5 text-sm">
            CV (SWE / AI)
          </SmallButton>
          <a href={GITHUB.href} target="_blank" rel="noopener noreferrer" className="border-2 border-[#111] bg-[#ffd27a] px-2 py-1.5 text-center text-sm font-bold">
            GitHub ↗
          </a>
          <a href={LINKEDIN.href} target="_blank" rel="noopener noreferrer" className="border-2 border-[#111] bg-[#7cc4ff] px-2 py-1.5 text-center text-sm font-bold">
            LinkedIn ↗
          </a>
        </div>
      </>
    ),
  }[reward];
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Tag>{reward === "menu" ? "Final Whistle" : "GOAL!!"}</Tag>
        <span className="flex gap-1.5">
          <SmallButton onClick={() => setReward(null)} className="bg-[#fffaf0]">
            ⚽ Shoot again
          </SmallButton>
          <SmallButton onClick={onReplay} className="bg-[#ffd27a]">
            ↺ Replay the goal
          </SmallButton>
        </span>
      </div>
      {body}
    </>
  );
}

// Your turn: how to take the free kick, plus the last attempt's verdict
function FreeKickHint({ shot, onSkip, onReplay }) {
  const verdict = shot && (shot.kind === "goal" ? "GOAL! But it missed the targets. Aim for a ring." : "Wide! Have another go.");
  return (
    <div className="pointer-events-none fixed inset-x-2 top-20 z-20 flex justify-center sm:top-24">
      <div className="manga-panel pointer-events-auto max-w-md px-4 py-3 text-center text-[#111]">
        <Tag>Your free kick</Tag>
        <p className="mt-2 text-sm font-semibold">Hold to aim at a ring in the goal, let go to shoot. Every ring opens something.</p>
        {verdict && (
          <p key={shot.at} className="mt-1 text-sm font-extrabold text-[#d9601a]" aria-live="polite">
            {verdict}
          </p>
        )}
        <div className="mt-2 flex justify-center gap-2">
          <SmallButton onClick={onSkip} className="bg-[#fffaf0]">
            Skip the game →
          </SmallButton>
          <SmallButton onClick={onReplay} className="bg-[#ffd27a]">
            ↺ Replay the goal
          </SmallButton>
        </div>
      </div>
    </div>
  );
}

// Bottom dock: every spot one tap away (also the keyboard route through the room)
export function Dock({ spot, go, wide }) {
  return (
    <nav
      aria-label="Dressing room"
      className={`fixed bottom-3 z-30 flex gap-1.5 ${wide ? "left-1/2 -translate-x-1/2" : "inset-x-2 overflow-x-auto pb-1 sm:inset-x-6"}`}
    >
      {SPOT_ORDER.map((s) => (
        <button
          key={s}
          onClick={() => go(spot === s ? "hub" : s)}
          aria-current={spot === s ? "page" : undefined}
          className={`manga-display shrink-0 whitespace-nowrap border-2 border-[#111] px-3 py-1.5 text-sm tracking-wider shadow-[2px_2px_0_#111] transition hover:-translate-y-0.5 ${
            spot === s ? "bg-[#ff8a3d] text-[#111]" : s === "pitch" ? "bg-[#3fae49] text-[#111]" : "bg-[#fffaf0] text-[#111]"
          }`}
        >
          {SPOTS[s].label}
        </button>
      ))}
    </nav>
  );
}

export default function HubOverlay(props) {
  const { spot, go, wide, gear, setGear, club, setClub, filter, setFilter, onSelect, ended, onReplay, onSkip, reward, setReward, shot } = props;
  const back = () => go("hub");
  if (spot === "pitch") {
    if (ended && reward)
      return (
        <Panel wide={wide} onBack={back} label="After the match">
          <Reward reward={reward} setReward={setReward} onReplay={onReplay} />
        </Panel>
      );
    if (ended) return <FreeKickHint shot={shot} onSkip={() => setReward("menu")} onReplay={onReplay} />;
    return (
      <button
        onClick={onSkip}
        className="fixed right-6 top-24 z-20 border-2 border-[#111] bg-[#fffaf0] px-3 py-1 text-xs font-bold uppercase tracking-wider shadow-[2px_2px_0_#111] transition hover:bg-[#ff8a3d]"
      >
        Skip to the final whistle →
      </button>
    );
  }
  const panels = {
    hub: <HubIntro />,
    locker: <ProfilePanel />,
    kitbag: <KitBagPanel gear={gear} setGear={setGear} onSelect={onSelect} />,
    tactics: <TacticsPanel filter={filter} setFilter={setFilter} onSelect={onSelect} />,
    clubs: <ClubsPanel club={club} setClub={setClub} />,
  };
  return (
    <Panel wide={wide} onBack={spot === "hub" ? null : back} label={SPOTS[spot].label} compact={spot === "hub"}>
      {panels[spot]}
    </Panel>
  );
}
