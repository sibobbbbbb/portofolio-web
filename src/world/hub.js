// The dressing room hub: every spot is a place the camera can glide to.
// The room's floor is y = 0, the back wall at z = -4.4 and the open side faces +z (towards the hub camera).

export const ROOM = { halfWidth: 6.5, back: -4.4, front: 30, height: 4.2 }; // deep enough that a pulled-back camera (portrait screens) stays inside

// Where things stand in the room
export const PLACES = {
  lockers: { x: 0, z: -4.4 }, // row of lockers on the back wall, the No. 10's in the middle
  bench: { x: 0, z: -2.5 },
  bag: [1.7, 0.47, -2.5], // the kit bag on the bench
  board: [-4.3, 2.0, -4.32], // tactics board on the back wall, left
  clubs: [4.3, 2.05, -4.36], // framed club jerseys on the back wall, right
  door: [6.5, 0, -2.55], // tunnel door in the right wall
};

// Camera for every spot (desktop framing; CameraRig widens it on narrow screens)
export const SPOTS = {
  hub: { pos: [0, 2.3, 7.3], look: [0, 1.55, -1.8], label: "Dressing room" },
  locker: { pos: [0, 1.7, 0.3], look: [0, 1.5, -4.2], label: "Locker No. 10" },
  kitbag: { pos: [1.7, 1.6, 1.6], look: [1.7, 1.25, -2.4], label: "Kit bag" },
  tactics: { pos: [-4.3, 2.1, 0.4], look: [-4.3, 2.05, -4.3], label: "Tactics board" },
  clubs: { pos: [4.3, 2.1, 0.2], look: [4.3, 2.05, -4.3], label: "Club wall" },
  pitch: { label: "To the pitch" },
};

// Order of the navigation dock
export const SPOT_ORDER = ["locker", "kitbag", "tactics", "clubs", "pitch"];

export const spotFromHash = () => {
  const h = window.location.hash.replace("#", "");
  return SPOTS[h] ? h : "hub";
};

// Short names and kit colours for the club wall (same order as EXPERIENCES).
// Plain colours only: no real club or company crests.
export const CLUBS = [
  { short: "TMMIN", color: "#d8343a", trim: "#fffaf0" },
  { short: "AKHDANI", color: "#2f6fd1", trim: "#fffaf0" },
  { short: "GDGoC ITB", color: "#3fae49", trim: "#ffd27a" },
  { short: "GIM ITB", color: "#7a4fc4", trim: "#fffaf0" },
  { short: "BEAST", color: "#d6e64a", trim: "#111111" },
];

// Magnet colours on the tactics board, per line
export const LINE_COLORS = { FW: "#ff8a3d", MF: "#7cc4ff", DF: "#3fae49", GK: "#ff7aa2" };

// "August 2026 - Present" -> "2026 – NOW"
export const seasonOf = (period) => {
  const years = period.match(/\d{4}/g) ?? [];
  const end = /present/i.test(period) ? "NOW" : years[1];
  return end && end !== years[0] ? `${years[0]} – ${end}` : years[0];
};
