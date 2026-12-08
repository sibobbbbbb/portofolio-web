import { useSyncExternalStore } from "react";

/*
  Site audio: one background track plus synthesized sound effects (Web Audio, no files).
  Off by default; browsers only allow sound after a click, which the toggle provides.
  Music: "Determination" by HydroGene (CC0), https://opengameart.org/content/determination-anime-style-music
*/

const KEY = "portfolio-sound";
const MUSIC_SRC = "/audio/determination.mp3";
const MUSIC_VOLUME = 0.32;
export const MUSIC_CREDIT = "Music: “Determination” by HydroGene (CC0, OpenGameArt)";

let enabled = false;
let ctx = null;
let master = null;
let music = null;
let noiseBuffer = null;
const listeners = new Set();

const emit = () => listeners.forEach((l) => l());

function ensureContext() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.8;
  master.connect(ctx.destination);
  // one second of white noise, reused by every noisy effect
  noiseBuffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return ctx;
}

function ensureMusic() {
  if (music) return music;
  music = new Audio(MUSIC_SRC);
  music.loop = true;
  music.preload = "auto";
  music.volume = MUSIC_VOLUME;
  return music;
}

export function setSound(on) {
  enabled = on;
  try {
    window.localStorage.setItem(KEY, on ? "on" : "off");
  } catch {
    /* storage may be blocked */
  }
  if (on) {
    ensureContext()?.resume();
    ensureMusic()
      .play()
      .catch(() => {});
  } else {
    music?.pause();
    ctx?.suspend();
  }
  emit();
}

export const toggleSound = () => setSound(!enabled);
export const isSoundOn = () => enabled;

export function useSound() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => enabled,
    () => false
  );
}

// Briefly lower the music so an effect (the crowd, a whistle) cuts through
function duck(seconds) {
  if (!music) return;
  music.volume = MUSIC_VOLUME * 0.35;
  clearTimeout(duck.t);
  duck.t = setTimeout(() => {
    if (music) music.volume = MUSIC_VOLUME;
  }, seconds * 1000);
}

// ---------- building blocks ----------

function noise(start, duration, { type = "bandpass", freq = 1000, q = 1, gain = 0.5, attack = 0.01, release = duration } = {}) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = freq;
  filter.Q.value = q;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(gain, start + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, start + release);
  src.connect(filter).connect(g).connect(master);
  src.start(start);
  src.stop(start + duration + 0.05);
  return { filter, gain: g };
}

function tone(start, duration, { type = "sine", from = 440, to = from, gain = 0.4, attack = 0.005 } = {}) {
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(from, start);
  if (to !== from) osc.frequency.exponentialRampToValueAtTime(to, start + duration);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(gain, start + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(g).connect(master);
  osc.start(start);
  osc.stop(start + duration + 0.05);
  return osc;
}

// ---------- effects ----------

const EFFECTS = {
  // referee whistle: a warbling high tone with a breathy edge
  whistle(t, long = false) {
    const d = long ? 1.1 : 0.35;
    const osc = tone(t, d, { type: "triangle", from: 2900, gain: 0.18 });
    const lfo = ctx.createOscillator();
    const depth = ctx.createGain();
    lfo.frequency.value = 28;
    depth.gain.value = 90;
    lfo.connect(depth).connect(osc.frequency);
    lfo.start(t);
    lfo.stop(t + d);
    noise(t, d, { freq: 3000, q: 6, gain: 0.05 });
    duck(d + 0.3);
  },
  // boot on ball: a low thump plus a leather slap
  kick(t) {
    tone(t, 0.18, { from: 150, to: 45, gain: 0.9 });
    noise(t, 0.06, { type: "highpass", freq: 1800, gain: 0.35, release: 0.06 });
  },
  // the spinning pass cutting the air: filtered noise that sweeps up then away
  whoosh(t, duration = 2.4) {
    const { filter } = noise(t, duration, { freq: 400, q: 4, gain: 0.32, attack: 0.25, release: duration });
    filter.frequency.setValueAtTime(400, t);
    filter.frequency.exponentialRampToValueAtTime(2600, t + duration * 0.45);
    filter.frequency.exponentialRampToValueAtTime(700, t + duration);
    // the spin: a fast flutter on top
    const lfo = ctx.createOscillator();
    const depth = ctx.createGain();
    lfo.frequency.value = 14;
    depth.gain.value = 500;
    lfo.connect(depth).connect(filter.frequency);
    lfo.start(t);
    lfo.stop(t + duration);
  },
  // manga impact frame: sub boom, crack and a short metallic ring
  impact(t) {
    tone(t, 0.7, { from: 90, to: 30, gain: 1.0 });
    noise(t, 0.35, { type: "lowpass", freq: 2500, gain: 0.7, release: 0.35 });
    tone(t, 0.5, { type: "square", from: 880, to: 620, gain: 0.06 });
    duck(1.0);
  },
  // the stadium erupts: layered noise bands swelling and fading
  cheer(t) {
    const d = 3.2;
    [
      [700, 0.8, 0.28],
      [1400, 1.2, 0.18],
      [2800, 2, 0.08],
    ].forEach(([freq, q, gain]) => noise(t, d, { freq, q, gain, attack: 0.35, release: d }));
    duck(d + 0.5);
  },
  // UI tap
  click(t) {
    tone(t, 0.07, { type: "triangle", from: 1200, to: 700, gain: 0.12 });
  },
};

// Play an effect now (or after `delay` seconds). Does nothing while sound is off.
export function sfx(name, delay = 0, ...args) {
  if (!enabled || !ctx || ctx.state !== "running") return;
  EFFECTS[name]?.(ctx.currentTime + delay, ...args);
}

// Restore the last choice, but only after the first user gesture (autoplay rules)
if (typeof window !== "undefined") {
  let wanted = false;
  try {
    wanted = window.localStorage.getItem(KEY) === "on";
  } catch {
    wanted = false;
  }
  if (wanted) {
    const resume = (e) => {
      // a click on the toggle itself decides on its own
      if (!e.target?.closest?.("[data-sound-toggle]") && !enabled) setSound(true);
      window.removeEventListener("pointerdown", resume);
      window.removeEventListener("keydown", resume);
    };
    window.addEventListener("pointerdown", resume);
    window.addEventListener("keydown", resume);
  }
}
