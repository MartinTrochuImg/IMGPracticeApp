/* Game: the example hole (hole 1 of the course, white tees) and the course, holes 1 to 6, one at a time or as a round.
   - the hole intro shows the whole hole; pinch, drag, the mouse wheel and + / - / fit zoom and pan
   - the map always looks down the shot: from the ball to the flag is straight up the screen,
     so on the second shot it turns to face the green from wherever the tee shot finished
   - the wind is set on the tee in real directions and stays for the hole, so it turns with the map
   - aiming: tap to place the X, then drag anywhere (half speed) to fine-tune it; the panel drops while you drag
   Distances are in yards. Hole points use y up the hole (the tee at 0); the map draws y down (420 - y). */
(function (g) {
  'use strict';
  var IMG = g.IMG, S = IMG.store;
  function label(strokes, par) { var d = strokes - (par || 4); return d <= -2 ? 'Eagle' : d === -1 ? 'Birdie' : d === 0 ? 'Par' : d === 1 ? 'Bogey' : d === 2 ? 'Double bogey' : '+' + d; }
  IMG.game = {
    record: function (strokes, extra) { return S.push('game', Object.assign({ hole: 10, strokes: strokes }, extra || {})); },
    lastText: function () { var r = S.last('game'); return r ? label(r.strokes, r.par) + ' \u00b7 ' + r.strokes : 'No score yet'; },
    chip: function () { var r = S.last('game'); return r ? label(r.strokes, r.par) : 'New'; },
    lastHole: function () { var r = S.last('game'); return r ? r.hole || 10 : 10; },
    last: function () { var r = S.last('game'); return r ? r.strokes : null; },
    label: label
  };

  /* ---------- hole 10 ---------- */
  var HOLE = {"fairway": [[-7, 12], [-9, 60], [-12, 120], [-14, 180], [-14, 240], [-16, 300], [-20, 340], [-27, 372], [-28, 386], [-10, 392], [-8, 372], [2, 334], [14, 292], [20, 242], [24, 192], [22, 142], [14, 92], [8, 52], [6, 12]], "green": {"x": -22, "y": 394, "rx": 13, "ry": 17}, "fringe": {"x": -22, "y": 394, "rx": 16.5, "ry": 20.5}, "pond": {"x": -50, "y": 420, "rx": 18, "ry": 22}, "bunkers": [{"x": -10, "y": 153, "rx": 6, "ry": 8}, {"x": 19, "y": 200, "rx": 4.5, "ry": 5.5}, {"x": 21, "y": 186, "rx": 4, "ry": 5}, {"x": -18, "y": 305, "rx": 5, "ry": 7}, {"x": -31, "y": 380, "rx": 6.5, "ry": 5}], "trees": [[34, 130], [40, 172], [47, 216], [43, 262], [38, 302], [33, 340], [26, 374], [-8, 410], [6, 404], [-4, 424], [40, 100], [52, 180], [55, 240], [50, 300]], "pin": [-27, 401], "oob_x": -28, "oob_to": 365};
  var PIN = { x: HOLE.pin[0], y: HOLE.pin[1] }, GREEN = HOLE.green, TEE = { x: 0, y: 0 };
  var FLIP = 420, PAR = 4, HNUM = 10, TEECOL = '', TURN = { x: 0, y: 250 }, BOUNDS = { x0: -95, x1: 95, y0: -10, y1: 445 };
  var ART = '<rect x="-700" y="-600" width="1400" height="1700" fill="#8fbf7f"></rect>' + '<rect x="-64" y="367" width="20" height="17" rx="2" fill="#d9dfe5"></rect><rect x="-64" y="367" width="20" height="6" rx="2" fill="#e49a78"></rect><rect x="-64" y="340" width="20" height="17" rx="2" fill="#d9dfe5"></rect><rect x="-64" y="340" width="20" height="6" rx="2" fill="#e49a78"></rect><rect x="-64" y="313" width="20" height="17" rx="2" fill="#d9dfe5"></rect><rect x="-64" y="313" width="20" height="6" rx="2" fill="#e49a78"></rect><rect x="-64" y="286" width="20" height="17" rx="2" fill="#d9dfe5"></rect><rect x="-64" y="286" width="20" height="6" rx="2" fill="#e49a78"></rect><rect x="-64" y="259" width="20" height="17" rx="2" fill="#d9dfe5"></rect><rect x="-64" y="259" width="20" height="6" rx="2" fill="#e49a78"></rect><rect x="-64" y="232" width="20" height="17" rx="2" fill="#d9dfe5"></rect><rect x="-64" y="232" width="20" height="6" rx="2" fill="#e49a78"></rect><rect x="-64" y="205" width="20" height="17" rx="2" fill="#d9dfe5"></rect><rect x="-64" y="205" width="20" height="6" rx="2" fill="#e49a78"></rect><rect x="-64" y="178" width="20" height="17" rx="2" fill="#d9dfe5"></rect><rect x="-64" y="178" width="20" height="6" rx="2" fill="#e49a78"></rect><rect x="-64" y="151" width="20" height="17" rx="2" fill="#d9dfe5"></rect><rect x="-64" y="151" width="20" height="6" rx="2" fill="#e49a78"></rect><rect x="-64" y="124" width="20" height="17" rx="2" fill="#d9dfe5"></rect><rect x="-64" y="124" width="20" height="6" rx="2" fill="#e49a78"></rect><rect x="-64" y="97" width="20" height="17" rx="2" fill="#d9dfe5"></rect><rect x="-64" y="97" width="20" height="6" rx="2" fill="#e49a78"></rect><rect x="-64" y="70" width="20" height="17" rx="2" fill="#d9dfe5"></rect><rect x="-64" y="70" width="20" height="6" rx="2" fill="#e49a78"></rect><rect x="-72" y="70" width="4" height="320" fill="#c9cdd2"></rect><circle cx="34" cy="290" r="5.4" fill="#4f7f44"></circle><circle cx="33.2" cy="289.2" r="3.2" fill="#5f9250"></circle><circle cx="40" cy="248" r="5.4" fill="#4f7f44"></circle><circle cx="39.2" cy="247.2" r="3.2" fill="#5f9250"></circle><circle cx="47" cy="204" r="5.4" fill="#4f7f44"></circle><circle cx="46.2" cy="203.2" r="3.2" fill="#5f9250"></circle><circle cx="43" cy="158" r="5.4" fill="#4f7f44"></circle><circle cx="42.2" cy="157.2" r="3.2" fill="#5f9250"></circle><circle cx="38" cy="118" r="5.4" fill="#4f7f44"></circle><circle cx="37.2" cy="117.2" r="3.2" fill="#5f9250"></circle><circle cx="33" cy="80" r="5.4" fill="#4f7f44"></circle><circle cx="32.2" cy="79.2" r="3.2" fill="#5f9250"></circle><circle cx="26" cy="46" r="5.4" fill="#4f7f44"></circle><circle cx="25.2" cy="45.2" r="3.2" fill="#5f9250"></circle><circle cx="-8" cy="10" r="5.4" fill="#4f7f44"></circle><circle cx="-8.8" cy="9.2" r="3.2" fill="#5f9250"></circle><circle cx="6" cy="16" r="5.4" fill="#4f7f44"></circle><circle cx="5.2" cy="15.2" r="3.2" fill="#5f9250"></circle><circle cx="-4" cy="-4" r="5.4" fill="#4f7f44"></circle><circle cx="-4.8" cy="-4.8" r="3.2" fill="#5f9250"></circle><circle cx="40" cy="320" r="5.4" fill="#4f7f44"></circle><circle cx="39.2" cy="319.2" r="3.2" fill="#5f9250"></circle><circle cx="52" cy="240" r="5.4" fill="#4f7f44"></circle><circle cx="51.2" cy="239.2" r="3.2" fill="#5f9250"></circle><circle cx="55" cy="180" r="5.4" fill="#4f7f44"></circle><circle cx="54.2" cy="179.2" r="3.2" fill="#5f9250"></circle><circle cx="50" cy="120" r="5.4" fill="#4f7f44"></circle><circle cx="49.2" cy="119.2" r="3.2" fill="#5f9250"></circle><polygon points="-7,408 -9,360 -12,300 -14,240 -14,180 -16,120 -20,80 -27,48 -28,34 -10,28 -8,48 2,86 14,128 20,178 24,228 22,278 14,328 8,368 6,408" fill="#b8df9b"></polygon><ellipse cx="-22" cy="26" rx="16.5" ry="20.5" fill="#a5d48c" stroke="#a5d48c" stroke-width="0.6"></ellipse><ellipse cx="-22" cy="26" rx="13" ry="17" fill="#cdeeb4" stroke="#8fc474" stroke-width="0.6"></ellipse><ellipse cx="-10" cy="267" rx="6" ry="8" fill="#f1e3b5" stroke="#d4be86" stroke-width="0.6"></ellipse><ellipse cx="19" cy="220" rx="4.5" ry="5.5" fill="#f1e3b5" stroke="#d4be86" stroke-width="0.6"></ellipse><ellipse cx="21" cy="234" rx="4" ry="5" fill="#f1e3b5" stroke="#d4be86" stroke-width="0.6"></ellipse><ellipse cx="-18" cy="115" rx="5" ry="7" fill="#f1e3b5" stroke="#d4be86" stroke-width="0.6"></ellipse><ellipse cx="-31" cy="40" rx="6.5" ry="5" fill="#f1e3b5" stroke="#d4be86" stroke-width="0.6"></ellipse><ellipse cx="-50" cy="0" rx="18" ry="22" fill="#7fbde6" stroke="#5aa0cf" stroke-width="0.8"></ellipse><rect x="-7" y="415" width="14" height="10" rx="2" fill="#a5d48c" stroke="#8fc474" stroke-width="0.6"></rect><polyline points="-28,400 -28,68 -36,52" fill="none" stroke="#ffffff" stroke-width="0.9" stroke-dasharray="3 2.4"></polyline><path d="M-27 19v-11" stroke="#10212f" stroke-width="0.9"></path><path d="M-27 8l6 2.4-6 2.4z" fill="#c83a3a"></path><circle cx="-27" cy="19" r="1.3" fill="#10212f"></circle><text transform="translate(-30.5,250) rotate(-90)" font-family="Archivo, sans-serif" font-size="4" font-weight="800" fill="#ffffff" letter-spacing="0.5" opacity="0.9">OUT OF BOUNDS</text>' +
    '<text x="14" y="424" font-family="Archivo, sans-serif" font-size="7" font-weight="800" fill="#ffffff" letter-spacing="0.6">TEE</text>';
  var WIND = [['Light', 5], ['Medium', 12], ['Strong', 20]];
  var WLABELS = ['Helping, from behind', 'Helping, from the left', 'Crossing, from the left', 'Into you, from the left', 'Into you', 'Into you, from the right', 'Crossing, from the right', 'Helping, from the right'];
  var WNAMES = ['up the screen', 'up and right', 'right', 'down and right', 'down the screen', 'down and left', 'left', 'up and left'];
  var TEE_CLUBS = [{"n": "Driver", "lat": 0.068, "dep": 0.042}, {"n": "3 wood", "lat": 0.062, "dep": 0.04}, {"n": "5 wood", "lat": 0.058, "dep": 0.038}, {"n": "Hybrid", "lat": 0.054, "dep": 0.036}, {"n": "4 iron", "lat": 0.052, "dep": 0.034}, {"n": "6 iron", "lat": 0.05, "dep": 0.032}];
  var SECOND_CLUBS = [{"n": "4 iron", "lat": 0.06, "dep": 0.042}, {"n": "5 iron", "lat": 0.058, "dep": 0.041}, {"n": "6 iron", "lat": 0.056, "dep": 0.04}, {"n": "7 iron", "lat": 0.054, "dep": 0.039}, {"n": "8 iron", "lat": 0.052, "dep": 0.038}, {"n": "9 iron", "lat": 0.05, "dep": 0.037}, {"n": "Pitching wedge", "lat": 0.048, "dep": 0.036}, {"n": "Gap wedge", "lat": 0.046, "dep": 0.035}, {"n": "Sand wedge", "lat": 0.044, "dep": 0.034}];
  /* the higher the ball flies, the more the wind moves it */
  var HEIGHTS = [['Low', 0.7], ['Mid', 1], ['High', 1.3]];
  /* the ball spreads more from a worse lie */
  var LIE = { fairway: ['Fairway', 1], fringe: ['Fringe', 1], rough: ['Rough', 1.25], bunker: ['Fairway bunker', 1.5], trees: ['In the trees', 2] };

  function sv(p) { return { x: p.x, y: FLIP - p.y }; }
  function rotPt(p, deg) { var a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return { x: p.x * c - p.y * s, y: p.x * s + p.y * c }; }
  function norm(d) { d = d % 360; if (d > 180) d -= 360; if (d <= -180) d += 360; return d; }
  function f2(n) { return Math.round(n * 100) / 100; }
  /* the map turn (degrees, clockwise) that puts the line from the ball to the flag straight up the screen */
  function viewRot(ball) { return -Math.atan2(PIN.x - ball.x, PIN.y - ball.y) * 180 / Math.PI; }

  /* ---------- which hole: the made-up hole 10 (the example) or a traced hole of the course ---------- */
  var HOLE10 = { hole: HOLE, art: ART, pin: PIN, green: GREEN, tee: TEE };
  var BUILT = {};
  function courseHole(n) { var C = IMG.course; if (!C) return null; for (var i = 0; i < C.holes.length; i++) if (C.holes[i].n === n) return C.holes[i]; return null; }
  /* a traced hole in yards: x right, y up the picture from its bottom edge */
  function buildHole(c) {
    var px = 0; for (var i = 1; i < c.line.length; i++) px += Math.hypot(c.line[i][0] - c.line[i - 1][0], c.line[i][1] - c.line[i - 1][1]);
    var yds = c.lineYds.reduce(function (a, b) { return a + b; }, 0), k = yds / px, Hy = c.h * k;
    var pt = function (p) { return [f2(p[0] * k), f2(Hy - p[1] * k)]; }, poly = function (P) { return P.map(pt); };
    var ell = function (e, pad) { return { x: f2(e[0] * k), y: f2(Hy - e[1] * k), rx: f2(e[2] * k + (pad || 0)), ry: f2(e[3] * k + (pad || 0)) }; };
    var L = c.line.map(function (p) { var q = pt(p); return { x: q[0], y: q[1] }; });
    var pin = L[L.length - 1];
    /* each tee sits on the measured line, its card yardage from the flag (past the drawn tee if longer) */
    var tees = {};
    Object.keys(c.tees).forEach(function (col) {
      var left = c.tees[col], j = L.length - 1, at = null;
      while (j > 0) { var a = L[j], b = L[j - 1], d = Math.hypot(b.x - a.x, b.y - a.y); if (left <= d || j === 1) { var t = left / d; at = { x: f2(a.x + (b.x - a.x) * t), y: f2(a.y + (b.y - a.y) * t) }; break; } left -= d; j--; }
      tees[col] = at;
    });
    var bunk = c.bunkers.map(function (b) { return typeof b[0] === 'number' ? { e: ell(b) } : { p: poly(b) }; });
    var W2 = f2(c.w * k), H2 = f2(Hy);
    var art = '<rect x="-2000" y="-2000" width="' + (W2 + 4000) + '" height="' + (H2 + 4000) + '" fill="#ffffff"></rect>' +
      '<image href="' + c.img + '" x="0" y="0" width="' + W2 + '" height="' + H2 + '" preserveAspectRatio="none"></image>';
    return { real: true, n: c.n, par: c.par, k: k, w: W2, h: H2, art: art, pin: pin, turn: L.length > 2 ? L[1] : pin, tees: tees, cardYds: c.tees,
      hole: { real: true, fairway: c.fairway.length ? poly(c.fairway[0]) : [], fairways: c.fairway.map(poly), green: ell(c.green), fringe: ell(c.green, 2.5),
        bunkers: bunk, water: c.water.map(poly), trees: c.trees.map(poly), oob: c.oob.map(poly), bx1: W2, by1: H2 } };
  }
  function realCls(x, y) {
    var H = HOLE, i;
    if (x < 0 || y < 0 || x > H.bx1 || y > H.by1) return 'trees';
    for (i = 0; i < H.oob.length; i++) if (inP(x, y, H.oob[i])) return 'oob';
    for (i = 0; i < H.water.length; i++) if (inP(x, y, H.water[i])) return 'water';
    for (i = 0; i < H.bunkers.length; i++) { var b = H.bunkers[i]; if (b.e ? inE(x, y, b.e) : inP(x, y, b.p)) return 'bunker'; }
    if (inE(x, y, H.green)) return 'green';
    for (i = 0; i < H.trees.length; i++) if (inP(x, y, H.trees[i])) return 'trees';
    if (inE(x, y, H.fringe)) return 'fringe';
    for (i = 0; i < H.fairways.length; i++) if (inP(x, y, H.fairways[i])) return 'fairway';
    return 'rough';
  }
  /* the flag on the green and the tee you play from, drawn over the picture */
  function marks(pin, tee, col) {
    var c = (IMG.course && IMG.course.teeColors[col]) || '#ffffff', y = FLIP - pin.y, ty = FLIP - tee.y;
    return '<path d="M' + pin.x + ' ' + y + 'v-9" stroke="#10212f" stroke-width="0.8"></path><path d="M' + pin.x + ' ' + (y - 9) + 'l5 2-5 2z" fill="#c83a3a"></path><circle cx="' + pin.x + '" cy="' + y + '" r="1.1" fill="#10212f"></circle>' +
      '<circle cx="' + tee.x + '" cy="' + ty + '" r="2.6" fill="' + c + '" stroke="#002d5b" stroke-width="0.9"></circle>';
  }
  /* switch the whole game to a hole (and, for a course hole, the tee you play from) */
  function useHole(n, col) {
    if (n === 10 || !courseHole(n)) {
      HOLE = HOLE10.hole; ART = HOLE10.art; PIN = HOLE10.pin; GREEN = HOLE10.green; TEE = HOLE10.tee;
      FLIP = 420; PAR = 4; HNUM = 10; TEECOL = ''; TURN = { x: 0, y: 250 }; BOUNDS = { x0: -95, x1: 95, y0: -10, y1: 445 };
      return;
    }
    var b = BUILT[n] || (BUILT[n] = buildHole(courseHole(n)));
    col = b.tees[col] ? col : 'white';
    HOLE = b.hole; PIN = b.pin; GREEN = b.hole.green; TEE = b.tees[col]; FLIP = b.h; PAR = b.par; HNUM = n; TEECOL = col; TURN = b.turn;
    BOUNDS = { x0: -5, x1: b.w + 5, y0: -5, y1: b.h + 5 };
    ART = b.art + marks(PIN, TEE, col);
  }
  IMG.game.useHole = useHole;
  IMG.game.holeInfo = function (n, col) { var c = courseHole(n); if (!c) return null; var b = BUILT[n] || (BUILT[n] = buildHole(c)); return { n: n, par: c.par, yds: c.tees[col] || c.tees.white }; };

  /* ---------- the ball flight and the lie ---------- */
  function gauss() { var u = 0, v = 0; while (u === 0) u = Math.random(); while (v === 0) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  function inE(x, y, e) { var a = (x - e.x) / e.rx, b = (y - e.y) / e.ry; return a * a + b * b <= 1; }
  function inP(x, y, P) { var c = false; for (var i = 0, j = P.length - 1; i < P.length; j = i++) { var xi = P[i][0], yi = P[i][1], xj = P[j][0], yj = P[j][1]; if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) c = !c; } return c; }
  function cls(x, y) { return HOLE.real ? realCls(x, y) : cls10(x, y); }
  function cls10(x, y) {
    if (x < HOLE.oob_x && y < HOLE.oob_to) return 'oob';
    if (inE(x, y, HOLE.pond)) return 'water';
    for (var i = 0; i < HOLE.bunkers.length; i++) if (inE(x, y, HOLE.bunkers[i])) return 'bunker';
    if (inE(x, y, GREEN)) return 'green';
    for (var t = 0; t < HOLE.trees.length; t++) if (Math.hypot(x - HOLE.trees[t][0], y - HOLE.trees[t][1]) < 5) return 'trees';
    if (inE(x, y, HOLE.fringe)) return 'fringe';
    if (inP(x, y, HOLE.fairway)) return 'fairway';
    return 'rough';
  }
  function pct(counts, n, names) { return Object.keys(names).filter(function (k) { return counts[k] && Math.round(100 * counts[k] / n) >= 1; }).map(function (k) { return Math.round(100 * counts[k] / n) + '% ' + names[k]; }).join(' \u00b7 '); }
  /* the chance (out of 100) of holing a putt this long */
  function puttP(feet) {
    var t = [[3, 96], [6, 66], [10, 39], [15, 21], [20, 12], [30, 5], [45, 3], [60, 2]], p = t[t.length - 1][1];
    if (feet <= t[0][0]) p = t[0][1]; else for (var i = 1; i < t.length; i++) { if (feet <= t[i][0]) { var a = t[i - 1], b = t[i]; p = a[1] + (b[1] - a[1]) * (feet - a[0]) / (b[0] - a[0]); break; } }
    return p;
  }
  function putts(feet, r) {
    r = r || Math.random; var p = puttP(feet);
    if (r() * 100 < p) return 1;
    return feet > 30 && r() < 0.15 ? 3 : 2;
  }
  /* the rest of the hole after a shot that is stroke n */
  function finish(k, x, y, n) {
    var r = Math.random(), dG = Math.hypot(x - GREEN.x, y - GREEN.y), pu, ft;
    if (k === 'oob') return { total: n + 4, text: 'Out of bounds, stroke and distance' };
    if (k === 'green') { ft = Math.hypot(x - PIN.x, y - PIN.y) * 3; pu = putts(ft); return { total: n + pu, text: 'On the green, ' + Math.round(ft) + ' ft, ' + pu + (pu === 1 ? ' putt' : ' putts') }; }
    if (dG >= 32 && k !== 'water') {
      var pg = { fairway: 0.72, fringe: 0.72, rough: 0.5, bunker: 0.4, trees: 0.25 }[k] || 0.4;
      if (r < pg) { ft = 20 + Math.random() * 25; pu = putts(ft); return { total: n + 1 + pu, text: 'Wedge on the green, ' + Math.round(ft) + ' ft, ' + pu + (pu === 1 ? ' putt' : ' putts') }; }
      return { total: n + 2 + (Math.random() < 0.55 ? 1 : 2), text: 'Wedge missed the green, chip and putt' };
    }
    if (k === 'fringe') return { total: n + 1 + (r < 0.6 ? 1 : 2), text: 'On the fringe, chip and putt' };
    if (k === 'bunker') return { total: n + 1 + (r < 0.45 ? 1 : 2), text: 'Greenside bunker, blast and putt' };
    if (k === 'water') return { total: n + 2 + (r < 0.5 ? 1 : 2), text: 'In the water, penalty stroke, pitch and putt' };
    return { total: n + 1 + (r < 0.5 ? 1 : 2), text: 'Short of the green, chip and putt' };
  }
  /* where the ball is expected to land: the X moved by the shot shape and the wind (deg: where it blows to, on the hole) */
  function geom(B, X, shape, wind, club, spread, hMul) {
    var ux = X.x - B.x, uy = X.y - B.y, d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
    var vx = uy, vy = -ux, a = wind.deg * Math.PI / 180, wx = Math.sin(a), wy = Math.cos(a);
    var mph = WIND[wind.str][1], sc = d / 240 * (hMul || 1);
    var wLat = (wx * vx + wy * vy) * mph * 0.9 * sc, wa = wx * ux + wy * uy, wAlong = wa * mph * (wa > 0 ? 0.6 : 1.0) * sc;
    var sLat = [0, 1, -1][shape] * 0.05 * d, sAlong = [0, -0.02, 0.02][shape] * d;
    var lat = wLat + sLat, along = wAlong + sAlong;
    return { d: d, ux: ux, uy: uy, vx: vx, vy: vy, wLat: wLat, wAlong: wAlong, sLat: sLat, sAlong: sAlong, mph: mph,
      Lx: X.x + vx * lat + ux * along, Ly: X.y + vy * lat + uy * along, cx: B.x + ux * d * 0.62, cy: B.y + uy * d * 0.62,
      sg: club.lat * d * (spread || 1), sd: club.dep * d * (spread || 1) };
  }
  /* how the wind plays for this shot, from the shot's own direction */
  function windDesc(wind, gm) { var rel = norm(wind.deg - Math.atan2(gm.ux, gm.uy) * 180 / Math.PI); return WLABELS[((Math.round(rel / 45) % 8) + 8) % 8]; }
  function influence(gm, shape) {
    var desc = [];
    if (shape) desc.push('the ' + ['', 'fade', 'draw'][shape] + ' curves it about ' + Math.round(Math.abs(gm.sLat)) + ' yds ' + (gm.sLat > 0 ? 'right' : 'left'));
    if (Math.abs(gm.wLat) >= 2) desc.push('the wind pushes it ' + Math.round(Math.abs(gm.wLat)) + ' yds ' + (gm.wLat > 0 ? 'right' : 'left'));
    if (Math.abs(gm.wAlong) >= 3) desc.push('the wind makes it ' + Math.round(Math.abs(gm.wAlong)) + ' yds ' + (gm.wAlong > 0 ? 'longer' : 'shorter'));
    return desc.length ? ' Before the swing, ' + desc.join(' and ') + '.' : ' No curve and little wind, so it finished near your X.';
  }

  /* ---------- the map: zoom, pan, turn, and aim ---------- */
  var W = 390, TOP = 104, MINZ = 0.6;
  function HoleMap(logic, o) { this.logic = logic; this.o = o; this.H = 844; this.view = null; this.ptrs = {}; this.drag = null; this.pinch = null; this.hidden = false; }
  var P = HoleMap.prototype;
  P.attach = function (container) {
    var self = this;
    this.root = container && container.firstElementChild;
    this.onResize = function () { self.view = null; self.redraw(); };
    g.addEventListener('resize', this.onResize);
    g.requestAnimationFrame(function () { self.view = null; self.redraw(); if (self.o.fromRot != null) self.turnFrom(self.o.fromRot); });
  };
  P.detach = function () { if (this.onResize) g.removeEventListener('resize', this.onResize); this.dead = true; };
  P.redraw = function () { this.logic.setState({}); };
  P.inset = function () { return this.o.sheetH() - 24; };
  P.clampZ = function (z) { return Math.max(MINZ, Math.min(this.o.maxZ || 5, z)); };
  P.fit = function () {
    var th = this.o.rot(), x1 = 1e9, x2 = -1e9, y1 = 1e9, y2 = -1e9;
    this.o.points().forEach(function (p) { var q = rotPt(sv(p), th); x1 = Math.min(x1, q.x); x2 = Math.max(x2, q.x); y1 = Math.min(y1, q.y); y2 = Math.max(y2, q.y); });
    var pad = this.o.pad || 40, bot = this.H - this.inset(), availH = Math.max(140, bot - TOP);
    var z = this.clampZ(Math.min((W - 2 * pad) / Math.max(1, x2 - x1), (availH - 2 * pad) / Math.max(1, y2 - y1)));
    var rc = { x: (x1 + x2) / 2, y: (y1 + y2) / 2 - ((TOP + bot) / 2 - this.H / 2) / z }, c = rotPt(rc, -th);
    this.view = { z: z, cx: c.x, cy: c.y, rot: th };
  };
  P.refit = function () { this.view = null; };
  /* the map turns smoothly from where the last shot looked */
  P.turnFrom = function (from) {
    var self = this, to = this.view.rot, t0 = null;
    if (Math.abs(norm(to - from)) < 0.5) return;
    (function step(t) {
      if (self.dead || !self.view) return;
      if (t0 === null) t0 = t;
      var k = Math.min(1, (t - t0) / 700), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      self.view.rot = from + norm(to - from) * e; self.redraw();
      if (k < 1) g.requestAnimationFrame(step);
    })(0);
    g.requestAnimationFrame(function (t) { t0 = t; });
  };
  P.toScreen = function (p) { var v = this.view, q = rotPt({ x: p.x - v.cx, y: p.y - v.cy }, v.rot); return { x: W / 2 + q.x * v.z, y: this.H / 2 + q.y * v.z }; };
  P.toMap = function (s) { var v = this.view, q = rotPt({ x: (s.x - W / 2) / v.z, y: (s.y - this.H / 2) / v.z }, -v.rot); return { x: v.cx + q.x, y: v.cy + q.y }; };
  P.centerOn = function (w, s, z) { var q = rotPt({ x: (s.x - W / 2) / z, y: (s.y - this.H / 2) / z }, -this.view.rot); this.view.z = z; this.view.cx = w.x - q.x; this.view.cy = w.y - q.y; };
  P.zoomAt = function (z, s) { this.centerOn(this.toMap(s), s, this.clampZ(z)); };
  P.screenPt = function (e, el) { var r = el.getBoundingClientRect(), k = r.width ? W / r.width : 1; return { x: (e.clientX - r.left) * k, y: (e.clientY - r.top) * k }; };
  P.aimable = function () { return !!(this.o.aimable && this.o.aimable()); };
  P.down = function (e) {
    var el = e.currentTarget, s = this.screenPt(e, el);
    try { el.setPointerCapture(e.pointerId); } catch (x) {}
    this.ptrs[e.pointerId] = s;
    var ids = Object.keys(this.ptrs);
    if (ids.length === 2) {
      var a = this.ptrs[ids[0]], b = this.ptrs[ids[1]], mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      this.pinch = { d0: Math.hypot(a.x - b.x, a.y - b.y) || 1, z0: this.view.z, at: this.toMap(mid) };
      if (this.drag && this.drag.X0) this.o.setX(this.drag.X0);
      this.drag = null; if (this.hidden) { this.hidden = false; this.redraw(); }
    } else if (ids.length === 1) {
      this.drag = { s0: s, moved: false, cx: this.view.cx, cy: this.view.cy, X0: this.aimable() ? this.o.getX() : null };
    }
  };
  P.move = function (e) {
    if (!this.ptrs[e.pointerId]) return;
    var s = this.screenPt(e, e.currentTarget); this.ptrs[e.pointerId] = s;
    if (this.pinch) {
      var ids = Object.keys(this.ptrs); if (ids.length < 2) return;
      var a = this.ptrs[ids[0]], b = this.ptrs[ids[1]], mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      this.centerOn(this.pinch.at, mid, this.clampZ(this.pinch.z0 * Math.hypot(a.x - b.x, a.y - b.y) / this.pinch.d0));
      this.redraw(); return;
    }
    var d = this.drag; if (!d) return;
    var dx = s.x - d.s0.x, dy = s.y - d.s0.y;
    if (!d.moved && Math.hypot(dx, dy) < 8) return;
    d.moved = true;
    var q = rotPt({ x: dx, y: dy }, -this.view.rot);
    if (d.X0) { this.o.setX({ x: d.X0.x + q.x * 0.5 / this.view.z, y: d.X0.y - q.y * 0.5 / this.view.z }); this.hidden = true; }
    else { this.view.cx = d.cx - q.x / this.view.z; this.view.cy = d.cy - q.y / this.view.z; }
    this.redraw();
  };
  P.up = function (e) {
    if (!this.ptrs[e.pointerId]) return;
    var s = this.screenPt(e, e.currentTarget);
    delete this.ptrs[e.pointerId];
    if (this.pinch) { if (Object.keys(this.ptrs).length < 2) this.pinch = null; this.drag = null; return; }
    var d = this.drag; this.drag = null; if (!d) return;
    if (d.moved) { if (this.hidden) { this.hidden = false; this.redraw(); } return; }
    if (d.X0) { var m = this.toMap(s); this.o.setX({ x: m.x, y: FLIP - m.y }); }
  };
  P.wheel = function (e) { e.preventDefault(); this.zoomAt(this.view.z * (e.deltaY < 0 ? 1.15 : 1 / 1.15), this.screenPt(e, e.currentTarget)); this.redraw(); };
  P.mid = function () { return { x: W / 2, y: (TOP + this.H - this.inset()) / 2 }; };
  /* the values a game screen's template uses; inner is drawn on the hole (map units), labels are placed on screen */
  P.vals = function (draw) {
    var self = this;
    if (this.root && this.root.offsetHeight && this.root.offsetHeight !== this.H) { this.H = this.root.offsetHeight; this.view = null; }
    if (!this.view) this.fit();
    var v = this.view, d = draw ? draw(this) : { svg: '', html: '' }, sh = this.o.sheetH();
    var svg = '<svg aria-hidden="true" width="' + W + '" height="' + this.H + '" viewBox="0 0 ' + W + ' ' + this.H + '" style="display: block; position: absolute; left: 0; top: 0"><g transform="translate(' + W / 2 + ' ' + f2(this.H / 2) + ') scale(' + f2(v.z * 1000) / 1000 + ') rotate(' + f2(v.rot) + ') translate(' + f2(-v.cx) + ' ' + f2(-v.cy) + ')">' + ART + d.svg + '</g></svg>';
    return {
      mapHtml: svg + d.html,
      mapDown: function (e) { self.down(e); }, mapMove: function (e) { self.move(e); }, mapUp: function (e) { self.up(e); }, mapWheel: function (e) { self.wheel(e); },
      zoomIn: function () { self.zoomAt(self.view.z * 1.4, self.mid()); self.redraw(); },
      zoomOut: function () { self.zoomAt(self.view.z / 1.4, self.mid()); self.redraw(); },
      fitMap: function () { self.view = null; self.redraw(); },
      compassStyle: 'display: flex; transform: rotate(' + f2(v.rot) + 'deg)',
      hintText: 'Tap to place your X \u00b7 drag anywhere to fine-tune',
      sheetStyle: 'position: absolute; left: 0; right: 0; bottom: 0; height: ' + sh + 'px; background: #ffffff; border-radius: 28px 28px 0 0; box-shadow: 0 -12px 32px rgba(16,33,47,0.16); padding: 12px 16px 24px; display: flex; flex-direction: column; gap: 12px; overflow: hidden; box-sizing: border-box; transition: transform 0.24s ease; transform: translateY(' + (this.hidden ? '110%' : '0') + ')',
      hintStyle: 'position: absolute; left: 50%; top: ' + Math.round(this.H - sh - 40) + 'px; transform: translateX(-50%); pointer-events: none; background: rgba(0, 45, 91, 0.88); color: #ffffff; border-radius: 999px; padding: 6px 14px; font-size: 12px; font-weight: 800; white-space: nowrap; transition: opacity 0.2s ease; opacity: ' + (this.hidden ? '0' : '1')
    };
  };
  /* a pill on the screen at a map point */
  function pill(map, p, text, o) {
    var s = map.toScreen(p); o = o || {};
    return '<div style="position: absolute; left: ' + Math.round(s.x + (o.dx || 0)) + 'px; top: ' + Math.round(s.y + (o.dy || 0)) + 'px; transform: translate(-50%, -50%); pointer-events: none; background: ' + (o.bg || '#c83a3a') + '; color: ' + (o.fg || '#ffffff') + '; border-radius: 999px; padding: ' + (o.small ? '1px 7px 2px' : '2px 10px 3px') + '; font-family: \'Barlow Condensed\', \'Arial Narrow\', sans-serif; font-weight: 700; font-size: ' + (o.small ? 13 : 18) + 'px; line-height: 1.15; white-space: nowrap; box-shadow: 0 2px 8px rgba(16, 33, 47, 0.3)">' + text + '</div>';
  }

  /* ---------- the wind: streaks that blow across the screen ---------- */
  var STREAKS = []; for (var si = 0; si < 32; si++) STREAKS.push({ left: Math.round(((si * 0.618034 + 0.1) % 1) * 100), len: 46 + (si * 29) % 40, lag: (si * 0.4142 + 0.05) % 1 });
  /* arrows drift with the streaks and point where the wind blows */
  var ARROWS = []; for (var ai = 0; ai < 32; ai++) ARROWS.push({ left: Math.round(((ai * 0.618034 + 0.43) % 1) * 100), lag: (ai * 0.7071 + 0.3) % 1 });
  function windVals(screenDeg, str) {
    var dur = [4.2, 2.4, 1.3][str], n = [14, 22, 32][str], op = [0.5, 0.65, 0.8][str], wd = [2, 2.5, 3][str];
    var an = [18, 26, 32][str], asz = [20, 24, 28][str], aop = [0.75, 0.85, 0.95][str], adur = dur * 1.4;
    return {
      windBoxStyle: 'position: absolute; left: 50%; top: 50%; width: 960px; height: 960px; margin: -480px 0 0 -480px; pointer-events: none; transition: transform 0.6s ease; transform: rotate(' + f2(screenDeg) + 'deg)',
      streaks: STREAKS.slice(0, n).map(function (k) {
        return { style: 'position: absolute; left: ' + k.left + '%; top: 0; width: ' + wd + 'px; height: ' + k.len + 'px; border-radius: 2px; background: linear-gradient(to top, rgba(255,255,255,0), rgba(255,255,255,0.95)); opacity: ' + op + '; animation: imgWind ' + dur + 's linear ' + f2(-k.lag * dur) + 's infinite' };
      }),
      windArrows: ARROWS.slice(0, an).map(function (k) {
        return { style: 'position: absolute; left: ' + k.left + '%; top: 0; width: ' + asz + 'px; height: ' + asz + 'px; margin-left: -' + asz / 2 + 'px; color: #ffffff; opacity: ' + aop + '; filter: drop-shadow(0 1px 2px rgba(0,0,0,0.45)); animation: imgWind ' + f2(adur) + 's linear ' + f2(-k.lag * adur) + 's infinite' };
      }),
      windArrowStyle: 'display: flex; color: #002d5b; transform: rotate(' + f2(screenDeg) + 'deg)',
      windText: WIND[str][0] + ' \u00b7 ' + WIND[str][1] + ' mph'
    };
  }

  /* ---------- shared pieces of the two shot screens ---------- */
  var SEL = function (on) { return 'height: 44px; border-radius: 12px; cursor: pointer; padding: 0; display: flex; align-items: center; justify-content: center; box-sizing: border-box; border: 2px solid ' + (on ? '#002d5b' : '#e4e7ea') + '; background: ' + (on ? '#002d5b' : '#ffffff') + '; color: ' + (on ? '#ffffff' : '#002d5b'); };
  function drawShot(map, B, X, gm, shot, rings) {
    var z = map.view.z, w = function (px) { return f2(px / z); }, b = sv(B), x = sv(X), L = sv({ x: gm.Lx, y: gm.Ly }), c = sv({ x: gm.cx, y: gm.cy });
    var phi = Math.atan2(gm.ux, gm.uy) * 180 / Math.PI, svg = '', html = '';
    rings.forEach(function (r) {
      svg += '<circle cx="' + f2(b.x) + '" cy="' + f2(b.y) + '" r="' + r + '" fill="none" stroke="#ffffff" stroke-width="' + w(1) + '" stroke-dasharray="' + w(4) + ' ' + w(4) + '" opacity="0.6"></circle>';
    });
    // ring labels sit on the right of the shot line, on screen
    var bs = map.toScreen(b);
    rings.forEach(function (r) { var a = 38 * Math.PI / 180, sx = bs.x + Math.sin(a) * r * z, sy = bs.y - Math.cos(a) * r * z; if (sx > 8 && sx < W - 8 && sy > TOP - 20 && sy < map.H) html += '<div style="position: absolute; left: ' + Math.round(sx) + 'px; top: ' + Math.round(sy) + 'px; transform: translate(-50%, -50%); pointer-events: none; color: #ffffff; font: 800 11px Archivo, sans-serif; text-shadow: 0 1px 2px rgba(0,0,0,0.45)">' + r + '</div>'; });
    if (!shot) {
      svg += '<path d="M' + f2(b.x) + ' ' + f2(b.y) + 'L' + f2(x.x) + ' ' + f2(x.y) + '" stroke="#ffffff" stroke-width="' + w(1.6) + '" stroke-dasharray="' + w(6) + ' ' + w(5) + '" fill="none" opacity="0.9"></path>';
      svg += '<ellipse cx="' + f2(L.x) + '" cy="' + f2(L.y) + '" rx="' + f2(1.8 * gm.sg) + '" ry="' + f2(1.8 * gm.sd) + '" transform="rotate(' + f2(phi) + ' ' + f2(L.x) + ' ' + f2(L.y) + ')" fill="rgba(255,255,255,0.3)" stroke="#ffffff" stroke-width="' + w(1.6) + '"></ellipse>';
      svg += '<path d="M' + f2(x.x) + ' ' + f2(x.y) + 'L' + f2(L.x) + ' ' + f2(L.y) + '" stroke="#ffffff" stroke-width="' + w(1.2) + '" stroke-dasharray="' + w(2.5) + ' ' + w(3) + '" fill="none"></path>';
      svg += '<path d="M' + f2(b.x) + ' ' + f2(b.y) + ' Q' + f2(c.x) + ' ' + f2(c.y) + ' ' + f2(L.x) + ' ' + f2(L.y) + '" stroke="#ffffff" stroke-width="' + w(5) + '" fill="none" stroke-linecap="round" opacity="0.95"></path>';
      svg += '<path d="M' + f2(b.x) + ' ' + f2(b.y) + ' Q' + f2(c.x) + ' ' + f2(c.y) + ' ' + f2(L.x) + ' ' + f2(L.y) + '" stroke="#002d5b" stroke-width="' + w(2.2) + '" fill="none" stroke-linecap="round"></path>';
      svg += '<circle cx="' + f2(L.x) + '" cy="' + f2(L.y) + '" r="' + w(5) + '" fill="#ffffff" stroke="#002d5b" stroke-width="' + w(2) + '"></circle>';
      var k = w(7);
      svg += '<g transform="translate(' + f2(x.x) + ' ' + f2(x.y) + ')"><path d="M-' + k + ' -' + k + 'L' + k + ' ' + k + 'M' + k + ' -' + k + 'L-' + k + ' ' + k + '" stroke="#ffffff" stroke-width="' + w(7) + '" stroke-linecap="round"></path><path d="M-' + k + ' -' + k + 'L' + k + ' ' + k + 'M' + k + ' -' + k + 'L-' + k + ' ' + k + '" stroke="#c83a3a" stroke-width="' + w(3.5) + '" stroke-linecap="round"></path></g>';
      html += pill(map, x, Math.round(gm.d) + ' yds', { dx: 44, dy: -18 });
    } else {
      var a = sv(shot);
      svg += '<path d="M' + f2(b.x) + ' ' + f2(b.y) + 'L' + f2(a.x) + ' ' + f2(a.y) + '" stroke="#002d5b" stroke-width="' + w(1.6) + '" stroke-dasharray="' + w(3) + ' ' + w(3) + '" fill="none"></path>';
      svg += '<circle cx="' + f2(a.x) + '" cy="' + f2(a.y) + '" r="' + w(6) + '" fill="#002d5b" stroke="#ffffff" stroke-width="' + w(2.4) + '"></circle>';
    }
    svg += '<circle cx="' + f2(b.x) + '" cy="' + f2(b.y) + '" r="' + w(5) + '" fill="#ffffff" stroke="#002d5b" stroke-width="' + w(2) + '"></circle>';
    return { svg: svg, html: html };
  }
  function selectVals(self, clubs) {
    var s = self.state;
    return {
      clubOpts: clubs.map(function (c, i) { return { value: String(i), label: c.label || c.n }; }), clubVal: String(s.club),
      setClub: function (e) { self.setState({ club: Number(e.target.value) }); },
      shapeOpts: ['Straight', 'Fade', 'Draw'].map(function (n, i) { return { value: String(i), label: n }; }), shapeVal: String(s.shape),
      setShape: function (e) { self.setState({ shape: Number(e.target.value) }); },
      heightOpts: HEIGHTS.map(function (h, i) { return { value: String(i), label: h[0] }; }), heightVal: String(s.height == null ? 1 : s.height),
      setHeight: function (e) { self.setState({ height: Number(e.target.value) }); },
      keyAim: function (e) {
        if (s.shot) return;
        var m = { ArrowUp: [0, 3], ArrowDown: [0, -3], ArrowLeft: [-2, 0], ArrowRight: [2, 0] }[e.key];
        if (!m) return; if (e.preventDefault) e.preventDefault();
        self.setX({ x: s.X.x + m[0], y: s.X.y + m[1] });
      }
    };
  }

  /* ---------- 26: the example hole (hole 1 of the course, from the white tees) ---------- */
  var EX_HOLE = 1, EX_TEE = 'white';
  function useExample() { useHole(EX_HOLE, EX_TEE); }
  function exInfo() { var c = courseHole(EX_HOLE); return { n: EX_HOLE, par: c ? c.par : PAR, yds: c ? c.tees[EX_TEE] : Math.round(Math.hypot(PIN.x - TEE.x, PIN.y - TEE.y)) }; }
  /* a point this far from the tee, toward the turn of the hole */
  function alongTee(d) { var tl = Math.hypot(TURN.x - TEE.x, TURN.y - TEE.y) || 1, go = Math.min(d, tl); return { x: f2(TEE.x + (TURN.x - TEE.x) * go / tl), y: f2(TEE.y + (TURN.y - TEE.y) * go / tl) }; }
  /* the example second shot, if the tee shot was skipped: the middle of the fairway, 250 yds out */
  function exBall() { var p = alongTee(250); if (HOLE.fairway && HOLE.fairway.length) p.x = f2(fairwayMid(p.y)); return p; }
  IMG.screen('GameIntro', {
    template: IMG.tpl.GameIntro,
    logic: function (DC) {
      return class extends DC {
        constructor(p) { super(p); useExample(); this.map = new HoleMap(this, { sheetH: function () { return 316; }, rot: function () { return viewRot(TEE); }, pad: 18, maxZ: 3.2, points: function () { return [{ x: TEE.x, y: TEE.y - 10 }, TURN, { x: PIN.x, y: PIN.y + 18 }, { x: GREEN.x - 20, y: GREEN.y }, { x: GREEN.x + 20, y: GREEN.y }]; } }); }
        mounted(c) { this.map.attach(c); }
        unmount() { this.map.detach(); }
        renderVals() {
          var last = IMG.game.last(), ex = exInfo();
          return Object.assign(this.map.vals(), {
            exHole: 'Hole ' + ex.n, exPar: 'Par ' + ex.par, exYds: ex.yds + ' yds',
            mapLabel: 'Map of hole ' + ex.n + ', par ' + ex.par + ', ' + ex.yds + ' yards from the white tees. Pinch or use the buttons to zoom.',
            lastScore: IMG.game.lastText(), lastBig: last == null ? '\u2013' : String(last),
            teeOff: function () { S.live.game = null; }
          });
        }
      };
    }
  });

  /* ---------- 27: the tee shot (the wind is set here) ---------- */
  IMG.screen('GameTee', {
    template: IMG.tpl.GameTee,
    logic: function (DC) {
      return class extends DC {
        constructor(p) {
          super(p); useExample(); var self = this;
          this.teeRot = viewRot(TEE);
          this.state = { club: 0, shape: 0, wdir: 6, wstr: 1, X: alongTee(240), shot: null, before: 0 };
          this.map = new HoleMap(this, { sheetH: function () { return self.state.shot ? 372 : 404; }, rot: function () { return self.teeRot; }, pad: 56, maxZ: 4,
            points: function () { var s = self.state, gm = self.gm(), pts = [TEE, s.X, { x: gm.Lx, y: gm.Ly }]; if (s.shot) pts.push(s.shot); return pts; },
            aimable: function () { return !self.state.shot; }, getX: function () { return self.state.X; }, setX: function (p) { self.setX(p); } });
        }
        mounted(c) { this.map.attach(c); }
        unmount() { this.map.detach(); }
        wind() { return { deg: this.state.wdir * 45 - this.teeRot, str: this.state.wstr }; }
        gm() { var s = this.state; return geom(TEE, s.X, s.shape, this.wind(), TEE_CLUBS[s.club], 1); }
        setX(p) {
          var x = Math.max(BOUNDS.x0, Math.min(BOUNDS.x1, p.x)), y = Math.max(BOUNDS.y0, Math.min(BOUNDS.y1, p.y)), d = Math.hypot(x - TEE.x, y - TEE.y) || 1;
          var k = d > 300 ? 300 / d : d < 100 ? 100 / d : 1; x = TEE.x + (x - TEE.x) * k; y = TEE.y + (y - TEE.y) * k;
          this.setState({ X: { x: Math.round(x * 2) / 2, y: Math.round(y) } });
        }
        renderVals() {
          var self = this, s = this.state, gm = this.gm(), club = TEE_CLUBS[s.club], sh = s.shot, wind = this.wind();
          var wdirs = [7, 0, 1, 6, -1, 2, 5, 4, 3].map(function (d) {
            return d < 0
              ? { aria: 'Wind speed', arrowStyle: 'display: none', txtStyle: 'display: flex; font-family: \'Barlow Condensed\', \'Arial Narrow\', sans-serif; font-weight: 700; font-size: 19px; color: #002d5b; line-height: 1', txt: String(gm.mph), style: 'height: 44px; border-radius: 12px; border: 0; background: #f3f7fb; display: flex; align-items: center; justify-content: center; padding: 0; cursor: default', pick: function () {} }
              : { aria: 'Wind blowing ' + WNAMES[d], arrowStyle: 'display: flex; transform: rotate(' + d * 45 + 'deg)', txtStyle: 'display: none', txt: '', style: SEL(s.wdir === d), pick: function () { self.setState({ wdir: d }); } };
          });
          var out = sh && (sh.k === 'oob' || sh.k === 'water');
          return Object.assign(this.map.vals(function (map) { return drawShot(map, TEE, s.X, gm, sh, [150, 200, 250, 300]); }), windVals(wind.deg + this.map.view.rot, s.wstr), selectVals(this, TEE_CLUBS), {
            exTitle: 'Hole ' + HNUM + ' \u00b7 Par ' + PAR,
            mapLabel: 'Hole ' + HNUM + ' from the tee. Tap to place your X, then drag anywhere to fine-tune it. Pinch or use the buttons to zoom. Arrow keys move the X.',
            shotTitle: s.before ? 'Shot ' + (s.before + 1) + ' \u00b7 re-tee' : 'Tee shot',
            wdirs: wdirs,
            strengthOpts: WIND.map(function (q, i) { return { value: String(i), label: q[0] + ' \u00b7 ' + q[1] + ' mph' }; }), strengthVal: String(s.wstr),
            setStrength: function (e) { self.setState({ wstr: Number(e.target.value) }); },
            windMph: gm.mph + ' mph', windDesc: windDesc(wind, gm),
            noShot: !sh, hasShot: !!sh, isOut: !!out, inPlay: !!sh && !out,
            resultKicker: 'Shot ' + (s.before + 1), lieChip: sh ? sh.chip : '', lieTitle: sh ? sh.title : '', lieSub: sh ? sh.sub : '', distBig: sh ? sh.big : '', distSmall: sh ? sh.small : '',
            caddie: sh ? sh.caddie : '', numbers: sh ? sh.numbers : '',
            again: function () { self.setState({ shot: null }); self.map.refit(); },
            reTee: function () { self.setState({ shot: null, before: s.before + 2 }); self.map.refit(); },
            next: function () { S.live.game = { hole: HNUM, wind: wind, teeRot: self.teeRot, ball: { x: f2(sh.x), y: f2(sh.y) }, lie: sh.k, strokes: s.before + 1 }; },
            hit: function () {
              var draw = function () { var a = gauss() * gm.sg, b = gauss() * gm.sd; return [gm.Lx + gm.vx * a + gm.ux * b, gm.Ly + gm.vy * a + gm.uy * b]; };
              var P = draw(), k = cls(P[0], P[1]), dGreen = Math.round(Math.hypot(P[0] - GREEN.x, P[1] - GREEN.y)), counts = {}, N = 600;
              for (var i = 0; i < N; i++) { var q = draw(), c = cls(q[0], q[1]); if (c === 'fringe') c = 'fairway'; counts[c] = (counts[c] || 0) + 1; }
              var nm = { fairway: 'fairway', rough: 'rough', bunker: 'bunker', trees: 'trees', water: 'water', oob: 'out of bounds' }, toward = gm.wLat + gm.sLat;
              var side = HOLE.fairway && HOLE.fairway.length && P[0] < fairwayMid(P[1]) ? 'left' : 'right', moving = Math.abs(toward) > 4 ? (toward < 0 ? 'left' : 'right') : '';
              var names = { fairway: 'Fairway', fringe: 'Fairway', rough: side === 'left' ? 'Left rough' : 'Right rough', bunker: 'Fairway bunker', trees: 'In the trees', oob: 'Out of bounds', water: 'In the water', green: 'On the green' };
              var caddie = k === 'fairway' || k === 'fringe' ? 'Fairway. A good lie and a clear look at the green.'
                : k === 'rough' ? 'In the rough. The grass grabs the club, so expect the ball to spread more.'
                : k === 'bunker' ? 'Fairway bunker. Look at how far out the sand sits, then pick a club that stays short of it or carries it.'
                : k === 'trees' ? 'In the trees. Take your medicine: play out sideways and make bogey your worst score.'
                : k === 'water' ? 'In the water. That is a penalty, so hit again from the tee.'
                : k === 'green' ? 'On the green from the tee!'
                : 'Out of bounds.' + (moving === side ? ' The ball was already moving ' + side + ', toward it.' : '');
              var off = k === 'oob' || k === 'water';
              self.setState({ shot: { x: P[0], y: P[1], k: k === 'fringe' ? 'fairway' : k, chip: names[k], title: names[k], sub: off ? 'Stroke and distance' : 'Shot ' + (s.before + 1) + ' \u00b7 ' + club.n + ', ' + ['straight', 'fade', 'draw'][s.shape],
                big: off ? 'Re-tee' : dGreen + ' yds', small: off ? 'Your next shot is ' + (s.before + 3) + ', from the tee' : 'to the middle of the green',
                caddie: caddie + influence(gm, s.shape), numbers: 'With your X, shape and wind: ' + pct(counts, N, nm) + '.' } });
              self.map.refit();
            }
          });
        }
      };
    }
  });

  /* ---------- 28: the second shot, from where the tee shot finished; the map turns to face the green ---------- */
  function clubFor(d) { var t = [200, 185, 170, 155, 140, 125, 110, 95]; for (var i = 0; i < t.length; i++) if (d >= t[i]) return i; return 8; }
  IMG.screen('GameSecond', {
    template: IMG.tpl.GameSecond,
    logic: function (DC) {
      return class extends DC {
        constructor(p) {
          super(p); useExample(); var self = this;
          var G = this.game = (S.live.game && S.live.game.hole === HNUM ? S.live.game : null) || { hole: HNUM, wind: { deg: 270 - viewRot(TEE), str: 1 }, teeRot: viewRot(TEE), ball: exBall(), lie: 'fairway', strokes: 1 };
          this.B = G.ball; this.rot = viewRot(this.B);
          var X = { x: GREEN.x, y: GREEN.y };
          this.state = { club: clubFor(Math.hypot(X.x - this.B.x, X.y - this.B.y)), shape: 0, height: 1, X: X, shot: null };
          this.map = new HoleMap(this, { sheetH: function () { return self.state.shot ? 372 : 320; }, rot: function () { return self.rot; }, pad: 52, maxZ: 5, fromRot: G.teeRot,
            points: function () { var s = self.state, gm = self.gm(), pts = [self.B, s.X, { x: gm.Lx, y: gm.Ly }, { x: PIN.x, y: PIN.y + 12 }]; if (s.shot) pts.push(s.shot); return pts; },
            aimable: function () { return !self.state.shot; }, getX: function () { return self.state.X; }, setX: function (p) { self.setX(p); } });
        }
        mounted(c) { this.map.attach(c); }
        unmount() { this.map.detach(); }
        spread() { return (LIE[this.game.lie] || LIE.rough)[1]; }
        gm() { var s = this.state; return geom(this.B, s.X, s.shape, this.game.wind, SECOND_CLUBS[s.club], this.spread(), HEIGHTS[s.height][1]); }
        setX(p) {
          var B = this.B, x = Math.max(BOUNDS.x0, Math.min(BOUNDS.x1, p.x)), y = Math.max(BOUNDS.y0, Math.min(BOUNDS.y1, p.y)), d = Math.hypot(x - B.x, y - B.y) || 1;
          var k = d > 260 ? 260 / d : d < 15 ? 15 / d : 1; x = B.x + (x - B.x) * k; y = B.y + (y - B.y) * k;
          this.setState({ X: { x: Math.round(x * 2) / 2, y: Math.round(y) } });
        }
        renderVals() {
          var self = this, s = this.state, G = this.game, B = this.B, gm = this.gm(), sh = s.shot, n = G.strokes + 1;
          var toGreen = Math.round(Math.hypot(B.x - GREEN.x, B.y - GREEN.y)), lie = (LIE[G.lie] || LIE.rough)[0];
          return Object.assign(this.map.vals(function (map) { return drawShot(map, B, s.X, gm, sh, [50, 100, 150, 200].filter(function (r) { return r < toGreen + 40; })); }), windVals(G.wind.deg + this.map.view.rot, G.wind.str), selectVals(this, SECOND_CLUBS), {
            mapLabel: 'Hole ' + G.hole + ', shot ' + n + ', ' + toGreen + ' yards to the green. Tap to place your X, then drag anywhere to fine-tune it. Pinch or use the buttons to zoom. Arrow keys move the X.',
            shotTitle: 'Shot ' + n, lieChip: lie + ' \u00b7 ' + toGreen + ' yds out',
            windDesc: windDesc(G.wind, gm), windNote: (LIE[G.lie] || LIE.rough)[1] > 1 ? 'from the ' + lie.toLowerCase().replace('in the ', '').replace('fairway bunker', 'bunker') + ' the ball spreads more' : 'set on the tee',
            noShot: !sh, hasShot: !!sh, resultKicker: 'Shot ' + n,
            scoreChip: sh ? sh.chip : '', lieTitle: sh ? sh.title : '', lieSub: sh ? sh.sub : '', distBig: sh ? sh.big : '', distSmall: sh ? sh.small : '',
            caddie: sh ? sh.caddie : '', numbers: sh ? sh.numbers : '',
            again: function () { self.setState({ shot: null }); self.map.refit(); },
            finishHole: function () { S.live.game = null; S.live.play = null; },
            hit: function () {
              var X = s.X, layup = Math.hypot(X.x - GREEN.x, X.y - GREEN.y) > 40;
              var draw = function () { var a = gauss() * gm.sg, b = gauss() * gm.sd; return [gm.Lx + gm.vx * a + gm.ux * b, gm.Ly + gm.vy * a + gm.uy * b]; };
              var P = draw(), k = cls(P[0], P[1]), counts = {}, N = 600;
              for (var i = 0; i < N; i++) { var q = draw(), c = cls(q[0], q[1]); if (layup) { if (c === 'fringe') c = 'fairway'; } else if (c === 'fairway' || c === 'rough' || c === 'trees') c = 'short'; counts[c] = (counts[c] || 0) + 1; }
              var nm = layup ? { fairway: 'fairway', rough: 'rough', bunker: 'bunker', trees: 'trees', water: 'water' } : { green: 'green', fringe: 'fringe', bunker: 'bunker', water: 'water', short: 'short or rough', oob: 'out of bounds' };
              var f = finish(k, P[0], P[1], n), score = label(f.total, PAR), aimedPin = Math.hypot(X.x - PIN.x, X.y - PIN.y) < 8;
              var caddie = layup ? (k === 'bunker' ? 'The lay-up found a fairway bunker. Pick a target that keeps the sand out of play.' : 'You laid up and left a wedge in, so par needs a wedge close to the hole.')
                : k === 'green' && aimedPin ? 'You went straight at the flag and it paid off. Check the numbers below: that line can find trouble too.'
                : k === 'green' ? 'On the green. You still have a putt.'
                : k === 'water' ? 'In the water. Aim at the middle of the green and allow for the wind and your shape.'
                : k === 'bunker' ? 'In the sand by the green. The middle of the green is the safer miss.'
                : k === 'fringe' ? 'Just off the green. You still have a chip and a putt.'
                : k === 'oob' ? 'Out of bounds. That start line left no room.'
                : 'You missed the green. A smooth swing with the right club matters more than a big swing.';
              var three = f.text.indexOf('3 putts') > -1 ? ' The 3-putt cost you a stroke, so speed matters more than line from that far.' : '';
              self.setState({ shot: { total: f.total, x: P[0], y: P[1], chip: score + ' \u00b7 ' + f.total + ' strokes', title: score, sub: f.text, big: String(f.total), small: 'strokes on a par ' + PAR,
                caddie: caddie + influence(gm, s.shape) + three, numbers: 'With your X, shape and wind: ' + pct(counts, N, nm) + '.' } });
              self.map.refit();
            }
          });
        }
      };
    }
  });
  /* ---------- my bag: up to 14 clubs, each with its carry in yards ---------- */
  var BAG_MAX = 14;
  var DEFAULT_BAG = [['Driver', 230], ['3 wood', 210], ['Hybrid', 190], ['4 iron', 175], ['5 iron', 165], ['6 iron', 155], ['7 iron', 145], ['8 iron', 135], ['9 iron', 125], ['Pitching wedge', 115], ['Gap wedge', 100], ['Sand wedge', 85], ['Lob wedge', 70], ['Putter', '']];
  function isPutter(c) { return /putt/i.test(c.name || ''); }
  function bag() {
    var b = S.data.bag;
    if (!Array.isArray(b)) b = DEFAULT_BAG.map(function (c) { return { name: c[0], carry: c[1] }; });
    return b;
  }
  /* the clubs you can hit a full shot with, longest first */
  function shotClubs() {
    return bag().filter(function (c) { return !isPutter(c) && c.carry > 0; }).slice().sort(function (a, b) { return b.carry - a.carry; })
      .map(function (c) { return { n: c.name, carry: c.carry, label: c.name + ' \u00b7 ' + c.carry, wedge: /wedge|^\s*[pgsla]w\s*$/i.test(c.name) || c.carry <= 120, wood: /driver|wood/i.test(c.name) }; });
  }
  IMG.game.bag = bag;
  IMG.game.shotClubs = shotClubs;

  IMG.screen('GameBag', {
    template: IMG.tpl.GameBag,
    logic: function (DC) {
      return class extends DC {
        constructor(p) { super(p); this.state = { clubs: bag().map(function (c) { return { name: c.name, carry: c.carry }; }) }; }
        keep(clubs) { S.data.bag = clubs; S.save(); this.setState({ clubs: clubs }); }
        renderVals() {
          var self = this, clubs = this.state.clubs;
          return {
            backHref: 'GameIntro.dc.html',
            countText: clubs.length + ' of ' + BAG_MAX + ' clubs',
            clubs: clubs.map(function (c, i) {
              var put = isPutter(c), ok = put || (c.carry >= 1 && c.carry <= 400);
              return {
                n: i + 1, name: c.name, carry: c.carry === '' || c.carry == null ? '' : String(c.carry),
                hasCarry: !put, isPutter: put, carryBorder: ok ? '#e4e7ea' : '#c83a3a',
                setName: function (e) { var next = clubs.slice(); next[i] = { name: e.target.value.slice(0, 20), carry: c.carry }; self.keep(next); },
                setCarry: function (e) { var v = e.target.value === '' ? '' : Math.max(0, Math.min(400, Math.round(Number(e.target.value) || 0))); var next = clubs.slice(); next[i] = { name: c.name, carry: v }; self.keep(next); },
                remove: function () { var next = clubs.slice(); next.splice(i, 1); self.keep(next); }
              };
            }),
            canAdd: clubs.length < BAG_MAX, isFull: clubs.length >= BAG_MAX,
            addClub: function () { if (clubs.length < BAG_MAX) self.keep(clubs.concat([{ name: 'New club', carry: '' }])); },
            resetBag: function () { self.keep(DEFAULT_BAG.map(function (c) { return { name: c[0], carry: c[1] }; })); },
            startPlay: function (e) {
              if (!shotClubs().length) { if (e && e.preventDefault) e.preventDefault(); if (IMG.toast) IMG.toast('Add at least one club with a carry first'); return; }
              S.live.play = null;
            }
          };
        }
      };
    }
  });

  /* ---------- the course: your tees (chosen once, kept), then a hole ---------- */
  IMG.screen('GameCourse', {
    template: IMG.tpl.GameCourse,
    logic: function (DC) {
      return class extends DC {
        constructor(p) { super(p); this.state = { tee: S.data.gameTee || 'white' }; }
        renderVals() {
          var self = this, C = IMG.course, tee = this.state.tee, R = activeRound(), lastCard = S.last('gameRounds');
          var so = R ? roundSoFar(R) : null, n = C.holes.length;
          var totalYds = C.holes.reduce(function (a, h) { return a + (h.tees[tee] || 0); }, 0), totalPar = C.holes.reduce(function (a, h) { return a + h.par; }, 0);
          return {
            noRound: !R, hasRound: !!R,
            roundKicker: R ? 'Round in progress \u00b7 ' + C.teeNames[R.tee] + ' tees' : 'Holes 1\u2013' + n + ' \u00b7 par ' + totalPar + ' \u00b7 ' + totalYds.toLocaleString('en-US') + ' yds',
            roundSub: R ? (so.par ? 'Next: hole ' + R.holes[R.at] + ' \u00b7 ' + toParText(so.toPar) + ' after ' + R.at : 'Next: hole ' + R.holes[R.at]) : 'Every hole in order, then your scorecard',
            startRound: function () { startRound(tee); },
            continueRound: function () { S.live.roundOn = true; S.live.viewRound = null; },
            hasLast: !!lastCard, lastCardText: lastCard ? 'Last round \u00b7 ' + lastCard.strokes + ' (' + toParText(lastCard.strokes - lastCard.par) + ')' : '',
            openLast: function () { S.live.cardId = lastCard ? lastCard.roundId : null; S.live.viewRound = null; },
            teeText: C.teeNames[tee] + ' tees',
            tees: C.tees.map(function (col) {
              var on = col === tee;
              return { name: C.teeNames[col], on: on ? 'true' : 'false',
                style: 'height: 56px; border-radius: 14px; cursor: pointer; padding: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; box-sizing: border-box; font: 800 12px Archivo, sans-serif; border: 2px solid ' + (on ? '#002d5b' : '#e4e7ea') + '; background: ' + (on ? '#002d5b' : '#ffffff') + '; color: ' + (on ? '#ffffff' : '#002d5b'),
                dot: 'width: 16px; height: 16px; border-radius: 999px; box-sizing: border-box; background: ' + C.teeColors[col] + '; border: 2px solid ' + (on ? '#ffffff' : '#c9cdd2'),
                pick: function () { S.data.gameTee = col; S.save(); self.setState({ tee: col }); } };
            }),
            holes: C.holes.map(function (h) {
              var r = S.last('game', function (x) { return x.hole === h.n && x.mode === 'play'; });
              return { n: String(h.n), img: h.img, sub: 'Par ' + h.par + ' \u00b7 ' + h.tees[tee] + ' yds',
                last: r ? label(r.strokes, r.par) + ' \u00b7 ' + r.strokes : 'New', aria: 'Hole ' + h.n + ', par ' + h.par + ', ' + h.tees[tee] + ' yards',
                pick: function () { S.data.gameTee = tee; S.save(); S.live.gameHole = h.n; S.live.play = null; S.live.roundOn = false; S.live.viewRound = null; } };
            })
          };
        }
      };
    }
  });

  /* ---------- play the hole: your bag, the X, and no preview ----------
     The ball flies the club's carry toward your X (a wedge, or a chip of 40 yds or less, can be hit
     shorter, to the X), the shape and the wind move it (the wind more when it flies higher), it lands
     somewhere in the club's spread, then it rolls: 10 yds on the fairway, 5 in the rough, none on the
     green, in sand, trees or water. Nothing of that is shown before you hit.
     The misses are fixed: the same round (its seed) and the same choice always give the same ball. */
  var ROLL = { fairway: 10, fringe: 10, rough: 5 };
  var STOPS = { water: 1, bunker: 1, oob: 1, trees: 1 };
  var TROUBLE = { water: 1, bunker: 1, oob: 1, trees: 1 };
  var NAMES = { fairway: 'Fairway', fringe: 'Fringe', rough: 'Rough', bunker: 'Bunker', trees: 'In the trees', oob: 'Out of bounds', water: 'In the water', green: 'On the green' };
  var SHAPES = ['straight', 'fade', 'draw'], HNAMES = ['low', 'mid', 'high'];

  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function normals(r, n) { var out = []; for (var i = 0; i < n; i++) { var u = 0; while (!u) u = r(); var v = r(), m = Math.sqrt(-2 * Math.log(u)); out.push([m * Math.cos(2 * Math.PI * v), m * Math.sin(2 * Math.PI * v)]); } return out; }
  /* the misses every choice is judged on, the same for everyone */
  var MISSES = normals(rng(20261217), 32);

  function newPlay(seed, hole, tee) {
    useHole(hole || 1, tee);
    var s = seed == null ? Math.floor(Math.random() * 1e9) : seed, r = rng(s);
    return { seed: s, hole: HNUM, tee: TEECOL, par: PAR, wind: { deg: Math.floor(r() * 8) * 45 - viewRot(TEE), str: Math.floor(r() * 3) }, ball: { x: TEE.x, y: TEE.y }, lie: 'tee', strokes: 0, shots: [], done: false, total: 0 };
  }
  function clubSpread(carry) { var k = Math.min(carry, 260) / 260; return { lat: 0.042 + 0.028 * k, dep: 0.03 + 0.016 * k }; }
  function toPin(p) { return Math.round(Math.hypot(PIN.x - p.x, PIN.y - p.y)); }
  /* a drop where the ball went into the water: back along its line until dry, plus 2 yds */
  function pondDrop(from, f) {
    var x = f.ex, y = f.ey, dx = from.x - x, dy = from.y - y, d = Math.hypot(dx, dy) || 1, i = 0;
    while (i < d && cls(x + dx / d * i, y + dy / d * i) === 'water') i++;
    i = Math.min(d, i + 2);
    return { x: f2(x + dx / d * i), y: f2(y + dy / d * i) };
  }
  function canShorten(c, d) { return d < c.carry && (c.wedge || (d <= 40 && !c.wood)); }
  /* where a club and an X send the ball before the shape and the wind */
  function aimFor(B, X, c) {
    var dX = Math.hypot(X.x - B.x, X.y - B.y) || 1, partial = canShorten(c, dX), carry = partial ? dX : c.carry;
    return { partial: partial, carry: carry, A: { x: B.x + (X.x - B.x) * carry / dX, y: B.y + (X.y - B.y) * carry / dX } };
  }
  function shotGm(B, lie, wind, c, shape, height, A) { return geom(B, A, shape, wind, clubSpread(c.carry), (LIE[lie] || [0, 1])[1], lie === 'tee' ? 1 : HEIGHTS[height][1]); }
  /* one ball: m is the miss (sideways, depth) in spreads */
  function fly(B, gm, m) {
    var lx = gm.Lx + gm.vx * m[0] * gm.sg + gm.ux * m[1] * gm.sd, ly = gm.Ly + gm.vy * m[0] * gm.sg + gm.uy * m[1] * gm.sd;
    var k = cls(lx, ly), roll = ROLL[k] || 0, dx = lx - B.x, dy = ly - B.y, dd = Math.hypot(dx, dy) || 1, ex = lx, ey = ly, rolled = 0;
    for (var i = 1; i <= roll; i++) { ex = lx + dx / dd * i; ey = ly + dy / dd * i; rolled = i; k = cls(ex, ey); if (STOPS[k]) break; }
    return { lx: lx, ly: ly, ex: ex, ey: ey, rolled: rolled, k: k };
  }

  /* ---------- the expected score from anywhere (strokes to hole out) ---------- */
  var BASE = {
    fairway: [[0, 2.2], [20, 2.4], [40, 2.6], [60, 2.7], [100, 2.8], [140, 2.91], [180, 3.05], [220, 3.32], [260, 3.58], [300, 3.78], [420, 4.1]],
    rough: [[0, 2.4], [20, 2.59], [60, 2.91], [100, 3.02], [140, 3.15], [180, 3.31], [220, 3.5], [260, 3.7], [300, 3.9], [420, 4.3]],
    bunker: [[0, 2.45], [20, 2.53], [40, 2.82], [100, 3.23], [150, 3.3], [200, 3.55], [420, 4.4]],
    trees: [[0, 3.0], [100, 3.8], [200, 3.9], [420, 4.6]]
  };
  function interp(t, d) { if (d <= t[0][0]) return t[0][1]; for (var i = 1; i < t.length; i++) if (d <= t[i][0]) { var a = t[i - 1], b = t[i]; return a[1] + (b[1] - a[1]) * (d - a[0]) / (b[0] - a[0]); } return t[t.length - 1][1]; }
  function ePutts(ft) { var p = puttP(ft) / 100; return p + (1 - p) * (2 + (ft > 30 ? 0.15 : 0)); }
  function V(x, y, k) { var d = Math.hypot(x - PIN.x, y - PIN.y); if (k === 'green') return ePutts(Math.max(1, d * 3)); return interp(BASE[k === 'fringe' || k === 'tee' ? 'fairway' : k] || BASE.rough, d); }
  /* what one ball costs: this stroke, any penalty, and the expected strokes left from where it stops */
  function cost(B, lie, f) {
    if (f.k === 'oob') return 2 + V(B.x, B.y, lie);
    if (f.k === 'water') { var dr = pondDrop(B, f); return 2 + V(dr.x, dr.y, 'rough'); }
    return 1 + V(f.ex, f.ey, f.k);
  }
  /* a choice judged on the fixed misses: the expected strokes and how often it finds trouble */

  function judge(B, lie, wind, c, shape, height, A, n) {
    var gm = shotGm(B, lie, wind, c, shape, height, A), sum = 0, bad = 0, N = n || MISSES.length;
    for (var i = 0; i < N; i++) { var f = fly(B, gm, MISSES[i]); sum += cost(B, lie, f); if (TROUBLE[f.k]) bad++; }
    return { e: sum / N, trouble: bad / N };
  }

  /* every sensible choice from here: each club, full or shorter, shape and height, aimed around the flag.
     A quick look on a few misses first, then the best few are judged on all of them */
  function bestChoice(B, lie, wind, clubs) {
    var dPin = Math.hypot(PIN.x - B.x, PIN.y - B.y), th = Math.atan2(PIN.x - B.x, PIN.y - B.y), tee = lie === 'tee', all = [];
    var hs = tee ? [1] : [0, 1, 2], angs = []; for (var j = -8; j <= 8; j++) angs.push(j * 4);
    clubs.forEach(function (c) {
      var dists = [];
      if (tee || c.carry <= dPin + 40) dists.push(c.carry);
      for (var d = 10; d < c.carry; d += 10) if (canShorten(c, d) && d <= dPin + 15) dists.push(d);
      if (canShorten(c, dPin)) dists.push(dPin);
      dists.forEach(function (d) {
        var full = d >= c.carry, shapes = full ? [0, 1, 2] : [0], aa = !full && d <= 60 ? angs.concat([-90, -60, -45, 45, 60, 90]) : angs;
        aa.forEach(function (a) {
          var r = th + a * Math.PI / 180, A = { x: B.x + Math.sin(r) * d, y: B.y + Math.cos(r) * d };
          shapes.forEach(function (sp) { hs.forEach(function (h) {

            all.push({ q: judge(B, lie, wind, c, sp, h, A, 12).e, c: c, club: c.n, carry: c.carry, d: d, partial: !full, shape: sp, height: h, A: { x: f2(A.x), y: f2(A.y) } });

          }); });
        });
      });
    });
    all.sort(function (a, b) { return a.q - b.q; });
    var best = null;
    all.slice(0, 30).forEach(function (o) { var j = judge(B, lie, wind, o.c, o.shape, o.height, o.A); if (!best || j.e < best.e - 1e-9) best = { e: j.e, trouble: j.trouble, club: o.club, carry: o.carry, d: o.d, partial: o.partial, shape: o.shape, height: o.height, A: o.A }; });
    return best;
  }
  function clubNamed(clubs, name, carry) { for (var i = 0; i < clubs.length; i++) if (clubs[i].n === name) return clubs[i]; return { n: name, carry: carry || 150, wedge: carry <= 120, wood: /driver|wood/i.test(name) }; }
  /* the middle of the fairway, this far up the hole */
  function fairwayMid(y) { var P = HOLE.fairway, xs = []; for (var i = 0, j = P.length - 1; i < P.length; j = i++) { var a = P[j], b = P[i]; if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1])); } return xs.length >= 2 ? (Math.min.apply(null, xs) + Math.max.apply(null, xs)) / 2 : 0; }
  /* in words: the club, the shape and height, and where it was aimed */
  function describe(B, ch, tee) {
    var u = { x: PIN.x - B.x, y: PIN.y - B.y }, dl = Math.hypot(u.x, u.y) || 1; u.x /= dl; u.y /= dl;
    var lat = (ch.A.x - B.x) * u.y - (ch.A.y - B.y) * u.x, along = (ch.A.x - B.x) * u.x + (ch.A.y - B.y) * u.y;
    var aim = Math.abs(lat) < 2 ? 'at the flag' : Math.round(Math.abs(lat)) + ' yds ' + (lat > 0 ? 'right' : 'left') + ' of the flag';
    if (tee && PAR > 3 && HOLE.fairway.length) { var m = fairwayMid(ch.A.y), off = ch.A.x - m; aim = Math.abs(off) < 2 ? 'at the middle of the fairway' : Math.round(Math.abs(off)) + ' yds ' + (off > 0 ? 'right' : 'left') + ' of the fairway middle'; }
    if (!tee && along < dl - 25) aim = 'short of the green, ' + aim;
    return ch.club + (ch.partial ? ' (' + Math.round(ch.d) + ' yds)' : '') + ', ' + SHAPES[ch.shape] + (tee ? '' : ', ' + HNAMES[ch.height]) + ', aimed ' + aim;
  }

  /* one shot judged: your choice against the best one, in strokes (worked out once, then kept with the shot) */
  function reviewShot(s, wind, clubs) {
    if (s.rv) return s.rv;
    var c = clubNamed(clubs, s.club, s.carry), tee = s.lie === 'tee', aim = aimFor(s.from, s.X, c);
    var you = judge(s.from, s.lie, wind, c, s.shape, s.height, aim.A);
    var mine = { club: c.n, carry: c.carry, d: aim.carry, partial: aim.partial, shape: s.shape, height: s.height, A: { x: f2(aim.A.x), y: f2(aim.A.y) } };
    var best = bestChoice(s.from, s.lie, wind, clubs);
    if (!best || you.e <= best.e) best = Object.assign({ e: you.e, trouble: you.trouble }, mine);
    var lost = Math.max(0, you.e - best.e);
    s.rv = { n: s.n, lie: s.lie, k: s.k, you: f2(you.e), youTrouble: you.trouble, mine: mine, best: best, lost: f2(lost), score: Math.max(0, Math.round(100 - 50 * lost)), youText: describe(s.from, mine, tee), bestText: describe(s.from, best, tee) };
    return s.rv;
  }
  /* the review of a round: every shot, and the decisions out of 100 */
  function review(round) {
    useHole(round.hole || 10, round.tee);
    if (round.review) return round.review;
    var clubs = round.clubs || shotClubs(), lostAll = 0;
    var shots = (round.shots || []).map(function (s) { var r = reviewShot(s, round.wind, clubs); lostAll += r.lost; return r; });
    round.review = { decisions: Math.max(0, Math.round(100 - 50 * lostAll)), lost: f2(lostAll), shots: shots };
    return round.review;
  }

  /* ---------- one shot of a round (the play screen and the sample round both use it) ---------- */
  function playShot(G, ch) {
    var B = G.ball, c = ch.club, n = G.strokes + 1, aim = aimFor(B, ch.X, c), gm = shotGm(B, G.lie, G.wind, c, ch.shape, ch.height, aim.A);
    var r = rng(G.seed + n * 7919), f = fly(B, gm, normals(r, 1)[0]), ke = f.k;
    var land = { x: f2(f.lx), y: f2(f.ly) }, end = { x: f2(f.ex), y: f2(f.ey) };
    var rec = { n: n, from: { x: B.x, y: B.y }, X: { x: ch.X.x, y: ch.X.y }, club: c.n, carry: c.carry, shape: ch.shape, height: G.lie === 'tee' ? 1 : ch.height, land: land, end: end, k: ke, lie: G.lie };
    var how = c.n + (aim.partial ? ', a ' + Math.round(aim.carry) + ' yd shot' : '') + ' \u00b7 carried ' + Math.round(Math.hypot(f.lx - B.x, f.ly - B.y)) + (f.rolled ? ', rolled ' + f.rolled : '');
    var wind = Math.abs(gm.wLat) >= 2 ? ' The wind moved it ' + Math.round(Math.abs(gm.wLat)) + ' yds ' + (gm.wLat > 0 ? 'right' : 'left') + '.' : '';
    var out = { land: land, end: end, k: ke, sub: how, title: NAMES[ke] || 'Rough' };
    if (ke === 'oob') {
      G.strokes = n + 1; out.next = { x: B.x, y: B.y, lie: G.lie };
      out.caddie = 'Out of bounds: one penalty stroke, and you play again from the same spot.' + wind; out.big = 'Shot ' + (n + 2); out.small = 'next, from the same spot'; out.again = true;
    } else if (ke === 'water') {
      var drop = pondDrop(B, f); G.strokes = n + 1; out.next = { x: drop.x, y: drop.y, lie: 'rough' };
      out.caddie = 'In the water: one penalty stroke, and you drop beside it.' + wind; out.big = toPin(drop) + ' yds'; out.small = 'to the pin from the drop';
    } else if (ke === 'green') {
      var ft = Math.max(1, Math.round(Math.hypot(f.ex - PIN.x, f.ey - PIN.y) * 3)), pu = putts(ft, r);
      G.strokes = n; G.done = true; G.total = n + pu; rec.putts = pu; rec.feet = ft;
      out.caddie = 'On the green, ' + ft + ' ft from the hole, and ' + pu + (pu === 1 ? ' putt.' : ' putts.') + wind;
      out.big = String(G.total); out.small = 'strokes on a par ' + (G.par || 4);
    } else {
      G.strokes = n; out.next = { x: end.x, y: end.y, lie: ke === 'fringe' ? 'fairway' : ke };
      out.caddie = (ke === 'fairway' ? 'In the fairway, a good lie.' : ke === 'fringe' ? 'Just off the green, on the fringe.' : ke === 'rough' ? 'In the rough: the next shot spreads more.' : ke === 'bunker' ? 'In the sand: the next shot spreads more.' : 'In the trees: the next shot spreads a lot. Getting back to the fairway is a fine choice.') + wind;
      out.big = toPin(end) + ' yds'; out.small = 'to the pin';
    }
    if (!G.done && G.strokes >= 10) { G.done = true; G.total = G.strokes; out.picked = true; out.caddie += ' That is 10 strokes, so you pick up.'; out.big = String(G.total); out.small = 'strokes, picked up'; }
    G.shots.push(rec);
    return out;
  }
  /* the first X and club of a shot: toward the flag, as far as the longest club, with the club that carries closest */
  function shotStart(G, clubs) {
    var B = G.ball, d = Math.hypot(PIN.x - B.x, PIN.y - B.y), far = clubs[0].carry, X;
    if (d <= far + 10) X = { x: PIN.x, y: PIN.y };
    else if (G.lie === 'tee') { var tl = Math.hypot(TURN.x - B.x, TURN.y - B.y) || 1, go = Math.min(far, 250, tl); X = { x: f2(B.x + (TURN.x - B.x) * go / tl), y: f2(B.y + (TURN.y - B.y) * go / tl) }; }
    else X = { x: f2(B.x + (PIN.x - B.x) * far / d), y: f2(B.y + (PIN.y - B.y) * far / d) };
    var dX = Math.hypot(X.x - B.x, X.y - B.y), best = 0;
    clubs.forEach(function (c, i) { if (Math.abs(c.carry - dX) < Math.abs(clubs[best].carry - dX)) best = i; });
    return { club: best, shape: 0, height: 1, X: X, shot: null };
  }
  function roundClubs() {
    var c = shotClubs();
    return c.length ? c : DEFAULT_BAG.slice(0, 13).map(function (b) { return { n: b[0], carry: b[1], label: b[0] + ' \u00b7 ' + b[1], wedge: b[1] <= 120, wood: /driver|wood/i.test(b[0]) }; });
  }
  function finishRound(G, clubs) { var r = { hole: G.hole || 10, tee: G.tee || '', par: G.par || 4, strokes: G.total, mode: 'play', seed: G.seed, wind: { deg: G.wind.deg, str: G.wind.str }, clubs: clubs.map(function (c) { return { n: c.n, carry: c.carry, wedge: c.wedge, wood: c.wood }; }), shots: G.shots }; if (G.roundId) r.roundId = G.roundId; return r; }

  /* ---------- a round: holes 1 to 6 in order, from one set of tees, then the scorecard ----------
     The round in progress is kept on the phone (S.data.gameRound), so it survives closing the app;
     S.live.roundOn says the play screen is playing it (and not a single hole). */
  function courseHoles() { return IMG.course ? IMG.course.holes.map(function (h) { return h.n; }) : []; }
  function activeRound() { var R = S.data.gameRound; return R && R.at < R.holes.length ? R : null; }
  function startRound(tee) {
    S.data.gameRound = { id: String(Date.now()), tee: tee || S.data.gameTee || 'white', holes: courseHoles(), at: 0, cards: [] }; S.save();
    S.live.roundOn = true; S.live.play = null; S.live.viewRound = null; S.live.cardId = null;
  }
  function toParText(d) { return d === 0 ? 'E' : (d > 0 ? '+' : '\u2212') + Math.abs(d); }
  function roundSoFar(R) { var s = 0, p = 0; R.cards.forEach(function (c) { s += c.strokes; p += c.par; }); return { strokes: s, par: p, toPar: s - p }; }
  /* a hole of the round is finished: write it on the card, and at the last hole keep the round */
  function cardHole(G, rec) {
    var R = S.data.gameRound; if (!R || R.id !== G.roundId) return;
    var c = courseHole(G.hole);
    R.cards.push({ hole: G.hole, par: G.par, yds: c ? c.tees[G.tee] : 0, strokes: G.total, rec: rec.id });
    R.at++;
    if (R.at >= R.holes.length) {
      var t = roundSoFar(R);
      S.push('gameRounds', { roundId: R.id, tee: R.tee, holes: R.cards, strokes: t.strokes, par: t.par });
      S.live.cardId = R.id; S.live.roundOn = false; S.data.gameRound = null;
    }
    S.save();
  }
  /* a round played the simple way (at the flag with the closest club), for the preview */
  function sampleRound(seed, hole, tee) {
    var clubs = roundClubs(), G = newPlay(seed, hole || 1, tee || 'white');
    while (!G.done) { var st = shotStart(G, clubs), o = playShot(G, { club: clubs[st.club], X: st.X, shape: 0, height: 1 }); if (o.next) { G.ball = { x: o.next.x, y: o.next.y }; G.lie = o.next.lie; } }
    return finishRound(G, clubs);
  }
  function lastRound() {
    var r = S.live.viewRound || S.last('game', function (x) { return x.mode === 'play' && x.shots && x.shots.length; });
    if (!r) r = S.live.sample || (S.live.sample = sampleRound(4242));
    useHole(r.hole || 10, r.tee);
    return r;
  }
  IMG.game.review = review;
  IMG.game.sampleRound = sampleRound;

  function drawPlay(map, B, X, shot, history, rings) {
    var z = map.view.z, w = function (px) { return f2(px / z); }, b = sv(B), svg = '', html = '';
    svg += drawHistory(history, w);
    svg += drawRings(B, rings, w); html += ringLabels(map, B, rings);
    if (!shot) {
      svg += drawX(sv(X), w, '#c83a3a');
      html += pill(map, sv(X), Math.round(Math.hypot(X.x - B.x, X.y - B.y)) + ' yds', { dx: 44, dy: -18 });
      svg += '<circle cx="' + f2(b.x) + '" cy="' + f2(b.y) + '" r="' + w(5) + '" fill="#ffffff" stroke="#002d5b" stroke-width="' + w(2) + '"></circle>';
    } else svg += drawFlight(B, shot.land, shot.end, w, '#002d5b');
    return { svg: svg, html: html };
  }
  function drawHistory(history, w) {
    var svg = '';
    history.forEach(function (h) {
      var f = sv(h.from), l = sv(h.land), e = sv(h.end);
      svg += '<path d="M' + f2(f.x) + ' ' + f2(f.y) + 'L' + f2(l.x) + ' ' + f2(l.y) + '" stroke="#ffffff" stroke-width="' + w(1.4) + '" stroke-dasharray="' + w(3) + ' ' + w(3) + '" fill="none" opacity="0.7"></path>';
      svg += '<path d="M' + f2(l.x) + ' ' + f2(l.y) + 'L' + f2(e.x) + ' ' + f2(e.y) + '" stroke="#ffffff" stroke-width="' + w(2) + '" fill="none" opacity="0.7"></path>';
      svg += '<circle cx="' + f2(e.x) + '" cy="' + f2(e.y) + '" r="' + w(3) + '" fill="#ffffff" opacity="0.8"></circle>';
    });
    return svg;
  }
  function drawRings(B, rings, w) { var b = sv(B), svg = ''; rings.forEach(function (r) { svg += '<circle cx="' + f2(b.x) + '" cy="' + f2(b.y) + '" r="' + r + '" fill="none" stroke="#ffffff" stroke-width="' + w(1) + '" stroke-dasharray="' + w(4) + ' ' + w(4) + '" opacity="0.6"></circle>'; }); return svg; }
  function ringLabels(map, B, rings) {
    var bs = map.toScreen(sv(B)), z = map.view.z, html = '';
    rings.forEach(function (r) { var a = 38 * Math.PI / 180, sx = bs.x + Math.sin(a) * r * z, sy = bs.y - Math.cos(a) * r * z; if (sx > 8 && sx < W - 8 && sy > TOP - 20 && sy < map.H) html += '<div style="position: absolute; left: ' + Math.round(sx) + 'px; top: ' + Math.round(sy) + 'px; transform: translate(-50%, -50%); pointer-events: none; color: #ffffff; font: 800 11px Archivo, sans-serif; text-shadow: 0 1px 2px rgba(0,0,0,0.45)">' + r + '</div>'; });
    return html;
  }
  function drawX(x, w, col) { var k = w(7); return '<g transform="translate(' + f2(x.x) + ' ' + f2(x.y) + ')"><path d="M-' + k + ' -' + k + 'L' + k + ' ' + k + 'M' + k + ' -' + k + 'L-' + k + ' ' + k + '" stroke="#ffffff" stroke-width="' + w(7) + '" stroke-linecap="round"></path><path d="M-' + k + ' -' + k + 'L' + k + ' ' + k + 'M' + k + ' -' + k + 'L-' + k + ' ' + k + '" stroke="' + col + '" stroke-width="' + w(3.5) + '" stroke-linecap="round"></path></g>'; }
  function drawFlight(B, land, end, w, col) {
    var b = sv(B), l = sv(land), e = sv(end), svg = '';
    svg += '<path d="M' + f2(b.x) + ' ' + f2(b.y) + 'L' + f2(l.x) + ' ' + f2(l.y) + '" stroke="' + col + '" stroke-width="' + w(1.8) + '" stroke-dasharray="' + w(3) + ' ' + w(3) + '" fill="none"></path>';
    svg += '<path d="M' + f2(l.x) + ' ' + f2(l.y) + 'L' + f2(e.x) + ' ' + f2(e.y) + '" stroke="' + col + '" stroke-width="' + w(2.6) + '" fill="none" stroke-linecap="round"></path>';
    svg += '<circle cx="' + f2(l.x) + '" cy="' + f2(l.y) + '" r="' + w(3.5) + '" fill="none" stroke="' + col + '" stroke-width="' + w(1.6) + '"></circle>';
    svg += '<circle cx="' + f2(b.x) + '" cy="' + f2(b.y) + '" r="' + w(4) + '" fill="#ffffff" stroke="#002d5b" stroke-width="' + w(1.6) + '"></circle>';
    svg += '<circle cx="' + f2(e.x) + '" cy="' + f2(e.y) + '" r="' + w(6) + '" fill="' + col + '" stroke="#ffffff" stroke-width="' + w(2.4) + '"></circle>';
    return svg;
  }
  /* the spread a choice risked: where 9 in 10 balls land, around where it is expected to land */
  function drawSpread(B, gm, w, col, dashed) {
    var L = sv({ x: gm.Lx, y: gm.Ly }), b = sv(B), phi = Math.atan2(gm.ux, gm.uy) * 180 / Math.PI;
    return '<path d="M' + f2(b.x) + ' ' + f2(b.y) + 'L' + f2(L.x) + ' ' + f2(L.y) + '" stroke="' + col + '" stroke-width="' + w(1.4) + '" stroke-dasharray="' + w(5) + ' ' + w(4) + '" fill="none" opacity="0.9"></path>' +
      '<ellipse cx="' + f2(L.x) + '" cy="' + f2(L.y) + '" rx="' + f2(1.8 * gm.sg) + '" ry="' + f2(1.8 * gm.sd) + '" transform="rotate(' + f2(phi) + ' ' + f2(L.x) + ' ' + f2(L.y) + ')" fill="' + col + '" fill-opacity="0.22" stroke="' + col + '" stroke-width="' + w(2) + '"' + (dashed ? ' stroke-dasharray="' + w(6) + ' ' + w(4) + '"' : '') + '></ellipse>';
  }

  IMG.screen('GamePlay', {
    template: IMG.tpl.GamePlay,
    logic: function (DC) {
      return class extends DC {
        constructor(p) {
          super(p); var self = this;
          var R = S.live.roundOn ? activeRound() : null, P0 = S.live.play;
          if (R && (!P0 || P0.done || P0.roundId !== R.id)) { S.live.play = newPlay(null, R.holes[R.at], R.tee); S.live.play.roundId = R.id; }
          else if (!R && (!P0 || P0.done || P0.roundId)) S.live.play = newPlay(null, S.live.gameHole || 1, S.data.gameTee || 'white');
          else useHole(P0.hole, P0.tee);
          this.play = S.live.play; this.clubs = roundClubs();
          this.rot = viewRot(this.play.ball);
          this.state = shotStart(this.play, this.clubs);
          this.map = new HoleMap(this, { sheetH: function () { return self.state.shot ? 336 : 320; }, rot: function () { return self.rot; }, pad: 52, maxZ: (HOLE.real ? 4 : 5),
            points: function () { var s = self.state, B = self.play.ball, pts = [B, s.X]; if (Math.hypot(PIN.x - B.x, PIN.y - B.y) < 300) pts.push({ x: PIN.x, y: PIN.y + 12 }); if (s.shot) pts.push(s.shot.land, s.shot.end); return pts; },
            aimable: function () { return !self.state.shot && !self.play.done; }, getX: function () { return self.state.X; }, setX: function (p) { self.setX(p); } });
        }
        mounted(c) { this.map.attach(c); }
        unmount() { this.map.detach(); }
        setX(p) {
          var B = this.play.ball, x = Math.max(BOUNDS.x0, Math.min(BOUNDS.x1, p.x)), y = Math.max(BOUNDS.y0, Math.min(BOUNDS.y1, p.y)), d = Math.hypot(x - B.x, y - B.y);
          if (d > 320) { x = B.x + (x - B.x) * 320 / d; y = B.y + (y - B.y) * 320 / d; }
          this.setState({ X: { x: Math.round(x * 2) / 2, y: Math.round(y) } });
        }
        lieSpread() { return (LIE[this.play.lie] || [0, 1])[1]; }
        gm() { var s = this.state, c = this.clubs[s.club], a = aimFor(this.play.ball, s.X, c); return shotGm(this.play.ball, this.play.lie, this.play.wind, c, s.shape, s.height, a.A); }
        hit() {
          var s = this.state, G = this.play;
          var out = playShot(G, { club: this.clubs[s.club], X: s.X, shape: s.shape, height: s.height });
          if (G.done) { var round = finishRound(G, this.clubs), rec = IMG.game.record(G.total, round); S.live.viewRound = null; if (G.roundId) cardHole(G, rec); }
          // judge the shot quietly while the player looks at where it went, so the report opens at once
          var rec = G.shots[G.shots.length - 1], clubs = this.clubs;
          setTimeout(function () { reviewShot(rec, G.wind, clubs); if (G.done) S.save(); }, 400);
          this.setState({ shot: out });
          this.map.refit();
        }
        turnTo(from) { this.rot = viewRot(this.play.ball); this.state = Object.assign(this.state, shotStart(this.play, this.clubs)); this.map.view = null; this.map.fit(); this.map.turnFrom(from); this.setState({}); }
        nextShot() {
          var G = this.play, nx = this.state.shot && this.state.shot.next;
          if (!nx || G.done) return;
          var from = this.rot; G.ball = { x: nx.x, y: nx.y }; G.lie = nx.lie; this.turnTo(from);
        }
        playAgain() { var from = this.rot; this.play = S.live.play = newPlay(null, this.play.hole, this.play.tee); this.turnTo(from); }
        /* the next hole of the round, on this screen: a new hole, so the map is framed again rather than turned */
        nextHole() {
          var R = activeRound(); if (!R) return;
          S.live.roundOn = true;
          this.play = S.live.play = newPlay(null, R.holes[R.at], R.tee); this.play.roundId = R.id;
          this.rot = viewRot(this.play.ball); this.state = Object.assign(this.state, shotStart(this.play, this.clubs));
          this.map.view = null; this.setState({});
        }
        renderVals() {
          var self = this, s = this.state, G = this.play, B = G.ball, sh = s.shot, n = G.strokes + 1, gm = this.gm();
          var pin = toPin(B), tee = G.lie === 'tee', lie = tee ? (G.tee && IMG.course ? IMG.course.teeNames[G.tee] + ' tee' : 'Tee') : (LIE[G.lie] || LIE.rough)[0];
          var history = G.shots.slice(0, sh ? -1 : G.shots.length);
          var R = S.data.gameRound, inRound = !!G.roundId, more = inRound && R && R.id === G.roundId && R.at < R.holes.length, done = !!sh && G.done;
          var cardNow = inRound && R && R.id === G.roundId ? roundSoFar(R) : null, holeOf = inRound && R && R.id === G.roundId ? R.holes.indexOf(G.hole) + 1 : 0;
          var roundText = !inRound ? 'Single hole' : 'Round \u00b7 ' + (holeOf || G.hole) + ' of ' + (R && R.holes ? R.holes.length : 6) + (cardNow && cardNow.par ? ' \u00b7 ' + toParText(cardNow.toPar) : '');
          return Object.assign(this.map.vals(function (map) { return drawPlay(map, B, s.X, sh, history, [50, 100, 150, 200, 250, 300].filter(function (r) { return r < Math.max(pin + 40, 120); })); }),
            windVals(G.wind.deg + this.map.view.rot, G.wind.str), selectVals(this, this.clubs), {
              holeText: 'Hole ' + G.hole + ' \u00b7 Par ' + G.par, roundText: roundText,
              soloDone: done && !inRound, roundNext: done && more, roundLast: done && inRound && !more,
              nextHoleText: more ? 'Hole ' + R.holes[R.at] : '',
              nextHole: function () { self.nextHole(); },
              mapLabel: 'Hole ' + G.hole + ', shot ' + n + ', ' + pin + ' yards to the pin. Tap to place your X, then drag anywhere to fine-tune it. Pinch or use the buttons to zoom. Arrow keys move the X.',
              shotTitle: tee ? 'Tee shot' : 'Shot ' + n, lieChip: lie + ' \u00b7 ' + pin + ' yds to the pin',
              hasHeight: !tee,
              selGrid: tee ? 'display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; flex-shrink: 0' : 'display: grid; grid-template-columns: 1.3fr 1fr 1fr; gap: 8px; flex-shrink: 0',
              windDesc: windDesc(G.wind, gm), windNote: this.lieSpread() > 1 ? 'from the ' + lie.toLowerCase().replace('in the ', '').replace('fairway bunker', 'bunker') + ' the ball spreads more' : 'today\u2019s wind',
              noShot: !sh, hasShot: !!sh, resultKicker: sh ? 'Shot ' + G.shots[G.shots.length - 1].n : '',
              scoreChip: sh ? (G.done ? label(G.total, G.par) + ' \u00b7 ' + G.total : 'Strokes so far \u00b7 ' + G.strokes) : '',
              lieTitle: sh ? (sh.picked ? 'Picked up' : sh.title) : '', lieSub: sh ? sh.sub : '', distBig: sh ? sh.big : '', distSmall: sh ? sh.small : '', caddie: sh ? sh.caddie : '',
              notDone: !!sh && !G.done, isDone: !!sh && G.done, nextText: sh && sh.again ? 'Hit again' : 'Next shot',
              nextShot: function () { self.nextShot(); },
              playAgain: function () { self.playAgain(); },
              hit: function () { self.hit(); }
            });
        }
      };
    }
  });

  /* ---------- the hole report: your decisions next to your score ---------- */
  var GOLD = '#f5c518';
  function lesson(dec, strokes, par) {
    var good = dec >= 80, scored = strokes <= (par || 4);
    if (good && scored) return ['Good choices, good score', 'You picked smart targets and the score followed. Play it the same way next time.'];
    if (good) return ['Good choices, bad bounce', 'Your choices were right and the misses cost you. That happens: keep making the same choices.'];
    if (scored) return ['A lucky score', 'The score was good, but your choices risked more than they needed to. The replay shows the safer lines.'];
    return ['Your choices cost you', 'Some strokes were lost before the ball was hit. The replay shows a better option for each shot.'];
  }
  function lostText(l) { return l < 0.05 ? 'Best choice' : '+' + l.toFixed(2) + ' strokes'; }
  IMG.screen('GameReport', {
    template: IMG.tpl.GameReport,
    logic: function (DC) {
      return class extends DC {
        constructor(p) { super(p); this.round = lastRound(); this.rv = review(this.round); if (this.round.id) S.save(); }
        renderVals() {
          var r = this.round, rv = this.rv, gr = IMG.iq.grade(rv.decisions, 100), ls = lesson(rv.decisions, r.strokes, r.par);
          var more = r.roundId && activeRound() && activeRound().id === r.roundId ? activeRound() : null;
          return {
            kicker: 'Hole ' + (r.hole || 10) + ' \u00b7 par ' + (r.par || 4) + (r.tee && IMG.course ? ' \u00b7 ' + IMG.course.teeNames[r.tee].toLowerCase() + ' tees' : '') + ' \u00b7 ' + WIND[r.wind.str][0].toLowerCase() + ' wind, ' + WIND[r.wind.str][1] + ' mph' + (r.id ? '' : ' \u00b7 sample round'),
            decisions: String(rv.decisions), grade: gr,
            gradeChip: 'min-width: 44px; height: 30px; padding: 0 8px; box-sizing: border-box; border-radius: 9px; display: flex; align-items: center; justify-content: center; font-family: \'Barlow Condensed\', \'Arial Narrow\', sans-serif; font-weight: 800; font-size: 20px; background: ' + IMG.iq.gradeColor(gr) + '; color: ' + IMG.iq.gradeText(gr),
            decColor: 'color: ' + IMG.iq.letterColor(gr),
            strokes: String(r.strokes), scoreName: label(r.strokes, r.par),
            lostAll: rv.lost < 0.05 ? 'No strokes lost to your choices' : rv.lost.toFixed(2) + ' strokes lost to your choices',
            lessonTitle: ls[0], lessonText: ls[1],
            rows: rv.shots.map(function (s) {
              var g2 = IMG.iq.grade(s.score, 100), best = s.lost < 0.05;
              return { n: String(s.n), kicker: 'Shot ' + s.n + ' \u00b7 ' + (s.lie === 'tee' ? 'Tee' : (LIE[s.lie] || LIE.rough)[0]), title: s.mine.club + (s.mine.partial ? ' \u00b7 ' + Math.round(s.mine.d) + ' yds' : ''), sub: 'Finished: ' + (NAMES[s.k] || 'Rough').toLowerCase(),
                lost: lostText(s.lost), lostStyle: 'font-size: 13px; font-weight: 800; white-space: nowrap; color: ' + (best ? '#1a7f3c' : '#c83a3a'), grade: g2,
                chip: 'min-width: 36px; height: 26px; padding: 0 6px; box-sizing: border-box; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-family: \'Barlow Condensed\', \'Arial Narrow\', sans-serif; font-weight: 800; font-size: 16px; background: ' + IMG.iq.gradeColor(g2) + '; color: ' + IMG.iq.gradeText(g2) };
            }),
            playAgain: function () { S.live.play = null; S.live.roundOn = false; S.live.viewRound = null; S.live.gameHole = r.hole || 1; },
            soloBtns: !r.roundId && S.live.viewRound !== r, roundNext: !!r.roundId && !!more, roundCard: (!!r.roundId && !more) || (!r.roundId && S.live.viewRound === r),
            nextHoleText: more ? 'Hole ' + more.holes[more.at] : '',
            goNext: function () { S.live.roundOn = true; S.live.viewRound = null; },
            goCard: function () { if (r.roundId) S.live.cardId = r.roundId; S.live.viewRound = null; }
          };
        }
      };
    }
  });

  /* ---------- the replay: shot by shot, your spread and the best option ---------- */
  IMG.screen('GameReplay', {
    template: IMG.tpl.GameReplay,
    logic: function (DC) {
      return class extends DC {
        constructor(p) {
          super(p); var self = this;
          this.round = lastRound(); this.rv = review(this.round); this.clubs = this.round.clubs || roundClubs();
          this.state = { i: 0 }; this.rot = viewRot(this.round.shots[0].from);
          this.map = new HoleMap(this, { sheetH: function () { return 318; }, rot: function () { return self.rot; }, pad: 30, maxZ: (HOLE.real ? 3.2 : 6),
            // framed on where the balls land: your spread, the best one and where yours stopped
            points: function () { var s = self.round.shots[self.state.i], g2 = self.gms(), pts = [s.end, s.land]; [g2.you, g2.best].forEach(function (q) { var r = 2 * Math.max(q.sg, q.sd); pts.push({ x: q.Lx - r, y: q.Ly - r }, { x: q.Lx + r, y: q.Ly + r }); }); if (Math.hypot(PIN.x - s.from.x, PIN.y - s.from.y) < 300) pts.push({ x: PIN.x, y: PIN.y + 12 }); return pts; } });
        }
        mounted(c) { this.map.attach(c); }
        unmount() { this.map.detach(); }
        gms() {
          var s = this.round.shots[this.state.i], v = this.rv.shots[this.state.i], w = this.round.wind;
          var you = shotGm(s.from, s.lie, w, clubNamed(this.clubs, v.mine.club, v.mine.carry), v.mine.shape, v.mine.height, v.mine.A);
          var best = shotGm(s.from, s.lie, w, clubNamed(this.clubs, v.best.club, v.best.carry), v.best.shape, v.best.height, v.best.A);
          return { you: you, best: best };
        }
        show(i) { var from = this.rot; this.state.i = i; this.rot = viewRot(this.round.shots[i].from); this.map.view = null; this.map.fit(); this.map.turnFrom(from); this.setState({}); }
        renderVals() {
          var self = this, i = this.state.i, s = this.round.shots[i], v = this.rv.shots[i], N = this.round.shots.length, gm = this.gms(), best = v.lost < 0.05;
          var before = this.round.shots.slice(0, i), pin = toPin(s.from);
          var draw = function (map) {
            var w = function (px) { return f2(px / map.view.z); }, svg = drawHistory(before, w) + drawRings(s.from, [50, 100, 150, 200, 250, 300].filter(function (r) { return r < Math.max(pin + 40, 120); }), w);
            if (!best) svg += drawSpread(s.from, gm.best, w, GOLD, true) + drawX(sv(v.best.A), w, GOLD);
            svg += drawSpread(s.from, gm.you, w, '#ffffff', false) + drawX(sv(v.mine.A), w, '#c83a3a') + drawFlight(s.from, s.land, s.end, w, '#002d5b');
            return { svg: svg, html: ringLabels(map, s.from, [50, 100, 150, 200, 250, 300].filter(function (r) { return r < Math.max(pin + 40, 120); })) };
          };
          var pctT = function (t) { return Math.round(t * 100) + '%'; };
          var why = best ? 'That was the best choice from here.' + (v.youTrouble >= 0.05 ? ' It still found trouble ' + pctT(v.youTrouble) + ' of the time, so nothing safer was on.' : '')
            : 'Your choice cost ' + v.lost.toFixed(2) + ' strokes on average. ' + (v.best.trouble > v.youTrouble + 0.02 ? 'The best option takes a little more risk (trouble ' + pctT(v.best.trouble) + ' of the time, yours ' + pctT(v.youTrouble) + ') but leaves an easier next shot.' : 'Your line found trouble ' + pctT(v.youTrouble) + ' of the time, the best line ' + pctT(v.best.trouble) + '.');
          return Object.assign(this.map.vals(draw), windVals(this.round.wind.deg + this.map.view.rot, this.round.wind.str), {
            mapLabel: 'Replay of shot ' + s.n + '. White: the spread of your choice. Gold: the spread of the best choice.',
            keyAim: function () {}, noShot: false,
            kicker: 'Shot ' + s.n + ' \u00b7 ' + (s.lie === 'tee' ? 'Tee' : (LIE[s.lie] || LIE.rough)[0]),
            lostChip: lostText(v.lost), lostChipStyle: 'height: 28px; padding: 0 12px; border-radius: 999px; font-size: 12px; font-weight: 800; display: flex; align-items: center; white-space: nowrap; background: ' + (best ? '#e3f4e8' : '#fbe7e7') + '; color: ' + (best ? '#1a7f3c' : '#c83a3a'),
            youText: v.youText + ' \u2192 ' + (NAMES[s.k] || 'Rough').toLowerCase(), bestText: best ? 'Same as yours' : v.bestText, why: why,
            hasPrev: i > 0, noPrev: i === 0, hasNext: i < N - 1, isLast: i === N - 1,
            prev: function () { if (i > 0) self.show(i - 1); }, next: function () { if (i < N - 1) self.show(i + 1); },
            stepText: (i + 1) + ' / ' + N
          });
        }
      };
    }
  });

  /* ---------- the scorecard: every hole of the round, its score and its decisions ---------- */
  function sampleCard() {
    var holes = IMG.course ? IMG.course.holes : [], s = 0, p = 0;
    var cards = holes.map(function (h) { var r = sampleRound(4242 + h.n, h.n, 'white'); s += r.strokes; p += h.par; return { hole: h.n, par: h.par, yds: h.tees.white, strokes: r.strokes, round: r }; });
    return { sample: true, tee: 'white', holes: cards, strokes: s, par: p };
  }
  function findCard() {
    var id = S.live.cardId, c = id ? S.last('gameRounds', function (x) { return x.roundId === id; }) : null;
    return c || S.last('gameRounds') || S.live.sampleCard || (S.live.sampleCard = sampleCard());
  }
  function holeRound(h) { return h.round || (h.rec ? S.last('game', function (x) { return x.id === h.rec; }) : null); }
  /* the usual card marks: a circle under par, a square over it, filled for two or more */
  function scoreMark(strokes, par) {
    var d = strokes - par, base = 'width: 34px; height: 34px; box-sizing: border-box; display: flex; align-items: center; justify-content: center; font-family: \'Barlow Condensed\', \'Arial Narrow\', sans-serif; font-weight: 800; font-size: 21px; font-variant-numeric: tabular-nums; line-height: 1; ';
    if (d <= -2) return base + 'border-radius: 999px; background: #c83a3a; color: #ffffff';
    if (d === -1) return base + 'border-radius: 999px; border: 2px solid #c83a3a; color: #c83a3a';
    if (d === 0) return base + 'color: #002d5b';
    if (d === 1) return base + 'border-radius: 6px; border: 2px solid #002d5b; color: #002d5b';
    return base + 'border-radius: 6px; background: #002d5b; color: #ffffff';
  }
  function gradeChip(gr, h) {
    var on = gr && gr !== '\u2026';
    return 'min-width: ' + (h || 30) + 'px; height: ' + (h || 26) + 'px; padding: 0 6px; box-sizing: border-box; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-family: \'Barlow Condensed\', \'Arial Narrow\', sans-serif; font-weight: 800; font-size: 16px; background: ' + (on ? IMG.iq.gradeColor(gr) : '#eef1f4') + '; color: ' + (on ? IMG.iq.gradeText(gr) : '#5a6b78');
  }
  IMG.screen('GameScorecard', {
    template: IMG.tpl.GameScorecard,
    logic: function (DC) {
      return class extends DC {
        constructor(p) { super(p); this.card = findCard(); this.state = { decs: {} }; }
        mounted() {
          // the decisions of each hole, one hole at a time, so the card shows at once
          var self = this, holes = this.card.holes, i = 0;
          (function next() {
            if (self.dead) return;
            if (i >= holes.length) { if (!self.card.sample) S.save(); return; }
            var h = holes[i++], r = holeRound(h);
            if (r && r.shots && r.shots.length) { var d = {}; d[h.hole] = review(r).decisions; self.setState({ decs: Object.assign({}, self.state.decs, d) }); }
            setTimeout(next, 0);
          })();
        }
        unmount() { this.dead = true; }
        renderVals() {
          var c = this.card, C = IMG.course, decs = this.state.decs, keys = Object.keys(decs);
          var avg = keys.length ? Math.round(keys.reduce(function (a, k) { return a + decs[k]; }, 0) / keys.length) : null, gr = avg == null ? '' : IMG.iq.grade(avg, 100), d = c.strokes - c.par;
          var yds = c.holes.reduce(function (a, h) { return a + (h.yds || 0); }, 0);
          return {
            kicker: 'Holes ' + c.holes[0].hole + '\u2013' + c.holes[c.holes.length - 1].hole + ' \u00b7 ' + (C ? C.teeNames[c.tee] : c.tee) + ' tees' + (c.sample ? ' \u00b7 sample round' : ''),
            total: String(c.strokes), toPar: toParText(d), toParWords: d === 0 ? 'Even par' : Math.abs(d) + ' ' + (d > 0 ? 'over' : 'under') + ' par',
            decisions: avg == null ? '\u2013' : String(avg), grade: gr || '\u2026', gradeChip: gradeChip(gr, 30).replace('min-width: 30px; height: 30px', 'min-width: 44px; height: 30px').replace('font-size: 16px', 'font-size: 20px'),
            decColor: 'color: ' + (gr ? IMG.iq.letterColor(gr) : '#5a6b78'),
            decNote: keys.length < c.holes.length ? 'Grading your choices\u2026' : 'Average of the ' + c.holes.length + ' holes',
            rows: c.holes.map(function (h) {
              var g2 = decs[h.hole] != null ? IMG.iq.grade(decs[h.hole], 100) : '\u2026';
              return { hole: String(h.hole), par: String(h.par), yds: String(h.yds || ''), strokes: String(h.strokes), mark: scoreMark(h.strokes, h.par), grade: g2, chip: gradeChip(g2),
                aria: 'Hole ' + h.hole + ', par ' + h.par + ', ' + h.strokes + ' strokes, ' + label(h.strokes, h.par) + '. Open the hole report.',
                open: function () { S.live.viewRound = holeRound(h); if (c.roundId) S.live.cardId = c.roundId; } };
            }),
            totPar: String(c.par), totYds: yds.toLocaleString('en-US'), totStrokes: String(c.strokes),
            newRound: function () { startRound(c.tee); }
          };
        }
      };
    }
  });
})(window);
