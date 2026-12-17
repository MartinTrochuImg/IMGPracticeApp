/* IMG Practice: the golf maths (expected putts, strokes gained, random putts) */
(function (g) {
  'use strict';
  function interp(t, x) {
    if (x <= t[0][0]) return t[0][1];
    for (var i = 1; i < t.length; i++) if (x <= t[i][0]) { var a = t[i - 1], b = t[i]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); }
    return t[t.length - 1][1];
  }
  var EXP = [[3, 1.04], [4, 1.13], [5, 1.23], [6, 1.34], [7, 1.42], [8, 1.50], [9, 1.56], [10, 1.61], [12, 1.70], [14, 1.76], [15, 1.78], [16, 1.80], [18, 1.84], [20, 1.87], [25, 1.93], [30, 1.98], [40, 2.06], [60, 2.20]];
  var MAKE = [[3, 96], [4, 88], [5, 77], [6, 66], [7, 58], [8, 50], [9, 44], [10, 39], [12, 30], [14, 24], [15, 21], [18, 15], [20, 12], [25, 7], [30, 5], [40, 3], [60, 2]];
  var SLOPE_NAME = { up: 'Uphill', flat: 'Flat', down: 'Downhill' };
  var BRK_NAME = { ltr: 'Left to right', str: 'Straight', rtl: 'Right to left' };
  var BRK_SHORT = { ltr: 'L\u2192R', str: 'Straight', rtl: 'R\u2192L' };
  function expected(p) { return interp(EXP, p.ft) + (p.slope === 'up' ? -0.03 : p.slope === 'down' ? 0.05 : 0) + (p.brk === 'str' ? 0 : 0.03); }
  function makePct(p) { return Math.round(interp(MAKE, p.ft)); }
  function fmt(v) { var x = Math.round(v * 100) / 100; return (x > 0 ? '+' : x < 0 ? '\u2212' : '') + Math.abs(x).toFixed(2); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function randomPutt() {
    var ft = pick([4, 5, 6, 6, 7, 8, 8, 9, 10, 12, 12, 14, 15, 16, 18, 20, 22, 25]);
    return { ft: ft, slope: pick(['up', 'up', 'flat', 'flat', 'down']), brk: pick(['ltr', 'str', 'rtl', 'ltr', 'rtl']) };
  }
  function randomSet(n) { var out = []; for (var i = 0; i < n; i++) out.push(randomPutt()); return out; }
  function sgOf(p) { return p.putts ? expected(p) - p.putts : null; }
  function dateLabel(ts) { var d = new Date(ts), n = new Date(); var same = d.toDateString() === n.toDateString(); return same ? 'Today' : d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }); }
  /* strokes gained colours: green at or above zero, red below */
  var SG_GOOD = '#18803f', SG_BAD = '#c83a3a';
  function sgColor(v) { return v >= 0 ? SG_GOOD : SG_BAD; }
  function sumSG(putts) { var t = 0, n = 0; putts.forEach(function (p) { if (p.putts) { t += expected(p) - p.putts; n++; } }); return { total: t, n: n }; }
  g.IMG = g.IMG || {};
  g.IMG.golf = { expected: expected, makePct: makePct, fmt: fmt, randomPutt: randomPutt, randomSet: randomSet, sgOf: sgOf, pick: pick, interp: interp, dateLabel: dateLabel, sumSG: sumSG, sgColor: sgColor, SG_GOOD: SG_GOOD, SG_BAD: SG_BAD,
    SLOPE_NAME: SLOPE_NAME, BRK_NAME: BRK_NAME, BRK_SHORT: BRK_SHORT };
})(window);
