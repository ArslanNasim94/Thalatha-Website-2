/**
 * ~2000 evenly-spaced samples along a simplified Kuwait City silhouette
 * (Kuwait Towers cluster + rolling skyline), scaled to x ∈ [-4,4], y ∈ [-2,2].
 */

const SKYLINE_OPEN: [number, number][] = [
  [-4.0, -0.62],
  [-3.55, -0.52],
  [-3.15, -0.48],
  [-2.75, -0.45],
  [-2.35, -0.42],
  [-1.95, -0.38],
  [-1.55, -0.34],
  [-1.2, -0.3],
  [-0.95, -0.26],
  [-0.78, -0.18],
  [-0.62, 0.02],
  [-0.52, 0.28],
  [-0.46, 0.55],
  [-0.42, 0.82],
  [-0.38, 1.12],
  [-0.35, 1.42],
  [-0.32, 1.72],
  [-0.28, 1.92],
  [-0.22, 1.88],
  [-0.18, 1.55],
  [-0.14, 1.18],
  [-0.1, 0.85],
  [-0.05, 0.52],
  [0.02, 0.28],
  [0.12, 0.12],
  [0.22, 0.08],
  [0.32, 0.18],
  [0.38, 0.42],
  [0.42, 0.72],
  [0.46, 1.02],
  [0.5, 1.32],
  [0.54, 1.58],
  [0.58, 1.78],
  [0.64, 1.88],
  [0.72, 1.82],
  [0.78, 1.55],
  [0.84, 1.18],
  [0.9, 0.82],
  [0.98, 0.48],
  [1.08, 0.22],
  [1.22, 0.08],
  [1.38, 0.02],
  [1.55, -0.02],
  [1.75, -0.06],
  [1.95, -0.1],
  [2.15, -0.14],
  [2.38, -0.18],
  [2.62, -0.22],
  [2.88, -0.26],
  [3.15, -0.3],
  [3.45, -0.36],
  [3.75, -0.42],
  [4.0, -0.48],
];

/** Kuwait Towers needle tips for gold particles (world xy). */
export const TOWER_TIP_TARGETS: [number, number][] = [
  [-0.28, 1.92],
  [0.64, 1.88],
  [0.58, 1.78],
];

function segmentLength(ax: number, ay: number, bx: number, by: number) {
  const dx = bx - ax;
  const dy = by - ay;
  return Math.hypot(dx, dy);
}

export function buildSkylineSamples2D(count = 2000): Float32Array {
  const pts = SKYLINE_OPEN;
  let total = 0;
  const segLens: number[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i]!;
    const [bx, by] = pts[i + 1]!;
    const L = segmentLength(ax, ay, bx, by);
    segLens.push(L);
    total += L;
  }

  const out = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) {
    const t = (i / Math.max(1, count - 1)) * total;
    let acc = 0;
    let x = pts[0]![0];
    let y = pts[0]![1];
    for (let s = 0; s < segLens.length; s++) {
      const L = segLens[s]!;
      if (acc + L >= t || s === segLens.length - 1) {
        const local = L > 0 ? (t - acc) / L : 0;
        const [ax, ay] = pts[s]!;
        const [bx, by] = pts[s + 1]!;
        x = ax + (bx - ax) * local;
        y = ay + (by - ay) * local;
        break;
      }
      acc += L;
    }
    out[i * 2] = x;
    out[i * 2 + 1] = y;
  }
  return out;
}

export function isNearTowerTip(x: number, y: number, r = 0.12): boolean {
  for (const [tx, ty] of TOWER_TIP_TARGETS) {
    if (Math.hypot(x - tx, y - ty) < r) return true;
  }
  return false;
}
