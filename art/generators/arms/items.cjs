// Held items. Authored in the same hand frame as the hand that holds them.
const L = require('./lib.cjs');
const { r, pt, sm, mk, ID, O, st, fl, ln, blob, line, poly, lines, blobs, circ, dots, ell, C } = L;
const OUTL = (w = 5.5) => `fill="none" stroke="${O}" stroke-width="${w}"`;
const HI = ' data-hi="1"';

// ---------------------------------------------------------------- brass knuckles (sits on the fist's finger segments)
function knuckles(M) {
  let s = '';
  const gold = '#f2bb54', gsh = '#c9853a', gdk = '#986951';
  const sil = [[-66, -100], [-71, -118], [-67, -134], [-55, -145], [-40, -148], [-26, -144], [-19, -134], [-17, -127, 'c'],
  [-15, -143], [-6, -154], [10, -158], [25, -152], [32, -140], [33, -131, 'c'],
  [36, -144], [44, -151], [55, -150], [64, -141], [66, -128], [66, -121, 'c'],
  [69, -131], [76, -136], [86, -130], [92, -117], [92, -100], [86, -92],
  [76, -97], [62, -101], [47, -106], [30, -108], [8, -112], [-14, -107], [-40, -104], [-58, -98]];
  s += blob(M, sil, fl(gold) + HI);
  // undersides + right flanks in shadow
  s += blobs(M, [
    [[-68, -112], [-40, -118], [-17, -113], [-14, -107], [-40, -104], [-58, -98], [-66, -101]],
    [[-17, -119], [8, -126], [32, -118], [30, -108], [8, -112], [-14, -107]],
    [[33, -118], [48, -121], [66, -112], [62, -101], [47, -106], [30, -108]],
    [[66, -110], [78, -112], [92, -104], [92, -98], [86, -92], [76, -97], [62, -101]],
    [[-27, -145], [-19, -134], [-17, -114], [-28, -116], [-30, -134]],
    [[24, -153], [32, -140], [32, -116], [21, -119], [20, -140]],
    [[56, -150], [65, -140], [66, -112], [55, -115], [54, -138]],
    [[86, -130], [92, -117], [92, -100], [83, -102], [82, -120]]], fl(gsh, 0.9));
  s += blobs(M, [[[-62, -102], [-40, -108], [-18, -105], [-40, -103]], [[-10, -110], [8, -116], [28, -110], [8, -111]], [[66, -101], [78, -101], [90, -95], [76, -96]]], fl(gdk, 0.55));
  // polished tops
  s += blobs(M, [
    [[-65, -126], [-58, -138], [-45, -143], [-35, -141], [-46, -135], [-58, -122]],
    [[-12, -142], [-4, -150], [9, -153], [18, -151], [6, -145], [-6, -134]],
    [[38, -140], [45, -147], [53, -146], [47, -140], [41, -132]],
    [[71, -127], [77, -132], [83, -128], [78, -123], [73, -119]]], fl('#fff1c9', 0.85));
  s += lines(M, [[[-64, -131], [-55, -141], [-40, -144], [-29, -141]], [[-11, -146], [-3, -151], [10, -154]], [[40, -145], [46, -148], [54, -146]], [[72, -130], [77, -132.5], [84, -128]]], ln('#fff1c9', 2.2, 0.9));
  // bevel line under the crown of each ring
  s += lines(M, [[[-62, -120], [-50, -128], [-36, -129], [-26, -124]], [[-10, -131], [6, -139], [22, -134]], [[40, -128], [50, -133], [59, -127]], [[72, -116], [80, -119], [87, -112]]], ln(gdk, 2.2, 0.6));
  s += blob(M, sil, OUTL());
  s += lines(M, [[[-17, -127], [-17.5, -116], [-16, -107]], [[33, -131], [32.5, -118], [31, -108]], [[66, -121], [65.5, -110], [63, -101]]], ln(O, 3.2));
  // dents, scratches, and one unconvincing glint
  s += lines(M, [[[-48, -114], [-41, -109], [-33, -113]], [[41, -117], [47, -112], [54, -116]], [[0, -124], [6, -129]], [[8, -121], [15, -127]], [[74, -106], [81, -103]]], ln(gdk, 2.4, 0.9));
  s += lines(M, [[[-47, -111], [-41, -106.5], [-34, -110]], [[42, -114], [47, -109.5], [53, -113]]], ln('#fff1c9', 1.6, 0.8));
  const sp = M([-8, -146]);
  s += `<path d="M${pt([sp[0], sp[1] - 9])}L${pt([sp[0] + 2, sp[1] - 2])}L${pt([sp[0] + 9, sp[1]])}L${pt([sp[0] + 2, sp[1] + 2])}L${pt([sp[0], sp[1] + 9])}L${pt([sp[0] - 2, sp[1] + 2])}L${pt([sp[0] - 9, sp[1]])}L${pt([sp[0] - 2, sp[1] - 2])}Z" fill="#fff1c9"/>`;
  return s;
}

