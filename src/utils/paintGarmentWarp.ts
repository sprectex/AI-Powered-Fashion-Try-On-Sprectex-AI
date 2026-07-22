import type { NormalizedLandmark } from "@mediapipe/tasks-vision";
import { fittedImageRectFromElement } from "./imageContainGeometry";
import { homographyUvToPixels, invert3x3 } from "./homography";
import { renderGarmentHomographyWebGL } from "./garmentWebGLWarp";
import { torsoQuadNormalized, quadToCanvas, type HemMode } from "./torsoQuadFromPose";
import { expandTorsoQuadCss } from "./tryOnTorsoQuad";

type Point = { x: number; y: number };

function affineFromTriangle(
  p0: Point,
  p1: Point,
  p2: Point,
  q0: Point,
  q1: Point,
  q2: Point
): { a: number; b: number; c: number; d: number; e: number; f: number } {
  const det = p0.x * (p1.y - p2.y) + p1.x * (p2.y - p0.y) + p2.x * (p0.y - p1.y);
  if (Math.abs(det) < 1e-10) {
    return { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
  }
  const id = 1 / det;

  const a =
    id * (q0.x * (p1.y - p2.y) + q1.x * (p2.y - p0.y) + q2.x * (p0.y - p1.y));
  const c =
    id * (p0.x * (q1.x - q2.x) + p1.x * (q2.x - q0.x) + p2.x * (q0.x - q1.x));
  const e =
    id *
    (p0.x * (p1.y * q2.x - p2.y * q1.x) +
      p1.x * (p2.y * q0.x - p0.y * q2.x) +
      p2.x * (p0.y * q1.x - p1.y * q0.x));

  const b =
    id * (q0.y * (p1.y - p2.y) + q1.y * (p2.y - p0.y) + q2.y * (p0.y - p1.y));
  const d =
    id * (p0.x * (q1.y - q2.y) + p1.x * (q2.y - q0.y) + p2.x * (q0.y - q1.y));
  const f =
    id *
    (p0.x * (p1.y * q2.y - p2.y * q1.y) +
      p1.x * (p2.y * q0.y - p0.y * q2.y) +
      p2.x * (p0.y * q1.y - p1.y * q0.y));

  return { a, b, c, d, e, f };
}

/** Canvas2D fallback: two affine triangles (not perspective-correct). */
function drawTexturedTriangle(
  ctx: CanvasRenderingContext2D,
  garment: HTMLImageElement,
  gw: number,
  gh: number,
  s0: Point,
  s1: Point,
  s2: Point,
  d0: Point,
  d1: Point,
  d2: Point
) {
  const { a, b, c, d, e, f } = affineFromTriangle(s0, s1, s2, d0, d1, d2);
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.beginPath();
  ctx.moveTo(d0.x, d0.y);
  ctx.lineTo(d1.x, d1.y);
  ctx.lineTo(d2.x, d2.y);
  ctx.closePath();
  ctx.clip();
  ctx.setTransform(a, b, c, d, e, f);
  ctx.drawImage(garment, 0, 0, gw, gh);
  ctx.restore();
}

function paintGarmentAffineFallback(
  ctx: CanvasRenderingContext2D,
  garmentImg: HTMLImageElement,
  gw: number,
  gh: number,
  dTL: Point,
  dTR: Point,
  dBR: Point,
  dBL: Point
) {
  const sTL: Point = { x: 0, y: 0 };
  const sTR: Point = { x: gw, y: 0 };
  const sBR: Point = { x: gw, y: gh };
  const sBL: Point = { x: 0, y: gh };
  drawTexturedTriangle(ctx, garmentImg, gw, gh, sTL, sTR, sBL, dTL, dTR, dBL);
  drawTexturedTriangle(ctx, garmentImg, gw, gh, sTR, sBR, sBL, dTR, dBR, dBL);
}

/**
 * Perspective-correct garment using WebGL homography; falls back to 2-triangle affine if needed.
 */
export function paintGarmentWarp(
  canvas: HTMLCanvasElement,
  container: HTMLElement,
  previewImg: HTMLImageElement,
  landmarks: NormalizedLandmark[],
  garmentImg: HTMLImageElement,
  hem: HemMode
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
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  const nw = previewImg.naturalWidth;
  const nh = previewImg.naturalHeight;
  const gw = garmentImg.naturalWidth;
  const gh = garmentImg.naturalHeight;
  if (!nw || !nh || !gw || !gh) return;

  const { x: ox, y: oy, w: dw, h: dh } = fittedImageRectFromElement(container, previewImg);

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const quadN = torsoQuadNormalized(landmarks, hem);
  if (!quadN) return;

  let Q = quadToCanvas(quadN, ox, oy, dw, dh);
  Q = expandTorsoQuadCss(Q, cw, ch);
  const { pTL, pTR, pBR, pBL } = Q;

  const toDev = (p: Point) => ({ x: p.x * dpr, y: p.y * dpr });
  const dTL = toDev(pTL);
  const dTR = toDev(pTR);
  const dBR = toDev(pBR);
  const dBL = toDev(pBL);

  ctx.globalAlpha = 0.96;

  const H = homographyUvToPixels(dTL, dTR, dBR, dBL);
  const invH = H ? invert3x3(H) : null;

  if (invH) {
    const glOut = renderGarmentHomographyWebGL(invH, garmentImg, canvas.width, canvas.height);
    if (glOut) {
      ctx.drawImage(glOut, 0, 0, canvas.width, canvas.height);
      ctx.globalAlpha = 1;
      return;
    }
  }

  paintGarmentAffineFallback(ctx, garmentImg, gw, gh, dTL, dTR, dBR, dBL);
  ctx.globalAlpha = 1;
}

export function clearGarmentCanvas(canvas: HTMLCanvasElement): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  canvas.width = 0;
  canvas.height = 0;
}
