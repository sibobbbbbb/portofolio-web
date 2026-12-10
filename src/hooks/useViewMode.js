import { useCallback, useEffect, useState } from "react";

const KEY = "portfolio-view";

// The dressing room works with taps, so tablets get 3D by default; phones can opt in.
const wideEnough = () => window.matchMedia("(min-width: 768px)").matches;

function supports3D() {
  if (typeof window === "undefined") return false;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let webgl = false;
  try {
    const canvas = document.createElement("canvas");
    webgl = !!(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    webgl = false;
  }
  return !reduced && webgl;
}

// Chooses between the 3D world and the classic 2D site.
// ?view=2d / ?view=3d in the URL or the user's last choice override the default.
export default function useViewMode() {
  const [capable] = useState(supports3D);
  const [mode, setMode] = useState(() => {
    const param = new URLSearchParams(window.location.search).get("view");
    const saved = window.localStorage.getItem(KEY);
    const wanted = param || saved || (wideEnough() ? "3d" : "2d");
    return wanted === "3d" && capable ? "3d" : "2d";
  });

  useEffect(() => {
    document.body.style.overflow = mode === "3d" ? "hidden" : "";
  }, [mode]);

  const choose = useCallback((next) => {
    window.localStorage.setItem(KEY, next);
    window.scrollTo(0, 0);
    setMode(next);
  }, []);

  return { mode, capable, choose };
}
