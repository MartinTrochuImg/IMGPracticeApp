/* My progress: everything is worked out from what was logged on this phone. Nothing here is sample data. */
(function (g) {
  'use strict';
  var IMG = g.IMG, S = IMG.store, G = IMG.golf;
  function pct(a, b) { return b ? Math.round(a / b * 100) : 0; }
  function shareBars(rows) { // rows: {name, n, of}
    return rows.map(function (r) { var p = pct(r.n, r.of); return { name: r.name, txt: p + '%', color: '#10212f', mid: 'display: none', fill: 'position: absolute; left: 0; top: 2px; bottom: 2px; border-radius: 3px; background: #0072ce; width: ' + p + '%' }; });
  }
  function sec(title, o) { o.title = title; o.hasTip = !!o.tip; o.tip = o.tip || ''; o.hasChip = !!o.hasChip; o.chip = o.chip || ''; o.chipStyle = o.chipStyle || ''; o.grid = o.grid || 'display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px'; o.hasTiles = !!o.tiles; o.hasBars = !!o.bars; o.hasNote = !!o.note; o.tiles = o.tiles || []; o.bars = o.bars || []; o.note = o.note || ''; return o; }
  var tile = function (name, value, sub, color) { return { name: name, value: value, sub: sub || '', color: color || '#002d5b' }; };

  /* ---------- Putting: make % by distance, then three key numbers. Less is more. ---------- */
  var SHORT = [['0 \u2013 3 ft', 0, 3], ['3 \u2013 6 ft', 3, 6], ['6 \u2013 10 ft', 6, 10]];
  var LONG = [['10 \u2013 15 ft', 10, 15], ['15 \u2013 20 ft', 15, 20], ['20 \u2013 25 ft', 20, 25], ['25 \u2013 30 ft', 25, 30], ['30 ft +', 30, 999]];
  var SAFE_FROM = 20, SAFE_GOAL = 70, THREE_GOAL = 5, LAG_MID = [0, 1.5, 4.5, 8, 13];
  var GOOD = G.SG_GOOD, BAD = '#c83a3a', NAVY = '#002d5b';
  function inRange(ft, r) { return r[1] === 0 ? ft <= r[2] : ft > r[1] && ft <= r[2]; }
  /* make % over a set of putts, green when at or above the target for those same distances, red when under */
  function makeOf(name, ps) {
    var made = ps.filter(function (p) { return p.made; }).length, target = ps.length ? Math.round(ps.reduce(function (a, p) { return a + G.makePct(p); }, 0) / ps.length) : 0;
    return { name: name, n: ps.length, made: made, pct: pct(made, ps.length), target: target };
  }
  function makeBars(stats) {
    return stats.map(function (s) {
      var has = s.n > 0, good = s.pct >= s.target;
      return { name: s.name, txt: has ? s.pct + '%' : '\u2013', color: has ? (good ? GOOD : BAD) : '#8a97a3',
        mid: 'display: none',
        fill: 'position: absolute; left: 0; top: 2px; bottom: 2px; border-radius: 3px; background: ' + (good ? GOOD : BAD) + '; width: ' + (has ? s.pct : 0) + '%' };
    });
  }

  function putting() {
    var out = [], sessions = S.data.putting, P = [], all = [], safe = [];
    sessions.forEach(function (s) { s.putts.forEach(function (p) { P.push(p); }); });
    P.forEach(function (p) {
      all.push({ ft: p.ft, made: p.putts === 1 });
      // the safe zone needs to know where the first putt stopped: detailed sessions record it, quick cards only count putts
      if (p.ft >= SAFE_FROM && (p.putts === 1 || p.leave != null)) safe.push(p.putts === 1 || p.leave <= p.ft * 0.1);
    });
    S.data.lag.forEach(function (s) { s.putts.forEach(function (p) {
      all.push({ ft: p.ft, made: p.result === 0 });
      if (p.ft >= SAFE_FROM) safe.push(LAG_MID[p.result] <= p.ft * 0.1);
    }); });
    if (!all.length) return out;
    var stat = function (r) { return makeOf(r[0], all.filter(function (p) { return inRange(p.ft, r); })); };

    out.push(sec('Short putts', { bars: makeBars(SHORT.map(stat)) }));
    out.push(sec('Long putts', { bars: makeBars(LONG.map(stat)) }));

    var tot = 0; sessions.forEach(function (s) { tot += G.sumSG(s.putts).total; });
    var sg = sessions.length ? tot / sessions.length : null, three = P.filter(function (p) { return p.putts >= 3; }).length, threeRate = pct(three, P.length);
    var safeN = safe.length, safeIn = safe.filter(Boolean).length, safePct = pct(safeIn, safeN);
    var tiles = [
      tile('Gained per session', sg === null ? '\u2013' : G.fmt(sg), 'vs Bucket', sg === null ? NAVY : sg >= 0 ? GOOD : BAD),
      tile('3-putts', P.length ? String(three) : '\u2013', P.length ? threeRate + '% of putts' : 'none logged', !P.length ? NAVY : threeRate <= THREE_GOAL ? GOOD : BAD),
      tile('Safe zone', safeN ? safePct + '%' : '\u2013', safeN ? safeIn + ' of ' + safeN + ' from ' + SAFE_FROM + ' ft +' : 'from ' + SAFE_FROM + ' ft +', !safeN ? NAVY : safePct >= SAFE_GOAL ? GOOD : BAD)
    ];
    out.push(sec('Key numbers', { tiles: tiles, grid: 'display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px' }));
    return out;
  }
  /* ---------- Short game: up and down by lie, average finish by lie, then three key numbers ---------- */
  var SG_LIES = ['Fringe', 'Fairway', 'Rough', 'Bunker'];
  /* strokes to hole out from each lie and distance (yards), the baseline for short game strokes gained */
  var SG_EXP = { Fringe: [[5, 1.95], [10, 2.15], [20, 2.35], [30, 2.48]], Fairway: [[5, 2.10], [10, 2.18], [20, 2.40], [30, 2.52]],
    Rough: [[5, 2.25], [10, 2.34], [20, 2.59], [30, 2.70]], Bunker: [[5, 2.35], [10, 2.43], [20, 2.53], [30, 2.66]] };
  function sgExpected(lie, yds) { return G.interp(SG_EXP[lie] || SG_EXP.Fairway, yds); }
  function blueBar(name, has, txt, width) {
    return { name: name, txt: has ? txt : '\u2013', color: has ? '#10212f' : '#8a97a3', mid: 'display: none', fill: 'position: absolute; left: 0; top: 2px; bottom: 2px; border-radius: 3px; background: #0072ce; width: ' + (has ? Math.max(2, Math.min(100, width)) : 0) + '%' };
  }
  function shortgame() {
    var out = [], rounds = S.data.updown, U = [], fin = [];
    rounds.forEach(function (r) { r.holes.forEach(function (h) { U.push(h); }); });
    // where the ball finished: the shot test, and every ball of the dispersion drill (paces are 3 ft)
    S.data.short.forEach(function (r) { r.shots.forEach(function (x) { fin.push({ lie: x.lie, ft: x.finish === 'holed' ? 0 : x.feet }); }); });
    (S.data.dispersion || []).forEach(function (r) { r.holes.forEach(function (h) { (h.balls || []).forEach(function (b) { if (b) fin.push({ lie: h.lie, ft: b.holed ? 0 : b.v * (r.unit === 'pace' ? 3 : 1) }); }); }); });
    var BM = S.data.benchmark || [];
    if (!U.length && !fin.length && !BM.length) return out;

    out.push(sec('Up and down by lie', { bars: SG_LIES.map(function (lie) {
      var hs = U.filter(function (h) { return h.lie === lie; }), up = hs.filter(function (h) { return h.score <= 2; }).length, p = pct(up, hs.length);
      return blueBar(lie, hs.length > 0, p + '%', p);
    }) }));
    out.push(sec('Average finish by lie', { bars: SG_LIES.map(function (lie) {
      var fs = fin.filter(function (f) { return f.lie === lie; }), avg = fs.length ? fs.reduce(function (a, f) { return a + f.ft; }, 0) / fs.length : 0;
      return blueBar(lie, fs.length > 0, avg.toFixed(1) + ' ft', avg / 20 * 100);
    }) }));

    var bmLast = BM[BM.length - 1], bmPrev = BM[BM.length - 2];
    var ups = U.filter(function (h) { return h.score <= 2; }).length;
    var sg = rounds.length ? U.reduce(function (a, h) { return a + sgExpected(h.lie, h.yds) - h.score; }, 0) / rounds.length : null;
    out.push(sec('Key numbers', { grid: 'display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px', tiles: [
      tile('Up and down', U.length ? pct(ups, U.length) + '%' : '\u2013', U.length ? ups + ' of ' + U.length + ' holes' : 'no holes yet'),
      tile('Benchmark', bmLast ? bmLast.total + ' ft' : '\u2013', bmLast ? (bmPrev ? 'last time ' + bmPrev.total + ' ft' : 'total distance \u00b7 lower is better') : 'not played yet', bmLast && bmPrev ? (bmLast.total <= bmPrev.total ? G.SG_GOOD : '#c83a3a') : '#002d5b'),
      tile('Rounds', String(rounds.length), U.length + (U.length === 1 ? ' hole recorded' : ' holes recorded')),
      tile('Gained per round', sg === null ? '\u2013' : G.fmt(sg), 'vs Bucket', sg === null ? '#002d5b' : sg >= 0 ? G.SG_GOOD : '#c83a3a')
    ] }));
    return out;
  }
  function iq() {
    var out = [], A = S.data.iq, tiles = [];
    [['mcq', 'Course management'], ['rules', 'Rules of golf']].forEach(function (q) { var b = IMG.iq.best(q[0]), n = IMG.iq.attempts(q[0]).length; if (b) tiles.push(tile(q[1], IMG.iq.grade(b.score, b.n), 'best \u00b7 ' + n + (n === 1 ? ' try' : ' tries'))); });
    var game = S.data.game; if (game.length) { var bestG = Math.min.apply(null, game.map(function (r) { return r.strokes - (r.par || 4); })); tiles.push(tile('Game', IMG.game.label(bestG + 4, 4) + ' best', 'best of ' + game.length + (game.length === 1 ? ' round' : ' rounds'))); }
    if (tiles.length) out.push(sec('Best results', { tiles: tiles }));
    if (A.length) {
      var by = {}; A.forEach(function (a) { a.answers.forEach(function (x) { var q = (a.qs || IMG.quizdata[a.quiz])[x.i], b = by[q.topic] || (by[q.topic] = { n: 0, of: 0 }); b.of++; if (x.right) b.n++; }); });
      out.push(sec('Accuracy by topic', { bars: shareBars(Object.keys(by).map(function (k) { return { name: k, n: by[k].n, of: by[k].of }; })), note: 'Across all your quizzes.' }));
    }
    return out;
  }
  var TABS = [['putting', 'Putting'], ['short', 'Short game'], ['iq', 'Golf IQ']];
  var EMPTY = { putting: ['No putting yet', 'Log a quick card or a detailed session and your strokes gained shows up here.', 'PuttSetupV2.dc.html', 'Start putting'], short: ['No short game yet', 'Play the up and down course or a few chips and your finishes show up here.', 'ShortSetup.dc.html', 'Start short game'], iq: ['No quiz scores yet', 'Take a quiz or play hole 10 and your results show up here.', 'GolfIQHub.dc.html', 'Open Golf IQ'] };
  IMG.screen('MyProgress', {
    template: IMG.tpl.MyProgress,
    logic: function (DC) {
      return class extends DC {
        constructor(p) { super(p); this.state = { tab: 'putting', open: {} }; }
        renderVals() {
          var self = this, t = this.state.tab, secs = t === 'putting' ? putting() : t === 'short' ? shortgame() : iq(), e = EMPTY[t];
          // every card starts closed: the arrow under its title opens it
          secs.forEach(function (s) { var key = t + '|' + s.title, on = !!self.state.open[key];
            s.open = on; s.expanded = on ? 'true' : 'false';
            s.chev = 'transition: transform 0.2s ease; transform: rotate(' + (on ? 180 : 0) + 'deg)';
            s.toggle = function () { var o = Object.assign({}, self.state.open); o[key] = !on; self.setState({ open: o }); }; });
          var seg = function (on) { return 'height: 44px; border: 0; border-radius: 999px; cursor: pointer; font: 800 13px Archivo, sans-serif; background: ' + (on ? '#002d5b' : 'transparent') + '; color: ' + (on ? '#ffffff' : '#5a6b78'); };
          return {
            tabs: TABS.map(function (x) { var on = t === x[0]; return { label: x[1], on: on, style: seg(on), pick: function () { self.setState({ tab: x[0] }); } }; }),
            sections: secs, empty: secs.length === 0, emptyTitle: e[0], emptyText: e[1], emptyHref: e[2], emptyCta: e[3]
          };
        }
      };
    }
  });
})(window);
