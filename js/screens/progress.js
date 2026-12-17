/* My progress: everything is worked out from what was logged on this phone. Nothing here is sample data. */
(function (g) {
  'use strict';
  var IMG = g.IMG, S = IMG.store, G = IMG.golf;
  var MID = 'position: absolute; left: 50%; top: -3px; bottom: -3px; width: 1.5px; background: #7c8798';
  function pct(a, b) { return b ? Math.round(a / b * 100) : 0; }
  function sgBars(rows) {
    var max = 0.5; rows.forEach(function (r) { if (r.n) max = Math.max(max, Math.abs(r.sg)); });
    return rows.filter(function (r) { return r.n; }).map(function (r) {
      var good = r.sg >= 0, w = Math.min(50, Math.abs(r.sg) / max * 50);
      return { name: r.name, txt: G.fmt(r.sg), color: good ? '#0072ce' : '#c83a3a', mid: MID, fill: 'position: absolute; top: 2px; bottom: 2px; border-radius: 3px; background: ' + (good ? '#0072ce' : '#c83a3a') + '; width: ' + w.toFixed(1) + '%; ' + (good ? 'left: 50%' : 'right: 50%') };
    });
  }
  function shareBars(rows) { // rows: {name, n, of}
    return rows.map(function (r) { var p = pct(r.n, r.of); return { name: r.name, txt: p + '%', color: '#10212f', mid: 'display: none', fill: 'position: absolute; left: 0; top: 2px; bottom: 2px; border-radius: 3px; background: #0072ce; width: ' + p + '%' }; });
  }
  function sec(title, o) { o.title = title; o.hasTiles = !!o.tiles; o.hasBars = !!o.bars; o.hasNote = !!o.note; o.tiles = o.tiles || []; o.bars = o.bars || []; o.note = o.note || ''; return o; }
  var tile = function (name, value, sub, color) { return { name: name, value: value, sub: sub || '', color: color || '#002d5b' }; };
  var BUCKETS = [['3 \u2013 6 ft', 0, 6], ['7 \u2013 12 ft', 7, 12], ['13 \u2013 20 ft', 13, 20], ['21 ft and up', 21, 999]];

  function putting() {
    var out = [], sessions = S.data.putting, P = [];
    sessions.forEach(function (s) { s.putts.forEach(function (p) { P.push(p); }); });
    if (P.length) {
      var tot = 0; sessions.forEach(function (s) { tot += G.sumSG(s.putts).total; });
      var short = P.filter(function (p) { return p.ft <= 6; }), made6 = short.filter(function (p) { return p.putts === 1; }).length, three = P.filter(function (p) { return p.putts >= 3; }).length;
      out.push(sec('Putting so far', { tiles: [tile('Sessions', String(sessions.length), P.length + ' putts logged'), tile('Gained per session', G.fmt(tot / sessions.length), 'vs Scratch', tot >= 0 ? '#0072ce' : '#c83a3a'), tile('Made inside 6 ft', short.length ? pct(made6, short.length) + '%' : '\u2013', short.length ? made6 + ' of ' + short.length : 'no putts yet'), tile('Three-putts', String(three), 'of ' + P.length + ' putts', three ? '#c83a3a' : '#002d5b')] }));
      out.push(sec('Strokes gained, recent sessions', { bars: sgBars(sessions.slice(-6).map(function (s) { return { name: G.dateLabel(s.ts) + (s.kind === 'proper' ? ' \u00b7 P' : ' \u00b7 Q'), sg: G.sumSG(s.putts).total, n: 1 }; })), note: 'P is a detailed session, Q is a quick card.' }));
      out.push(sec('Strokes gained by distance', { bars: sgBars(BUCKETS.map(function (b) { var sg = 0, n = 0; P.forEach(function (p) { if (p.ft >= b[1] && p.ft <= b[2]) { sg += G.expected(p) - p.putts; n++; } }); return { name: b[0], sg: sg, n: n }; })) }));
      var miss = P.filter(function (p) { return p.first && p.first !== 'made'; });
      if (miss.length) {
        var has = function (p, w) { return p.first.toLowerCase().indexOf(w) > -1; };
        out.push(sec('Where your first-putt misses finish', { bars: shareBars([{ name: 'Short', n: miss.filter(function (p) { return has(p, 'short'); }).length, of: miss.length }, { name: 'Long', n: miss.filter(function (p) { return has(p, 'long'); }).length, of: miss.length }, { name: 'Left', n: miss.filter(function (p) { return /left|l$/i.test(p.first) && p.first !== 'right'; }).length, of: miss.length }, { name: 'Right', n: miss.filter(function (p) { return /right|r$/i.test(p.first) && p.first !== 'left'; }).length, of: miss.length }]), note: 'Out of ' + miss.length + ' missed first putts.' }));
      }
      var pr = P.filter(function (p) { return p.speedOk !== undefined && p.first; });
      if (pr.length) out.push(sec('Reading the green', { tiles: [tile('Speed misreads', pct(pr.filter(function (p) { return p.speedOk === false; }).length, pr.length) + '%', 'of ' + pr.length + ' putts'), tile('Line misreads', pct(pr.filter(function (p) { return p.lineOk === false; }).length, pr.length) + '%', 'of ' + pr.length + ' putts')] }));
    }
    var lag = []; S.data.lag.forEach(function (s) { s.putts.forEach(function (p) { lag.push(p); }); });
    if (lag.length) {
      var mids = [0, 1.5, 4.5, 8, 13], avg = lag.reduce(function (a, p) { return a + mids[p.result]; }, 0) / lag.length, in6 = lag.filter(function (p) { return p.result <= 2; }).length;
      out.push(sec('Lag putting', { tiles: [tile('Average leave', avg.toFixed(1) + ' ft', lag.length + ' putts'), tile('Inside 6 ft', pct(in6, lag.length) + '%', in6 + ' of ' + lag.length)] }));
    }
    return out;
  }
  function shortgame() {
    var out = [], U = [], sh = [];
    S.data.updown.forEach(function (r) { r.holes.forEach(function (h) { U.push(h); }); });
    S.data.short.forEach(function (r) { r.shots.forEach(function (x) { sh.push(x); }); });
    if (U.length) {
      var ups = U.filter(function (h) { return h.score <= 2; }).length, byLie = {};
      U.forEach(function (h) { var b = byLie[h.lie] || (byLie[h.lie] = { n: 0, of: 0 }); b.of++; if (h.score <= 2) b.n++; });
      out.push(sec('Up and down', { tiles: [tile('Up and down', pct(ups, U.length) + '%', ups + ' of ' + U.length + ' holes'), tile('Rounds', String(S.data.updown.length), 'courses played')] }));
      out.push(sec('Up and down by lie', { bars: shareBars(Object.keys(byLie).map(function (k) { return { name: k, n: byLie[k].n, of: byLie[k].of }; })) }));
    }
    if (sh.length) {
      var holed = sh.filter(function (x) { return x.finish === 'holed'; }).length, in6 = sh.filter(function (x) { return x.finish === 'holed' || x.feet <= 6; }).length;
      var done = sh.filter(function (x) { return x.finish !== 'holed'; });
      out.push(sec('Short game shots', { tiles: [tile('Shots logged', String(sh.length), holed + ' holed'), tile('Inside 6 ft', pct(in6, sh.length) + '%', in6 + ' of ' + sh.length)] }));
      var by = {}; sh.forEach(function (x) { var b = by[x.lie] || (by[x.lie] = { n: 0, ft: 0 }); b.n++; b.ft += x.finish === 'holed' ? 0 : x.feet; });
      out.push(sec('Average finish by lie', { bars: Object.keys(by).map(function (k) { var ft = by[k].ft / by[k].n; return { name: k, txt: ft.toFixed(1) + ' ft', color: '#10212f', mid: 'display: none', fill: 'position: absolute; left: 0; top: 2px; bottom: 2px; border-radius: 3px; background: ' + (ft > 10 ? '#c83a3a' : '#0072ce') + '; width: ' + Math.min(100, ft / 20 * 100).toFixed(0) + '%' }; }), note: 'Shorter bars are better. Holed shots count as 0 ft.' }));
      if (done.length) { var has = function (x, w) { return x.finish.toLowerCase().indexOf(w) > -1; }; out.push(sec('Where misses finish', { bars: shareBars([{ name: 'Short', n: done.filter(function (x) { return has(x, 'short'); }).length, of: done.length }, { name: 'Long', n: done.filter(function (x) { return has(x, 'long'); }).length, of: done.length }, { name: 'Left', n: done.filter(function (x) { return x.finish === 'left' || /L$/.test(x.finish); }).length, of: done.length }, { name: 'Right', n: done.filter(function (x) { return x.finish === 'right' || /R$/.test(x.finish); }).length, of: done.length }]) })); }
    }
    return out;
  }
  function iq() {
    var out = [], A = S.data.iq, tiles = [];
    [['mcq', 'Multiple choice'], ['rules', 'Rules of golf'], ['coach', 'Coach\u2019s questions']].forEach(function (q) { var b = IMG.iq.best(q[0]), n = IMG.iq.attempts(q[0]).length; if (b) tiles.push(tile(q[1], b.score + '/' + b.n, 'best \u00b7 ' + n + (n === 1 ? ' try' : ' tries'))); });
    var game = S.data.game; if (game.length) { var bestG = Math.min.apply(null, game.map(function (r) { return r.strokes; })); tiles.push(tile('Hole 10', IMG.game.label(bestG), 'best of ' + game.length + (game.length === 1 ? ' round' : ' rounds'))); }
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
        constructor(p) { super(p); this.state = { tab: 'putting' }; }
        renderVals() {
          var self = this, t = this.state.tab, secs = t === 'putting' ? putting() : t === 'short' ? shortgame() : iq(), e = EMPTY[t];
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
