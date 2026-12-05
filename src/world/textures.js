import * as THREE from "three";

// 3-step light ramp shared by every toon material (cel shading)
let gradient;
export function toonGradient() {
  if (!gradient) {
    gradient = new THREE.DataTexture(new Uint8Array([150, 205, 255]), 3, 1, THREE.RedFormat);
    gradient.minFilter = THREE.NearestFilter;
    gradient.magFilter = THREE.NearestFilter;
    gradient.generateMipmaps = false;
    gradient.needsUpdate = true;
  }
  return gradient;
}

// Canvas texture helper
export function canvasTexture(width, height, draw) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext("2d"), width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

// ---------- anime faces (original design) ----------
// Drawn for the front segment of the head sphere: x spans about 144 degrees, y from brow to chin.
const faceCache = {};

function drawEye(ctx, ex, ey, side, iris) {
  ctx.save();
  ctx.translate(ex, ey);
  ctx.scale(1.45, 1.45);
  const cx = 0;
  const cy = 0;
  // white of the eye
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.ellipse(cx, cy, 17, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  // big iris
  const g = ctx.createLinearGradient(0, cy - 20, 0, cy + 20);
  g.addColorStop(0, "#14101f");
  g.addColorStop(1, iris);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(cx + side * 2, cy + 2, 12.5, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#0a0810";
  ctx.beginPath();
  ctx.ellipse(cx + side * 2, cy + 3, 6, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  // highlights
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.ellipse(cx + side * 2 - 5, cy - 7, 5, 6.5, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx + side * 2 + 5, cy + 9, 2.5, 0, Math.PI * 2);
  ctx.fill();
  // thick upper lash line with a flick to the outside
  ctx.strokeStyle = "#111";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx - side * 15, cy - 14);
  ctx.quadraticCurveTo(cx, cy - 27, cx + side * 19, cy - 16);
  ctx.lineTo(cx + side * 25, cy - 21);
  ctx.stroke();
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(cx - side * 10, cy + 21);
  ctx.lineTo(cx + side * 12, cy + 20);
  ctx.stroke();
  ctx.restore();
}

export function faceTexture(expression = "focus", iris = "#5a3a22") {
  const key = `${expression}${iris}`;
  if (faceCache[key]) return faceCache[key];
  const t = canvasTexture(256, 256, (ctx) => {
    ctx.clearRect(0, 0, 256, 256);
    const L = 86; // eye centres (canvas x), right side mirrored
    const R = 170;
    const eyeY = 118;
    ctx.strokeStyle = "#111";
    ctx.lineCap = "round";

    // eyebrows: low and angled when focused, raised when happy
    ctx.lineWidth = 9;
    const brow = (x, side) => {
      ctx.beginPath();
      if (expression === "happy") {
        ctx.moveTo(x - side * 22, 66);
        ctx.quadraticCurveTo(x, 50, x + side * 24, 62);
      } else {
        ctx.moveTo(x - side * 26, 58);
        ctx.lineTo(x + side * 20, 76);
      }
      ctx.stroke();
    };
    brow(L, -1);
    brow(R, 1);

    if (expression === "happy") {
      // closed, smiling eyes
      ctx.lineWidth = 6;
      for (const x of [L, R]) {
        ctx.beginPath();
        ctx.arc(x, eyeY + 12, 22, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
      }
    } else {
      drawEye(ctx, L, eyeY, -1, iris);
      drawEye(ctx, R, eyeY, 1, iris);
    }

    // small nose
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(130, 160);
    ctx.lineTo(126, 170);
    ctx.stroke();

    // mouth
    if (expression === "shout" || expression === "happy") {
      ctx.fillStyle = "#3a0d12";
      ctx.beginPath();
      if (expression === "shout") ctx.ellipse(128, 190, 14, 17, 0, 0, Math.PI * 2);
      else {
        ctx.moveTo(104, 180);
        ctx.quadraticCurveTo(128, 222, 152, 180);
        ctx.closePath();
      }
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.stroke();
      ctx.fillStyle = "#e2585f";
      ctx.beginPath();
      ctx.ellipse(128, expression === "shout" ? 200 : 198, 8, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(116, 186);
      ctx.quadraticCurveTo(128, 182, 140, 186);
      ctx.stroke();
    }
  });
  faceCache[key] = t;
  return t;
}

// Jersey number decal (white digits with a black edge)
const numberCache = {};
export function numberTexture(n) {
  if (numberCache[n]) return numberCache[n];
  numberCache[n] = canvasTexture(128, 128, (ctx) => {
    ctx.clearRect(0, 0, 128, 128);
    ctx.font = "italic 900 96px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    ctx.lineWidth = 12;
    ctx.strokeStyle = "#111";
    ctx.strokeText(String(n), 64, 70);
    ctx.fillStyle = "#fffaf0";
    ctx.fillText(String(n), 64, 70);
  });
  return numberCache[n];
}
