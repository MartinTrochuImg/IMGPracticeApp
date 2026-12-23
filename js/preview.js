/* Screen preview support. Does nothing unless the page is opened with ?preview in the URL
   (screenpreview.html does that for every card).
   In preview mode:
     - nothing is ever saved, so the real data on this device is never touched
     - the first-launch name prompt is skipped
     - a session is already in progress, so screens like Lag putt or Up & down hole open directly
     - ?preview=demo also fills in sample sessions, scores, drills and questions so results screens show data
     - &mode=coach opens the home screen in coach view */
(function (g) {
  'use strict';
  var q = g.location.search || '';
  if (!/[?&]preview\b/.test(q)) return;
  var IMG = g.IMG, S = IMG.store, G = IMG.golf, Z = IMG.zones, L = IMG.lib;
  var demo = /[?&]preview=demo\b/.test(q), coach = /[?&]mode=coach\b/.test(q);
  var route = (g.location.hash || '').replace(/^#\/?/, '').split('?')[0] || 'Main';

  S.save = function () {};
  IMG.preview = { demo: demo, route: route };
  S.data.name = S.data.name || 'Alex';
  S.data.mode = coach ? 'coach' : 'player';
  S.data.zonePutt = 6; S.data.zoneChip = 8;

  var DAY = 864e5, now = Date.now(), seq = 0;
  function rec(list, item, daysAgo) { item.id = 'demo' + (seq++); item.ts = now - daysAgo * DAY; S.data[list].push(item); }
  function pick(a, i) { return a[i % a.length]; }
  /* start from nothing (in memory only): sample data fills it in, Empty shows what a new player sees */
  ['putting', 'lag', 'short', 'updown', 'iq', 'game', 'benchmark', 'drills', 'courses', 'questions'].forEach(function (k) { S.data[k] = []; });
  S.data.todayHoles = {};

  if (demo) {
    /* putting: a quick and a proper session */
    var MISSES = ['short', 'long', 'shortL', 'longR', 'right', 'shortR', 'left'];
    [['quick', 3], ['proper', 0]].forEach(function (s, n) {
      var putts = G.randomSet(9).map(function (p, i) {
        var made = p.ft <= 6 ? i % 4 !== 3 : i % 3 === 0, three = !made && p.ft >= 15 && i % 4 === 1;
        p.putts = made ? 1 : three ? 3 : 2; p.first = made ? 'made' : pick(MISSES, i + n); p.leave = made ? null : pick([3, 4, 2, 6], i);
        p.speedOk = i % 3 !== 1; p.lineOk = i % 4 !== 2; return p;
      });
      rec('putting', { kind: s[0], putts: putts }, s[1]);
    });

    /* lag putting */
    [2, 0].forEach(function (d, n) {
      var putts = []; for (var i = 0; i < 9; i++) putts.push({ ft: pick([25, 30, 35, 40, 45, 50], i + n), result: pick([1, 2, 1, 3, 0, 2, 4, 1, 2], i + n), hole: i % 3 });
      rec('lag', { mode: n ? 'coach' : 'own', zone: 6, drill: n ? 'Built-in drill' : '', putts: putts }, d);
    });

    /* short game shots */
    var FIN = ['short', 'long', 'holed', 'shortL', 'right', 'longR', 'short', 'left'];
    rec('short', { mode: 'test', zone: 8, shots: ['Fringe', 'Rough', 'Bunker', 'Fairway', 'Rough', 'Fringe'].map(function (lie, i) {
      var f = pick(FIN, i); return { lie: lie, yds: 10 + (i * 3) % 12, finish: f, feet: f === 'holed' ? 0 : pick([4, 7, 3, 11, 6], i) };
    }) }, 1);

    /* up and down */
    [3, 0].forEach(function (d, n) {
      rec('updown', { mode: n ? 'rand' : 'coach', zone: 8, holes: ['Fringe', 'Rough', 'Bunker', 'Rough', 'Fairway', 'Fringe'].map(function (lie, i) {
        return { lie: lie, yds: 11 + (i * 2) % 9, score: pick([2, 3, 2, 1, 2, 3, 4, 2], i + n) };
      }) }, d);
    });

    /* coach's questions, drills and courses */
    S.data.questions = [
      { id: 'dq1', q: 'Your ball is in a penalty area. Can you ground your club?', opts: ['Yes', 'No', 'Only in a bunker', 'Only on the green'], ans: 0, why: 'Since 2019 you may ground your club in a penalty area, as long as you do not improve your lie.', topic: 'Penalty areas', quiz: 'rules' },
      { id: 'dq2', q: '40 ft putt, downhill. What matters most?', opts: ['Line', 'Speed', 'Grip pressure', 'Stance width'], ans: 1, why: 'On long putts speed decides how close you finish. Pick a speed first, then the line.', topic: 'Putting', quiz: 'mcq' },
      { id: 'dq3', q: 'Short-sided in rough, pin close. Best play?', opts: ['Bump and run', 'Putt it', 'High soft pitch', 'Bladed chip'], ans: 2, why: 'With little green to work with you need height to stop the ball quickly.', topic: 'Short game', quiz: 'mcq', img: 'assets/img/range-photo.jpg' }
    ];
    var dr = L.clone(L.builtinDrill(6)); dr.id = 'demodrill'; delete dr.builtin; dr.name = 'Ladder and lag';
    var co = L.clone(L.builtinCourse('updown', 8)); co.id = 'democourse'; delete co.builtin; co.name = 'Bunker day';
    S.data.drills = [dr]; S.data.courses = [co];

    /* Golf IQ attempts, built from the real quiz data */
    function quiz(name, Q, n, wrongEvery, daysAgo) {
      var answers = [], score = 0;
      for (var i = 0; i < n; i++) { var right = i % wrongEvery !== wrongEvery - 1, a = Q[i].ans; answers.push({ i: i, pick: right ? a : (a + 1) % Q[i].opts.length, right: right }); if (right) score++; }
      var r = { quiz: name, n: n, score: score, answers: answers };
      r.qs = Q.map(function (x) { return { q: x.q, opts: x.opts, ans: x.ans, why: x.why, topic: x.topic }; });
      rec('iq', r, daysAgo);
    }
    var MQ = L.quizQuestions('mcq'), RQ = L.quizQuestions('rules');
    quiz('mcq', MQ, MQ.length, 3, 4); quiz('mcq', MQ, MQ.length, 4, 0);
    quiz('rules', RQ, RQ.length, 5, 1);

    /* two Short Game Benchmarks: 27 shots each (loop 1 holes 1-9, then loops 2 and 3), best 2 of 3 per hole */
    function bench(shots, daysAgo) { var t = 0; for (var h = 0; h < 9; h++) { var s = [shots[h], shots[9 + h], shots[18 + h]].sort(function (a, b) { return a - b; }); t += s[0] + s[1]; } rec('benchmark', { shots: shots, total: t }, daysAgo); }
    bench([4, 9, 7, 8, 14, 9, 5, 7, 3, 6, 11, 5, 12, 10, 7, 3, 9, 4, 3, 8, 6, 6, 16, 8, 4, 6, 2], 6);
    bench([3, 9, 7, 6, 14, 8, 4, 6, 2, 5, 6, 4, 11, 9, 5, 0, 8, 3, 2, 12, 5, 4, 10, 7, 3, 5, 4], 1);

    rec('game', { hole: 10, strokes: 5 }, 2); rec('game', { hole: 10, strokes: 4 }, 0);

    /* today's holes for lag putting (same day format as js/screens/lag.js) */
    var d = new Date(), day = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
    S.data.todayHoles = {};
    [6, 7].forEach(function (zid) { var z = Z.get(zid), hs = []; for (var i = 0; i < 3; i++) { var m = Z.marker(z, i); hs.push({ x: m.x + (i - 1) * 40, y: m.y }); } S.data.todayHoles[zid] = { day: day, holes: hs }; });
    [8, 9].forEach(function (zid) { var z = Z.get(zid), hs = []; for (var i = 0; i < 4; i++) { var m = Z.marker(z, i); hs.push({ x: m.x, y: m.y }); } S.data.todayHoles[zid] = { day: day, holes: hs }; });
  }

  /* a session already in progress, so every in-session screen opens directly */
  var L6 = L.builtinDrill(6), test8 = L.builtinCourse('test', 8), ud8 = L.builtinCourse('updown', 8);
  S.live.putt = { kind: 'proper', i: 2, pending: 'shortR', putts: G.randomSet(9).map(function (p, i) { var done = i < 2; return Object.assign(p, { putts: done ? (i ? 2 : 1) : null, first: done ? (i ? 'short' : 'made') : null, leave: null, speedOk: true, lineOk: true }); }) };
  if (route === 'QuickCard') S.live.putt = null;
  S.live.lag = { mode: 'coach', zone: 6, drill: L6.name, i: 1, holes: L.clone(L6.holes), putts: L.drillPutts(L6).map(function (p, i) { if (i < 1) p.result = 1; return p; }) };
  S.live.bench = { i: 11, savedId: null, shots: [4, 9, 7, 8, 14, 9, 5, 7, 3, 6, 11].concat(new Array(16).fill(null)) };
  S.live.short = { mode: 'test', zone: 8, course: test8.name, i: 1, flags: L.clone(test8.flags), shots: L.courseShots(test8).map(function (x, i) { return Object.assign({ finish: i < 1 ? 'short' : null, feet: 6 }, x); }) };
  S.live.updown = { mode: 'coach', zone: 8, course: ud8.name, i: 1, flags: L.clone(ud8.flags), holes: L.courseShots(ud8).map(function (h, i) { return Object.assign({}, h, { score: i < 1 ? 2 : null, chips: i < 1 ? 1 : null, putts: i < 1 ? 1 : null }); }) };
  if (route === 'DrillEditor') { var d = L.clone(L6); d.id = 'previewdrill'; delete d.builtin; d.name = 'Ladder and lag'; S.live.edit = { kind: 'drill', item: d, isNew: false }; }
  if (route === 'CourseEditor') { var c = L.clone(ud8); c.id = 'previewcourse'; delete c.builtin; c.name = 'Bunker day'; S.live.edit = { kind: 'course', item: c, isNew: false }; }
  S.live.share = { kind: 'drill', item: L6, back: 'PuttingGreen.dc.html', what: 'This drill (' + L6.name + ').' };
})(window);
