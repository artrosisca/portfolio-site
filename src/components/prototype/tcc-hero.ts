// PROTOTYPE: bus JB609 of the TCC story as a track the page can draw (tcc-trilhas.json, built by
// scripts/prep-tcc-trilhas.py). Used by TccStory.astro both at build time (the small map of the finding) and in
// the browser (the map that follows the bus).
// The track is made of pieces between consecutive fixes at new positions (a repeated position carries no news):
//  0 along the route: both fixes on the official route, moving forwards at a speed a bus can do (the same test the
//    prep script uses to give each stop its passage time), drawn along the route itself; a gap of over 2 min in
//    between is drawn dashed (no signal);
//  1 a straight line between two GPS fixes: red when one end is off the route;
//  2 no signal: the bus stays at its last fix, and once the next fix arrives a dashed line joins them.
export type Pt = [number, number];
export interface Fix { x: number; y: number; t: number; f: number; s: number; p: Pt }
export interface Piece { a: Fix; b: Fix; mode: 0 | 1 | 2; dashed: boolean; red: boolean }
export interface TrilhasData {
  route: number[][];
  hero: { fixes: number[][] };
}

export const OFF = 2, NOSIG = 4, SAME = 8;

export function makeTrack(D: TrilhasData, t0: number, t1: number) {
  const R = D.route as Pt[];
  const S = [0];
  for (let i = 1; i < R.length; i++) S.push(S[i - 1] + Math.hypot(R[i][0] - R[i - 1][0], R[i][1] - R[i - 1][1]));
  const seg = (s: number) => {
    let lo = 0, hi = R.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (S[m] <= s) lo = m; else hi = m; }
    return lo;
  };
  const routeAt = (s: number): Pt => {
    s = Math.min(S[S.length - 1], Math.max(0, s));
    const i = seg(s), r = (s - S[i]) / Math.max(1e-6, S[i + 1] - S[i]);
    return [R[i][0] + (R[i + 1][0] - R[i][0]) * r, R[i][1] + (R[i + 1][1] - R[i][1]) * r];
  };
  // the route between two distances along it
  const routeSlice = (s0: number, s1: number): Pt[] => {
    const out: Pt[] = [routeAt(s0)];
    for (let i = seg(s0) + 1; i < R.length && S[i] < s1; i++) out.push(R[i]);
    out.push(routeAt(s1));
    return out;
  };

  const fx: Fix[] = D.hero.fixes
    .filter(([, , t, f]) => t >= t0 && t <= t1 && !(f & SAME))
    .map(([x, y, t, f, s]) => ({ x, y, t, f, s, p: s >= 0 ? routeAt(s) : ([x, y] as Pt) }));
  const pieces: Piece[] = [];
  for (let i = 1; i < fx.length; i++) {
    const a = fx[i - 1], b = fx[i], dt = b.t - a.t, ds = b.s - a.s;
    const along = a.s >= 0 && b.s >= 0 && ds >= 0 && dt <= 600 && !(ds > 500 && ds / dt > 20);
    const mode = along ? 0 : b.f & NOSIG ? 2 : 1;
    pieces.push({ a, b, mode, dashed: mode === 2 || (mode === 0 && dt > 120), red: mode === 1 && !!((a.f | b.f) & OFF) });
  }
  const lerp = (a: Pt, b: Pt, r: number): Pt => [a[0] + (b[0] - a[0]) * r, a[1] + (b[1] - a[1]) * r];

  // where the bus is drawn at time t, and whether it has a signal
  const at = (t: number): { p: Pt; signal: boolean } => {
    if (!pieces.length || t <= fx[0].t) return { p: fx[0].p, signal: true };
    for (const q of pieces) {
      if (t >= q.b.t) continue;
      const r = (t - q.a.t) / (q.b.t - q.a.t);
      if (q.mode === 0) return { p: routeAt(q.a.s + (q.b.s - q.a.s) * r), signal: !q.dashed };
      if (q.mode === 1) return { p: lerp(q.a.p, q.b.p, r), signal: true };
      return { p: q.a.p, signal: false };
    }
    return { p: fx[fx.length - 1].p, signal: true };
  };
  // the track drawn up to time t: lines with their style
  const upTo = (t: number) => {
    const out: { pts: Pt[]; dashed: boolean; red: boolean }[] = [];
    for (const q of pieces) {
      if (q.a.t >= t) break;
      const r = Math.min(1, (t - q.a.t) / (q.b.t - q.a.t));
      if (q.mode === 0) out.push({ pts: routeSlice(q.a.s, q.a.s + (q.b.s - q.a.s) * r), dashed: q.dashed, red: false });
      else if (q.mode === 1) out.push({ pts: [q.a.p, lerp(q.a.p, q.b.p, r)], dashed: false, red: q.red });
      else if (r >= 1) out.push({ pts: [q.a.p, q.b.p], dashed: true, red: false });
    }
    return out;
  };
  return { fx, pieces, at, upTo, routeAt, routeSlice };
}
