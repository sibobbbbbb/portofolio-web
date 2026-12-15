// Shared match clock for the finale on the pitch, measured in the same "pages" as the keyframes
// in worldConfig. MatchClock advances it; the players, ball and camera read it every frame.
export const timeline = { page: 8.6, playing: false };

// handy for checking poses frame by frame in development
if (import.meta.env.DEV) window.__timeline = timeline;
