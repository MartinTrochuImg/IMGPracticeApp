/* Game: hole 10, played on a drawn map.
   - the hole intro shows the whole hole; pinch, drag, the mouse wheel and + / - / fit zoom and pan
   - the map always looks down the shot: from the ball to the flag is straight up the screen,
     so on the second shot it turns to face the green from wherever the tee shot finished
   - the wind is set on the tee in real directions and stays for the hole, so it turns with the map
   - aiming: tap to place the X, then drag anywhere (half speed) to fine-tune it; the panel drops while you drag
   Distances are in yards. Hole points use y up the hole (the tee at 0); the map draws y down (420 - y). */
(function (g) {
  'use strict';
  var IMG = g.IMG, S = IMG.store;
  function label(strokes) { var d = strokes - 4; return d <= -2 ? 'Eagle' : d === -1 ? 'Birdie' : d === 0 ? 'Par' : d === 1 ? 'Bogey' : d === 2 ? 'Double bogey' : '+' + d; }
  IMG.game = {
    record: function (strokes) { S.push('game', { hole: 10, strokes: strokes }); },
    lastText: function () { var r = S.last('game'); return r ? label(r.strokes) + ' \u00b7 ' + r.strokes : 'No score yet'; },
    chip: function () { var r = S.last('game'); return r ? label(r.strokes) : 'New'; },
    last: function () { var r = S.last('game'); return r ? r.strokes : null; },
    label: label
  };

  /* ---------- hole 10 ---------- */
  var HOLE = {"fairway": [[-7, 12], [-9, 60], [-12, 120], [-14, 180], [-14, 240], [-16, 300], [-20, 340], [-27, 372], [-28, 386], [-10, 392], [-8, 372], [2, 334], [14, 292], [20, 242], [24, 192], [22, 142], [14, 92], [8, 52], [6, 12]], "green": {"x": -22, "y": 394, "rx": 13, "ry": 17}, "fringe": {"x": -22, "y": 394, "rx": 16.5, "ry": 20.5}, "pond": {"x": -50, "y": 420, "rx": 18, "ry": 22}, "bunkers": [{"x": -10, "y": 153, "rx": 6, "ry": 8}, {"x": 19, "y": 200, "rx": 4.5, "ry": 5.5}, {"x": 21, "y": 186, "rx": 4, "ry": 5}, {"x": -18, "y": 305, "rx": 5, "ry": 7}, {"x": -31, "y": 380, "rx": 6.5, "ry": 5}], "trees": [[34, 130], [40, 172], [47, 216], [43, 262], [38, 302], [33, 340], [26, 374], [-8, 410], [6, 404], [-4, 424], [40, 100], [52, 180], [55, 240], [50, 300]], "pin": [-27, 401], "oob_x": -28, "oob_to": 365};
  var PIN = { x: HOLE.pin[0], y: HOLE.pin[1] }, GREEN = HOLE.green, TEE = { x: 0, y: 0 };
  var ART = '<rect x="-700" y="-600" width="1400" height="1700" fill="#8fbf7f"></rect>' + '<rect x="-64" y="367" width="20" height="17" rx="2" fill="#d9dfe5"></rect><rect x="-64" y="367" width="20" height="6" rx="2" fill="#e49a78"></rect><rect x="-64" y="340" width="20" height="17" rx="2" fill="#d9dfe5"></rect><rect x="-64" y="340" width="20" height="6" rx="2" fill="#e49a78"></rect><rect x="-64" y="313" width="20" height="17" rx="2" fill="#d9dfe5"></rect><rect x="-64" y="313" width="20" height="6" rx="2" fill="#e49a78"></rect><rect x="-64" y="286" width="20" height="17" rx="2" fill="#d9dfe5"></rect><rect x="-64" y="286" width="20" height="6" rx="2" fill="#e49a78"></rect><rect x="-64" y="259" width="20" height="17" rx="2" fill="#d9dfe5"></rect><rect x="-64" y="259" width="20" height="6" rx="2" fill="#e49a78"></rect><rect x="-64" y="232" width="20" height="17" rx="2" fill="#d9dfe5"></rect><rect x="-64" y="232" width="20" height="6" rx="2" fill="#e49a78"></rect><rect x="-64" y="205" width="20" height="17" rx="2" fill="#d9dfe5"></rect><rect x="-64" y="205" width="20" height="6" rx="2" fill="#e49a78"></rect><rect x="-64" y="178" width="20" height="17" rx="2" fill="#d9dfe5"></rect><rect x="-64" y="178" width="20" height="6" rx="2" fill="#e49a78"></rect><rect x="-64" y="151" width="20" height="17" rx="2" fill="#d9dfe5"></rect><rect x="-64" y="151" width="20" height="6" rx="2" fill="#e49a78"></rect><rect x="-64" y="124" width="20" height="17" rx="2" fill="#d9dfe5"></rect><rect x="-64" y="124" width="20" height="6" rx="2" fill="#e49a78"></rect><rect x="-64" y="97" width="20" height="17" rx="2" fill="#d9dfe5"></rect><rect x="-64" y="97" width="20" height="6" rx="2" fill="#e49a78"></rect><rect x="-64" y="70" width="20" height="17" rx="2" fill="#d9dfe5"></rect><rect x="-64" y="70" width="20" height="6" rx="2" fill="#e49a78"></rect><rect x="-72" y="70" width="4" height="320" fill="#c9cdd2"></rect><circle cx="34" cy="290" r="5.4" fill="#4f7f44"></circle><circle cx="33.2" cy="289.2" r="3.2" fill="#5f9250"></circle><circle cx="40" cy="248" r="5.4" fill="#4f7f44"></circle><circle cx="39.2" cy="247.2" r="3.2" fill="#5f9250"></circle><circle cx="47" cy="204" r="5.4" fill="#4f7f44"></circle><circle cx="46.2" cy="203.2" r="3.2" fill="#5f9250"></circle><circle cx="43" cy="158" r="5.4" fill="#4f7f44"></circle><circle cx="42.2" cy="157.2" r="3.2" fill="#5f9250"></circle><circle cx="38" cy="118" r="5.4" fill="#4f7f44"></circle><circle cx="37.2" cy="117.2" r="3.2" fill="#5f9250"></circle><circle cx="33" cy="80" r="5.4" fill="#4f7f44"></circle><circle cx="32.2" cy="79.2" r="3.2" fill="#5f9250"></circle><circle cx="26" cy="46" r="5.4" fill="#4f7f44"></circle><circle cx="25.2" cy="45.2" r="3.2" fill="#5f9250"></circle><circle cx="-8" cy="10" r="5.4" fill="#4f7f44"></circle><circle cx="-8.8" cy="9.2" r="3.2" fill="#5f9250"></circle><circle cx="6" cy="16" r="5.4" fill="#4f7f44"></circle><circle cx="5.2" cy="15.2" r="3.2" fill="#5f9250"></circle><circle cx="-4" cy="-4" r="5.4" fill="#4f7f44"></circle><circle cx="-4.8" cy="-4.8" r="3.2" fill="#5f9250"></circle><circle cx="40" cy="320" r="5.4" fill="#4f7f44"></circle><circle cx="39.2" cy="319.2" r="3.2" fill="#5f9250"></circle><circle cx="52" cy="240" r="5.4" fill="#4f7f44"></circle><circle cx="51.2" cy="239.2" r="3.2" fill="#5f9250"></circle><circle cx="55" cy="180" r="5.4" fill="#4f7f44"></circle><circle cx="54.2" cy="179.2" r="3.2" fill="#5f9250"></circle><circle cx="50" cy="120" r="5.4" fill="#4f7f44"></circle><circle cx="49.2" cy="119.2" r="3.2" fill="#5f9250"></circle><polygon points="-7,408 -9,360 -12,300 -14,240 -14,180 -16,120 -20,80 -27,48 -28,34 -10,28 -8,48 2,86 14,128 20,178 24,228 22,278 14,328 8,368 6,408" fill="#b8df9b"></polygon><ellipse cx="-22" cy="26" rx="16.5" ry="20.5" fill="#a5d48c" stroke="#a5d48c" stroke-width="0.6"></ellipse><ellipse cx="-22" cy="26" rx="13" ry="17" fill="#cdeeb4" stroke="#8fc474" stroke-width="0.6"></ellipse><ellipse cx="-10" cy="267" rx="6" ry="8" fill="#f1e3b5" stroke="#d4be86" stroke-width="0.6"></ellipse><ellipse cx="19" cy="220" rx="4.5" ry="5.5" fill="#f1e3b5" stroke="#d4be86" stroke-width="0.6"></ellipse><ellipse cx="21" cy="234" rx="4" ry="5" fill="#f1e3b5" stroke="#d4be86" stroke-width="0.6"></ellipse><ellipse cx="-18" cy="115" rx="5" ry="7" fill="#f1e3b5" stroke="#d4be86" stroke-width="0.6"></ellipse><ellipse cx="-31" cy="40" rx="6.5" ry="5" fill="#f1e3b5" stroke="#d4be86" stroke-width="0.6"></ellipse><ellipse cx="-50" cy="0" rx="18" ry="22" fill="#7fbde6" stroke="#5aa0cf" stroke-width="0.8"></ellipse><rect x="-7" y="415" width="14" height="10" rx="2" fill="#a5d48c" stroke="#8fc474" stroke-width="0.6"></rect><polyline points="-28,400 -28,68 -36,52" fill="none" stroke="#ffffff" stroke-width="0.9" stroke-dasharray="3 2.4"></polyline><path d="M-27 19v-11" stroke="#10212f" stroke-width="0.9"></path><path d="M-27 8l6 2.4-6 2.4z" fill="#c83a3a"></path><circle cx="-27" cy="19" r="1.3" fill="#10212f"></circle><text transform="translate(-30.5,250) rotate(-90)" font-family="Archivo, sans-serif" font-size="4" font-weight="800" fill="#ffffff" letter-spacing="0.5" opacity="0.9">OUT OF BOUNDS</text>' +
    '<text x="14" y="424" font-family="Archivo, sans-serif" font-size="7" font-weight="800" fill="#ffffff" letter-spacing="0.6">TEE</text>';
  var WIND = [['Light', 5], ['Medium', 12], ['Strong', 20]];
  var WLABELS = ['Helping, from behind', 'Helping, from the left', 'Crossing, from the left', 'Into you, from the left', 'Into you', 'Into you, from the right', 'Crossing, from the right', 'Helping, from the right'];
  var WNAMES = ['up the screen', 'up and right', 'right', 'down and right', 'down the screen', 'down and left', 'left', 'up and left'];
  var TEE_CLUBS = [{"n": "Driver", "lat": 0.068, "dep": 0.042}, {"n": "3 wood", "lat": 0.062, "dep": 0.04}, {"n": "5 wood", "lat": 0.058, "dep": 0.038}, {"n": "Hybrid", "lat": 0.054, "dep": 0.036}, {"n": "4 iron", "lat": 0.052, "dep": 0.034}, {"n": "6 iron", "lat": 0.05, "dep": 0.032}];
  var SECOND_CLUBS = [{"n": "4 iron", "lat": 0.06, "dep": 0.042}, {"n": "5 iron", "lat": 0.058, "dep": 0.041}, {"n": "6 iron", "lat": 0.056, "dep": 0.04}, {"n": "7 iron", "lat": 0.054, "dep": 0.039}, {"n": "8 iron", "lat": 0.052, "dep": 0.038}, {"n": "9 iron", "lat": 0.05, "dep": 0.037}, {"n": "Pitching wedge", "lat": 0.048, "dep": 0.036}, {"n": "Gap wedge", "lat": 0.046, "dep": 0.035}, {"n": "Sand wedge", "lat": 0.044, "dep": 0.034}];
  /* the ball spreads more from a worse lie */
  var LIE = { fairway: ['Fairway', 1], fringe: ['Fringe', 1], rough: ['Rough', 1.25], bunker: ['Fairway bunker', 1.5], trees: ['In the trees', 2] };

  function sv(p) { return { x: p.x, y: 420 - p.y }; }
  function rotPt(p, deg) { var a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return { x: p.x * c - p.y * s, y: p.x * s + p.y * c }; }
  function norm(d) { d = d % 360; if (d > 180) d -= 360; if (d <= -180) d += 360; return d; }
  function f2(n) { return Math.round(n * 100) / 100; }
  /* the map turn (degrees, clockwise) that puts the line from the ball to the flag straight up the screen */
  function viewRot(ball) { return -Math.atan2(PIN.x - ball.x, PIN.y - ball.y) * 180 / Math.PI; }

  /* ---------- the ball flight and the lie ---------- */
  function gauss() { var u = 0, v = 0; while (u === 0) u = Math.random(); while (v === 0) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  function inE(x, y, e) { var a = (x - e.x) / e.rx, b = (y - e.y) / e.ry; return a * a + b * b <= 1; }
  function inP(x, y, P) { var c = false; for (var i = 0, j = P.length - 1; i < P.length; j = i++) { var xi = P[i][0], yi = P[i][1], xj = P[j][0], yj = P[j][1]; if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) c = !c; } return c; }
  function cls(x, y) {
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
  function putts(feet) {
    var t = [[3, 96], [6, 66], [10, 39], [15, 21], [20, 12], [30, 5], [45, 3], [60, 2]], p = t[t.length - 1][1];
    if (feet <= t[0][0]) p = t[0][1]; else for (var i = 1; i < t.length; i++) { if (feet <= t[i][0]) { var a = t[i - 1], b = t[i]; p = a[1] + (b[1] - a[1]) * (feet - a[0]) / (b[0] - a[0]); break; } }
    if (Math.random() * 100 < p) return 1;
    return feet > 30 && Math.random() < 0.15 ? 3 : 2;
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
    if (k === 'water') return { total: n + 2 + (r < 0.5 ? 1 : 2), text: 'In the pond, penalty stroke, pitch and putt' };
    return { total: n + 1 + (r < 0.5 ? 1 : 2), text: 'Short of the green, chip and putt' };
  }
  /* where the ball is expected to land: the X moved by the shot shape and the wind (deg: where it blows to, on the hole) */
  function geom(B, X, shape, wind, club, spread) {
    var ux = X.x - B.x, uy = X.y - B.y, d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
    var vx = uy, vy = -ux, a = wind.deg * Math.PI / 180, wx = Math.sin(a), wy = Math.cos(a);
    var mph = WIND[wind.str][1], sc = d / 240;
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
    if (d.X0) { var m = this.toMap(s); this.o.setX({ x: m.x, y: 420 - m.y }); }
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
      clubOpts: clubs.map(function (c, i) { return { value: String(i), label: c.n }; }), clubVal: String(s.club),
      setClub: function (e) { self.setState({ club: Number(e.target.value) }); },
      shapeOpts: ['Straight', 'Fade', 'Draw'].map(function (n, i) { return { value: String(i), label: n }; }), shapeVal: String(s.shape),
      setShape: function (e) { self.setState({ shape: Number(e.target.value) }); },
      keyAim: function (e) {
        if (s.shot) return;
        var m = { ArrowUp: [0, 3], ArrowDown: [0, -3], ArrowLeft: [-2, 0], ArrowRight: [2, 0] }[e.key];
        if (!m) return; if (e.preventDefault) e.preventDefault();
        self.setX({ x: s.X.x + m[0], y: s.X.y + m[1] });
      }
    };
  }

  /* ---------- 26: the hole ---------- */
  IMG.screen('GameIntro', {
    template: IMG.tpl.GameIntro,
    logic: function (DC) {
      return class extends DC {
        constructor(p) { super(p); this.map = new HoleMap(this, { sheetH: function () { return 268; }, rot: function () { return viewRot(TEE); }, pad: 18, maxZ: 6, points: function () { return [{ x: -72, y: -8 }, { x: 58, y: -8 }, { x: -72, y: 444 }, { x: 58, y: 444 }]; } }); }
        mounted(c) { this.map.attach(c); }
        unmount() { this.map.detach(); }
        renderVals() {
          var last = IMG.game.last();
          return Object.assign(this.map.vals(), {
            mapLabel: 'Map of hole 10, par 4, 395 yards. Pinch or use the buttons to zoom.',
            lastScore: IMG.game.lastText(), lastBig: last == null ? '\u2013' : String(last),
            teeOff: function () { S.live.game = null; }
          });
        }
      };
    }
  });

  /* ---------- 27: the tee shot (the wind is set here) ---------- */
  var TEE_ROT = viewRot(TEE);
  IMG.screen('GameTee', {
    template: IMG.tpl.GameTee,
    logic: function (DC) {
      return class extends DC {
        constructor(p) {
          super(p); var self = this;
          this.state = { club: 0, shape: 0, wdir: 6, wstr: 1, X: { x: 0, y: 238 }, shot: null, before: 0 };
          this.map = new HoleMap(this, { sheetH: function () { return self.state.shot ? 372 : 404; }, rot: function () { return TEE_ROT; }, pad: 56, maxZ: 5,
            points: function () { var s = self.state, gm = self.gm(), pts = [TEE, s.X, { x: gm.Lx, y: gm.Ly }]; if (s.shot) pts.push(s.shot); return pts; },
            aimable: function () { return !self.state.shot; }, getX: function () { return self.state.X; }, setX: function (p) { self.setX(p); } });
        }
        mounted(c) { this.map.attach(c); }
        unmount() { this.map.detach(); }
        wind() { return { deg: this.state.wdir * 45 - TEE_ROT, str: this.state.wstr }; }
        gm() { var s = this.state; return geom(TEE, s.X, s.shape, this.wind(), TEE_CLUBS[s.club], 1); }
        setX(p) { this.setState({ X: { x: Math.round(Math.max(-85, Math.min(85, p.x)) * 2) / 2, y: Math.round(Math.max(112, Math.min(345, p.y))) } }); }
        renderVals() {
          var self = this, s = this.state, gm = this.gm(), club = TEE_CLUBS[s.club], sh = s.shot, wind = this.wind();
          var wdirs = [7, 0, 1, 6, -1, 2, 5, 4, 3].map(function (d) {
            return d < 0
              ? { aria: 'Wind speed', arrowStyle: 'display: none', txtStyle: 'display: flex; font-family: \'Barlow Condensed\', \'Arial Narrow\', sans-serif; font-weight: 700; font-size: 19px; color: #002d5b; line-height: 1', txt: String(gm.mph), style: 'height: 44px; border-radius: 12px; border: 0; background: #f3f7fb; display: flex; align-items: center; justify-content: center; padding: 0; cursor: default', pick: function () {} }
              : { aria: 'Wind blowing ' + WNAMES[d], arrowStyle: 'display: flex; transform: rotate(' + d * 45 + 'deg)', txtStyle: 'display: none', txt: '', style: SEL(s.wdir === d), pick: function () { self.setState({ wdir: d }); } };
          });
          var out = sh && (sh.k === 'oob' || sh.k === 'water');
          return Object.assign(this.map.vals(function (map) { return drawShot(map, TEE, s.X, gm, sh, [150, 200, 250, 300]); }), windVals(wind.deg + this.map.view.rot, s.wstr), selectVals(this, TEE_CLUBS), {
            mapLabel: 'Hole 10 from the tee. Tap to place your X, then drag anywhere to fine-tune it. Pinch or use the buttons to zoom. Arrow keys move the X.',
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
            next: function () { S.live.game = { wind: wind, teeRot: TEE_ROT, ball: { x: f2(sh.x), y: f2(sh.y) }, lie: sh.k, strokes: s.before + 1 }; },
            hit: function () {
              var draw = function () { var a = gauss() * gm.sg, b = gauss() * gm.sd; return [gm.Lx + gm.vx * a + gm.ux * b, gm.Ly + gm.vy * a + gm.uy * b]; };
              var P = draw(), k = cls(P[0], P[1]), dGreen = Math.round(Math.hypot(P[0] - GREEN.x, P[1] - GREEN.y)), counts = {}, N = 600;
              for (var i = 0; i < N; i++) { var q = draw(), c = cls(q[0], q[1]); if (c === 'fringe') c = 'fairway'; counts[c] = (counts[c] || 0) + 1; }
              var nm = { fairway: 'fairway', rough: 'rough', bunker: 'bunker', trees: 'trees', oob: 'out of bounds' }, toward = gm.wLat + gm.sLat;
              var names = { fairway: 'Fairway', fringe: 'Fairway', rough: P[0] < 4 ? 'Left rough' : 'Right rough', bunker: 'Fairway bunker', trees: 'In the trees', oob: 'Out of bounds', water: 'In the pond', green: 'On the green' };
              var caddie = k === 'fairway' || k === 'fringe' ? 'Fairway. A good lie and a clear look at the green.'
                : k === 'rough' ? 'In the rough. The grass grabs the club, so expect the ball to spread more.'
                : k === 'bunker' ? 'Fairway bunker. The sand on the right sits 185 to 205 yds out.'
                : k === 'trees' ? 'In the trees. Take your medicine: play out sideways and make bogey your worst score.'
                : k === 'water' ? 'In the pond. That is a penalty, so hit again from the tee.'
                : k === 'green' ? 'On the green from the tee!'
                : 'Out of bounds. The houses start 28 yds left of the middle of the hole.' + (toward < -4 ? ' The ball was already moving left, toward them.' : '');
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
          super(p); var self = this;
          var G = this.game = S.live.game || { wind: { deg: 270, str: 1 }, teeRot: TEE_ROT, ball: { x: 4, y: 224 }, lie: 'fairway', strokes: 1 };
          this.B = G.ball; this.rot = viewRot(this.B);
          var X = { x: GREEN.x, y: GREEN.y };
          this.state = { club: clubFor(Math.hypot(X.x - this.B.x, X.y - this.B.y)), shape: 0, X: X, shot: null };
          this.map = new HoleMap(this, { sheetH: function () { return self.state.shot ? 372 : 320; }, rot: function () { return self.rot; }, pad: 52, maxZ: 5, fromRot: G.teeRot,
            points: function () { var s = self.state, gm = self.gm(), pts = [self.B, s.X, { x: gm.Lx, y: gm.Ly }, { x: PIN.x, y: PIN.y + 12 }]; if (s.shot) pts.push(s.shot); return pts; },
            aimable: function () { return !self.state.shot; }, getX: function () { return self.state.X; }, setX: function (p) { self.setX(p); } });
        }
        mounted(c) { this.map.attach(c); }
        unmount() { this.map.detach(); }
        spread() { return (LIE[this.game.lie] || LIE.rough)[1]; }
        gm() { var s = this.state; return geom(this.B, s.X, s.shape, this.game.wind, SECOND_CLUBS[s.club], this.spread()); }
        setX(p) {
          var B = this.B, x = Math.max(-95, Math.min(95, p.x)), y = Math.max(B.y + 15, Math.min(445, p.y)), d = Math.hypot(x - B.x, y - B.y);
          if (d > 260) { x = B.x + (x - B.x) * 260 / d; y = B.y + (y - B.y) * 260 / d; }
          this.setState({ X: { x: Math.round(x * 2) / 2, y: Math.round(y) } });
        }
        renderVals() {
          var self = this, s = this.state, G = this.game, B = this.B, gm = this.gm(), sh = s.shot, n = G.strokes + 1;
          var toGreen = Math.round(Math.hypot(B.x - GREEN.x, B.y - GREEN.y)), lie = (LIE[G.lie] || LIE.rough)[0];
          return Object.assign(this.map.vals(function (map) { return drawShot(map, B, s.X, gm, sh, [50, 100, 150, 200].filter(function (r) { return r < toGreen + 40; })); }), windVals(G.wind.deg + this.map.view.rot, G.wind.str), selectVals(this, SECOND_CLUBS), {
            mapLabel: 'Hole 10, shot ' + n + ', ' + toGreen + ' yards to the green. Tap to place your X, then drag anywhere to fine-tune it. Pinch or use the buttons to zoom. Arrow keys move the X.',
            shotTitle: 'Shot ' + n, lieChip: lie + ' \u00b7 ' + toGreen + ' yds out',
            windDesc: windDesc(G.wind, gm), windNote: (LIE[G.lie] || LIE.rough)[1] > 1 ? 'from the ' + lie.toLowerCase().replace('in the ', '').replace('fairway bunker', 'bunker') + ' the ball spreads more' : 'set on the tee',
            noShot: !sh, hasShot: !!sh, resultKicker: 'Shot ' + n,
            scoreChip: sh ? sh.chip : '', lieTitle: sh ? sh.title : '', lieSub: sh ? sh.sub : '', distBig: sh ? sh.big : '', distSmall: sh ? sh.small : '',
            caddie: sh ? sh.caddie : '', numbers: sh ? sh.numbers : '',
            again: function () { self.setState({ shot: null }); self.map.refit(); },
            finishHole: function () { var x = self.state.shot; if (x && x.total) IMG.game.record(x.total); S.live.game = null; },
            hit: function () {
              var X = s.X, layup = Math.hypot(X.x - GREEN.x, X.y - GREEN.y) > 40;
              var draw = function () { var a = gauss() * gm.sg, b = gauss() * gm.sd; return [gm.Lx + gm.vx * a + gm.ux * b, gm.Ly + gm.vy * a + gm.uy * b]; };
              var P = draw(), k = cls(P[0], P[1]), counts = {}, N = 600;
              for (var i = 0; i < N; i++) { var q = draw(), c = cls(q[0], q[1]); if (layup) { if (c === 'fringe') c = 'fairway'; } else if (c === 'fairway' || c === 'rough' || c === 'trees') c = 'short'; counts[c] = (counts[c] || 0) + 1; }
              var nm = layup ? { fairway: 'fairway', rough: 'rough', bunker: 'bunker', trees: 'trees' } : { green: 'green', fringe: 'fringe', bunker: 'bunker', water: 'pond', short: 'short or rough', oob: 'out of bounds' };
              var f = finish(k, P[0], P[1], n), score = label(f.total), aimedPin = Math.hypot(X.x - PIN.x, X.y - PIN.y) < 8;
              var caddie = layup ? (k === 'bunker' ? 'The lay-up found a fairway bunker. Start it a little right of that.' : 'You laid up and left a wedge in, so par needs a wedge close to the hole.')
                : k === 'green' && aimedPin ? 'You went at a pin tucked behind the pond and it paid off. It was the high-risk line, so check the numbers.'
                : k === 'green' ? 'On the green and away from the pond and the front-left bunker. You still have a putt.'
                : k === 'water' ? 'The pond sits behind and left of the green. Aim at the middle and allow for the wind and your shape.'
                : k === 'bunker' ? 'Sand guards the front-left of the green. The middle of the green is the safer miss.'
                : k === 'fringe' ? 'Just off the green. You still have a chip and a putt, and the pond is nowhere near.'
                : k === 'oob' ? 'Out of bounds is 28 yds left of the middle of the hole. That start line left no room.'
                : 'Short of the green. A smooth swing with the right club matters more than a big swing.';
              var three = f.text.indexOf('3 putts') > -1 ? ' The 3-putt cost you a stroke, so speed matters more than line from that far.' : '';
              self.setState({ shot: { total: f.total, x: P[0], y: P[1], chip: score + ' \u00b7 ' + f.total + ' strokes', title: score, sub: f.text, big: String(f.total), small: 'strokes on a par 4',
                caddie: caddie + influence(gm, s.shape) + three, numbers: 'With your X, shape and wind: ' + pct(counts, N, nm) + '.' } });
              self.map.refit();
            }
          });
        }
      };
    }
  });
})(window);
