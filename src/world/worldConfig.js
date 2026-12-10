import { LINEUP } from "../constants/lineup";

// Layout of the "one football match" world.
// One stadium; the pitch runs along z (own goal at +z, the goal we score in at -z).
// The finale runs on a match clock measured in "pages" (see timeline.js), which drives the camera and the ball.

export const COLORS = {
  orange: "#ff8a3d",
  grass: "#3fae49",
  grassDark: "#359a3f",
  sky: "#7cc4ff",
  ink: "#111111",
  paper: "#fffaf0",
  pink: "#ff7aa2",
  sun: "#ffd27a",
  kit: "#ff8a3d",
  shorts: "#1d2433",
  keeper: "#7cc4ff",
  skin: "#f1c9a5",
};

export const PITCH = { width: 40, length: 64 }; // x by z
export const GOAL = { width: 7.2, height: 2.6, depth: 2.2 };
export const BALL_RADIUS = 0.34;

// Camera keyframes for the pitch. `page` is the match clock (timeline.page).
export const CAMERA_KEYS = [
  { page: 8.6, pos: [-4.5, 3.4, 8.5], look: [-10, 1.1, -3] }, // walking out: wide on the No. 8
  { page: 8.95, pos: [-12.4, 2.6, 1.6], look: [-9.5, 1.2, -8.5] }, // the No. 8 gets the ball, far out
  { page: 9.3, pos: [-18.2, 2.0, -7.6], look: [-10.6, 1.4, -6.6] }, // spin pass, side on
  { page: 9.55, pos: [-15.5, 2.8, 2.5], look: [-6, 6.2, -16] }, // from behind the No. 8: the ball climbs
  { page: 9.8, pos: [-10, 4.2, -9], look: [0, 5.2, -25] }, // chasing it: it hangs, then starts to dive
  { page: 9.97, pos: [7.4, 2.3, -23.8], look: [1.0, 3.3, -26.3] }, // the No. 10 sees it dropping
  { page: 10.12, pos: [6.6, 1.7, -25.6], look: [1.2, 2.1, -26.9] }, // overhead kick, slow motion
  { page: 10.4, pos: [6.2, 2.4, -24.2], look: [2.4, 2.0, -31.5] }, // into the top corner
  { page: 11.0, pos: [5.2, 2.6, -16], look: [2.2, 1.9, -30] }, // final whistle
];

// Ball keyframes (same `page` scale).
export const BALL_KEYS = [
  { page: 8.6, pos: [-3, BALL_RADIUS, 3] }, // played out to the No. 8
  { page: 8.9, pos: [-11.72, BALL_RADIUS, -4.47] }, // at the feet of the No. 8, far out
  { page: 9.34, pos: [-11.72, BALL_RADIUS, -4.47] },
  { page: 9.48, pos: [-9.90, 4.4, -9.43] }, // spin pass: climbs steeply...
  { page: 9.62, pos: [-7.43, 7.8, -15.51] },
  { page: 9.76, pos: [-4.71, 8.3, -20.23] }, // ...hangs at the top of the arc...
  { page: 9.9, pos: [-1.81, 6.0, -23.64] }, // ...then dives
  { page: 10.02, pos: [0.17, 3.7, -25.78] },
  { page: 10.12, pos: [1.25, 2.4, -26.95] }, // meets the boot (overhead kick)
  { page: 10.4, pos: [2.7, 2.2, -32.5] }, // top corner
  { page: 10.6, pos: [2.5, 1.0, -33.4] },
  { page: 11.0, pos: [2.3, BALL_RADIUS, -33.4] },
];

// Kickers that run up and strike with a normal instep kick
export const STRIKER = {
  // the No. 10 at kick-off
  kickoff: {
    number: 10,
    captain: true,
    position: [-0.22, 0, -0.52],
    rotation: 0.6,
    phase: 0,
    runUp: 0,
    runFrom: -2,
    windFrom: 0,
    strikeFrom: 0.06,
    strikeTo: 0.13,
  },
  // the No. 8 who plays the spinning pass into the box
  pass: {
    number: 8,
    captain: false,
    position: [-12, 0, -4],
    rotation: Math.atan2(13.2, -22.1),
    phase: 0.8,
    runUp: 2.5,
    runFrom: 8.85,
    windFrom: 9.12,
    strikeFrom: 9.3,
    strikeTo: 9.38,
  },
};

// The spinning pass: the ball spins hard and leaves a spiral trail between these pages
export const DRIVE = { from: 9.34, to: 10.1 };

// The No. 10's overhead kick (all pages). He stands with his back to goal and flips over the ball.
export const OVERHEAD = {
  position: [1.2, 0, -26.1],
  rotation: 0,
  celebrateRotation: 1.1,
  crouchFrom: 9.8,
  takeOff: 9.9,
  contact: 10.12,
  land: 10.24,
  standUp: 10.42,
  standDone: 10.6,
};

// The finale on the pitch runs from MATCH.start to MATCH.end on the match clock.
// `rates` are pages per second, so the overhead kick plays in slow motion.
export const MATCH = {
  start: 8.6,
  end: 11,
  rates: [
    { until: 9.8, rate: 0.45 },
    { until: 10.3, rate: 0.16 },
    { until: 11, rate: 0.4 },
  ],
};

// Page where the ball crosses the line: the GOAL! burst pops after this
export const GOAL_PAGE = 10.4;

// Manga sound effects that slam onto the screen during the finale
export const SFX = [
  { text: "SPIN PASS!!", from: 9.26, to: 9.62, side: "left" },
  { text: "OVERHEAD KICK!!", from: 9.94, to: 10.24, side: "right" },
];

// The 4-3-3: every player is one project, every line one kind of work. Own goal is at +z.
// Spots are listed left to right inside each line (the team attacks towards -z, so left is -x).
const SPOTS = {
  FW: [[-11, 5], [0, 5.5], [11, 5]],
  MF: [[-8, 12.5], [0, 14], [8, 12.5]],
  DF: [[-12, 20], [-4.5, 21.5], [4.5, 21.5], [12, 20]],
  GK: [[0, 27]],
};
const LINE_TAG = { FW: "AI", MF: "PRODUCT", DF: "BACKEND", GK: "QUALITY" };

export const FORMATION = LINEUP.flatMap((line) =>
  line.players.map((p, i) => ({
    key: line.key,
    number: p.number,
    pos: p.pos,
    line: LINE_TAG[line.key],
    label: p.short,
    project: p.project,
    x: SPOTS[line.key][i][0],
    z: SPOTS[line.key][i][1],
  }))
);


// The free kick mini-game after the finale: the visitor aims at four targets in the goal.
// The goal mouth is the plane z = FREE_KICK.lineZ (the goal we score in stands at z = -PITCH.length / 2).
export const FREE_KICK = {
  spot: [0, BALL_RADIUS, -24.5],
  camera: { pos: [0, 1.6, -20.4], look: [0, 1.3, -32] },
  lineZ: -PITCH.length / 2 - 0.05,
  flight: 0.75, // seconds from boot to goal line
  radius: 0.55, // target ring size
  targets: [
    { key: "github", label: "GITHUB", x: -2.4, y: 1.8, color: "#ffd27a" },
    { key: "linkedin", label: "LINKEDIN", x: 2.4, y: 1.8, color: "#7cc4ff" },
    { key: "cv", label: "CV", x: -2.4, y: 0.72, color: "#ff7aa2" },
    { key: "contact", label: "CONTACT", x: 2.4, y: 0.72, color: "#ff8a3d" },
  ],
};