// ---------------------------------------------------------------- cigarette. Ember centre is EXACTLY (118,100) on screen.
const EMBER = [118, 100];
function cig(M) {
  let s = '';
  const E = M.inv(EMBER), F0 = [5, -128];
  const len = Math.hypot(E[0] - F0[0], E[1] - F0[1]);
  const e = [(E[0] - F0[0]) / len, (E[1] - F0[1]) / len], nn = [-e[1], e[0]];
  const kink = t => 2.4 * Math.sin(Math.min(1, t / len) * Math.PI) * (t > len * 0.45 ? 1 : 0.5); // a slightly sad bend
  const q = (t, w) => { const k = kink(t); return [F0[0] + e[0] * t + nn[0] * (w + k), F0[1] + e[1] * t + nn[1] * (w + k)]; };
  const hw = 5.6, fl_ = 24, pe = len - 9;
  // paper
  s += blob(M, [q(fl_ - 1, -hw, 'c'), q(len * 0.5, -hw), q(pe, -hw + 0.4), q(pe + 1.5, 0), q(pe, hw - 0.4), q(len * 0.5, hw), q(fl_ - 1, hw)], st(C.bone, 2.6), 0.8);
  s += blob(M, [q(fl_ + 2, 1), q(len * 0.5, 1.4), q(pe - 2, 1), q(pe - 1, hw - 1.6), q(len * 0.5, hw - 1.2), q(fl_ + 2, hw - 1.4)], fl(C.bone3, 0.55));
  s += lines(M, [[q(len * 0.55, -hw + 1.5), q(len * 0.57, hw - 1.5)], [q(len * 0.62, -hw + 2.5), q(len * 0.6, 1)]], ln(C.bone3, 1.4, 0.8));
  // filter
  s += blob(M, [q(0, -hw + 1), q(1.5, -hw), q(fl_, -hw), q(fl_, hw), q(1.5, hw), q(0, hw - 1)], st('#d9a35f', 2.6), 0.5);
  s += blob(M, [q(2, 1.2), q(fl_ - 1, 1.2), q(fl_ - 1, hw - 1.5), q(2, hw - 1.5)], fl(C.sh, 0.5), 0.5);
  s += dots(M, [q(5, -2), q(10, 0.5), q(15, -2.5), q(19, 1), q(8, 3), q(21, -3)].map(p => [p[0], p[1], 0.9]), fl('#986951', 0.8));
  s += line(M, [q(fl_ - 3.5, -hw + 1), q(fl_ - 3.5, hw - 1)], ln('#ffd98a', 1.6, 0.9));
  // ash, then the ember itself (exact anchor)
  s += blob(M, [q(pe, -hw + 0.6), q(pe + 4, -hw + 1.4), q(len - 1.5, -hw + 2), q(len - 1.5, hw - 2), q(pe + 4, hw - 1), q(pe, hw - 0.6)], st('#92b6a4', 2.4), 0.7);
  s += dots(M, [q(pe + 3, -1.5), q(pe + 5.5, 2)].map(p => [p[0], p[1], 1]), fl('#33515a', 0.7));
  const [ex, ey] = EMBER;
  s += `<circle cx="${ex}" cy="${ey}" r="13" fill="#ffd98a" opacity="0.22"/><circle cx="${ex}" cy="${ey}" r="8.5" fill="#e0934a" opacity="0.45"/>`;
  s += `<circle cx="${ex}" cy="${ey}" r="5" fill="#c8483c" stroke="${O}" stroke-width="2.2"/><circle cx="${ex - 0.8}" cy="${ey - 0.8}" r="2.6" fill="#ffd98a"/><circle cx="${ex - 1.2}" cy="${ey - 1.2}" r="1.1" fill="#fff1c9"/>`;
  return s;
}

// =============================================================== GRIPPED ITEMS
const grips = {};

