import type { NormalizedLandmark } from "@mediapipe/tasks-vision";
import { torsoQuadNormalized, quadToCanvas, type HemMode } from "./torsoQuadFromPose";

export type TorsoQuadCss = {
  pTL: { x: number; y: number };
  pTR: { x: number; y: number };
  pBR: { x: number; y: number };
  pBL: { x: number; y: number };
};

/** Enlarge quad so the garment / occlusion fills the torso. */
export function expandTorsoQuadCss(q: TorsoQuadCss, cw: number, ch: number): TorsoQuadCss {
  const cx = (q.pTL.x + q.pTR.x + q.pBR.x + q.pBL.x) / 4;
  const cy = (q.pTL.y + q.pTR.y + q.pBR.y + q.pBL.y) / 4;

  const topW = Math.hypot(q.pTR.x - q.pTL.x, q.pTR.y - q.pTL.y);
  const botW = Math.hypot(q.pBR.x - q.pBL.x, q.pBR.y - q.pBL.y);
  const midT = { x: (q.pTL.x + q.pTR.x) / 2, y: (q.pTL.y + q.pTR.y) / 2 };
  const midB = { x: (q.pBL.x + q.pBR.x) / 2, y: (q.pBL.y + q.pBR.y) / 2 };
  const torsoH = Math.hypot(midB.x - midT.x, midB.y - midT.y);
  const leftH = Math.hypot(q.pBL.x - q.pTL.x, q.pBL.y - q.pTL.y);
  const rightH = Math.hypot(q.pBR.x - q.pTR.x, q.pBR.y - q.pTR.y);
  const sideH = (leftH + rightH) / 2;

  /** Lower mins avoid a boxy, overly wide frock; pose quad already spans shoulders→hem. */
  const minTopW = cw * 0.28;
  const minBotW = cw * 0.26;
  const minTorsoH = ch * 0.32;

  const sx = Math.max(1, minTopW / Math.max(topW, 6), minBotW / Math.max(botW, 6));
  const sy = Math.max(1, minTorsoH / Math.max(Math.min(sideH, torsoH), 6));

  const sx2 = sx;
  const sy2 = sy;

  const map = (p: { x: number; y: number }) => ({
    x: cx + (p.x - cx) * sx2,
    y: cy + (p.y - cy) * sy2,
  });

  let out: TorsoQuadCss = {
    pTL: map(q.pTL),
    pTR: map(q.pTR),
    pBR: map(q.pBR),
    pBL: map(q.pBL),
  };

  /** Subtract y → move garment up on the preview (collarbone / upper chest). */
  const liftTop = ch * 0.052;
  const dropHem = ch * 0.04;
  out = {
    pTL: { x: out.pTL.x, y: out.pTL.y - liftTop },
    pTR: { x: out.pTR.x, y: out.pTR.y - liftTop },
    pBL: { x: out.pBL.x, y: out.pBL.y + dropHem },
    pBR: { x: out.pBR.x, y: out.pBR.y + dropHem },
  };

  return out;
}

/** Same quadrilateral used for garment warp and “remove old clothes” occlusion. */
export function computeTryOnQuadCss(
  landmarks: NormalizedLandmark[],
  hem: HemMode,
  cw: number,
  ch: number,
  ox: number,
  oy: number,
  dw: number,
  dh: number
): TorsoQuadCss | null {
  const quadN = torsoQuadNormalized(landmarks, hem);
  if (!quadN) return null;
  let Q = quadToCanvas(quadN, ox, oy, dw, dh);
  Q = expandTorsoQuadCss(Q, cw, ch);
  return Q;
}
