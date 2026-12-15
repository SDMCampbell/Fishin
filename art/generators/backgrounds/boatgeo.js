// shared boat geometry (scratch)
const { n, P } = require('./lib.js');
// quadratic curve helpers. Left curves run from the bottom-left up to the prow.
const Q = (p0, p1, p2) => ({ p0, p1, p2 });
const at = (q, t) => [(1 - t) ** 2 * q.p0[0] + 2 * t * (1 - t) * q.p1[0] + t * t * q.p2[0], (1 - t) ** 2 * q.p0[1] + 2 * t * (1 - t) * q.p1[1] + t * t * q.p2[1]];
const tan = (q, t) => { const x = 2 * (1 - t) * (q.p1[0] - q.p0[0]) + 2 * t * (q.p2[0] - q.p1[0]), y = 2 * (1 - t) * (q.p1[1] - q.p0[1]) + 2 * t * (q.p2[1] - q.p1[1]); const l = Math.hypot(x, y); return [x / l, y / l]; };
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
// sub-curve of q from t0 to t1 as "Qc e" (assumes pen at at(q,t0)); blossom gives the control point
const sub = (q, t0, t1) => { const b = at(q, t1), w0 = (1 - t0) * (1 - t1), w1 = t0 * (1 - t1) + t1 * (1 - t0), w2 = t0 * t1;
  return `Q${P(w0 * q.p0[0] + w1 * q.p1[0] + w2 * q.p2[0], w0 * q.p0[1] + w1 * q.p1[1] + w2 * q.p2[1])} ${P(b[0], b[1])}`; };
const mir = q => Q([1040 - q.p0[0], q.p0[1]], [1040 - q.p1[0], q.p1[1]], [1040 - q.p2[0], q.p2[1]]);
const fwd = q => `Q${P(q.p1[0], q.p1[1])} ${P(q.p2[0], q.p2[1])}`;            // p0 -> p2
const rev = q => `Q${P(q.p1[0], q.p1[1])} ${P(q.p0[0], q.p0[1])}`;            // p2 -> p0
// the load-bearing lines
const PROW = [520, 335];
const outerL = Q([110, 450], [315, 384], PROW);        // gunwale outer edge, bottom-left corner -> prow
const outerR = mir(outerL);
const innerL = Q([150, 450], [335, 394], [500, 353]);  // rail inner edge
const innerR = mir(innerL);
const chineL = Q([212, 450], [360, 400], [520, 372]);  // where the side meets the floor
const chineR = mir(chineL);
// extend a curve's start below the frame (y=458) along its start tangent
const ext = q => { const t = tan(q, 0); const k = (458 - q.p0[1]) / t[1]; return [q.p0[0] + t[0] * k, 458]; };
module.exports = { Q, at, tan, lerp, sub, mir, fwd, rev, PROW, outerL, outerR, innerL, innerR, chineL, chineR, ext };