// ---------------------------------------------------------------- fishing rod. TIP ENDS EXACTLY AT (40,14).
const ROD_TIP = [40, 14];
grips.rod = {
  rot: -24, xh: -10, hw: 11,
  item(M) {
    const xh = -10; let s = '';
    const cork = '#dcbe89';
    // --- blank (drawn first so the cork overlaps its root): quadratic from the handle to the tip
    const S = M([xh, -138]), Cc = M([xh + 1, -232]), E = ROD_TIP;
    const B = t => [(1 - t) * (1 - t) * S[0] + 2 * t * (1 - t) * Cc[0] + t * t * E[0], (1 - t) * (1 - t) * S[1] + 2 * t * (1 - t) * Cc[1] + t * t * E[1]];
    const Tn = t => { const dx = 2 * (1 - t) * (Cc[0] - S[0]) + 2 * t * (E[0] - Cc[0]), dy = 2 * (1 - t) * (Cc[1] - S[1]) + 2 * t * (E[1] - Cc[1]); const l = Math.hypot(dx, dy); return [dx / l, dy / l]; };
    const lft = M([xh - 30, -138]); // which side the reel hangs on
    const side = t => { const T = Tn(t), n = [T[1], -T[0]], p = B(t); return ((lft[0] - S[0]) * n[0] + (lft[1] - S[1]) * n[1]) > 0 ? n : [-n[0], -n[1]]; };
    const hwB = t => 5.2 - 3.5 * t;
    const N = 9, Lp = [], Rp = [];
    for (let i = 0; i <= N; i++) { const t = i / N, p = B(t), n = side(t), h = hwB(t); Lp.push([p[0] + n[0] * h, p[1] + n[1] * h]); Rp.push([p[0] - n[0] * h, p[1] - n[1] * h]); }
    const blank = [...Lp, ...Rp.reverse()];
    s += `<path d="${sm(blank)}" fill="#f4c98a" stroke="${O}" stroke-width="3"/>`;
    // shaded underside + a couple of grubby bands
    const sh = []; for (let i = 0; i <= 6; i++) { const t = i / 6 * 0.9, p = B(t), n = side(t), h = hwB(t) * 0.55; sh.push([p[0] + n[0] * h, p[1] + n[1] * h]); }
    s += `<path d="${sm(sh, false)}" ${ln('#c9793a', 2, 0.75)}/>`;
    // line guides on the reel side, thread wraps in flannel red
    const gts = [0.14, 0.36, 0.58, 0.79], rings = [];
    let wraps = '', legs = '', ringS = '';
    gts.forEach((t, i) => {
      const p = B(t), T = Tn(t), n = side(t), h = hwB(t), rr = 6 - i * 1.0, off = h + rr + 1.2;
      const c = [p[0] + n[0] * off, p[1] + n[1] * off]; rings.push(c);
      wraps += `M${pt([p[0] - T[0] * 4.5, p[1] - T[1] * 4.5])}L${pt([p[0] + T[0] * 4.5, p[1] + T[1] * 4.5])}`;
      legs += `M${pt([p[0] - T[0] * 3.5 + n[0] * h, p[1] - T[1] * 3.5 + n[1] * h])}L${pt([c[0] - T[0] * 1, c[1] - T[1] * 1])}M${pt([p[0] + T[0] * 3.5 + n[0] * h, p[1] + T[1] * 3.5 + n[1] * h])}L${pt([c[0] + T[0] * 1, c[1] + T[1] * 1])}`;
      ringS += `<ellipse cx="${r(c[0])}" cy="${r(c[1])}" rx="${r(rr * 0.62)}" ry="${r(rr)}" transform="rotate(${r(Math.atan2(n[1], n[0]) * 180 / Math.PI + 90 + 24)} ${r(c[0])} ${r(c[1])})" fill="none" stroke="${O}" stroke-width="2.6"/>`;
    });
    s += `<path d="${legs}" ${ln(O, 2.2)}/>` + ringS;
    s += `<path d="${wraps}" fill="none" stroke="${O}" stroke-width="${r(11.5)}" stroke-linecap="butt"/><path d="${wraps}" fill="none" stroke="${C.red}" stroke-width="7.5" stroke-linecap="butt"/>`;
    // tip-top ring, centred on the anchor
    s += `<circle cx="${E[0]}" cy="${E[1]}" r="3.4" fill="none" stroke="${O}" stroke-width="2.4"/>`;
    // --- cork handle
    const hp = [[xh - 11, 28], [xh - 12, 0], [xh - 10.5, -40], [xh - 12, -80], [xh - 10.5, -118], [xh - 8, -137, 'c'], [xh + 8, -137, 'c'], [xh + 10.5, -118], [xh + 12, -80], [xh + 10.5, -40], [xh + 12, 0], [xh + 11, 28], [xh + 8, 37], [xh, 39], [xh - 8, 37]];
    s += blob(M, hp, fl(cork) + HI);
    s += blob(M, [[xh + 2, 34], [xh + 3, -20], [xh + 2, -80], [xh + 3, -134], [xh + 10, -134], [xh + 13, -80], [xh + 11, -40], [xh + 13, 0], [xh + 11, 32]], fl(C.bone3, 0.85));
    s += blob(M, [[xh + 7, 30], [xh + 8, -20], [xh + 7, -80], [xh + 8, -130], [xh + 11, -120], [xh + 13, -80], [xh + 11, -40], [xh + 13, 0], [xh + 11, 30]], fl('#986951', 0.45));
    s += blob(M, [[xh - 8, -134], [xh - 9, -124], [xh - 5, -124], [xh - 4, -134]], fl('#fff1c9', 0.6));
    s += lines(M, [[[xh - 10, -124], [xh, -121], [xh + 10, -124]], [[xh - 11, -14], [xh, -11], [xh + 11, -14]]], ln('#986951', 2, 0.75));
    s += dots(M, [[xh - 5, -130, 1.2], [xh + 3, -127, 1], [xh - 6, -8, 1.2], [xh + 4, -4, 1], [xh - 2, 4, 1.1], [xh - 7, 14, 1], [xh + 5, 12, 1.2], [xh, -116, 1]], fl('#986951', 0.8));
    // reel seat hoods + butt cap
    s += blobs(M, [[[xh - 13, -4], [xh, -1.5], [xh + 13, -4], [xh + 13, 4], [xh, 6.5], [xh - 13, 4]], [[xh - 13, 17], [xh, 19.5], [xh + 13, 17], [xh + 12.5, 24], [xh, 26.5], [xh - 12.5, 24]]], st('#6f9e95', 2.6), 0.6);
    s += blob(M, [[xh - 11, 29], [xh, 31], [xh + 11, 29], [xh + 9, 37], [xh, 40], [xh - 9, 37]], fl(C.mar));
    s += blob(M, hp, OUTL());
    // --- reel: foot, body, spool with lime line, bail wire, crank with a red knob
    s += line(M, [[xh - 10, 10], [-38, 11], [-50, 14]], `fill="none" stroke="${O}" stroke-width="14"`);
    s += line(M, [[xh - 10, 10], [-38, 11], [-50, 14]], `fill="none" stroke="#3f6d75" stroke-width="8.5"`);
    // spool
    const spool = [[-84, -2], [-85, -30], [-80, -38], [-62, -41], [-45, -37], [-41, -29], [-42, -2]];
    s += blob(M, spool, fl('#f1ead8') + HI, 0.7);
    s += blob(M, [[-84, -8], [-63, -4], [-42, -8], [-41.5, -29], [-63, -25], [-84.5, -29]], fl('#b7e36a'), 0.5);
    s += blob(M, [[-60, -6], [-42, -9], [-41.5, -29], [-58, -26]], fl('#8fbf5a', 0.8), 0.5);
    s += lines(M, [[[-84, -13], [-63, -9], [-42, -13]], [[-84, -18], [-63, -14], [-42, -18]], [[-84, -23], [-63, -19], [-42, -23]]], ln('#5d8f4a', 1.4, 0.8));
    s += lines(M, [[[-84.5, -29], [-63, -25], [-41.5, -29]], [[-84, -8], [-63, -4], [-42, -8]]], ln(O, 2.6));
    s += blob(M, spool, OUTL(4.5), 0.7);
    // body
    const body = [[-44, 0], [-56, -5], [-72, -2], [-81, 10], [-80, 27], [-70, 37], [-55, 36], [-45, 25], [-41, 12]];
    s += blob(M, body, fl('#4a8a90') + HI);
    s += blob(M, [[-46, 4], [-42, 12], [-46, 25], [-55, 35], [-70, 36], [-79, 28], [-70, 28], [-58, 24], [-52, 14]], fl('#33515a', 0.85));
    s += blob(M, [[-74, 4], [-66, 0], [-58, 1], [-62, 7], [-72, 12]], fl('#92b6a4', 0.8));
    s += blob(M, body, OUTL(5));
    // crank
    s += line(M, [[-62, 17], [-76, 34], [-92, 44]], `fill="none" stroke="${O}" stroke-width="10"`);
    s += line(M, [[-62, 17], [-76, 34], [-92, 44]], `fill="none" stroke="#92b6a4" stroke-width="5"`);
    s += circ(M, [-62, 17], 5.5, st('#f1ead8', 2.6));
    s += blob(M, [[-100, 38], [-91, 36], [-85, 44], [-89, 53], [-99, 54], [-104, 46]], st(C.red, 3.4));
    s += blob(M, [[-99, 41], [-94, 40], [-93, 44], [-98, 46]], fl('#f4c98a', 0.7));
    // bail wire
    s += line(M, [[-86, -8], [-93, -26], [-86, -46], [-63, -51], [-42, -45]], ln(O, 3.2));
    // the line itself: spool -> guides -> tip
    const sp0 = M([-52, -38]);
    s += `<path d="M${[sp0, ...rings, E].map(p => pt(p)).join('L')}" ${ln('#f1ead8', 1.3, 0.85)}/>`;
    return s;
  }
};

