/* eslint-disable react/prop-types */
import { MUSIC_CREDIT, toggleSound, useSound } from "../audio/sound";

// Speaker button: sound is off until the visitor turns it on
export default function SoundToggle({ className = "" }) {
  const on = useSound();
  return (
    <button
      type="button"
      data-sound-toggle
      onClick={toggleSound}
      aria-pressed={on}
      aria-label={on ? "Turn sound off" : "Turn sound on"}
      title={`${on ? "Sound on" : "Sound off"} · ${MUSIC_CREDIT}`}
      className={`flex items-center gap-1.5 border-2 border-[#111] px-3 py-1.5 text-xs font-bold uppercase tracking-wider shadow-[2px_2px_0_#111] transition hover:-translate-y-0.5 ${
        on ? "bg-[#ff8a3d] text-[#111]" : "bg-[#fffaf0] text-[#111]"
      } ${className}`}
    >
      <span aria-hidden="true" className="text-base leading-none">
        {on ? "🔊" : "🔈"}
      </span>
      {on ? "sound on" : "sound off"}
    </button>
  );
}

