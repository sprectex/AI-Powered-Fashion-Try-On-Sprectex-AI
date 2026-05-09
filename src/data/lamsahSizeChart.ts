/** Lamsah Mirror official chart — chest / waist / hips in cm (inclusive ranges). */
export type LamsahSizeRow = {
  size: string;
  chest: readonly [number, number];
  waist: readonly [number, number];
  hips: readonly [number, number];
};

export const LAMSAH_SIZE_ROWS: readonly LamsahSizeRow[] = [
  { size: "XS", chest: [78, 83], waist: [63, 68], hips: [83, 88] },
  { size: "S", chest: [84, 89], waist: [69, 74], hips: [89, 94] },
  { size: "M", chest: [90, 95], waist: [75, 80], hips: [95, 100] },
  { size: "L", chest: [96, 101], waist: [81, 86], hips: [101, 106] },
  { size: "XL", chest: [102, 107], waist: [87, 92], hips: [107, 112] },
  { size: "2XL", chest: [108, 113], waist: [93, 98], hips: [113, 118] },
] as const;

function inRange(v: number, [lo, hi]: readonly [number, number]): boolean {
  return v >= lo && v <= hi;
}

function distanceToRange(v: number, [lo, hi]: readonly [number, number]): number {
  if (v < lo) return lo - v;
  if (v > hi) return v - hi;
  return 0;
}

export function findLamsahRow(sizeLabel: string): LamsahSizeRow | undefined {
  const u = sizeLabel.trim().toUpperCase().replace(/\s+/g, "");
  return LAMSAH_SIZE_ROWS.find((r) => r.size.toUpperCase().replace(/\s+/g, "") === u);
}

export function recommendLamsahSize(cm: { chest: number; waist: number; hips: number }): {
  exact: string | null;
  closest: string;
  closestTotalDist: number;
} {
  for (const row of LAMSAH_SIZE_ROWS) {
    if (inRange(cm.chest, row.chest) && inRange(cm.waist, row.waist) && inRange(cm.hips, row.hips)) {
      return { exact: row.size, closest: row.size, closestTotalDist: 0 };
    }
  }
  let best = LAMSAH_SIZE_ROWS[0]!;
  let bestD = Infinity;
  for (const row of LAMSAH_SIZE_ROWS) {
    const d =
      distanceToRange(cm.chest, row.chest) +
      distanceToRange(cm.waist, row.waist) +
      distanceToRange(cm.hips, row.hips);
    if (d < bestD) {
      bestD = d;
      best = row;
    }
  }
  return { exact: null, closest: best.size, closestTotalDist: bestD };
}
