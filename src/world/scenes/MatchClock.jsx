import { useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { MATCH } from "../worldConfig";
import { timeline } from "../timeline";

// Plays the finale on its own: runs the match clock from kick to final whistle, slowing down for the overhead kick.
// `run` restarts it whenever it changes; `onEnd` fires once at the final whistle.
export default function MatchClock({ playing, run, onEnd }) {
  useEffect(() => {
    timeline.page = MATCH.start;
    timeline.playing = playing;
  }, [run, playing]);

  useFrame((_, delta) => {
    if (!timeline.playing) return;
    const step = Math.min(delta, 0.05); // a dropped frame should not skip the goal
    const rate = (MATCH.rates.find((r) => timeline.page < r.until) ?? MATCH.rates[MATCH.rates.length - 1]).rate;
    timeline.page = Math.min(timeline.page + rate * step, MATCH.end);
    if (timeline.page >= MATCH.end) {
      timeline.playing = false;
      onEnd?.();
    }
  });

  return null;
}
