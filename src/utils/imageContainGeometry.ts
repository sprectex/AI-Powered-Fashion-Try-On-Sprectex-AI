import type { NormalizedLandmark } from "@mediapipe/tasks-vision";

export type FittedRect = {
  x: number;
  y: number;
  w: number;
  h: number;
  scale: number;
};

/** `object-fit: contain` — letterbox so the full image is visible. */
export function containRect(
  containerW: number,
  containerH: number,
  imgW: number,
  imgH: number
): FittedRect {
  const scale = Math.min(containerW / imgW, containerH / imgH);
  const w = imgW * scale;
  const h = imgH * scale;
  const x = (containerW - w) / 2;
  const y = (containerH - h) / 2;
  return { x, y, w, h, scale };
}

/** `object-fit: cover` — fill the box and crop overflow (centered). */
export function coverRect(
  containerW: number,
  containerH: number,
  imgW: number,
  imgH: number
): FittedRect {
  const scale = Math.max(containerW / imgW, containerH / imgH);
  const w = imgW * scale;
  const h = imgH * scale;
  const x = (containerW - w) / 2;
  const y = (containerH - h) / 2;
  return { x, y, w, h, scale };
}

/** Pick contain/cover/fill from CSS `object-fit`. */
export function fittedImageRect(
  containerW: number,
  containerH: number,
  imgW: number,
  imgH: number,
  objectFit = "contain"
): FittedRect {
  const fit = objectFit.trim().toLowerCase();
  if (fit === "cover") return coverRect(containerW, containerH, imgW, imgH);
  if (fit === "fill") {
    return { x: 0, y: 0, w: containerW, h: containerH, scale: containerW / imgW };
  }
  return containRect(containerW, containerH, imgW, imgH);
}

/** Resolve the on-screen image box from the live `<img>` object-fit. */
export function fittedImageRectFromElement(
  container: HTMLElement,
  img: HTMLImageElement
): FittedRect {
  const fit = getComputedStyle(img).objectFit || "contain";
  return fittedImageRect(
    container.clientWidth,
    container.clientHeight,
    img.naturalWidth,
    img.naturalHeight,
    fit
  );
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