// ---------------------------------------------------------------- baseball bat with nails
grips.bat = {
  rot: -22, xh: -10, hw: 11,
  item(M) {
    const xh = -10; let s = '';
    const wood = '#dba75f', wsh = '#b3804a';
    const bp = [[xh - 10, 18], [xh - 10.5, -60], [xh - 11, -130], [xh - 15, -170], [xh - 22, -210], [xh - 28, -246], [xh - 29.5, -268], [xh - 24, -282], [xh - 11, -288.5], [xh, -290], [xh + 11, -288.5], [xh + 24, -282], [xh + 29.5, -268], [xh + 28, -248],
    [xh + 26, -236], [xh + 19, -229, 'c'], [xh + 22.5, -221, 'c'], [xh + 22.5, -212, 'c'], [xh + 15, -170], [xh + 11, -130], [xh + 10.5, -60], [xh + 10, 18],
    [xh + 15, 20], [xh + 17.5, 28], [xh + 13, 36], [xh, 38.5], [xh - 13, 36], [xh - 17.5, 28], [xh - 15, 20]];
    // nails that go behind the barrel
    const nail = (pts, headAt, hrot) => {
      let t = line(M, pts, `fill="none" stroke="${O}" stroke-width="7"`) + line(M, pts, `fill="none" stroke="#92b6a4" stroke-width="3"`);
      if (headAt) t += ell(M, headAt, 3, 7.5, hrot, st('#6f9e95', 2.6));
      return t;
    };
    s += nail([[xh - 22, -250], [xh - 38, -256], [xh - 47, -249], [xh - 51, -238]], [xh - 52, -236], 60);
    s += nail([[xh + 24, -252], [xh + 39, -256], [xh + 47, -266]], null);
    s += poly(M, [[xh + 43.5, -264], [xh + 50.5, -264.5], [xh + 50, -276]], st('#92b6a4', 2.4));
    s += blob(M, bp, fl(wood) + HI);
    // shading
    s += blob(M, [[xh + 3, -128], [xh + 5, -170], [xh + 9, -212], [xh + 12, -250], [xh + 13, -274], [xh + 24, -282], [xh + 30.5, -268], [xh + 29, -248], [xh + 23, -210], [xh + 15, -170], [xh + 11, -128]], fl(wsh, 0.9));
    s += blob(M, [[xh + 16, -212], [xh + 21, -250], [xh + 22, -272], [xh + 27, -278], [xh + 30.5, -268], [xh + 29, -248], [xh + 23, -210]], fl('#794b46', 0.4));
    s += blob(M, [[xh - 18, -200], [xh - 23, -240], [xh - 23.5, -266], [xh - 15, -266], [xh - 14, -240], [xh - 11, -200]], fl('#fff1c9', 0.5));
    // grain
    s += lines(M, [[[xh - 4, -150], [xh - 6, -200], [xh - 5, -262]], [[xh + 3, -170], [xh + 4, -220], [xh + 2, -252]], [[xh - 13, -180], [xh - 15, -214]], [[xh + 12, -180], [xh + 15, -206]], [[xh - 2, -256], [xh + 4, -265], [xh - 1, -273], [xh - 8, -265], [xh - 2, -256]]], ln('#986951', 1.8, 0.7));
    // end-cap ring
    s += line(M, [[xh - 28, -272], [xh - 13, -278], [xh + 4, -279], [xh + 19, -276], [xh + 28.5, -271]], ln('#986951', 2.2, 0.7));
    // old stain near the business end
    s += blob(M, [[xh - 22, -232], [xh - 8, -238], [xh + 2, -230], [xh - 2, -220], [xh - 6, -204], [xh - 10, -220], [xh - 20, -222]], fl('#a8393a', 0.5));
    // chip: raw wood + splinter
    s += poly(M, [[xh + 26, -237], [xh + 13, -231], [xh + 22.5, -212]], fl('#f1ead8', 0.9));
    s += lines(M, [[[xh + 12, -231], [xh + 6, -226]], [[xh + 14, -226], [xh + 10, -216]]], ln(O, 2));
    // tape on the handle: grubby white, wound on a slant
    s += blob(M, [[xh - 10.5, 16], [xh - 11, -60], [xh - 11.5, -126], [xh - 4, -131], [xh + 4, -126], [xh + 11.5, -132], [xh + 11, -60], [xh + 10.5, 16]], fl('#f1ead8'), 0.6);
    s += blob(M, [[xh + 3, 16], [xh + 3, -60], [xh + 4, -124], [xh + 11.5, -130], [xh + 11, -60], [xh + 10.5, 16]], fl(C.bone3, 0.8), 0.6);
    const wr = []; for (let y = 10; y > -126; y -= 13) wr.push([[xh - 11, y], [xh + 11, y - 7]]);
    s += lines(M, wr.filter(w => w[0][1] > -20 || w[0][1] < -104), ln('#986951', 1.8, 0.8));
    s += lines(M, [[[xh - 11.5, -126], [xh - 4, -131], [xh + 4, -126], [xh + 11.5, -132]]], ln(O, 2.4));
    s += blob(M, [[xh - 15, 21], [xh, 24], [xh + 15, 21], [xh + 17, 28], [xh + 13, 35], [xh, 37.5], [xh - 13, 35], [xh - 17, 28]], fl(wsh, 0.6));
    s += blob(M, bp, OUTL());
    // a third nail hammered flat on the face, and a fish tooth left in the wood
    s += line(M, [[xh - 4, -246], [xh + 5, -250], [xh + 12, -244]], `fill="none" stroke="${O}" stroke-width="6"`);
    s += line(M, [[xh - 4, -246], [xh + 5, -250], [xh + 12, -244]], `fill="none" stroke="#92b6a4" stroke-width="2.6"`);
    s += circ(M, [xh - 5, -246], 4.6, st('#6f9e95', 2.4));
    s += poly(M, [[xh - 16, -196], [xh - 8, -194], [xh - 14, -183]], st('#f1ead8', 2.2));
    return s;
  }
};

