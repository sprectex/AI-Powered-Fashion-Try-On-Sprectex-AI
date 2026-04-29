import type { NormalizedLandmark } from "@mediapipe/tasks-vision";
import { landmarkToCanvas } from "./imageContainGeometry";

export type HemMode = "hip" | "crop" | "waist" | "knee";

type Point = { x: number; y: number };

function mix(a: Point, b: Point, t: number): Point {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

function dist(a: Point, b: Point) {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

function norm(v: Point): Point {
  const d = Math.hypot(v.x, v.y) || 1;
  return { x: v.x / d, y: v.y / d };
}

const IDX = {
  nose: 0,
  lShoulder: 11,
  rShoulder: 12,
  lElbow: 13,
  rElbow: 14,
  lHip: 23,
  rHip: 24,
  lKnee: 25,
  rKnee: 26,
} as const;

function visible(lm: NormalizedLandmark | undefined, min = 0.45) {
  return lm != null && (lm.visibility ?? 1) >= min;
}

/**
 * Torso quad in **normalized image** [0,1] using shoulders, arms (elbows), hips, and hem length.
 * Top follows shoulder line, nudged toward elbows for sleeve width and toward nose for collar.
 */
export function torsoQuadNormalized(
  landmarks: NormalizedLandmark[],
  hem: HemMode
): { pTL: Point; pTR: Point; pBR: Point; pBL: Point } | null {
  const ls = landmarks[IDX.lShoulder];
  const rs = landmarks[IDX.rShoulder];
  const lh = landmarks[IDX.lHip];
  const rh = landmarks[IDX.rHip];
  const nose = landmarks[IDX.nose];
  if (!ls || !rs || !lh || !rh) return null;

  const le = landmarks[IDX.lElbow];
  const re = landmarks[IDX.rElbow];
  const lk = landmarks[IDX.lKnee];
  const rk = landmarks[IDX.rKnee];

  const shoulderVec = { x: rs.x - ls.x, y: rs.y - ls.y };
  const sLen = dist(ls, rs) || 1e-6;
  const along = { x: shoulderVec.x / sLen, y: shoulderVec.y / sLen };
  const perpCCW = { x: -along.y, y: along.x };

  const midS = mix(ls, rs, 0.5);
  const midH = mix(lh, rh, 0.5);
  const toNose = { x: nose.x - midS.x, y: nose.y - midS.y };
  const noseLen = Math.hypot(toNose.x, toNose.y);
  let up = noseLen > 0.02 ? norm(toNose) : norm(perpCCW);
  if (up.y > 0) up = { x: -up.x, y: -up.y };
  const down = norm({ x: midH.x - midS.x, y: midH.y - midS.y });

  const shoulderPad = sLen * 0.055;
  /** Toward nose / upper chest  -  aligns neckline with collarbone. */
  const collarLift = sLen * 0.22;
  /** Large values blend shoulder→elbow and sit the top edge too low (mid-chest). */
  const armOpen = 0.05;

  const lTopBase = visible(le) ? mix(ls, le, armOpen) : ls;
  const rTopBase = visible(re) ? mix(rs, re, armOpen) : rs;

  const pTL: Point = {
    x: lTopBase.x - along.x * shoulderPad + up.x * collarLift,
    y: lTopBase.y - along.y * shoulderPad + up.y * collarLift,
  };
  const pTR: Point = {
    x: rTopBase.x + along.x * shoulderPad + up.x * collarLift,
    y: rTopBase.y + along.y * shoulderPad + up.y * collarLift,
  };

  const hipPad = dist(lh, rh) * 0.04;

  let bL: Point;
  let bR: Point;

  if (hem === "crop") {
    bL = mix(pTL, lh, 0.48);
    bR = mix(pTR, rh, 0.48);
  } else if (hem === "waist") {
    bL = mix(ls, lh, 0.78);
    bR = mix(rs, rh, 0.78);
    bL = { x: bL.x - along.x * hipPad * 0.5, y: bL.y };
    bR = { x: bR.x + along.x * hipPad * 0.5, y: bR.y };
  } else if (hem === "knee" && visible(lk) && visible(rk)) {
    bL = mix(lh, lk, 0.88);
    bR = mix(rh, rk, 0.88);
  } else {
    bL = { x: lh.x - along.x * hipPad + down.x * 0.03, y: lh.y - along.y * hipPad + down.y * 0.03 };
    bR = { x: rh.x + along.x * hipPad + down.x * 0.03, y: rh.y + along.y * hipPad + down.y * 0.03 };
  }

  return { pTL, pTR, pBR: bR, pBL: bL };
}

/** Converts normalized quad to canvas CSS coordinates. */
export function quadToCanvas(
  quad: { pTL: Point; pTR: Point; pBR: Point; pBL: Point },
  ox: number,
  oy: number,
  dw: number,
  dh: number
) {
  const map = (p: Point) => landmarkToCanvas({ x: p.x, y: p.y, z: 0, visibility: 1 }, ox, oy, dw, dh);
  return {
    pTL: map(quad.pTL),
    pTR: map(quad.pTR),
    pBR: map(quad.pBR),
    pBL: map(quad.pBL),
  };
}
