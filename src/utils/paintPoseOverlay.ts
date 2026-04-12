import type { NormalizedLandmark } from "@mediapipe/tasks-vision";
import { PoseLandmarker } from "@mediapipe/tasks-vision";
import { POSE_LANDMARK_LABELS } from "./poseLandmarkLabels";
import { containRect } from "./imageContainGeometry";

/** MediaPipe pose overlay colors (bones vs joints). */
const POSE_LINE_COLOR = "rgba(37, 99, 235, 0.92)";
const POSE_JOINT_FILL = "rgba(191, 219, 254, 0.98)";
const POSE_JOINT_OUTLINE = "rgba(30, 64, 175, 0.85)";
const POSE_LABEL_FILL = "rgba(30, 58, 138, 0.98)";
const POSE_LABEL_STROKE = "rgba(255, 255, 255, 0.92)";

/** Only these landmarks get text labels (reduces overlap on face/hands/feet). */
const LABELED_LANDMARK_INDICES = new Set([
  0, 11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28,
]);

/** Draws pose skeleton on a canvas aligned with an `object-fit: contain` image inside `container`. */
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

  const { x: ox, y: oy, w: dw, h: dh } = containRect(cw, ch, nw, nh);

  const toCanvas = (lm: NormalizedLandmark) => ({
    x: ox + lm.x * dw,
    y: oy + lm.y * dh,
  });

  const visible = (lm: NormalizedLandmark) => (lm.visibility ?? 1) >= 0.5;

  ctx.strokeStyle = POSE_LINE_COLOR;
  ctx.lineWidth = 2.5;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const { start, end } of PoseLandmarker.POSE_CONNECTIONS) {
    const a = landmarks[start];
    const b = landmarks[end];
    if (!a || !b || !visible(a) || !visible(b)) continue;
    const pa = toCanvas(a);
    const pb = toCanvas(b);
    ctx.beginPath();
    ctx.moveTo(pa.x, pa.y);
    ctx.lineTo(pb.x, pb.y);
    ctx.stroke();
  }

  for (let i = 0; i < landmarks.length; i++) {
    const lm = landmarks[i];
    if (!visible(lm)) continue;
    const p = toCanvas(lm);
    ctx.beginPath();
    ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
    ctx.fillStyle = POSE_JOINT_OUTLINE;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(p.x, p.y, 2.6, 0, Math.PI * 2);
    ctx.fillStyle = POSE_JOINT_FILL;
    ctx.fill();

    if (!LABELED_LANDMARK_INDICES.has(i)) continue;

    const name = POSE_LANDMARK_LABELS[i] ?? `#${i}`;
    const towardRight = p.x < cw * 0.52;
    ctx.textAlign = towardRight ? "left" : "right";
    ctx.textBaseline = "middle";
    const padX = towardRight ? 10 : -10;
    const stagger = ((i * 7) % 3) - 1;
    const tx = p.x + padX;
    const ty = p.y + stagger;

    ctx.font = "600 10px system-ui, -apple-system, sans-serif";
    ctx.lineJoin = "round";
    ctx.miterLimit = 2;
    ctx.lineWidth = 3;
    ctx.strokeStyle = POSE_LABEL_STROKE;
    ctx.strokeText(name, tx, ty);
    ctx.lineWidth = 1;
    ctx.fillStyle = POSE_LABEL_FILL;
    ctx.fillText(name, tx, ty);
  }
}

export function clearPoseOverlay(canvas: HTMLCanvasElement): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  canvas.width = 0;
  canvas.height = 0;
}