// ---------------------------------------------------------------- hook sword
grips.hooksword = {
  rot: -16, xh: -8, hw: 10,
  item(M) {
    const xh = -8; let s = '';
    const steel = '#92b6a4', ssh = '#6f9e95', sdk = '#4a8a90';
    const bl = [[xh - 12, -140, 'c'], [xh - 11.5, -186], [xh - 11, -228], [xh - 14, -246], [xh - 23, -256], [xh - 35, -257], [xh - 45, -250], [xh - 50, -238], [xh - 51, -226],
    [xh - 53, -220], [xh - 35, -206, 'c'], [xh - 56, -205], [xh - 62, -187, 'c'],
    [xh - 68, -210], [xh - 71, -234], [xh - 68, -258], [xh - 56, -277], [xh - 36, -287], [xh - 14, -285], [xh + 4, -272], [xh + 11, -246], [xh + 12, -196], [xh + 12, -140, 'c']];
    s += blob(M, bl, fl(steel) + HI);
    // darker inner/right half, light bevel along the cutting edge
    s += blob(M, [[xh, -140], [xh + 1, -196], [xh, -246], [xh - 8, -268], [xh - 22, -274], [xh - 38, -273], [xh - 52, -262], [xh - 59, -244], [xh - 60, -226], [xh - 58, -208], [xh - 66, -212], [xh - 70, -234], [xh - 67, -258], [xh - 56, -276], [xh - 36, -286], [xh - 14, -284], [xh + 4, -271], [xh + 11, -246], [xh + 12, -196], [xh + 12, -140]], fl(ssh, 0.9));
    s += blob(M, [[xh + 6, -140], [xh + 7, -196], [xh + 6, -246], [xh - 1, -268], [xh - 14, -279], [xh - 14, -284], [xh + 4, -271], [xh + 11, -246], [xh + 12, -196], [xh + 12, -140]], fl(sdk, 0.6));
    s += blob(M, [[xh - 9, -150], [xh - 9, -190], [xh - 8.5, -226], [xh - 5, -226], [xh - 5.5, -190], [xh - 5.5, -150]], fl('#f1ead8', 0.75));
    s += blob(M, [[xh - 48, -232], [xh - 44, -247], [xh - 36, -253], [xh - 36, -249], [xh - 42, -244], [xh - 45, -232]], fl('#f1ead8', 0.7));
    // rust
    s += blob(M, [[xh - 4, -206], [xh + 6, -212], [xh + 12, -204], [xh + 12, -186], [xh + 6, -178], [xh - 2, -184], [xh + 2, -196]], fl('#c9793a', 0.9));
    s += blob(M, [[xh - 60, -262], [xh - 50, -272], [xh - 42, -270], [xh - 50, -262], [xh - 56, -254]], fl('#c9793a', 0.85));
    s += dots(M, [[xh + 5, -200, 2], [xh + 8, -190, 1.6], [xh + 1, -190, 1.2], [xh - 6, -212, 1.3], [xh - 52, -266, 1.6], [xh - 3, -172, 1.2]], fl('#794b46', 0.85));
    // home-made weld where the hook was stuck on, plus edge nicks
    s += line(M, [[xh - 12, -230], [xh - 6, -234], [xh, -229], [xh + 6, -234], [xh + 11, -230]], ln(sdk, 5, 0.9));
    s += line(M, [[xh - 12, -230], [xh - 6, -234], [xh, -229], [xh + 6, -234], [xh + 11, -230]], ln('#f1ead8', 1.4, 0.7));
    s += blob(M, bl, OUTL());
    s += poly(M, [[xh - 14, -168], [xh - 8, -165], [xh - 14, -161]], fl(O)) + poly(M, [[xh + 14, -220], [xh + 8, -217], [xh + 14, -213]], fl(O));
    // guard: a flattened bit of pipe held on with two bolts
    const gd = [[xh - 30, -143], [xh - 27, -150], [xh, -148], [xh + 27, -151], [xh + 31, -144], [xh + 28, -133], [xh, -131], [xh - 27, -132]];
    s += blob(M, gd, st(sdk));
    s += blob(M, [[xh - 26, -147], [xh, -145], [xh + 26, -148], [xh + 26, -144], [xh, -141], [xh - 26, -143]], fl(steel, 0.8));
    s += circ(M, [xh - 19, -140], 3, st('#f1ead8', 2)) + circ(M, [xh + 19, -141], 3, st('#f1ead8', 2));
    // handle: dark wood bound with fishing line
    const hd = [[xh - 10, -134, 'c'], [xh - 10.5, -60], [xh - 10, 14], [xh, 18], [xh + 10, 14], [xh + 10.5, -60], [xh + 10, -134, 'c']];
    s += blob(M, hd, st('#794b46'));
    const wr = []; for (let y = 12; y > -130; y -= 7) wr.push([[xh - 10, y], [xh + 10, y - 5]]);
    s += lines(M, wr.filter(w => w[0][1] > -22 || w[0][1] < -104), ln('#b7e36a', 2.2, 0.95));
    s += blob(M, [[xh + 3, -132], [xh + 3, -60], [xh + 3, 12], [xh + 10, 12], [xh + 10.5, -60], [xh + 10, -132]], fl(C.mar, 0.4));
    // pommel: a fishing bobber
    const bc = [xh, 30];
    s += blob(M, [[xh - 13, 30], [xh - 9, 20], [xh, 16.5], [xh + 9, 20], [xh + 13, 30], [xh + 9, 40], [xh, 43.5], [xh - 9, 40]], st('#f1ead8'));
    s += blob(M, [[xh - 12.5, 31], [xh, 33], [xh + 12.5, 31], [xh + 9, 40], [xh, 43.5], [xh - 9, 40]], fl(C.red));
    s += blob(M, [[xh - 8, 23], [xh - 4, 20], [xh - 2, 23], [xh - 6, 27]], fl('#fff', 0.8));
    s += blob(M, [[xh - 13, 30], [xh - 9, 20], [xh, 16.5], [xh + 9, 20], [xh + 13, 30], [xh + 9, 40], [xh, 43.5], [xh - 9, 40]], OUTL(4.5));
    // loose end of line with a split-shot
    s += line(M, [[xh - 10, 8], [xh - 22, 16], [xh - 20, 30], [xh - 28, 40]], ln('#b7e36a', 1.8, 0.95));
    s += circ(M, [xh - 28.5, 41], 3.4, st('#6f9e95', 2));
    return s;
  }
};

