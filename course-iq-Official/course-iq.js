/* Course IQ – app logic
   Part 1: the simulator (holes, player models, shot simulation, aerial map, photo from the tee, wind dial).
   Part 2: the iPhone-style shell (settings sheet, wind +/- buttons, Lines switch).
   Needs holes.js and physics.js loaded first, and players.json + assets/ next to this file. */

/* ---------- Part 1 ---------- */
{
const $ = id => document.getElementById(id);
const PH = window.IQPhysics, YD = PH.YD, MPH = PH.MPH;
const COURSE = window.IMG.course;
const OUT = [
  ['fairway', 'Fairway', '#58b047'], ['green', 'Green', '#b7ef86'], ['rough', 'Rough', '#8f9b3f'], ['bunker', 'Bunker', '#efdcaa'],
  ['water', 'Water', '#2f7dc0'], ['trees', 'Trees', '#1f4a2a'], ['oob', 'Out of bounds', '#d62839'], ['off', 'Off the map', '#9aa7b8'],
];
const OC = Object.fromEntries(OUT.map(o => [o[0], o[2]]));
$('legend').innerHTML = OUT.map(o => `<span><i style="background:${o[2]}"></i>${o[1]}</span>`).join('') + '<span><i style="background:#fff"></i>Typical shot</span>';

// ---------- clubs & levels ----------
// TrackMan PGA Tour averages (approx.): ball speed mph, launch deg, spin rpm; GW/SW estimated
const CLUBS = [
  ['Driver', 167, 10.9, 2686, 'w'], ['3 Wood', 158, 9.2, 3655, 'w'], ['5 Wood', 152, 9.4, 4350, 'w'], ['Hybrid', 146, 10.2, 4437, 'w'],
  ['4 Iron', 137, 11.0, 4836, 'i'], ['5 Iron', 132, 12.1, 5361, 'i'], ['6 Iron', 127, 14.1, 6231, 'i'], ['7 Iron', 120, 16.3, 7097, 'i'],
  ['8 Iron', 115, 18.1, 7998, 'i'], ['9 Iron', 109, 20.4, 8647, 'i'], ['PW', 102, 24.2, 9304, 'i'], ['GW', 95, 27, 9800, 'i'], ['SW', 87, 30, 10200, 'i'],
].map(([n, s, l, sp, t], i) => ({ n, s, l, sp, t, i }));
const LEVELS = {
  tour: { n: 'Tour pro', f: 1.0, path: 1.2, ftp: 1.0, spd: 0.012, spn: 0.07, la: 0.8 },
  college: { n: 'College player', f: 0.95, path: 1.8, ftp: 1.5, spd: 0.02, spn: 0.09, la: 1.0 },
  hs: { n: 'High school player', f: 0.88, path: 2.5, ftp: 2.2, spd: 0.03, spn: 0.11, la: 1.3 },
  beg: { n: 'Beginner', f: 0.74, path: 4.0, ftp: 3.5, spd: 0.06, spn: 0.15, la: 2.2 },
};
const axisK = c => c.n === 'Driver' ? 2.5 : c.t === 'w' ? 2.1 : c.i <= 5 ? 1.8 : c.i <= 9 ? 1.5 : 1.1;
const faceShare = c => c.n === 'Driver' ? 0.85 : c.t === 'w' ? 0.8 : c.i <= 10 ? 0.75 : 0.7;
let PLAYERS = [];

// ---------- state ----------
const S = { view: 'map', n: '10', hole: 6, tee: 'white', who: 'hs', club: 0, shape: 'straight', height: 'normal', ground: 'normal', wdir: 90, wmph: 12, ball: null, aim: null, mode: 'aim', seed: 1, zoom: 1, pan: [0, 0], shapes: true };

// ---------- hole geometry ----------
let H, img = new Image(), ypp = 1;
const seglen = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
function setupHole() {
  H = COURSE.holes.find(h => h.n === S.hole) || COURSE.holes[0];
  let px = 0; for (let i = 1; i < H.line.length; i++) px += seglen(H.line[i - 1], H.line[i]);
  ypp = H.lineYds.reduce((a, b) => a + b, 0) / px;
  img = new Image(); img.onload = draw; img.src = H.img;
}
function holeYpp(h) { let px = 0; for (let i = 1; i < h.line.length; i++) px += seglen(h.line[i - 1], h.line[i]); return h.lineYds.reduce((a, b) => a + b, 0) / px; }
function teePointOf(h, yp, t) {
  // walk back from the green along the line by the card yardage
  let left = h.tees[t] / yp, pts = h.line;
  for (let i = pts.length - 1; i > 0; i--) {
    const a = pts[i], b = pts[i - 1], L = seglen(a, b);
    if (left <= L || i === 1) { const f = left / L; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; }
    left -= L;
  }
  return pts[0];
}
const teePoint = t => teePointOf(H, ypp, t);
function greenPt() { return [H.green[0], H.green[1]]; }
function inPoly(p, poly) { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
const inEll = (p, e) => ((p[0] - e[0]) / e[2]) ** 2 + ((p[1] - e[1]) / e[3]) ** 2 <= 1;
const inShape = (p, s) => Array.isArray(s[0]) ? inPoly(p, s) : inEll(p, s);
function classifyH(h, p) {
  if (p[0] < 0 || p[1] < 0 || p[0] > h.w || p[1] > h.h) return 'off';
  if ((h.oob || []).some(s => inPoly(p, s))) return 'oob';
  if ((h.water || []).some(s => inPoly(p, s))) return 'water';
  if (inEll(p, h.green)) return 'green';
  if ((h.bunkers || []).some(s => inShape(p, s))) return 'bunker';
  if ((h.fairway || []).some(s => inPoly(p, s))) return 'fairway';
  if ((h.trees || []).some(s => inPoly(p, s))) return 'trees';
  return 'rough';
}
const classify = p => classifyH(H, p);

// ---------- shot model ----------
const rnd = seed => { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; };
const gauss = r => { let u = 0, v = 0; while (u === 0) u = r(); v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
const curPlayer = () => S.who.startsWith('p') ? PLAYERS[+S.who.slice(1)] : null;
const launchCache = new Map();
function lfc(speed, spin, carry) { const k = speed.toFixed(1) + '|' + spin.toFixed(0) + '|' + carry.toFixed(1); if (!launchCache.has(k)) launchCache.set(k, Math.max(5, Math.min(30, PH.launchForCarry(speed, spin, carry)))); return launchCache.get(k); }
function model(ci) {
  const c = CLUBS[ci], p = curPlayer();
  let m;
  if (!p) {
    const L = LEVELS[S.who];
    m = { speed: c.s * L.f, launch: c.l + (1 - L.f) * 4, spin: c.sp * (0.8 + 0.2 * L.f), path: 0, ftp: 0,
      sd: { speed: L.spd, spin: L.spn, la: L.la, path: L.path * (c.t === 'w' ? 1.2 : 1), ftp: L.ftp * (c.t === 'w' ? 1.15 : 1) } };
  } else {
    const useDrv = c.t === 'w' ? (p.drv || p.ap) : (p.ap || p.drv), isDrv = useDrv === p.drv;
    const ref = isDrv ? CLUBS[0] : CLUBS[7];
    const d = useDrv, f = d.bs / ref.s;
    const okSpin = d.spin && d.spin > (isDrv ? 1200 : 2500) && d.spin < (isDrv ? 6500 : 11000);
    const spin0 = okSpin ? d.spin : ref.sp * (0.85 + 0.15 * f);
    const la0 = d.carry && d.carry > 40 ? lfc(d.bs, spin0, d.carry) : ref.l;
    const sdv = (r, n, cap) => Math.min(cap, Math.max(n, (r || 0) / 3));
    m = { speed: c.s * f, launch: c.l + (la0 - ref.l) * (c === ref ? 1 : 0.6), spin: c.sp * (spin0 / ref.sp), path: d.path || 0, ftp: d.ftp || 0,
      sd: { speed: sdv(d.bsR, 1.5, 7) / d.bs, spin: Math.min(0.2, sdv(d.spinR, 150, 1500) / spin0), la: 1.2, path: sdv(d.pathR, 0.8, 4), ftp: sdv(d.ftpR, 0.7, 4) } };
    if (c === ref) { m.speed = d.bs; m.spin = spin0; m.launch = la0; }
  }
  if (S.height === 'low') { m.launch -= 3; m.spin *= 0.85; }
  if (S.height === 'high') { m.launch += 3; m.spin *= 1.12; }
  return m;
}
// local frame for a shot from the ball toward the aim point (pixels): u = forward, r = right
function frame() { const dx = S.aim[0] - S.ball[0], dy = S.aim[1] - S.ball[1], L = Math.hypot(dx, dy) || 1; return { u: [dx / L, dy / L], r: [-dy / L, dx / L] }; }
function windLocal(F) { const t = S.wdir * Math.PI / 180, b = [-Math.sin(t), Math.cos(t)], sp = S.wmph * MPH; return [sp * (b[0] * F.r[0] + b[1] * F.r[1]), sp * (b[0] * F.u[0] + b[1] * F.u[1])]; }
const toPx = (F, x, z) => [S.ball[0] + (F.u[0] * z + F.r[0] * x) / YD / ypp, S.ball[1] + (F.u[1] * z + F.r[1] * x) / YD / ypp];
// mean start direction and spin axis for the chosen shape
function meanShot(m, c) {
  const k = axisK(c), sh = faceShare(c);
  let path = m.path, ftp = m.ftp;
  if (S.shape !== 'natural') {
    ftp = ({ draw2: -6, draw: -3, straight: 0, fade: 3, fade2: 6 })[S.shape] ?? 0;
    path = -sh * ftp;
    if (ftp) { // start it so the calm shot finishes on the aim line
      for (let i = 0; i < 2; i++) { const r = PH.fly({ speed: m.speed, launch: m.launch, spin: m.spin, dir: path + sh * ftp, axis: k * ftp }); path -= Math.atan2(r.x, r.z) * 180 / Math.PI; }
    }
  }
  return { path, ftp, k, sh };
}
const firm = () => ({ soft: 0.55, normal: 1, firm: 1.5 })[S.ground];
const ROLLF = { fairway: 1, green: 0.75, rough: 0.35, trees: 0.2, bunker: 0, water: 0, oob: 0, off: 0.3 };
function finish(F, land, spin) {
  const lp = toPx(F, land.x, land.z), ls = classify(lp);
  if (ls === 'water' || ls === 'oob' || ls === 'bunker') return { p: lp, land: lp, out: ls, total: land.z };
  const R = PH.roll(land, spin, firm()) * ROLLF[ls];
  const dx = land.vx / land.vh, dz = land.vz / land.vh;
  let x = land.x, z = land.z, out = ls, p = lp;
  for (let s = 0; s < R; s += 0.8) {
    x += dx * Math.min(0.8, R - s); z += dz * Math.min(0.8, R - s);
    p = toPx(F, x, z); out = classify(p);
    if (out === 'water' || out === 'oob' || out === 'bunker') break;
  }
  return { p, land: lp, out, total: Math.hypot(x, z) };
}

let RES = null;
// Forecast for the typical shot, in the shot's own frame (target straight ahead): start line, shape curve, wind push, height comparison and the aim that allows for the wind.
function forecast(m, ms, W) {
  const typ = { speed: m.speed, launch: m.launch, spin: m.spin, dir: ms.path + ms.sh * ms.ftp, axis: ms.k * ms.ftp };
  const tc = PH.fly(typ, [0, 0]), tw = PH.fly(typ, W);
  const startLat = Math.tan(typ.dir * Math.PI / 180) * tc.z, curve = tc.x - startLat;
  let d = typ.dir;
  for (let i = 0; i < 3; i++) { const r = PH.fly(Object.assign({}, typ, { dir: d }), W); d -= Math.atan2(r.x, r.z) * 180 / Math.PI; }
  const comp = d - typ.dir;
  const keep = S.height, heights = {};
  for (const h of ['low', 'normal', 'high']) { S.height = h; const m2 = model(S.club), t2 = Object.assign({}, typ, { speed: m2.speed, launch: m2.launch, spin: m2.spin }); heights[h] = (PH.fly(t2, W).x - PH.fly(t2, [0, 0]).x) / YD; }
  S.height = keep;
  return { startLat: startLat / YD, curve: curve / YD, windX: (tw.x - tc.x) / YD, windZ: (tw.z - tc.z) / YD, landX: tw.x / YD, carry: tw.z / YD, comp, compYds: Math.tan(comp * Math.PI / 180) * tw.z / YD, heights, dir: typ.dir };
}
function simulate() {
  if (!S.ball || !S.aim) return;
  const c = CLUBS[S.club], m = model(S.club), ms = meanShot(m, c), F = frame(), W = windLocal(F);
  const r = rnd(S.seed * 7919 + 17), shots = [], counts = {};
  let sc = 0, st = 0;
  const N = +S.n;
  for (let i = 0; i < N; i++) {
    const path = ms.path + gauss(r) * m.sd.path, ftp = ms.ftp + gauss(r) * m.sd.ftp;
    const sp = Math.max(1500, m.spin * (1 + gauss(r) * m.sd.spin));
    const shot = { speed: m.speed * (1 + gauss(r) * m.sd.speed), launch: m.launch + gauss(r) * m.sd.la, spin: sp, dir: path + ms.sh * ftp, axis: ms.k * ftp };
    const land = PH.fly(shot, W), f = finish(F, land, sp);
    shots.push(f); counts[f.out] = (counts[f.out] || 0) + 1; sc += land.z; st += f.total;
  }
  const typ = { speed: m.speed, launch: m.launch, spin: m.spin, dir: ms.path + ms.sh * ms.ftp, axis: ms.k * ms.ftp };
  const tw = PH.fly(typ, W, true), tc = PH.fly(typ, [0, 0], true);
  RES = { shots, counts, carry: sc / N / YD, total: st / N / YD, tw, tc, F, twEnd: finish(F, tw, m.spin), ms, m, fc: forecast(m, ms, W) };
  draw(); results();
}

// ---------- drawing ----------
const cv = $('cv'), ctx = cv.getContext('2d');
if (!CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h) { this.rect(x, y, w, h); };
let VIEW = { s: 1, ox: 0, oy: 0 };
function fitView() {
  const W = cv.clientWidth, Hh = cv.clientHeight;
  const s0 = Math.min(W / H.w, Hh / H.h) * 0.98, s = s0 * S.zoom;
  VIEW = { s, ox: (W - H.w * s) / 2 + S.pan[0], oy: (Hh - H.h * s) / 2 + S.pan[1] };
}
const P2C = p => [VIEW.ox + p[0] * VIEW.s, VIEW.oy + p[1] * VIEW.s];
const C2P = (x, y) => [(x - VIEW.ox) / VIEW.s, (y - VIEW.oy) / VIEW.s];
function pathPoly(poly) { ctx.beginPath(); poly.forEach((p, i) => { const q = P2C(p); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.closePath(); }
function pathShape(s) { if (Array.isArray(s[0])) pathPoly(s); else { const c = P2C(s); ctx.beginPath(); ctx.ellipse(c[0], c[1], s[2] * VIEW.s, s[3] * VIEW.s, 0, 0, Math.PI * 2); } }
function draw() {
  if (!H) return;
  const dpr = Math.min(devicePixelRatio || 1, 2), W = cv.clientWidth, Hh = cv.clientHeight;
  if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(Hh * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(Hh * dpr); }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, Hh);
  fitView();
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, Hh);
  if (img.complete && img.naturalWidth) { ctx.imageSmoothingQuality = 'high'; ctx.drawImage(img, VIEW.ox, VIEW.oy, H.w * VIEW.s, H.h * VIEW.s); }
  if (S.shapes) {
    const lay = (list, fill, stroke) => (list || []).forEach(s => { pathShape(s); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); });
    lay(H.oob, 'rgba(214,40,57,.16)', 'rgba(214,40,57,.8)');
    lay(H.trees, 'rgba(20,60,30,.18)', 'rgba(20,60,30,.45)');
    lay(H.fairway, 'rgba(120,200,90,.16)', 'rgba(255,255,255,.55)');
    lay(H.water, 'rgba(47,125,192,.25)', 'rgba(47,125,192,.8)');
    lay(H.bunkers, 'rgba(255,240,200,.35)', 'rgba(255,255,255,.8)');
    lay([H.green], 'rgba(190,240,140,.25)', 'rgba(255,255,255,.9)');
  }
  // other tees
  COURSE.tees.forEach(t => { const q = P2C(teePoint(t)); ctx.beginPath(); ctx.arc(q[0], q[1], 4, 0, 7); ctx.fillStyle = COURSE.teeColors[t]; ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 1; ctx.stroke(); });
  // pin
  const g = P2C(greenPt()); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(g[0], g[1]); ctx.lineTo(g[0], g[1] - 22); ctx.stroke();
  ctx.fillStyle = '#d62839'; ctx.beginPath(); ctx.moveTo(g[0], g[1] - 22); ctx.lineTo(g[0] + 12, g[1] - 18); ctx.lineTo(g[0], g[1] - 14); ctx.fill();
  if (!S.ball) return;
  const b = P2C(S.ball), a = P2C(S.aim);
  // aim line
  ctx.setLineDash([6, 6]); ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.lineTo(a[0], a[1]); ctx.stroke(); ctx.setLineDash([]);
  if (RES && !RES.photo) {
    // landing cloud
    const dr = RES.shots.length <= 10 ? 5.5 : RES.shots.length <= 25 ? 4.5 : 3.6;
    RES.shots.forEach(s => { const q = P2C(s.p); ctx.beginPath(); ctx.arc(q[0], q[1], dr, 0, 7); ctx.fillStyle = OC[s.out]; ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.lineWidth = 0.8; ctx.stroke(); });
    // calm and windy typical flights (top view)
    const line = (path, style, w, dash) => { ctx.setLineDash(dash || []); ctx.strokeStyle = style; ctx.lineWidth = w; ctx.beginPath(); path.forEach((p, i) => { const q = P2C(toPx(RES.F, p[0], p[2])); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.stroke(); ctx.setLineDash([]); };
    line(RES.tc.path, 'rgba(0,45,91,.75)', 2, [5, 5]);
    line(RES.tw.path, 'rgba(0,45,91,.55)', 5);
    line(RES.tw.path, '#ffffff', 2.6);
    const e = P2C(RES.twEnd.land); ctx.beginPath(); ctx.arc(e[0], e[1], 6, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = '#002d5b'; ctx.lineWidth = 2; ctx.stroke();
    const f = P2C(RES.twEnd.p); ctx.beginPath(); ctx.moveTo(e[0], e[1]); ctx.lineTo(f[0], f[1]); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
  }
  // aim marker: the app's red X
  ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a[0] - 8, a[1] - 8); ctx.lineTo(a[0] + 8, a[1] + 8); ctx.moveTo(a[0] + 8, a[1] - 8); ctx.lineTo(a[0] - 8, a[1] + 8);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 7; ctx.stroke(); ctx.strokeStyle = '#c83a3a'; ctx.lineWidth = 3.5; ctx.stroke(); ctx.lineCap = 'butt';
  // ball
  ctx.beginPath(); ctx.arc(b[0], b[1], 6, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = '#002d5b'; ctx.lineWidth = 2; ctx.stroke();
  // yardage tag at aim
  const yd = Math.round(seglen(S.ball, S.aim) * ypp);
  const label = yd + ' yds to target'; ctx.font = '700 15px "Barlow Condensed", Archivo, sans-serif';
  const tw = ctx.measureText(label).width + 14, lx = Math.min(W - tw - 4, a[0] + 16), ly = Math.max(4, a[1] - 30);
  ctx.fillStyle = 'rgba(0,45,91,.9)'; ctx.beginPath(); ctx.roundRect(lx, ly, tw, 22, 6); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillText(label, lx + 7, ly + 16);
}

// ---------- results panel ----------
const shapeWord = (dir, axis) => { const st = Math.abs(dir) < 1 ? 'starts on line' : `starts ${Math.abs(dir).toFixed(0)}° ${dir < 0 ? 'left' : 'right'}`; const cu = Math.abs(axis) < 1.5 ? 'flies straight' : axis < 0 ? 'curves left' : 'curves right'; return st + ', ' + cu; };
function results() {
  const R = RES, n = R.shots.length, pct = k => Math.round((R.counts[k] || 0) / n * 100);
  const order = OUT.filter(o => R.counts[o[0]]).sort((x, y) => (R.counts[y[0]] || 0) - (R.counts[x[0]] || 0));
  const top = order[0];
  const danger = ['water', 'oob'].filter(k => pct(k) >= 5).map(k => `${pct(k)}% ${k === 'oob' ? 'out of bounds' : 'in the water'}`);
  $('head').textContent = `${pct(top[0])}% ${top[1].toLowerCase()}${danger.length && top[0] !== 'water' && top[0] !== 'oob' ? ' · ' + danger.join(' · ') : ''}`;
  const dx = (R.tw.x - R.tc.x) / YD, dz = (R.tw.z - R.tc.z) / YD;
  const windTxt = S.wmph === 0 ? 'No wind today.' : `Wind moves the typical shot ${Math.abs(dx).toFixed(0)} yds ${dx < 0 ? 'left' : 'right'} and ${Math.abs(dz).toFixed(0)} yds ${dz < 0 ? 'shorter' : 'longer'}.`;
  $('sub').textContent = `${CLUBS[S.club].n}, ${shapeWord(R.ms.path + R.ms.sh * R.ms.ftp, R.ms.k * R.ms.ftp)}. ${windTxt}`;
  $('bars').innerHTML = OUT.filter(o => R.counts[o[0]]).map(o => `<div class="bar"><span>${o[1]}</span><div class="t"><div style="width:${pct(o[0])}%;background:${o[2]}"></div></div><b>${pct(o[0])}%</b></div>`).join('');
  $('rh').textContent = `RESULT · ${n} SHOTS`; $('again').textContent = `Hit ${n} new shots`;
  $('sAim').textContent = Math.round(seglen(S.ball, S.aim) * ypp);
  $('sCarry').textContent = Math.round(R.carry);
  $('sTotal').textContent = Math.round(R.total);
  side(); fcUI();
  try { window.claude?.hot?.snapshot?.(() => ({ n: S.n, hole: S.hole, tee: S.tee, who: S.who, club: S.club, shape: S.shape, height: S.height, ground: S.ground, wdir: S.wdir, wmph: S.wmph, ball: S.ball, aim: S.aim })); } catch (e) {}
}
function fcUI() {
  setTimeout(() => { if (S.view === 'map') $('fcgo').textContent = 'Tap for the forecast'; }, 0);
  const f = RES && RES.fc; if (!f) return;
  const lr = v => `${Math.abs(v).toFixed(0)} yds ${v < 0 ? 'left' : 'right'}`;
  const shapeName = ({ draw2: 'Big draw', draw: 'Draw', straight: 'Straight shot', fade: 'Fade', fade2: 'Big fade', natural: 'Their own shape' })[S.shape];
  const F = S.view === 'photo' ? pFrame() : frame(), w = S.view === 'photo' ? pWind(F) : windLocal(F), sp = S.wmph * MPH || 1;
  const wdesc = S.wmph === 0 ? 'No wind' : `${S.wmph} mph ${Math.abs(w[0]) / sp > 0.38 ? (w[0] > 0 ? 'off the left' : 'off the right') : ''}${Math.abs(w[0]) / sp > 0.38 && Math.abs(w[1]) / sp > 0.38 ? ', ' : ''}${Math.abs(w[1]) / sp > 0.38 ? (w[1] < 0 ? 'into you' : 'behind you') : ''}`;
  const rows = [
    ['Start line', Math.abs(f.startLat) < 2 ? 'Starts at your target' : `Starts ${lr(f.startLat)} of your target`],
    [shapeName, Math.abs(f.curve) < 2 ? 'Barely curves' : `Curves ${lr(f.curve)}`],
    ['Wind · ' + wdesc, S.wmph === 0 ? 'No effect' : `Pushes it ${lr(f.windX)}, ${Math.abs(f.windZ).toFixed(0)} yds ${f.windZ < 0 ? 'shorter' : 'longer'}`],
    ['Lands', `${Math.round(f.carry)} yds carry, ${Math.abs(f.landX) < 2 ? 'on your target line' : lr(f.landX) + ' of your target'}`],
  ];
  $('fcrows').innerHTML = rows.map(([a, b], i) => `<div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);gap:10px;padding-bottom:8px;${i < rows.length - 1 ? 'border-bottom:1px solid var(--line)' : ''}"><span class="note" style="font-size:13px">${a}</span><b style="font-size:14px">${b}</b></div>`).join('');
  $('fcgo').textContent = Math.abs(f.landX) < 2 ? 'Play it right at your target.' : `Allow for it: play it ${lr(-f.landX)} of your target.`;
  const mx = Math.max(5, ...Object.values(f.heights).map(Math.abs));
  $('fch').innerHTML = ['low', 'normal', 'high'].map(h => { const v = f.heights[h]; return `<div class="bar"><span>${h === 'low' ? 'Low' : h === 'high' ? 'High' : 'Normal'}${S.height === h ? ' ·' : ''}</span><div class="t"><div style="width:${Math.abs(v) / mx * 100}%;background:${S.height === h ? 'var(--hit)' : '#8fa3bf'}"></div></div><b>${Math.abs(v).toFixed(0)}</b></div>`; }).join('') + `<div class="note">Yards the wind moves the ball sideways at each height${S.wmph ? '' : ' (no wind set)'}.</div>`;
}
function side() {
  const svg = $('side'), W = svg.clientWidth || 320, Hh = 120, pad = 22;
  const all = RES.tw.path.concat(RES.tc.path), mx = Math.max(...all.map(p => p[2])) / YD, my = Math.max(...all.map(p => p[1])) / YD;
  const sx = (W - pad * 2) / (mx * 1.05), sy = (Hh - pad * 1.6) / Math.max(10, my * 1.15), sc = Math.min(sx, sy * 3);
  const pts = p => p.map(q => `${(pad + q[2] / YD * sx).toFixed(1)},${(Hh - pad + 2 - q[1] / YD * sy).toFixed(1)}`).join(' ');
  const ink = getComputedStyle(document.body).color, soft = getComputedStyle($('sub')).color;
  svg.setAttribute('viewBox', `0 0 ${W} ${Hh}`);
  const ticks = [50, 100, 150, 200, 250, 300].filter(t => t < mx).map(t => `<text x="${pad + t * sx}" y="${Hh - 4}" font-size="11" fill="${soft}" text-anchor="middle">${t}</text>`).join('');
  svg.innerHTML = `<line x1="${pad}" y1="${Hh - pad + 2}" x2="${W - 6}" y2="${Hh - pad + 2}" stroke="${soft}" stroke-width="1"/>${ticks}
   <polyline points="${pts(RES.tc.path)}" fill="none" stroke="${soft}" stroke-width="2" stroke-dasharray="5 4"/>
   <polyline points="${pts(RES.tw.path)}" fill="none" stroke="${ink}" stroke-width="3"/>
   <text x="${W - 6}" y="12" font-size="12" fill="${soft}" text-anchor="end">Peak ${Math.round(RES.tw.apex / YD)} yds high · lands at ${Math.round(RES.tw.landAngle)}°</text>`;
}

// ---------- controls ----------
function seg(id, items, key) {
  const el = $(id);
  el.innerHTML = items.map(([v, t]) => `<button data-v="${v}" aria-pressed="${S[key] === v}">${t}</button>`).join('');
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; S[key] = b.dataset.v; [...el.children].forEach(c => c.setAttribute('aria-pressed', c === b)); if (key === 'shape') shapeNote(); run(); };
}
function shapeNote() {}
function sel(id, items, key) {
  const el = $(id);
  el.innerHTML = items.map(([v, t]) => `<option value="${v}">${t}</option>`).join('');
  el.value = S[key];
  el.onchange = () => { S[key] = el.value; run(); };
}
function fillShape() {
  const items = [['draw2', 'Big draw (curves left a lot)'], ['draw', 'Draw (curves left)'], ['straight', 'Straight'], ['fade', 'Fade (curves right)'], ['fade2', 'Big fade (curves right a lot)']];
  if (curPlayer()) items.unshift(['natural', 'Their own pattern (from TrackMan)']);
  if (!curPlayer() && S.shape === 'natural') S.shape = 'straight';
  sel('shape', items, 'shape');
}
function calmCarry(ci) { const m = model(ci); return PH.fly({ speed: m.speed, launch: m.launch, spin: m.spin, dir: 0, axis: 0 }).z / YD; }
function fillClubs() {
  $('club').innerHTML = CLUBS.map((c, i) => `<option value="${i}">${c.n} · ${Math.round(calmCarry(i))} yds carry</option>`).join('');
  $('club').value = S.club;
}
function autoClub(dist) {
  let best = 0, bd = 1e9;
  CLUBS.forEach((c, i) => { const d = Math.abs(calmCarry(i) - dist); if (d < bd) { bd = d; best = i; } });
  S.club = best; $('club').value = best;
}
function playerNote() {
  const p = curPlayer(), el = $('pnote');
  if (!p) { el.textContent = 'Generic ' + LEVELS[S.who].n.toLowerCase() + ': straight on average, with typical misses for that level.'; return; }
  const t = (d, lab) => d ? `${lab}: ${Math.round(d.bs)} mph, ${Math.round(d.carry)} carry, path ${d.path > 0 ? '+' : ''}${(d.path ?? 0).toFixed(1)}°, face-to-path ${d.ftp > 0 ? '+' : ''}${(d.ftp ?? 0).toFixed(1)}° (${d.d})` : '';
  el.textContent = [t(p.drv, 'Driver'), t(p.ap, 'Approach test')].filter(Boolean).join(' · ');
}
function onWho() { playerNote(); fillShape(); if (curPlayer() && S.shape === 'straight') { S.shape = 'natural'; fillShape(); } launchCache.clear(); fillClubs(); autoClub(S.view === 'photo' && PS.flag ? pDistM() / YD : seglen(S.ball, S.aim) * ypp); run(); }
function setHole(n, keep) {
  S.hole = n; setupHole();
  [...$('holes').children].forEach(b => b.setAttribute('aria-pressed', +b.dataset.h === n));
  if (!keep) { S.zoom = 1; S.pan = [0, 0]; resetBall(); }
}
function resetBall() {
  S.ball = teePoint(S.tee);
  const dg = seglen(S.ball, greenPt()) * ypp;
  autoClub(Math.min(dg, calmCarry(0)));
  if (dg <= calmCarry(S.club) + 15) S.aim = greenPt(); else aimAlong(calmCarry(S.club));
  run();
}
function aimAlong(yds) {
  // a point on the hole's line, that many yards from the ball
  const pts = H.line, b = S.ball; let best = pts[pts.length - 1], bd = 1e9;
  for (let i = 1; i < pts.length; i++) for (let k = 0; k <= 60; k++) {
    const t = k / 60, p = [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t];
    const d = Math.abs(seglen(b, p) * ypp - yds); if (d < bd && p[1] < b[1] + 5) { bd = d; best = p; }
  }
  S.aim = best;
}
let pend = 0;
function run() { cancelAnimationFrame(pend); pend = requestAnimationFrame(() => S.view === 'photo' ? simPhoto() : simulate()); }

// wind dial
function dial() {
  // S.wdir is where the wind comes FROM; the arrow points where it blows TO
  const g = (S.wdir + 180) * Math.PI / 180, dx = Math.sin(g), dy = -Math.cos(g), px = -dy, py = dx, c = 60;
  const tx = c - dx * 32, ty = c - dy * 32, hx = c + dx * 33, hy = c + dy * 33, bx = c + dx * 16, by = c + dy * 16;
  const ink = getComputedStyle(document.body).color, blue = '#0072ce';
  $('dial').innerHTML = `<circle cx="60" cy="60" r="54" fill="none" stroke="${ink}" stroke-opacity=".18" stroke-width="6"/>
   <path d="M60 2 l-5 8 h10 z" fill="${ink}" opacity=".45"/><text x="60" y="22" text-anchor="middle" font-size="8.5" font-weight="700" fill="${ink}" opacity=".55">${S.view === 'photo' ? 'AHEAD' : 'GREEN'}</text>
   <line x1="${tx}" y1="${ty}" x2="${bx}" y2="${by}" stroke="${blue}" stroke-width="7" stroke-linecap="round" opacity="${S.wmph ? 1 : .3}"/>
   <polygon points="${hx},${hy} ${bx + px * 13},${by + py * 13} ${bx - px * 13},${by - py * 13}" fill="${blue}" stroke="${blue}" stroke-width="2" stroke-linejoin="round" opacity="${S.wmph ? 1 : .3}"/>`;
  $('dial').setAttribute('aria-valuenow', S.wdir);
  $('wv').textContent = S.wmph;
  // describe relative to the current shot
  if (S.ball && S.aim) {
    const F = S.view === 'photo' ? pFrame() : frame(), w = S.view === 'photo' ? pWind(F) : windLocal(F), cross = w[0], along = w[1], sp = S.wmph * MPH || 1;
    const parts = [];
    if (Math.abs(along) / sp > 0.38) parts.push(along < 0 ? 'into your face' : 'helping (behind you)');
    if (Math.abs(cross) / sp > 0.38) parts.push(cross > 0 ? 'blowing left to right' : 'blowing right to left');
    $('wtext').textContent = S.wmph === 0 ? 'Calm' : 'For this shot: ' + parts.join(', ');
  }
}
function dialFrom(e) { const r = $('dial').getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2; S.wdir = Math.round((Math.atan2(x, -y) * 180 / Math.PI + 180 + 360) % 360); dial(); run(); }
let dialDrag = false;
$('dial').addEventListener('pointerdown', e => { dialDrag = true; $('dial').setPointerCapture(e.pointerId); dialFrom(e); });
$('dial').addEventListener('pointermove', e => dialDrag && dialFrom(e));
$('dial').addEventListener('pointerup', () => dialDrag = false);
$('dial').addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') S.wdir = (S.wdir + 345) % 360; else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') S.wdir = (S.wdir + 15) % 360; else return; e.preventDefault(); dial(); run(); });
$('wmph').addEventListener('input', e => { S.wmph = +e.target.value; dial(); run(); });

// map input: tap to aim / move ball, drag to pan when zoomed
let down = null;
cv.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, pan: S.pan.slice(), moved: false }; cv.setPointerCapture(e.pointerId); });
cv.addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - down.x, dy = e.clientY - down.y; if (Math.hypot(dx, dy) > 8 && S.zoom > 1) { down.moved = true; S.pan = [down.pan[0] + dx, down.pan[1] + dy]; draw(); } });
cv.addEventListener('pointerup', e => {
  if (!down) return; const was = down; down = null; if (was.moved) return;
  const r = cv.getBoundingClientRect(), p = C2P(e.clientX - r.left, e.clientY - r.top);
  if (p[0] < 0 || p[1] < 0 || p[0] > H.w || p[1] > H.h) return;
  if (S.mode === 'aim') { S.aim = p; autoClubKeep(); }
  else { S.ball = p; const dg = seglen(p, greenPt()) * ypp; autoClub(Math.min(dg, calmCarry(0))); S.aim = dg < calmCarry(0) + 10 ? greenPt() : (aimAlong(calmCarry(S.club)), S.aim); setMode('aim'); }
  dial(); run();
});
function autoClubKeep() {}
function setMode(m) { S.mode = m; $('mAim').setAttribute('aria-pressed', m === 'aim'); $('mBall').setAttribute('aria-pressed', m === 'ball'); }
$('mAim').onclick = () => setMode('aim'); $('mBall').onclick = () => setMode('ball');
$('zin').onclick = () => { zoomTo(Math.min(3, S.zoom * 1.5)); };
$('zout').onclick = () => { zoomTo(Math.max(1, S.zoom / 1.5)); };
function zoomTo(z) {
  // keep the point between ball and aim in the middle
  S.zoom = z; S.pan = [0, 0]; fitView();
  if (z > 1 && S.ball) { const m = P2C([(S.ball[0] + S.aim[0]) / 2, (S.ball[1] + S.aim[1]) / 2]); S.pan = [cv.clientWidth / 2 - m[0], cv.clientHeight / 2 - m[1]]; }
  draw();
}
$('shapes').onchange = e => { S.shapes = e.target.checked; draw(); };
$('club').onchange = e => { S.club = +e.target.value; run(); };
$('player').onchange = e => { S.who = e.target.value; onWho(); };
$('tee').onchange = e => { S.tee = e.target.value; resetBall(); };
$('again').onclick = () => { S.seed++; run(); };
addEventListener('resize', () => { if (S.view === 'photo') { pSizeStage(); pDraw(); if (RES && RES.photo) pTop(); } else draw(); if (RES) side(); });
new MutationObserver(() => { dial(); if (RES) side(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

// ---------- photo from the tee ----------
// Camera model: principal point in the middle of the photo, flat ground.
// Ground point at distance Z ahead and X right projects to x = cx + f·X/Z, y = yh + f·(h − Y)/Z.
// The horizon yh: worked out from the flag when one is set; otherwise the middle of the photo (phone held level), nudged by the slider.
const PS = { img: null, W: 0, H: 0, f: 0, flag: null, aim: null, tap: 'aim', h: 1.5, off: 1.0, bx: 0, sample: false, hz: 0, yhFix: null, link: null, yaw: 0, outlines: true };
const pc = $('pc'), pctx = pc.getContext('2d');
let PV = { s: 1, ox: 0, oy: 0 };
function pFocal() { const lens = +$('plens').value || 1; return Math.max(PS.W, PS.H) * 0.722 * lens; }
function pDistM() { return Math.max(20, +$('pdist').value || 150) * YD; }
function pHorizon() {
  if (!PS.flag) return (PS.yhFix != null ? PS.yhFix : PS.H * 0.5) + PS.hz * PS.H;
  const f = PS.f, cx = PS.W / 2, th = Math.atan2(PS.flag[0] - cx, f), R = pDistM() + PS.off, Zf = R * Math.cos(th);
  return PS.flag[1] - f * PS.h / Zf;
}
function pFlagCam() { const th = Math.atan2(PS.flag[0] - PS.W / 2, PS.f), R = pDistM() + PS.off; return [R * Math.sin(th), R * Math.cos(th)]; }
function pProj(X, Y, Z) { if (Z < 0.4) return null; return [PS.W / 2 + PS.f * X / Z, pHorizon() + PS.f * (PS.h - Y) / Z]; }
// a tapped point on the ground → camera ground coords (null if it's at or above the horizon)
function pGround(pt) { const yh = pHorizon(); if (pt[1] <= yh + 1) return null; const Z = PS.f * PS.h / (pt[1] - yh); return [(pt[0] - PS.W / 2) * Z / PS.f, Z]; }
function pAimAngle() {
  if (PS.aim) { const g = pGround(PS.aim); return g ? Math.atan2(g[0] - PS.bx, g[1] - PS.off) : Math.atan2(PS.aim[0] - PS.W / 2, PS.f); }
  if (PS.flag) { const fc = pFlagCam(); return Math.atan2(fc[0] - PS.bx, fc[1] - PS.off); }
  return PS.link ? -PS.yaw * Math.PI / 180 : 0; // straight down the hole's line, or straight ahead
}
function pAimYds() { if (PS.aim) { const g = pGround(PS.aim); return g ? Math.hypot(g[0] - PS.bx, g[1] - PS.off) / YD : null; } return PS.flag ? pDistM() / YD : null; }
function pFrame() { const a = pAimAngle(); return { a, u: [Math.sin(a), Math.cos(a)], r: [Math.cos(a), -Math.sin(a)] }; }
const pCam = (F, x, z) => [PS.bx + F.r[0] * x + F.u[0] * z, PS.off + F.r[1] * x + F.u[1] * z];
function pWind(F) { const t = S.wdir * Math.PI / 180, b = [-Math.sin(t), -Math.cos(t)], sp = S.wmph * MPH; return [sp * (b[0] * F.r[0] + b[1] * F.r[1]), sp * (b[0] * F.u[0] + b[1] * F.u[1])]; }

// linking the photo to a traced hole: the camera stands just behind the ball on that tee, facing down the hole's line (turned by the Turn slider)
function pLinkGeo() {
  if (!PS.link) return null;
  const h = COURSE.holes.find(x => x.n === PS.link.n); if (!h) return null;
  const yp = holeYpp(h), T = teePointOf(h, yp, PS.link.tee), tgt = h.line.length > 2 ? h.line[1] : [h.green[0], h.green[1]];
  let fx = tgt[0] - T[0], fy = tgt[1] - T[1]; const L = Math.hypot(fx, fy) || 1; fx /= L; fy /= L;
  const a = PS.yaw * Math.PI / 180, c = Math.cos(a), sn = Math.sin(a), f = [fx * c - fy * sn, fx * sn + fy * c], r = [-f[1], f[0]], k = 1 / (YD * yp);
  return { h, yp, f, r, k, C: [T[0] - f[0] * PS.off * k, T[1] - f[1] * PS.off * k] };
}
const camToMap = (G, X, Z) => [G.C[0] + (G.f[0] * Z + G.r[0] * X) * G.k, G.C[1] + (G.f[1] * Z + G.r[1] * X) * G.k];
const mapToCam = (G, p) => { const dx = p[0] - G.C[0], dy = p[1] - G.C[1]; return [(dx * G.r[0] + dy * G.r[1]) / G.k, (dx * G.f[0] + dy * G.f[1]) / G.k]; };
// where a linked shot ends up: same rules as the map (water and bunkers stop the ball, roll depends on the lie)
function pFinishLinked(G, F, land, spin) {
  const toMap = (x, z) => { const c = pCam(F, x, z); return camToMap(G, c[0], c[1]); };
  const lp = toMap(land.x, land.z), ls = classifyH(G.h, lp);
  if (ls === 'water' || ls === 'oob' || ls === 'bunker') return { end: [land.x, land.z], out: ls };
  const R = PH.roll(land, spin, firm()) * ROLLF[ls], dx = land.vx / land.vh, dz = land.vz / land.vh;
  let x = land.x, z = land.z, out = ls;
  for (let s = 0; s < R; s += 0.8) {
    x += dx * Math.min(0.8, R - s); z += dz * Math.min(0.8, R - s); out = classifyH(G.h, toMap(x, z));
    if (out === 'water' || out === 'oob' || out === 'bunker') break;
  }
  return { end: [x, z], out };
}
function simPhoto() {
  if (!PS.img) { pDraw(); return; }
  const c = CLUBS[S.club], m = model(S.club), ms = meanShot(m, c), F = pFrame(), W = pWind(F);
  const rollTo = (land, sp) => { const R = PH.roll(land, sp, firm()); return [land.x + land.vx / land.vh * R, land.z + land.vz / land.vh * R]; };
  const typ = { speed: m.speed, launch: m.launch, spin: m.spin, dir: ms.path + ms.sh * ms.ftp, axis: ms.k * ms.ftp };
  const tw = PH.fly(typ, W, true), tc = PH.fly(typ, [0, 0], true), G0 = pLinkGeo();
  const twEnd = G0 ? pFinishLinked(G0, F, tw, m.spin).end : rollTo(tw, m.spin);
  // approach (judged against the flag) only when a flag is set and the shot can reach it; otherwise a tee shot (judged against your line)
  let fl = null;
  if (PS.flag) { const fc = pFlagCam(); fl = [(fc[0] - PS.bx) * F.r[0] + (fc[1] - PS.off) * F.r[1], (fc[0] - PS.bx) * F.u[0] + (fc[1] - PS.off) * F.u[1]]; }
  const approach = !!fl && fl[1] < Math.hypot(twEnd[0], twEnd[1]) + 30 * YD;
  const G = pLinkGeo();
  const r = rnd(S.seed * 7919 + 17), N = +S.n, shots = [];
  let sc = 0, st = 0;
  for (let i = 0; i < N; i++) {
    const path = ms.path + gauss(r) * m.sd.path, ftp = ms.ftp + gauss(r) * m.sd.ftp;
    const sp = Math.max(1500, m.spin * (1 + gauss(r) * m.sd.spin));
    const shot = { speed: m.speed * (1 + gauss(r) * m.sd.speed), launch: m.launch + gauss(r) * m.sd.la, spin: sp, dir: path + ms.sh * ftp, axis: ms.k * ftp };
    const land = PH.fly(shot, W);
    let end, out, d;
    if (G) { const fz = pFinishLinked(G, F, land, sp); end = fz.end; out = fz.out; d = 0; }
    else {
      end = rollTo(land, sp);
      d = approach ? Math.hypot(end[0] - fl[0], end[1] - fl[1]) / YD : Math.abs(end[0]) / YD;
      const lim = approach ? [10, 20] : [15, 30];
      out = d <= lim[0] ? 'close' : d <= lim[1] ? 'mid' : 'far';
    }
    shots.push({ land: [land.x, land.z], end, d, out });
    sc += land.z; st += Math.hypot(end[0], end[1]);
  }
  let twOut = null; if (G) { const tf = pFinishLinked(G, F, tw, m.spin); twOut = tf.out; }
  RES = { photo: true, fc: forecast(m, ms, W), linked: !!G, G, twOut, approach: approach && !G, shots, F, fl, tw, tc, twEnd, ms, m, carry: sc / N / YD, total: st / N / YD };
  pDraw(); pResults();
}
function pFit() {
  // fill the whole screen with the photo (crop the edges rather than leave bars)
  const W = pc.clientWidth, Hh = pc.clientHeight, s = Math.max(W / PS.W, Hh / PS.H);
  PV = { s, ox: (W - PS.W * s) / 2, oy: (Hh - PS.H * s) / 2 };
}
const pI2C = p => [PV.ox + p[0] * PV.s, PV.oy + p[1] * PV.s];
function pDraw() {
  const dpr = Math.min(devicePixelRatio || 1, 2), W = pc.clientWidth, Hh = pc.clientHeight;
  if (!W) return;
  if (pc.width !== Math.round(W * dpr) || pc.height !== Math.round(Hh * dpr)) { pc.width = Math.round(W * dpr); pc.height = Math.round(Hh * dpr); }
  const g = pctx; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, Hh);
  $('pempty').style.display = PS.img ? 'none' : '';
  $('pdistw').style.display = PS.flag ? '' : 'none';
  $('pclear').style.display = PS.flag ? '' : 'none';
  if (!PS.img) { pStep(); return; }
  pFit();
  g.drawImage(PS.img, PV.ox, PV.oy, PS.W * PV.s, PS.H * PV.s);
  g.save(); g.beginPath(); g.rect(PV.ox, PV.oy, PS.W * PV.s, PS.H * PV.s); g.clip();
  const P = (X, Y, Z) => { const q = pProj(X, Y, Z); return q && pI2C(q); };
  const line = (pts, style, w, dash) => { g.setLineDash(dash || []); g.strokeStyle = style; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); let st = false; pts.forEach(q => { if (!q) return; st ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); st = true; }); g.stroke(); g.setLineDash([]); };
  if (RES && RES.photo) {
    const F = RES.F;
    // traced hole drawn onto the photo
    if (RES.linked && PS.outlines) pOutlines(g, P, RES.G);
    // horizon guide
    const yh = pI2C([0, pHorizon()])[1];
    line([[PV.ox, yh], [PV.ox + PS.W * PV.s, yh]], 'rgba(255,255,255,.35)', 1, [3, 6]);
    // aim line on the ground, out past where the ball finishes
    const L = Math.max(Math.hypot(RES.twEnd[0], RES.twEnd[1]) * 1.1, 40), aimPts = [];
    for (let i = 0; i <= 80; i++) { const z = 3 + (L - 3) * i / 80, c = pCam(F, 0, z); aimPts.push(P(c[0], 0, c[1])); }
    line(aimPts, 'rgba(0,0,0,.45)', 6); line(aimPts, '#ffffff', 3, [12, 9]);
    // ball in the air: faint
    const air = path => path.map(p => { const c = pCam(F, p[0], p[2]); return P(c[0], p[1], c[1]); });
    line(air(RES.tw.path), 'rgba(255,255,255,.35)', 2);
    // ball's path over the ground: this shows the curve
    const groundPts = path => path.map(p => { const c = pCam(F, p[0], p[2]); return P(c[0], 0, c[1]); });
    line(groundPts(RES.tc.path), 'rgba(255,255,255,.9)', 2.5, [6, 7]);
    const gp = groundPts(RES.tw.path), ee = pCam(F, RES.twEnd[0], RES.twEnd[1]); gp.push(P(ee[0], 0, ee[1]));
    line(gp, 'rgba(0,45,91,.7)', 7); line(gp, '#ffffff', 4);
    // finishing spots
    const dr = RES.shots.length <= 10 ? 7 : RES.shots.length <= 25 ? 5.5 : 4.5, col = Object.assign({ close: '#58b047', mid: '#F2C14E', far: '#d62839' }, OC);
    RES.shots.forEach(sh => { const c = pCam(F, sh.end[0], sh.end[1]), q = P(c[0], 0, c[1]); if (!q) return; g.beginPath(); g.ellipse(q[0], q[1], dr, dr * 0.55, 0, 0, 7); g.fillStyle = col[sh.out]; g.fill(); g.strokeStyle = 'rgba(0,0,0,.75)'; g.lineWidth = 1.2; g.stroke(); });
    // typical finish
    const eq = P(ee[0], 0, ee[1]);
    if (eq) { g.beginPath(); g.ellipse(eq[0], eq[1], 10, 5.5, 0, 0, 7); g.fillStyle = '#fff'; g.fill(); g.strokeStyle = '#002d5b'; g.lineWidth = 2.5; g.stroke();
      const t = `${Math.round(Math.hypot(RES.twEnd[0], RES.twEnd[1]) / YD)} YDS`; g.font = '700 14px "Barlow Condensed", Archivo, sans-serif'; const tw = g.measureText(t).width + 12;
      const lx = Math.max(6, Math.min(W - tw - 6, eq[0] + 12)); g.fillStyle = 'rgba(0,45,91,.9)'; g.beginPath(); g.roundRect(lx, eq[1] + 6, tw, 20, 5); g.fill(); g.fillStyle = '#fff'; g.fillText(t, lx + 6, eq[1] + 21); }
  }
  // flag and aim markers
  if (PS.flag) { const q = pI2C(PS.flag); g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.beginPath(); g.arc(q[0], q[1], 10, 0, 7); g.stroke(); g.fillStyle = 'rgba(0,45,91,.9)'; g.font = '700 14px "Barlow Condensed", Archivo, sans-serif'; const t = `FLAG ${Math.round(pDistM() / YD)} YDS`, tw = g.measureText(t).width + 12; g.beginPath(); g.roundRect(q[0] + 14, q[1] - 32, tw, 20, 5); g.fill(); g.fillStyle = '#fff'; g.fillText(t, q[0] + 20, q[1] - 17); }
  if (PS.aim) { const q = pI2C(PS.aim); g.lineCap = 'round'; g.beginPath(); g.moveTo(q[0] - 10, q[1] - 10); g.lineTo(q[0] + 10, q[1] + 10); g.moveTo(q[0] + 10, q[1] - 10); g.lineTo(q[0] - 10, q[1] + 10); g.strokeStyle = '#ffffff'; g.lineWidth = 8; g.stroke(); g.strokeStyle = '#c83a3a'; g.lineWidth = 4; g.stroke(); }
  g.restore();
  pStep();
}
function pOutlines(g, P, G) {
  const h = G.h;
  const ell2poly = e => Array.from({ length: 40 }, (_, i) => [e[0] + e[2] * Math.cos(i / 40 * 6.2832), e[1] + e[3] * Math.sin(i / 40 * 6.2832)]);
  const shape = sh => Array.isArray(sh[0]) ? sh : ell2poly(sh);
  const drawPoly = (poly, stroke, fill) => {
    const pts = [], dense = [];
    for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], n = Math.max(1, Math.ceil(seglen(a, b) / 2)); for (let k = 0; k < n; k++) dense.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); }
    let all = true; g.beginPath(); let pen = false;
    dense.forEach(p => { const c = mapToCam(G, p); if (c[1] < 3) { pen = false; all = false; return; } const q = P(c[0], 0, c[1]); if (!q) { pen = false; all = false; return; } pen ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); pen = true; pts.push(q); });
    if (all && fill) { g.closePath(); g.fillStyle = fill; g.fill(); }
    g.strokeStyle = stroke; g.lineWidth = 2; g.stroke();
  };
  (h.trees || []).forEach(t => drawPoly(t, 'rgba(25,70,35,.75)'));
  (h.fairway || []).forEach(t => drawPoly(t, 'rgba(255,255,255,.85)', 'rgba(255,255,255,.08)'));
  (h.water || []).forEach(t => drawPoly(t, '#2f9bff', 'rgba(47,125,192,.28)'));
  (h.bunkers || []).forEach(t => drawPoly(shape(t), '#fff1c9', 'rgba(255,240,200,.35)'));
  drawPoly(ell2poly(h.green), '#c8ff9a', 'rgba(190,240,140,.25)');
  (h.oob || []).forEach(t => drawPoly(t, '#ff4d5e'));
}
function pStep() {
  $('pstep').textContent = !PS.img ? 'Start with a photo, or try the sample view.'
    : PS.tap === 'flag' ? 'Tap the bottom of the flagstick, then type how far it is. Only needed for shots at the green.'
    : !PS.aim ? (PS.flag ? 'Target is the flag. Tap anywhere to pick another target.' : 'Tap your target. (Right now it aims straight ahead.)')
    : 'Yellow dashed = where you aim · white = the ball\u2019s path over the ground (dashed: no wind) · dots = where your shots finish.';
}
function pResults() {
  const R = RES, n = R.shots.length, cnt = k => R.shots.filter(s => s.out === k).length;
  const dx = (R.tw.x - R.tc.x) / YD, dz = (R.tw.z - R.tc.z) / YD;
  const windTxt = S.wmph === 0 ? 'No wind.' : `The wind moves it ${Math.abs(dx).toFixed(0)} yds ${dx < 0 ? 'left' : 'right'} and ${Math.abs(dz).toFixed(0)} yds ${dz < 0 ? 'shorter' : 'longer'}.`;
  let rows;
  if (R.linked) {
    const cnt2 = {}; R.shots.forEach(s => cnt2[s.out] = (cnt2[s.out] || 0) + 1);
    const pct = k => Math.round((cnt2[k] || 0) / n * 100), order = OUT.filter(o => cnt2[o[0]]).sort((a, b) => cnt2[b[0]] - cnt2[a[0]]), top = order[0];
    const danger = ['water', 'oob'].filter(k => pct(k) >= 5 && k !== top[0]).map(k => `${pct(k)}% ${k === 'oob' ? 'out of bounds' : 'in the water'}`);
    $('head').textContent = `${pct(top[0])}% ${top[1].toLowerCase()}${danger.length ? ' · ' + danger.join(' · ') : ''}`;
    const off = R.twEnd[0] / YD, tot = Math.hypot(R.twEnd[0], R.twEnd[1]) / YD, lie = (OUT.find(o => o[0] === R.twOut) || ['', 'rough'])[1].toLowerCase();
    $('sub').textContent = `Hole ${PS.link.n}, ${COURSE.teeNames[PS.link.tee]} tee · ${CLUBS[S.club].n}: the typical shot finishes ${Math.round(tot)} yds out, ${Math.abs(off) < 2 ? 'on your line' : Math.abs(off).toFixed(0) + ' yds ' + (off < 0 ? 'left' : 'right')}, in the ${lie}. ${windTxt}`;
    $('bars').innerHTML = OUT.filter(o => cnt2[o[0]]).map(o => `<div class="bar"><span>${o[1]}</span><div class="t"><div style="width:${pct(o[0])}%;background:${o[2]}"></div></div><b>${pct(o[0])}%</b></div>`).join('');
  } else if (R.approach) {
    $('head').textContent = `${cnt('close')} of ${n} within 10 yds of the flag`;
    const ex = (R.twEnd[0] - R.fl[0]) / YD, ez = (R.twEnd[1] - R.fl[1]) / YD;
    const where = `${Math.abs(ez) < 2 ? 'pin high' : Math.abs(ez).toFixed(0) + ' yds ' + (ez < 0 ? 'short' : 'long')}, ${Math.abs(ex) < 2 ? 'on line' : Math.abs(ex).toFixed(0) + ' yds ' + (ex < 0 ? 'left' : 'right')}`;
    $('sub').textContent = `${CLUBS[S.club].n}: the typical shot finishes ${where} of the flag. ${windTxt}`;
    rows = [['close', 'Within 10 yds', '#58b047'], ['mid', '10–20 yds away', '#F2C14E'], ['far', '20+ yds away', '#d62839']];
  } else {
    $('head').textContent = `${cnt('close')} of ${n} finish within 15 yds of your line`;
    const off = R.twEnd[0] / YD, tot = Math.hypot(R.twEnd[0], R.twEnd[1]) / YD;
    $('sub').textContent = `${CLUBS[S.club].n}: the typical shot carries ${Math.round(R.tw.z / YD)}, finishes ${Math.round(tot)} yds out, ${Math.abs(off) < 2 ? 'right on your line' : Math.abs(off).toFixed(0) + ' yds ' + (off < 0 ? 'left' : 'right') + ' of where you aimed'}. ${windTxt}`;
    rows = [['close', 'Within 15 yds', '#58b047'], ['mid', '15–30 yds off', '#F2C14E'], ['far', '30+ yds off', '#d62839']];
  }
  if (rows) $('bars').innerHTML = rows.map(([k, t, c]) => { const v = Math.round(cnt(k) / n * 100); return `<div class="bar"><span>${t}</span><div class="t"><div style="width:${v}%;background:${c}"></div></div><b>${cnt(k)}</b></div>`; }).join('');
  $('rh').textContent = `RESULT · ${n} SHOTS`; $('again').textContent = `Hit ${n} new shots`;
  const ay = pAimYds();
  $('sAim').previousElementSibling.textContent = R.approach ? 'To flag' : 'To target';
  $('sAim').textContent = R.approach ? Math.round(pDistM() / YD) : ay && ay < 330 ? Math.round(ay) : '–';
  $('sCarry').textContent = Math.round(R.carry); $('sTotal').textContent = Math.round(R.total);
  side(); dial(); pTop(); fcUI();
}
function pTop() {
  const R = RES, svg = $('topv'), W = svg.clientWidth || 380, Hh = 230, pad = 26;
  const yd = v => v / YD, ends = R.shots.map(s => [yd(s.end[0]), yd(s.end[1])]);
  const maxZ = Math.max(...ends.map(e => e[1]), yd(R.tw.z) + 10, R.approach ? yd(R.fl[1]) + 15 : 0) * 1.06;
  const maxX = Math.max(30, ...ends.map(e => Math.abs(e[0]) * 1.15), R.approach ? Math.abs(yd(R.fl[0])) + 10 : 0);
  const X = x => W / 2 + x / maxX * (W / 2 - 10), Y = z => Hh - pad + 6 - z / maxZ * (Hh - pad - 6);
  const ink = getComputedStyle(document.body).color, soft = getComputedStyle($('sub')).color;
  const grid = [50, 100, 150, 200, 250, 300, 350].filter(z => z < maxZ).map(z => `<line x1="0" x2="${W}" y1="${Y(z)}" y2="${Y(z)}" stroke="${soft}" stroke-opacity=".25"/><text x="4" y="${Y(z) - 3}" font-size="10" fill="${soft}">${z}</text>`).join('');
  const sideL = [-30, -15, 15, 30].filter(x => Math.abs(x) < maxX).map(x => `<line y1="${Y(0)}" y2="${Y(maxZ)}" x1="${X(x)}" x2="${X(x)}" stroke="${soft}" stroke-opacity=".18" stroke-dasharray="2 4"/>`).join('');
  const pl = (path, end) => path.map(p => `${X(yd(p[0])).toFixed(1)},${Y(yd(p[2])).toFixed(1)}`).join(' ') + (end ? ` ${X(yd(end[0])).toFixed(1)},${Y(yd(end[1])).toFixed(1)}` : '');
  const col = Object.assign({ close: '#58b047', mid: '#F2C14E', far: '#d62839' }, OC);
  const dots = R.shots.map(s => `<circle cx="${X(yd(s.end[0])).toFixed(1)}" cy="${Y(yd(s.end[1])).toFixed(1)}" r="5" fill="${col[s.out]}" stroke="#002d5b" stroke-opacity=".7"/>`).join('');
  const flag = R.approach ? `<line x1="${X(yd(R.fl[0]))}" x2="${X(yd(R.fl[0]))}" y1="${Y(yd(R.fl[1]))}" y2="${Y(yd(R.fl[1])) - 16}" stroke="${ink}" stroke-width="2"/><path d="M${X(yd(R.fl[0]))} ${Y(yd(R.fl[1])) - 16} l10 3 l-10 4z" fill="#d62839"/><circle cx="${X(yd(R.fl[0]))}" cy="${Y(yd(R.fl[1]))}" r="${10 / maxX * (W / 2 - 10)}" fill="none" stroke="#58b047" stroke-dasharray="3 3"/>` : '';
  let holeSvg = '';
  if (R.linked) {
    const G = R.G, F = R.F, h = G.h;
    const loc = p => { const c = mapToCam(G, p), X = c[0] - PS.bx, Z = c[1] - PS.off; return [(X * F.r[0] + Z * F.r[1]) / YD, (X * F.u[0] + Z * F.u[1]) / YD]; };
    const ell2poly = e => Array.from({ length: 32 }, (_, i) => [e[0] + e[2] * Math.cos(i / 32 * 6.2832), e[1] + e[3] * Math.sin(i / 32 * 6.2832)]);
    const poly = (pts, fill, stroke) => `<polygon points="${pts.map(p => { const q = loc(p); return X(q[0]).toFixed(1) + ',' + Y(q[1]).toFixed(1); }).join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="1.2"/>`;
    holeSvg = (h.trees || []).map(t => poly(t, 'rgba(31,74,42,.35)', 'none')).join('') + (h.fairway || []).map(t => poly(t, 'rgba(120,200,90,.45)', 'rgba(255,255,255,.7)')).join('')
      + poly(ell2poly(h.green), 'rgba(183,239,134,.8)', '#fff') + (h.water || []).map(t => poly(t, 'rgba(47,125,192,.75)', '#2f7dc0')).join('')
      + (h.bunkers || []).map(b => poly(Array.isArray(b[0]) ? b : ell2poly(b), 'rgba(239,220,170,.95)', 'none')).join('') + (h.oob || []).map(t => poly(t, 'rgba(214,40,57,.2)', '#d62839')).join('');
  }
  svg.setAttribute('viewBox', `0 0 ${W} ${Hh}`);
  svg.innerHTML = `<defs><clipPath id="tvc"><rect x="0" y="0" width="${W}" height="${Hh}" rx="10"/></clipPath></defs><rect x="0" y="0" width="${W}" height="${Hh}" fill="#5c9a48" opacity=".22" rx="10"/><g clip-path="url(#tvc)">${holeSvg}</g>${grid}${sideL}
   <line x1="${X(0)}" x2="${X(0)}" y1="${Y(0)}" y2="${Y(maxZ)}" stroke="#002d5b" stroke-width="3" stroke-dasharray="8 6"/>
   <polyline points="${pl(R.tc.path)}" fill="none" stroke="${ink}" stroke-opacity=".6" stroke-width="2" stroke-dasharray="5 5"/>
   <polyline points="${pl(R.tw.path, R.twEnd)}" fill="none" stroke="#002d5b" stroke-width="5" stroke-opacity=".5"/>
   <polyline points="${pl(R.tw.path, R.twEnd)}" fill="none" stroke="#fff" stroke-width="2.5"/>
   ${flag}${dots}<circle cx="${X(0)}" cy="${Y(0)}" r="5" fill="#fff" stroke="#002d5b" stroke-width="2"/>
   <text x="${W - 6}" y="14" font-size="11" fill="${soft}" text-anchor="end">← left · right →</text>`;
}
function pSizeStage() {
  if (!PS.img) return;
  const st = $('pstage'), w = st.clientWidth || 360, h = Math.min(w * PS.H / PS.W, innerHeight * 0.78);
  st.style.height = Math.round(h) + 'px'; st.style.minHeight = '0';
}
function pUse(im, meta) {
  // shrink big phone photos (12–48 MP) so older phones can draw them
  let src = im, W = im.naturalWidth || im.width, H = im.naturalHeight || im.height;
  const k = Math.min(1, 2048 / Math.max(W, H));
  if (!meta && k < 1) { const c = document.createElement('canvas'); c.width = Math.round(W * k); c.height = Math.round(H * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); src = c; W = c.width; H = c.height; }
  PS.img = src; PS.W = W; PS.H = H; PS.aim = null; PS.sample = !!meta;
  PS.f = meta ? meta.f : pFocal(); PS.h = meta ? meta.h : (+$('ph').value || 4.9) * 0.3048; PS.off = meta ? meta.off : 1.0; PS.bx = meta ? meta.bx : 0;
  PS.flag = meta ? meta.flag || null : null;
  PS.yhFix = meta && meta.yh != null ? meta.yh : null;
  if (meta && meta.yds) $('pdist').value = meta.yds;
  if (meta) { PS.link = meta.link || null; PS.yaw = meta.yaw || 0; PS.hz = 0; $('pyaw').value = PS.yaw; $('phz').value = 0; $('ph').value = (PS.h / 0.3048).toFixed(1); $('plink').value = PS.link ? PS.link.n + '|' + PS.link.tee : ''; }
  $('palign').hidden = !PS.link;
  pSizeStage();
  setTap('aim');
  if (PS.flag) autoClub(pDistM() / YD); else { S.club = 0; $('club').value = 0; }
  run();
  requestAnimationFrame(pDraw);
}
function pLoad(src, meta, file) {
  $('pstep').textContent = 'Opening the photo…';
  const im = new Image();
  im.onload = () => { try { pUse(im, meta); } catch (err) { pFail(); } };
  im.onerror = () => {
    if (file && !im.dataset.tried) { // second try: read the file as a data URL
      im.dataset.tried = '1';
      const fr = new FileReader(); fr.onload = () => { im.src = fr.result; }; fr.onerror = pFail; fr.readAsDataURL(file);
    } else pFail();
  };
  im.src = src;
}
function pFail() { $('pstep').textContent = "Couldn't open that photo. Try a regular photo from your camera roll (JPEG), or take a screenshot of it and use that."; }
function setTap(v) { PS.tap = v; [...$('ptap').children].forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); pStep(); }
$('ptap').onclick = e => { const b = e.target.closest('button'); if (b) setTap(b.dataset.v); };
$('pfile').onchange = e => { const f = e.target.files && e.target.files[0]; if (f) { let u = ''; try { u = URL.createObjectURL(f); } catch (err) {} pLoad(u || 'data:,', null, f); } e.target.value = ''; };
// sample: a 3D render of an approach, with its true camera
$('psample').onclick = () => pLoad('assets/sample-hole9-black.jpg', SAMPLE9);
$('pdist').addEventListener('input', () => { if (PS.flag) { autoClub(pDistM() / YD); run(); } });
$('pclear').onclick = () => { PS.flag = null; setTap('aim'); run(); };
$('ph').addEventListener('input', () => { PS.h = (+$('ph').value || 4.9) * 0.3048; run(); });
$('pyaw').addEventListener('input', e => { PS.yaw = +e.target.value; run(); });
$('pout').addEventListener('change', e => { PS.outlines = e.target.checked; pDraw(); });
$('plink').innerHTML += COURSE.holes.map(h => `<optgroup label="Hole ${h.n} · par ${h.par}">${COURSE.tees.map(t => `<option value="${h.n}|${t}">Hole ${h.n} · ${COURSE.teeNames[t]}</option>`).join('')}</optgroup>`).join('');
$('plink').addEventListener('change', e => { const v = e.target.value; PS.link = v ? { n: +v.split('|')[0], tee: v.split('|')[1] } : null; $('palign').hidden = !PS.link; if (PS.link && !PS.flag) { S.club = 0; $('club').value = 0; } run(); });
$('plens').addEventListener('change', () => { if (!PS.sample && PS.img) { PS.f = pFocal(); run(); } });
$('phz').addEventListener('input', e => { PS.hz = -(+e.target.value) / 100; run(); });
// the sample: Martin's photo from the black tee on hole 9 (1200×1600, 1× lens), lined up with the traced hole
const SAMPLE9 = { f: 1155, yh: 819, h: 3.0, off: 1.0, bx: 0, link: { n: 9, tee: 'black' }, yaw: -10 };
pc.addEventListener('pointerup', e => {
  if (!PS.img) return;
  const r = pc.getBoundingClientRect(), p = [(e.clientX - r.left - PV.ox) / PV.s, (e.clientY - r.top - PV.oy) / PV.s];
  if (p[0] < 0 || p[1] < 0 || p[0] > PS.W || p[1] > PS.H) return;
  if (PS.tap === 'flag') { PS.flag = p; PS.aim = null; autoClub(pDistM() / YD); setTap('aim'); requestAnimationFrame(() => $('pdist').focus({ preventScroll: true })); }
  else PS.aim = p;
  run();
});
function setView(v) {
  S.view = v;
  [...$('view').children].forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v));
  $('mapcol').hidden = v !== 'map'; $('photocol').hidden = v !== 'photo';
  $('holes').style.display = $('tee').style.display = v === 'map' ? '' : 'none';
  $('legend').style.display = 'none';
  $('selrow').hidden = v !== 'map'; $('prow').hidden = v !== 'photo'; document.body.dataset.view = v;
  $('topwrap').hidden = v !== 'photo';
  if (v === 'map') { $('sAim').previousElementSibling.textContent = 'To target'; if (S.ball && S.aim) autoClub(seglen(S.ball, S.aim) * ypp); }
  else if (PS.flag) autoClub(pDistM() / YD);
  document.body.dataset.view = v; requestAnimationFrame(() => { if (v === 'map') draw(); else { pSizeStage(); pDraw(); } run(); });
}
$('view').onclick = e => { const b = e.target.closest('button'); if (b) setView(b.dataset.v); };

