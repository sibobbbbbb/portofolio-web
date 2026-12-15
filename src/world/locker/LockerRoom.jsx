import { useRef, useState } from "react";
import { Html } from "@react-three/drei";
import { PLACES } from "../hub";
import Room from "./Room";
import KitBag from "./KitBag";
import TacticsBoard from "./TacticsBoard";
import ClubWall from "./ClubWall";
import Props from "./Props";
import Play from "./Play";

// Floating name tags in the hub view, so it is obvious what each thing in the room opens
const TAGS = [
  { spot: "locker", at: [0, 2.95, -3.6], title: "Locker No. 10", sub: "Profile & CV" },
  { spot: "kitbag", at: [PLACES.bag[0], 1.15, PLACES.bag[2] + 0.2], title: "Kit Bag", sub: "Tech stack" },
  { spot: "tactics", at: [PLACES.board[0], 0.42, PLACES.board[2] + 0.3], title: "Tactics Board", sub: "Projects" },
  { spot: "clubs", at: [PLACES.clubs[0], 0.42, PLACES.clubs[2] + 0.3], title: "Club Wall", sub: "Experience" },
  { spot: "pitch", at: [PLACES.door[0] - 0.4, 2.0, PLACES.door[2]], title: "Tunnel", sub: "To the pitch" },
];

function HubTags({ go }) {
  return [
    // the team-mates' lockers open too, but they have no spot of their own
    <Html key="lockers-hint" position={[-1.35, 0.45, -3.75]} center zIndexRange={[18, 0]}>
      <span className="pointer-events-none whitespace-nowrap border-2 border-[#111] bg-[#fffaf0] px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#111] shadow-[2px_2px_0_#111]">
        Tap a team-mate&apos;s locker
      </span>
    </Html>,
    ...TAGS.map((t) => (
    <Html key={t.spot} position={t.at} center zIndexRange={[20, 0]}>
      <button
        onClick={() => go(t.spot)}
        className="hub-tag manga-display whitespace-nowrap border-2 border-[#111] bg-[#fffaf0] px-2.5 py-1 text-center leading-none text-[#111] shadow-[3px_3px_0_#111] transition hover:-translate-y-0.5 hover:bg-[#ff8a3d]"
      >
        <span className="block text-base tracking-wide">{t.title}</span>
        <span className="block font-sans text-[10px] font-bold uppercase tracking-wider text-[#555]">{t.sub}</span>
      </button>
    </Html>
    )),
  ];
}

export default function LockerRoom({ spot, go, gear, setGear, club, setClub, filter, onSelect }) {
  const [night, setNight] = useState(false);
  const flash = useRef(0);
  return (
    <group>
      <Room spot={spot} go={go} night={night} flash={flash} />
      <Props />
      <Play enabled={spot === "hub"} night={night} setNight={setNight} flash={flash} />
      <KitBag spot={spot} go={go} gear={gear} setGear={setGear} />
      <TacticsBoard spot={spot} go={go} filter={filter} onSelect={onSelect} />
      <ClubWall spot={spot} go={go} club={club} setClub={setClub} />
      {spot === "hub" && <HubTags go={go} />}
    </group>
  );
}
