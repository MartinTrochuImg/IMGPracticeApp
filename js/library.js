/* IMG Practice: the coach's library (putting drills, short game courses, quiz questions),
   the built-in starting points, and sharing by code or file. */
(function (g) {
  'use strict';
  var IMG = g.IMG, S = IMG.store, Z = IMG.zones;
  var LIES = ['Fringe', 'Fairway', 'Rough', 'Bunker'];
  function uid() { return 'c' + Date.now().toString(36) + Math.floor(Math.random() * 46656).toString(36); }
  function degOf(o, p) { var d = Math.round(Math.atan2(p.x - o.x, -(p.y - o.y)) * 180 / Math.PI); return d; }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  /* ---------- putting: balls in a line from a hole, all on the green ---------- */
  function ray(zone, hole, fts, angle0) {
    var o = Z.marker(zone, hole);
    for (var k = 0; k < 24; k++) {
      var deg = angle0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 15, ok = true;
      for (var i = 0; i < fts.length; i++) { var p = Z.at(zone, o, fts[i], deg); if (!Z.onSurface(zone, p.x, p.y)) { ok = false; break; } }
      if (ok) return deg;
    }
    return angle0;
  }
  function builtinDrill(zid) {
    var zone = Z.get(zid), spec = [['Ladder', 0, [5, 10, 15], 180], ['Lag', 1, [30, 40], 200], ['Breaking putt', 2, [8], 150]], holes = [], balls = [];
    spec.forEach(function (s, i) {
      var m = Z.marker(zone, s[1]); holes.push({ x: m.x, y: m.y, name: s[0] });
      var deg = ray(zone, s[1], s[2], s[3]); s[2].forEach(function (ft) { balls.push({ hole: i, ft: ft, deg: deg }); });
    });
    return { id: 'builtin', builtin: true, name: 'Built-in drill', zone: zid, holes: holes, balls: balls };
  }
  function ballPos(zone, drill, b) { var h = drill.holes[b.hole]; return Z.at(zone, h, b.ft, b.deg); }
  function drillPutts(drill) {
    var zone = Z.get(drill.zone);
    return drill.balls.map(function (b) { var p = ballPos(zone, drill, b), h = drill.holes[b.hole]; return { hole: b.hole, ft: b.ft, bx: Math.round(p.x), by: Math.round(p.y), station: h.name || 'Hole ' + (b.hole + 1), result: null }; });
  }
  function drills(zid) { return [builtinDrill(zid)].concat(S.data.drills.filter(function (d) { return d.zone === zid; })); }

  /* ---------- short game: flags and shots measured from them ---------- */
  function station(zone, lie, target, offset) {
    var best = null;
    for (var f = 0; f < 4; f++) {
      var sp = Z.findSpot(zone, (f + offset) % 4, [lie], target, 180 + 55 * f, 10);
      if (sp && (!best || Math.abs(sp.dist - target) < Math.abs(best.dist - target) - 0.5)) best = sp;
    }
    return best;
  }
  function builtinCourse(type, zid) {
    var zone = Z.get(zid), lies = type === 'test' ? ['Fringe', 'Rough', 'Bunker', 'Fairway'] : ['Fringe', 'Rough', 'Bunker', 'Rough', 'Fairway', 'Fringe'];
    var targets = type === 'test' ? [12, 15, 15, 16] : [12, 15, 16, 14, 18, 13], flags = [], shots = [];
    for (var i = 0; i < 4; i++) { var m = Z.marker(zone, i); flags.push({ x: m.x, y: m.y, zone: zid }); }
    lies.forEach(function (lie, i) {
      var sp = station(zone, lie, targets[i], i) || Z.randomSpot(zone, i % 4, [lie], 6, 24) || Z.randomSpot(zone, i % 4, LIES, 6, 24);
      shots.push({ flag: sp.flag, yds: Math.round(sp.dist), deg: degOf(flags[sp.flag], sp) });
    });
    return { id: 'builtin', builtin: true, name: type === 'test' ? 'Built-in test' : 'Built-in course', type: type, zone: zid, flags: flags, shots: shots };
  }
  /* a course can go back and forth between zones 8 and 9: every flag knows its zone
     (older courses have one zone for the whole course, so a flag without one uses the course's) */
  function flagZone(course, f) { return Number(f && f.zone) || course.zone; }
  function courseZones(course) { var z = []; course.flags.forEach(function (f) { var k = flagZone(course, f); if (z.indexOf(k) < 0) z.push(k); }); return z.length ? z.sort() : [course.zone]; }
  function usesZone(course, zid) { return courseZones(course).indexOf(zid) > -1; }
  function courses(type, zid) { return [builtinCourse(type, zid)].concat(S.data.courses.filter(function (c) { return c.type === type && usesZone(c, zid); })); }
  var CODE_LIE = { f: 'Fringe', a: 'Fairway', r: 'Rough', b: 'Bunker' };
  function shotLie(zone, p) { return CODE_LIE[Z.lieAt(zone, p.x, p.y)] || null; }
  function courseShots(course) {
    return course.shots.map(function (sh) {
      var f = course.flags[sh.flag], zone = Z.get(flagZone(course, f)), p = Z.at(zone, f, sh.yds, sh.deg);
      return { lie: shotLie(zone, p) || 'Rough', yds: sh.yds, flag: sh.flag, zone: zone.id, bx: Math.round(p.x), by: Math.round(p.y) };
    });
  }
  /* the course's flags, each with its zone written in */
  function courseFlags(course) { return course.flags.map(function (f) { return { x: f.x, y: f.y, zone: flagZone(course, f) }; }); }

  /* today's holes and flags: placed by the player on a zone, kept for the day, asked again the next day */
  function today() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function todayHoles(zid) {
    var all = S.data.todayHoles || (S.data.todayHoles = {}), t = all[zid];
    if (!t || t.day !== today()) t = all[zid] = { day: today(), holes: [] };
    return t.holes;
  }

  /* ---------- sharing: a short code, or a file ---------- */
  function b64e(str) { var u = unescape(encodeURIComponent(str)); return g.btoa(u).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function b64d(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return decodeURIComponent(escape(g.atob(s))); }
  function encode(payload) { return 'IMG1.' + b64e(JSON.stringify(payload)); }
  var num = function (v, lo, hi, d) { v = Number(v); return isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d; };
  var str = function (v, n) { return String(v == null ? '' : v).replace(/[\u0000-\u001f<>]/g, ' ').trim().slice(0, n); };
  function cleanDrill(d) {
    var z = Number(d.zone); if (Z.putting.indexOf(z) < 0) return null; var zone = Z.get(z);
    var holes = (Array.isArray(d.holes) ? d.holes : []).slice(0, 12).map(function (h) { return { x: Math.round(num(h.x, 0, zone.w, 0)), y: Math.round(num(h.y, 0, zone.h, 0)), name: str(h.name, 30) }; });
    var balls = (Array.isArray(d.balls) ? d.balls : []).slice(0, 40).map(function (b) { return { hole: Math.round(num(b.hole, 0, 99, 0)), ft: Math.round(num(b.ft, 1, 120, 10)), deg: Math.round(num(b.deg, -360, 360, 0)) }; }).filter(function (b) { return b.hole < holes.length; });
    if (!holes.length || !balls.length) return null;
    return { id: uid(), name: str(d.name, 40) || 'Imported drill', zone: z, holes: holes, balls: balls, imported: true };
  }
  function cleanCourse(c) {
    var z = Number(c.zone); if (Z.chipping.indexOf(z) < 0) return null;
    var flags = (Array.isArray(c.flags) ? c.flags : []).slice(0, 10).map(function (f) {
      var fz = Z.chipping.indexOf(Number(f.zone)) > -1 ? Number(f.zone) : z, zone = Z.get(fz);
      return { x: Math.round(num(f.x, 0, zone.w, 0)), y: Math.round(num(f.y, 0, zone.h, 0)), zone: fz };
    });
    var shots = (Array.isArray(c.shots) ? c.shots : []).slice(0, 30).map(function (s) { return { flag: Math.round(num(s.flag, 0, 99, 0)), yds: Math.round(num(s.yds, 1, 80, 10)), deg: Math.round(num(s.deg, -360, 360, 0)) }; }).filter(function (s) { return s.flag < flags.length; });
    if (!flags.length || !shots.length) return null;
    return { id: uid(), name: str(c.name, 40) || 'Imported course', type: c.type === 'updown' ? 'updown' : 'test', zone: z, flags: flags, shots: shots, imported: true };
  }
  function cleanQuestion(q) {
    var opts = (Array.isArray(q.opts) ? q.opts : []).slice(0, 4).map(function (o) { return str(o, 120); });
    if (opts.length !== 4 || opts.some(function (o) { return !o; }) || !str(q.q, 300)) return null;
    return { id: uid(), q: str(q.q, 300), opts: opts, ans: Math.round(num(q.ans, 0, 3, 0)), why: str(q.why, 300), topic: str(q.topic, 40) || 'Coach questions', quiz: q.quiz === 'rules' ? 'rules' : 'mcq', imported: true };
  }
  function decode(text) {
    var t = String(text || '').trim().replace(/\s+/g, '');
    var m = /^IMG1\.([A-Za-z0-9_-]+)$/.exec(t); if (!m) return { error: 'That is not an IMG Practice code. It starts with IMG1.' };
    var p; try { p = JSON.parse(b64d(m[1])); } catch (e) { return { error: 'The code is damaged. Ask for it again.' }; }
    return { payload: p };
  }
  function importPayload(p) {
    var out = { drills: 0, courses: 0, questions: 0, skipped: 0 };
    if (!p || typeof p !== 'object') return out;
    (Array.isArray(p.drills) ? p.drills : []).slice(0, 30).forEach(function (d) { var c = cleanDrill(d || {}); if (c) { S.data.drills.push(c); out.drills++; } else out.skipped++; });
    (Array.isArray(p.courses) ? p.courses : []).slice(0, 30).forEach(function (d) { var c = cleanCourse(d || {}); if (c) { S.data.courses.push(c); out.courses++; } else out.skipped++; });
    (Array.isArray(p.questions) ? p.questions : []).slice(0, 100).forEach(function (d) { var c = cleanQuestion(d || {}); if (c) { S.data.questions.push(c); out.questions++; } else out.skipped++; });
    S.save(); return out;
  }
  function bundle(kind, item) {
    var b = { v: 1, drills: [], courses: [], questions: [] };
    if (kind === 'all') { b.drills = S.data.drills; b.courses = S.data.courses; b.questions = S.data.questions; }
    else if (kind === 'drill') b.drills = [item]; else if (kind === 'course') b.courses = [item]; else if (kind === 'question') b.questions = [item];
    return b;
  }
  /* pictures stay on this device: they are too big for a share code */
  function clean(o) { var c = clone(o); delete c.id; delete c.imported; delete c.builtin; delete c.img; return c; }

  IMG.lib = { uid: uid, clone: clone, degOf: degOf, builtinDrill: builtinDrill, drills: drills, drillPutts: drillPutts, ballPos: ballPos, builtinCourse: builtinCourse, courses: courses, courseShots: courseShots, courseFlags: courseFlags, shotLie: shotLie,
    flagZone: flagZone, courseZones: courseZones, usesZone: usesZone, todayHoles: todayHoles,
    encode: encode, decode: decode, importPayload: importPayload, bundle: bundle, clean: clean,
    shareCode: function (kind, item) { var b = bundle(kind, item); ['drills', 'courses', 'questions'].forEach(function (k) { b[k] = b[k].map(clean); }); return encode(b); },
    /* a test's questions: the built-in ones, then the coach's for that test (mcq is Course management) */
    quizQuestions: function (quiz) { return (IMG.quizdata[quiz] || []).concat(S.data.questions.filter(function (q) { return (q.quiz || 'mcq') === quiz; }).map(function (q) { return { q: q.q, opts: q.opts.slice(), ans: q.ans, why: q.why, img: q.img || '', topic: q.topic || 'Coach questions' }; })); } };
})(window);