// ---------------------------------------------------------------- flare gun. Muzzle centre lands on (96,120).
const MUZZLE = [96, 120];
grips.flaregun = {
  rot: -10, xh: -8, hw: 14, ty: -88, blackNail: false,
  item(M) {
    const xh = -8; let s = '';
    const org = '#de6a3c', osh = '#a8473a', ohl = '#f6a765', dk = '#4c2c39';
    const Bp = [16, -126], Mz = M.inv(MUZZLE);
    const Lb = Math.hypot(Mz[0] - Bp[0], Mz[1] - Bp[1]);
    const ang = Math.atan2(Bp[1] - Mz[1], Bp[0] - Mz[0]) * 180 / Math.PI; // barrel runs along local -x
    const G = M.sub(ang, Bp);
    // grip (mostly hidden in the fist) + lanyard ring
    s += circ(M, [xh - 1, 14], 6, `fill="none" stroke="${O}" stroke-width="6.5"`) + circ(M, [xh - 1, 14], 6, `fill="none" stroke="#92b6a4" stroke-width="2.4"`);
    const gp = [[xh - 13, -120, 'c'], [xh - 14, -60], [xh - 15.5, -10], [xh - 12, 5], [xh, 9], [xh + 13, 5], [xh + 16, -10], [xh + 14.5, -60], [xh + 16, -120, 'c']];
    s += blob(M, gp, st(dk));
    s += lines(M, [[[xh - 12, -8], [xh, -5], [xh + 13, -8]], [[xh - 11, -1], [xh, 2], [xh + 12, -1]]], ln('#8a5a8f', 2, 0.7));
    // trigger guard + trigger
    const tg = [[xh - 12, -91], [-36, -89], [-50, -99], [-53, -117], [-47, -134]];
    s += line(M, tg, `fill="none" stroke="${O}" stroke-width="9.5"`) + line(M, tg, `fill="none" stroke="${osh}" stroke-width="4.5"`);
    s += line(M, [[-27, -128], [-32, -117], [-30, -106]], `fill="none" stroke="${O}" stroke-width="7"`) + line(M, [[-27, -128], [-32, -117], [-30, -106]], `fill="none" stroke="#92b6a4" stroke-width="2.6"`);
    // hammer spur
    s += blob(G, [[16, -16], [20, -32], [31, -37], [37, -30], [31, -23], [32, -10]], st('#6f9e95', 4.5));
    s += lines(G, [[[24, -31], [28, -28]], [[27, -34], [32, -30]]], ln(O, 1.8));
    // barrel + frame
    const bd = [[-Lb + 3, -23], [-Lb * 0.55, -22], [-10, -21], [10, -22], [24, -18], [31, -6], [31, 8], [24, 20], [8, 25], [-10, 24], [-Lb * 0.55, 24.5], [-Lb + 3, 25]];
    s += blob(G, bd, fl(org) + HI);
    s += blob(G, [[-Lb + 4, 8], [-Lb * 0.55, 9], [-10, 8], [10, 10], [26, 4], [31, 8], [24, 20], [8, 25], [-10, 24], [-Lb * 0.55, 24.5], [-Lb + 4, 25]], fl(osh, 0.85));
    s += blob(G, [[-Lb + 4, 17], [-Lb * 0.55, 18], [-10, 17], [8, 19], [22, 14], [24, 20], [8, 25], [-10, 24], [-Lb * 0.55, 24.5], [-Lb + 4, 25]], fl(dk, 0.35));
    s += blob(G, [[-Lb + 14, -18], [-Lb * 0.55, -17.5], [-12, -16.5], [6, -17], [6, -11], [-12, -10.5], [-Lb * 0.55, -11.5], [-Lb + 14, -12]], fl(ohl, 0.9));
    s += blob(G, [[-Lb * 0.7, -16.5], [-Lb * 0.4, -16], [-Lb * 0.4, -13.5], [-Lb * 0.7, -14]], fl('#fff1c9', 0.8));
    // hazard band
    const a = -Lb + 15, b = -Lb + 35;
    s += poly(G, [[a, -22.6], [b, -22.3], [b, 24.6], [a, 24.9]], fl('#ffd98a'));
    s += [-22.5, -6, 10.5].map(y => poly(G, [[a, y + 9], [b, y], [b, y + 8], [a, Math.min(y + 17, 24.9)]], fl(O))).join('');
    s += poly(G, [[a, 12], [b, 12], [b, 24.6], [a, 24.9]], fl(osh, 0.4));
    s += lines(G, [[[a, -22.6], [a, 24.9]], [[b, -22.3], [b, 24.6]]], ln(O, 2.4));
    // break-open seam, hinge pin, latch screw
    s += line(G, [[-8, -21], [-10, 0], [-7, 24]], ln(O, 2.8));
    s += blob(G, bd, OUTL());
    s += circ(G, [-1, 15], 5.2, st('#92b6a4', 2.6)) + line(G, [[-3.5, 13], [1.5, 17]], ln(O, 1.8));
    s += circ(G, [17, -5], 3.6, st('#6f9e95', 2.4));
    // duct-tape repair
    s += poly(G, [[-Lb * 0.34, -23.5], [-Lb * 0.16, -23], [-Lb * 0.17, 25.5], [-Lb * 0.35, 26]], st('#bfa878', 2.6));
    s += lines(G, [[[-Lb * 0.3, -20], [-Lb * 0.31, 22]], [[-Lb * 0.22, -19], [-Lb * 0.23, 23]]], ln('#f1ead8', 1.4, 0.6));
    s += poly(G, [[-Lb * 0.34, 8], [-Lb * 0.16, 8.5], [-Lb * 0.17, 25.5], [-Lb * 0.35, 26]], fl('#794b46', 0.35));
    // muzzle: fat rim + the hole (centre = anchor)
    s += ell(G, [-Lb + 1, 1], 9.5, 27.5, 0, st(osh));
    s += ell(G, [-Lb, 0.5], 7.2, 23.5, 0, fl(org));
    s += ell(G, [-Lb, 0], 5.6, 18.5, 0, fl(O));
    s += ell(G, [-Lb + 1.4, 3], 3, 12, 0, fl('#673b3f', 0.9));
    s += line(G, [[-Lb - 5.5, -17], [-Lb - 7.5, -4], [-Lb - 6.5, 8]], ln('#ffd98a', 2.2, 0.9));
    return s;
  }
};