// ---------- boot ----------
$('holes').innerHTML = COURSE.holes.map(h => `<button data-h="${h.n}" aria-pressed="false" aria-label="Hole ${h.n}, par ${h.par}">${h.n}</button>`).join('');
$('holes').onclick = e => { const b = e.target.closest('button'); if (b) setHole(+b.dataset.h); };
$('tee').innerHTML = COURSE.tees.map(t => `<option value="${t}">${COURSE.teeNames[t]} tees</option>`).join('');
sel('height', [['low', 'Low flight'], ['normal', 'Normal flight'], ['high', 'High flight']], 'height');
sel('ground', [['soft', 'Soft ground (little roll)'], ['normal', 'Normal ground'], ['firm', 'Firm ground (lots of roll)']], 'ground');
seg('count', [['10', '10'], ['25', '25'], ['50', '50']], 'n');
function start(saved) {
  Object.assign(S, saved && saved.hole ? saved : {});
  S.n = String(S.n || 10);
  $('tee').value = S.tee; $('wmph').value = S.wmph;
  setHole(S.hole, !!(saved && saved.ball));
  fillShape(); playerNote(); fillClubs();
  sel('height', [['low', 'Low flight'], ['normal', 'Normal flight'], ['high', 'High flight']], 'height');
  sel('ground', [['soft', 'Soft ground (little roll)'], ['normal', 'Normal ground'], ['firm', 'Firm ground (lots of roll)']], 'ground');
  seg('count', [['10', '10'], ['25', '25'], ['50', '50']], 'n');
  if (!(saved && saved.ball)) resetBall(); else run();
  dial();
}
fetch('players.json').then(r => r.json()).catch(() => []).then(list => {
  PLAYERS = list || [];
  $('player').innerHTML = `<optgroup label="Skill level">${Object.entries(LEVELS).map(([k, l]) => `<option value="${k}">${l.n}</option>`).join('')}</optgroup>` +
    (PLAYERS.length ? `<optgroup label="Players · TrackMan testing">${PLAYERS.map((p, i) => `<option value="p${i}">${p.n.replace(/[<>&"]/g, '')}</option>`).join('')}</optgroup>` : '');
  const hot = window.claude?.hot;
  const go = d => { start(d); $('player').value = S.who; };
  if (hot?.ready) hot.ready(go); else go(hot?.data ?? null);
});
window.__iq = { S, get RES() { return RES; }, run, setHole };
}

/* ---------- Part 2 ---------- */
{
  const $ = id => document.getElementById(id);
  const scrim = $('scrim');
  let openSheet = null, lastFocus = null;
  function open(id) { close(); const sh = $(id); lastFocus = document.activeElement; sh.classList.add('on'); scrim.classList.add('on'); openSheet = sh; setTimeout(() => sh.querySelector('[data-close]').focus(), 50); }
  function close() { if (!openSheet) return; openSheet.classList.remove('on'); scrim.classList.remove('on'); openSheet = null; if (lastFocus) lastFocus.focus(); }
  $('gear').onclick = () => open('setsheet');
  $('lines').addEventListener('change', e => { for (const id of ['shapes', 'pout']) { const c = $(id); c.checked = e.target.checked; c.dispatchEvent(new Event('change')); } });
  const wm = $('wmph'), bump = d => { wm.value = Math.max(0, Math.min(30, +wm.value + d)); wm.dispatchEvent(new Event('input')); };
  $('wup').onclick = () => bump(1); $('wdn').onclick = () => bump(-1);
  scrim.onclick = close;
  document.querySelectorAll('[data-close]').forEach(b => b.onclick = close);
  addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  // swipe a sheet down to close it
  document.querySelectorAll('.sheet .sh-head').forEach(h => {
    let y0 = null;
    h.addEventListener('pointerdown', e => { y0 = e.clientY; });
    h.addEventListener('pointerup', e => { if (y0 != null && e.clientY - y0 > 40) close(); y0 = null; });
  });
  document.body.dataset.view = 'map';
  // the map and photo fill the screen: redraw when the window changes
  addEventListener('resize', () => window.dispatchEvent(new Event('iq-redraw')));
}
