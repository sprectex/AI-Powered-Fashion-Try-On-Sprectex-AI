import type { NormalizedLandmark } from "@mediapipe/tasks-vision";

export function containRect(
  containerW: number,
  containerH: number,
  imgW: number,
  imgH: number
) {
  const scale = Math.min(containerW / imgW, containerH / imgH);
  const w = imgW * scale;
  const h = imgH * scale;
  const x = (containerW - w) / 2;
  const y = (containerH - h) / 2;
  return { x, y, w, h, scale };
}

/** Maps a normalized pose landmark to canvas CSS pixels (same space as pose overlay). */
export function landmarkToCanvas(
  lm: NormalizedLandmark,
  ox: number,
  oy: number,
  dw: number,
  dh: number
) {
  return { x: ox + lm.x * dw, y: oy + lm.y * dh };
}