// ---------------------------------------------------------------- beer
const BEERCFG = { fy: [-84, -61, -39, -19], fh: [24, 24, 23, 20] };
grips.beer = {
  rot: -8, xh: -12, hw: 27, ...BEERCFG, ty: -62, tipx: -22, top: -112,
  item(M) {
    const xh = -12; let s = '';
    const gl = '#7d4a3c', gdk = '#4c2c39', glt = '#b0683e';
    const bt = [[xh - 27, 8], [xh - 27.5, -60], [xh - 27, -128], [xh - 25, -146], [xh - 15.5, -166], [xh - 11.5, -184], [xh - 10.5, -226], [xh - 13.5, -230], [xh - 13.5, -240], [xh - 11, -244.5], [xh + 11, -244.5], [xh + 13.5, -240], [xh + 13.5, -230], [xh + 10.5, -226], [xh + 11.5, -184], [xh + 15.5, -166], [xh + 25, -146], [xh + 27, -128], [xh + 27.5, -60], [xh + 27, 8], [xh + 22, 17], [xh, 20], [xh - 22, 17]];
    s += blob(M, bt, fl(gl) + HI);
    // glass: dark right side, amber glow where the beer shows, streak highlight
    s += blob(M, [[xh + 8, 16], [xh + 10, -60], [xh + 9, -128], [xh + 7, -150], [xh + 3, -168], [xh + 2, -226], [xh + 11, -226], [xh + 12, -184], [xh + 16, -166], [xh + 25.5, -146], [xh + 27.5, -128], [xh + 28, -60], [xh + 27.5, 8], [xh + 22, 17]], fl(gdk, 0.7));
    s += blob(M, [[xh - 9, -224], [xh - 9.5, -188], [xh - 2, -188], [xh - 2, -224]], fl(glt, 0.9));
    s += blob(M, [[xh - 21, -128], [xh - 20, -144], [xh - 13, -160], [xh - 9, -160], [xh - 13, -144], [xh - 14, -128]], fl(glt, 0.9));
    s += blob(M, [[xh - 21, -100], [xh - 21.5, -40], [xh - 21, 6], [xh - 15, 8], [xh - 15.5, -40], [xh - 15, -100]], fl(glt, 0.9));
    s += blob(M, [[xh - 7.5, -220], [xh - 8, -194], [xh - 5.5, -194], [xh - 5, -220]], fl('#f4c98a', 0.85));
    s += blob(M, [[xh - 19.5, -130], [xh - 18, -146], [xh - 16, -146], [xh - 17, -130]], fl('#f4c98a', 0.85));
    // label with a fish on it, one corner peeling
    const lb = [[xh - 27.5, -132], [xh - 12, -128.5], [xh + 8, -128.5], [xh + 27.5, -132], [xh + 28, -96], [xh + 8, -91.5], [xh - 12, -91.5], [xh - 28, -95]];
    s += blob(M, lb, st('#f1ead8', 2.6), 0.5);
    s += blob(M, [[xh + 10, -128.5], [xh + 27, -131.5], [xh + 27.5, -96], [xh + 10, -92]], fl(C.bone3, 0.6), 0.5);
    s += lines(M, [[[xh - 26, -127], [xh - 12, -123.5], [xh + 8, -123.5], [xh + 26, -127]]], ln(C.red, 2.6));
    const fc = [xh - 3, -110];
    s += blob(M, [[fc[0] - 16, fc[1]], [fc[0] - 9, fc[1] - 7.5], [fc[0] + 2, fc[1] - 7], [fc[0] + 9, fc[1] - 1.5], [fc[0] + 17, fc[1] - 8, 'c'], [fc[0] + 15, fc[1], 'c'], [fc[0] + 17, fc[1] + 8, 'c'], [fc[0] + 9, fc[1] + 1.5], [fc[0] + 2, fc[1] + 7], [fc[0] - 9, fc[1] + 7]], fl('#3f6d75'));
    s += poly(M, [[fc[0] - 4, fc[1] - 7], [fc[0] + 1, fc[1] - 13], [fc[0] + 4, fc[1] - 6]], fl('#3f6d75'));
    s += circ(M, [fc[0] - 10, fc[1] - 2], 1.7, fl('#f1ead8'));
    s += line(M, [[fc[0] - 15, fc[1] + 2.5], [fc[0] - 11, fc[1] + 4]], ln('#f1ead8', 1.3));
    s += blob(M, [[xh + 28, -132.5], [xh + 20, -131], [xh + 27.5, -122]], st('#dcbe89', 2.2), 0.4);
    // neck foil
    s += blob(M, [[xh - 11.5, -214], [xh, -211.5], [xh + 11.5, -214], [xh + 11.5, -200], [xh, -197], [xh - 11.5, -200]], st('#ffd98a', 2.4), 0.5);
    s += blob(M, [[xh + 2, -211.5], [xh + 11, -213.5], [xh + 11, -200], [xh + 2, -197.5]], fl('#c9853a', 0.7), 0.5);
    s += blob(M, bt, OUTL());
    s += line(M, [[xh - 13, -231], [xh, -228.5], [xh + 13, -231]], ln(O, 2.4));
    // sweat
    const drops = [[xh - 20, -72, 3], [xh - 8, -140, 2.6], [xh - 19, -150, 2], [xh + 4, -152, 2.4], [xh + 20, -112, 0.01], [xh - 6, -196, 1.5], [xh + 14, -142, 2], [xh + 18, -80, 2.4], [xh - 2, -172, 1.8], [xh + 6, -186, 1.6], [xh - 17, -18, 2.2], [xh + 16, -8, 2.2], [xh - 4, 6, 2], [xh + 20, -150, 1.6]];
    s += dots(M, drops, fl('#cfe3d6', 0.85));
    s += blobs(M, [[[xh + 19, -64], [xh + 22, -60], [xh + 21, -44], [xh + 18.5, -40], [xh + 17, -46], [xh + 17.5, -60]], [[xh - 5, -164], [xh - 2.5, -160], [xh - 3, -150], [xh - 5.5, -147], [xh - 7, -152]]], fl('#cfe3d6', 0.8));
    s += dots(M, drops.map(d => [d[0] - 0.7, d[1] - 0.7, 0.8]), fl('#fff'));
    // foam: a head that got away
    const fm = [[xh - 15, -241], [xh - 17, -250], [xh - 10, -256], [xh - 2, -253], [xh + 6, -258], [xh + 14, -253], [xh + 16, -245], [xh + 12, -240], [xh + 4, -241], [xh - 4, -239], [xh - 9, -232], [xh - 10, -218], [xh - 13.5, -210], [xh - 17, -218], [xh - 16, -232]];
    s += blob(M, fm, st('#f1ead8', 3.4));
    s += blob(M, [[xh - 2, -243], [xh + 8, -246], [xh + 15, -246], [xh + 12, -240], [xh + 4, -241]], fl(C.bone2, 0.7));
    s += dots(M, [[xh - 9, -248, 2.2], [xh + 7, -251, 2], [xh - 13, -224, 1.6]], `fill="none" stroke="${C.bone3}" stroke-width="1.3"`);
    return s;
  }
};

