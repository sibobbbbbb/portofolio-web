import { LINEUP } from "../constants/lineup";

// Layout of the "one football match" world.
// One stadium; the pitch runs along z (own goal at +z, the goal we score in at -z).
// Scroll position (in pages) drives both the camera and the ball.

export const PAGES = 12;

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

// Camera keyframes. `page` is the scroll position measured in viewport heights.
export const CAMERA_KEYS = [
  { page: 0.0, pos: [3.2, 1.4, 1.6], look: [-1.17, 1.1, 1.01] }, // kick-off: facing the No. 10
  { page: 0.9, pos: [2, 9, -3], look: [3, 0, 9] }, // follow the kick
  { page: 1.7, pos: [9, 31, -2], look: [8, 0, 13.5] }, // formation, top down
  { page: 2.5, pos: [9, 31, -1], look: [8, 0, 14] },
  { page: 3.3, pos: [0, 8, 4], look: [0, 11.5, 46] }, // season: the scoreboard
  { page: 6.6, pos: [0, 8.4, 6], look: [0, 11, 46] },
  { page: 7.5, pos: [8.5, 15.6, 2.6], look: [35.6, 15.6, 0.9] }, // the trophy room, close enough to read
  { page: 8.6, pos: [8.5, 15.6, 1.6], look: [35.6, 15.6, 0.3] },
  { page: 8.95, pos: [-12.4, 2.6, 1.6], look: [-9.5, 1.2, -8.5] }, // the No. 8 gets the ball, far out
  { page: 9.3, pos: [-18.2, 2.0, -7.6], look: [-10.6, 1.4, -6.6] }, // spin pass, side on
  { page: 9.55, pos: [-15.5, 2.8, 2.5], look: [-6, 6.2, -16] }, // from behind the No. 8: the ball climbs
  { page: 9.8, pos: [-10, 4.2, -9], look: [0, 5.2, -25] }, // chasing it: it hangs, then starts to dive
  { page: 9.97, pos: [7.4, 2.3, -23.8], look: [1.0, 3.3, -26.3] }, // the No. 10 sees it dropping
  { page: 10.12, pos: [6.6, 1.7, -25.6], look: [1.2, 2.1, -26.9] }, // overhead kick, slow motion
  { page: 10.4, pos: [6.2, 2.4, -24.2], look: [2.4, 2.0, -31.5] }, // into the top corner
  { page: 11.0, pos: [5.2, 2.6, -16], look: [2.2, 1.9, -30] }, // final whistle
];

// Ball keyframes (same `page` scale). The ball leads the camera through the match.
export const BALL_KEYS = [
  { page: 0.0, pos: [0, BALL_RADIUS, 0] },
  { page: 0.12, pos: [0, BALL_RADIUS, 0] },
  { page: 0.55, pos: [1.5, 3.2, 5] },
  { page: 1.0, pos: [3, BALL_RADIUS, 8.5] },
  { page: 2.5, pos: [3, BALL_RADIUS, 9] },
  { page: 3.3, pos: [-2.5, BALL_RADIUS, 27] },
  { page: 6.6, pos: [2.5, BALL_RADIUS, 27] },
  { page: 7.5, pos: [20, BALL_RADIUS, 2] },
  { page: 8.6, pos: [20, BALL_RADIUS, -3] },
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

// Page where the ball crosses the line: the GOAL! burst pops after this
export const GOAL_PAGE = 10.4;

// Manga sound effects that slam onto the screen during the finale
export const SFX = [
  { text: "SPIN PASS!!", from: 9.26, to: 9.62, side: "left" },
  { text: "OVERHEAD KICK!!", from: 9.94, to: 10.24, side: "right" },
];

// Scroll page where each experience card is centred (same order as EXPERIENCES)
export const JOB_PAGES = [3.6, 4.35, 5.1, 5.85, 6.6];

// Short names for the scoreboard (same order as EXPERIENCES)
export const JOB_SHORT = ["TMMIN", "AKHDANI", "GDGoC ITB", "GIM ITB", "BEAST"];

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
    number: p.number,
    pos: p.pos,
    line: LINE_TAG[line.key],
    label: p.short,
    project: p.project,
    x: SPOTS[line.key][i][0],
    z: SPOTS[line.key][i][1],
  }))
);

