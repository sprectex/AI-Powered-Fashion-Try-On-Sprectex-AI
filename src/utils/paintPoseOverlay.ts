import type { NormalizedLandmark } from "@mediapipe/tasks-vision";
import { PoseLandmarker } from "@mediapipe/tasks-vision";
import { fittedImageRectFromElement } from "./imageContainGeometry";

/** AI Mirror tech overlay — gold neural lines (no text labels). */
const LINE_GLOW = "rgba(197, 160, 89, 0.28)";
const LINE_CORE = "rgba(232, 200, 114, 0.95)";
const LINE_CORE_SOFT = "rgba(197, 160, 89, 0.75)";
const NODE_RING = "rgba(232, 200, 114, 0.9)";
const NODE_CORE = "rgba(255, 248, 230, 0.98)";
const NODE_HALO = "rgba(197, 160, 89, 0.22)";

/** Key body joints get diamond markers; others stay as small dots. */
const PRIMARY_JOINTS = new Set([
  0, 11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28,
]);

type Pt = { x: number; y: number };

function drawAiBone(ctx: CanvasRenderingContext2D, a: Pt, b: Pt) {
  ctx.strokeStyle = LINE_GLOW;
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.stroke();

  ctx.strokeStyle = LINE_CORE_SOFT;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.stroke();

  ctx.strokeStyle = LINE_CORE;
  ctx.lineWidth = 1.15;
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.stroke();
}

function drawAiNode(ctx: CanvasRenderingContext2D, p: Pt, primary: boolean) {
  const r = primary ? 5.2 : 2.8;

  ctx.beginPath();
  ctx.arc(p.x, p.y, r + (primary ? 4 : 2), 0, Math.PI * 2);
  ctx.fillStyle = NODE_HALO;
  ctx.fill();

  if (primary) {
    const s = r + 1.5;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - s);
    ctx.lineTo(p.x + s, p.y);
    ctx.lineTo(p.x, p.y + s);
    ctx.lineTo(p.x - s, p.y);
    ctx.closePath();
    ctx.strokeStyle = NODE_RING;
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  ctx.beginPath();
  ctx.arc(p.x, p.y, primary ? 2.4 : 1.6, 0, Math.PI * 2);
  ctx.fillStyle = NODE_CORE;
  ctx.fill();
  ctx.strokeStyle = NODE_RING;
  ctx.lineWidth = 1;
  ctx.stroke();
}

/** Draws an AI-style pose HUD aligned with the preview image. */
export function paintPoseOverlay(
  canvas: HTMLCanvasElement,
  container: HTMLElement,
  img: HTMLImageElement,
  landmarks: NormalizedLandmark[]
): void {
  const dpr = window.devicePixelRatio || 1;
  const cw = container.clientWidth;
  const ch = container.clientHeight;
  canvas.width = Math.round(cw * dpr);
  canvas.height = Math.round(ch * dpr);
  canvas.style.width = `${cw}px`;
  canvas.style.height = `${ch}px`;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, cw, ch);

  const nw = img.naturalWidth;
  const nh = img.naturalHeight;
  if (!nw || !nh || landmarks.length === 0) return;

  const { x: ox, y: oy, w: dw, h: dh } = fittedImageRectFromElement(container, img);

  const toCanvas = (lm: NormalizedLandmark): Pt => ({
    x: ox + lm.x * dw,
    y: oy + lm.y * dh,
  });

  const visible = (lm: NormalizedLandmark) => (lm.visibility ?? 1) >= 0.45;

  ctx.lineJoin = "round";
  ctx.shadowColor = "rgba(197, 160, 89, 0.35)";
  ctx.shadowBlur = 6;

  for (const { start, end } of PoseLandmarker.POSE_CONNECTIONS) {
    const a = landmarks[start];
    const b = landmarks[end];
    if (!a || !b || !visible(a) || !visible(b)) continue;
    drawAiBone(ctx, toCanvas(a), toCanvas(b));
  }

  ctx.shadowBlur = 0;

  for (let i = 0; i < landmarks.length; i++) {
    const lm = landmarks[i];
    if (!visible(lm)) continue;
    drawAiNode(ctx, toCanvas(lm), PRIMARY_JOINTS.has(i));
  }
}

export function clearPoseOverlay(canvas: HTMLCanvasElement): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  canvas.width = 0;
  canvas.height = 0;
}