// ---------------------------------------------------------------- dynamite. Spark sits on (150,40).
const SPARK = [150, 40];
grips.dynamite = {
  rot: -10, xh: -12, hw: 29, ...BEERCFG, ty: -62, tipx: -22, top: -112,
  item(M) {
    const xh = -12; let s = '';
    const red = '#c8483c', rsh = '#8f2f33', rhl = '#e88a78', paper = '#dcbe89';
    const stick = (cx, top, bot, w = 14.5, lean = 0) => {
      const S = M.sub(lean, [cx, bot]);
      const h = bot - top; let t = '';
      const b = [[-w, -6], [-w - 0.5, -h * 0.5], [-w, -h + 2], [-w * 0.5, -h + 6], [w * 0.5, -h + 6], [w, -h + 2], [w + 0.5, -h * 0.5], [w, -6], [w * 0.6, 3], [0, 5], [-w * 0.6, 3]];
      t += blob(S, b, st(red));
      t += blob(S, [[w * 0.25, 1.5], [w * 0.3, -h * 0.5], [w * 0.25, -h + 8], [w - 3, -h + 7], [w - 2.6, -h * 0.5], [w - 3, -6], [w * 0.55, 0.5]], fl(rsh, 0.9));
      t += blob(S, [[-w * 0.72, -h * 0.2], [-w * 0.75, -h * 0.55], [-w * 0.72, -h + 12], [-w * 0.42, -h + 12], [-w * 0.44, -h * 0.55], [-w * 0.42, -h * 0.2]], fl(rhl, 0.8));
      // crimped paper ends
      t += lines(S, [[[-w, -h + 17], [0, -h + 20.5], [w, -h + 17]]], ln(rsh, 2.4, 0.9));
      t += blob(S, [[-w, -h + 2], [-w * 0.55, -h - 3.6], [0, -h - 5], [w * 0.55, -h - 3.6], [w, -h + 2], [w * 0.55, -h + 6.6], [0, -h + 8], [-w * 0.55, -h + 6.6]], st(paper, 3.4));
      t += blob(S, [[0, -h + 7], [w * 0.55, -h + 5.6], [w - 1.5, -h + 2], [w * 0.4, -h + 1], [0, -h + 3]], fl(C.bone3, 0.8));
      return t;
    };
    // fuses twisted together: two stubs join the long one
    const tipL = M([xh - 18, -167]), tipR = M([xh + 17, -173]), tipB = M([xh - 1, -193]);
    const Sp = SPARK, J = M([xh + 4, -212]);
    const fuseMain = [tipB, M([xh - 6, -204]), J, M([xh + 22, -220]), M([xh + 26, -238]), M([xh + 12, -244]), M([xh + 6, -232]), M([xh + 16, -226]), [Sp[0] - 5, Sp[1] + 13], Sp];
    const stub = (a) => [a, [(a[0] + J[0]) / 2 - 3, (a[1] + J[1]) / 2 - 8], J];
    s += stick(xh, -188, 14, 14.5, 0);              // back stick
    const fz = [sm(stub(tipL), false), sm(stub(tipR), false), sm(fuseMain, false)].join('');
    s += stick(xh - 16, -162, 20, 14.5, -2.5);
    s += stick(xh + 16, -168, 16, 14.5, 3);
    s += `<path d="${fz}" fill="none" stroke="${O}" stroke-width="6"/><path d="${fz}" fill="none" stroke="${paper}" stroke-width="2.6"/><path d="${fz}" fill="none" stroke="#986951" stroke-width="2.6" stroke-dasharray="3 5"/>`;
    // twine, wound twice with a granny knot (top) and once more below the fist
    const tw = (y, k) => [[xh - 32, y], [xh - 16, y + 4 * k], [xh, y + 5.5 * k], [xh + 16, y + 4 * k], [xh + 32, y - 1]];
    const tws = [tw(-134, 1), tw(-127, 1.2), tw(0, 1)];
    s += lines(M, tws, `fill="none" stroke="${O}" stroke-width="7.5"`);
    s += lines(M, tws, `fill="none" stroke="${paper}" stroke-width="3.6"`);
    s += lines(M, tws, `fill="none" stroke="#986951" stroke-width="3.6" stroke-dasharray="2 4.5" opacity="0.8"`);
    const kn = [[[xh + 7, -128], [xh + 17, -138], [xh + 22, -150]], [[xh + 7, -128], [xh + 14, -118], [xh + 24, -116]]];
    s += lines(M, kn, `fill="none" stroke="${O}" stroke-width="6.5"`) + lines(M, kn, `fill="none" stroke="${paper}" stroke-width="3"`);
    s += blob(M, [[xh + 2, -131], [xh + 8, -135], [xh + 13, -129], [xh + 9, -122], [xh + 3, -124]], st(paper, 2.8));
    // spark: star centred on the anchor
    const [sx, sy] = Sp; let star = '';
    for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8 + 0.2, rr = i % 2 ? 4.6 : (i % 4 ? 9 : 13); star += (i ? 'L' : 'M') + r(sx + Math.cos(a) * rr) + ' ' + r(sy + Math.sin(a) * rr); }
    s += `<circle cx="${sx}" cy="${sy}" r="17" fill="#ffd98a" opacity="0.22"/>`;
    s += `<path d="${star}Z" fill="#ffd98a" stroke="#e0934a" stroke-width="2.4"/><circle cx="${sx}" cy="${sy}" r="3.6" fill="#fff1c9"/>`;
    s += `<path d="M${sx - 18} ${sy - 12}l-5 -4M${sx + 17} ${sy - 14}l4 -5M${sx + 20} ${sy + 8}l6 2M${sx - 21} ${sy + 4}l-5 2" ${ln('#ffd98a', 2.4)}/>`;
    s += `<circle cx="${sx - 12}" cy="${sy - 21}" r="1.8" fill="#fff1c9"/><circle cx="${sx + 24}" cy="${sy - 3}" r="1.6" fill="#fff1c9"/>`;
    return s;
  }
};

module.exports = { knuckles, cig, grips, EMBER, ROD_TIP, MUZZLE, SPARK };
