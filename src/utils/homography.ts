/**
 * Planar homography (3×3) for perspective-correct mapping of a unit texture square
 * to a quadrilateral in pixel space (y increases downward, matching canvas 2D).
 */

export type Mat3 = [number, number, number, number, number, number, number, number, number];

/** Row-major 3×3 inverse; returns null if singular. */
export function invert3x3(m: Mat3): Mat3 | null {
  const a = m[0],
    b = m[1],
    c = m[2];
  const d = m[3],
    e = m[4],
    f = m[5];
  const g = m[6],
    h = m[7],
    i = m[8];

  const det =
    a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);
  if (Math.abs(det) < 1e-12) return null;
  const s = 1 / det;

  return [
    s * (e * i - f * h),
    s * (c * h - b * i),
    s * (b * f - c * e),
    s * (f * g - d * i),
    s * (a * i - c * g),
    s * (c * d - a * f),
    s * (d * h - e * g),
    s * (b * g - a * h),
    s * (a * e - b * d),
  ];
}

/** WebGL `uniformMatrix3fv` expects column-major 9 floats. */
export function rowMajorToGlColumnMajor3(m: Mat3): Float32Array {
  return new Float32Array([m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]]);
}

function solve8(A: number[][], b: number[]): number[] | null {
  const n = 8;
  const M = A.map((row, i) => [...row, b[i]]);

  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(M[r][col]) > Math.abs(M[pivot][col])) pivot = r;
    }
    if (Math.abs(M[pivot][col]) < 1e-12) return null;
    if (pivot !== col) [M[col], M[pivot]] = [M[pivot], M[col]];

    const div = M[col][col];
    for (let j = col; j <= n; j++) M[col][j] /= div;

    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const f = M[r][col];
      if (Math.abs(f) < 1e-15) continue;
      for (let j = col; j <= n; j++) M[r][j] -= f * M[col][j];
    }
  }

  return M.map((row) => row[n]);
}

/**
 * Homography H (h22 = 1) mapping texture UV (0,0)-(1,1) corners to destination
 * pixel corners [TL, TR, BR, BL] in order matching UV.
 */
export function homographyUvToPixels(
  dstTL: { x: number; y: number },
  dstTR: { x: number; y: number },
  dstBR: { x: number; y: number },
  dstBL: { x: number; y: number }
): Mat3 | null {
  const src: [number, number][] = [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ];
  const dst = [dstTL, dstTR, dstBR, dstBL];

  const A: number[][] = [];
  const b: number[] = [];

  for (let k = 0; k < 4; k++) {
    const xs = src[k][0];
    const ys = src[k][1];
    const xd = dst[k].x;
    const yd = dst[k].y;

    A.push([xs, ys, 1, 0, 0, 0, -xd * xs, -xd * ys]);
    b.push(xd);
    A.push([0, 0, 0, xs, ys, 1, -yd * xs, -yd * ys]);
    b.push(yd);
  }

  const h8 = solve8(A, b);
  if (!h8) return null;

  const [h00, h01, h02, h10, h11, h12, h20, h21] = h8;
  return [h00, h01, h02, h10, h11, h12, h20, h21, 1];
}

