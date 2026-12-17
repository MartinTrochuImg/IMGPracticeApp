/* Short game on the real zone 8 and 9 maps: shot testing, randomized shots and the up and down course.
   Lies come from the aerial photo itself, distances from its scale bar. */
(function (g) {
  'use strict';
  var IMG = g.IMG, S = IMG.store, Z = IMG.zones, M = IMG.maps;
  var LIES = ['Fringe', 'Fairway', 'Rough', 'Bunker'];

  function flagsOf(zone) { var a = []; for (var i = 0; i < 4; i++) { var m = Z.marker(zone, i); a.push({ x: m.x, y: m.y }); } return a; }
  function pickCourse(logic, type, zid) {
    var list = IMG.lib.courses(type, zid);
    return { list: list, course: list.filter(function (c) { return c.id === logic.state.pick; })[0] || list[0] };
  }
  function pickerChips(logic, list, course) {
    var chip = function (on) { return 'height: 34px; padding: 0 14px; border-radius: 999px; cursor: pointer; flex-shrink: 0; white-space: nowrap; font: 800 12px Archivo, sans-serif; box-sizing: border-box; border: 2px solid ' + (on ? '#002d5b' : '#e4e7ea') + '; background: ' + (on ? '#002d5b' : '#ffffff') + '; color: ' + (on ? '#ffffff' : '#002d5b'); };
    return list.map(function (c) { var on = c.id === course.id; return { label: c.name, on: on, style: chip(on), pick: function () { logic.setState({ pick: c.id }); } }; });
  }

  /* random shots from the settings (lies, open flags, yard range) */
  function randomOne(zone, st) {
    var flags = [], lies = [];
    st.flags.forEach(function (on, i) { if (on) flags.push(i); }); st.lies.forEach(function (on, i) { if (on) lies.push(LIES[i]); });
    for (var t = 0; t < 40; t++) {
      var f = flags[Math.floor(Math.random() * flags.length)], l = lies[Math.floor(Math.random() * lies.length)];
      var sp = Z.randomSpot(zone, f, [l], st.min, st.max);
      if (sp) return { lie: sp.lie, yds: Math.max(1, Math.round(sp.dist)), flag: sp.flag, bx: sp.x, by: sp.y };
    }
    var any = Z.randomSpot(zone, flags[0], lies, Math.max(4, st.min - 4), st.max + 6) || Z.randomSpot(zone, flags[0], LIES, 4, 30);
    return { lie: any.lie, yds: Math.max(1, Math.round(any.dist)), flag: any.flag, bx: any.x, by: any.y };
  }
  function randomShots(zone, st, n) { var out = []; for (var i = 0; i < n; i++) out.push(randomOne(zone, st)); return out; }
  IMG.shortgame = { randomShots: randomShots, randomOne: randomOne };

  /* the shot map: every flag, the target ringed, a line, the cone and the ball */
  function shotMap(zone, shot, flags) {
    var f = flags[shot.flag], b = { x: shot.bx, y: shot.by };
    var v = M.fit(zone, [f, b], { H: 420, top: 112, bottom: 70, pad: 52, maxZ: 2.3, minZ: 0.9 });
    var svg = '';
    flags.forEach(function (o, i) { if (i !== shot.flag) svg += M.flag(v, o.x, o.y, 0.5); });
    svg += M.ring(v, f.x, f.y) + M.flag(v, f.x, f.y) + M.line(v, b, f) + M.cone(v, b.x, b.y - 9 / v.zoom) + M.ball(v, b.x, b.y);
    var mid = { x: (f.x + b.x) / 2, y: (f.y + b.y) / 2 }, dx = f.x - b.x, dy = f.y - b.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    if (M.css(v, mid.x, mid.y).x + nx * 40 < 60 || M.css(v, mid.x, mid.y).x + nx * 40 > 330) { nx = -nx; ny = -ny; }
    var html = M.pill(v, mid.x + nx * 36 / v.zoom, mid.y + ny * 36 / v.zoom, shot.yds + ' yds') + M.tag(v, b.x, b.y, shot.lie, { dy: 30 });
    return M.render(zone, v, svg, html);
  }
  function overview(zone, shots, H, bottom, flags) {
    var pts = [], svg = '', html = '';
    shots.forEach(function (s) { pts.push({ x: s.bx, y: s.by }); pts.push(flags[s.flag]); });
    var v = M.fit(zone, pts, { H: H || 500, top: 118, bottom: bottom || 70, pad: 44, maxZ: 1.8 });
    shots.forEach(function (s) { svg += M.line(v, { x: s.bx, y: s.by }, flags[s.flag], { w: 2, op: 0.95 }); });
    shots.forEach(function (s) { svg += M.cone(v, s.bx, s.by - 9 / v.zoom) + M.ball(v, s.bx, s.by, 5); });
    flags.forEach(function (o) { svg += M.flag(v, o.x, o.y); });
    shots.forEach(function (s, i) { html += M.badge(v, s.bx, s.by, i + 1, { dy: -32 }) + M.pill(v, s.bx, s.by, s.yds + ' yds', { dy: 26, size: 15 }); });
    return M.render(zone, v, svg, html);
  }

  /* ---------- testing: all four shots on the map ---------- */
  IMG.screen('ShortTestOverview', {
    template: IMG.tpl.ShortTestOverview,
    logic: function (DC) {
      return class extends DC {
        constructor(p) { super(p); this.state = { pick: 'builtin' }; }
        renderVals() {
          var self = this, zone = Z.get(S.data.zoneChip), pc = pickCourse(this, 'test', zone.id), course = pc.course, shots = IMG.lib.courseShots(course);
          return {
            mapHtml: overview(zone, shots, 500, 120, course.flags), mapClick: function () {}, zoneName: zone.name, courseName: course.name, zoneBtns: IMG.zoneButtons(self, 'zoneChip', Z.chipping),
            picker: pickerChips(self, pc.list, course),
            stations: shots.map(function (s, i) { return { n: i + 1, lie: s.lie, sub: 'To flag ' + (s.flag + 1), yds: s.yds + ' yds' }; }),
            start: function () { S.live.short = { mode: 'test', zone: zone.id, course: course.name, i: 0, flags: IMG.lib.clone(course.flags), shots: shots.map(function (x) { return Object.assign({ finish: null, feet: 6 }, x); }) }; }
          };
        }
      };
    }
  });

  /* ---------- randomized: set up ---------- */
  function setupLogic(opts) {
    return function (DC) {
      return class extends DC {
        constructor(p) { super(p); this.state = { lies: [true, true, true, true], flags: [true, true, true, false], count: opts.counts[1], min: opts.min, max: opts.max }; }
        renderVals() {
          var self = this, s = this.state, zone = Z.get(S.data.zoneChip), pts = [], svg = '', html = '';
          for (var i = 0; i < 4; i++) pts.push(Z.marker(zone, i));
          var v = M.fit(zone, pts, { H: 500, top: 118, bottom: opts.bottom, pad: 50, maxZ: 1.7 });
          for (var j = 0; j < 4; j++) { var o = Z.marker(zone, j); svg += M.flag(v, o.x, o.y, s.flags[j] ? 1 : 0.5); html += M.disc(v, o.x, o.y, j, 'Flag ' + (j + 1) + (s.flags[j] ? ', open today' : ', not in play'), s.flags[j]); }
          var k = s.flags.filter(Boolean).length, ok = k > 0 && s.lies.some(Boolean);
          var chip = function (on) { return 'height: 44px; border-radius: 14px; cursor: pointer; padding: 0; font: 800 13px Archivo, sans-serif; box-sizing: border-box; border: 2px solid ' + (on ? '#002d5b' : '#e4e7ea') + '; background: ' + (on ? '#002d5b' : '#ffffff') + '; color: ' + (on ? '#ffffff' : '#002d5b'); };
          var num = function (on) { return 'height: 44px; border-radius: 14px; cursor: pointer; padding: 0; font-family: \'Barlow Condensed\', \'Arial Narrow\', sans-serif; font-weight: 700; font-size: 24px; box-sizing: border-box; border: 2px solid ' + (on ? '#002d5b' : '#e4e7ea') + '; background: ' + (on ? '#002d5b' : '#ffffff') + '; color: ' + (on ? '#ffffff' : '#002d5b'); };
          return {
            mapHtml: M.render(zone, v, svg, html), backHref: opts.back, zoneBtns: IMG.zoneButtons(self, 'zoneChip', Z.chipping),
            mapClick: function (e) { var b = e.target.closest && e.target.closest('[data-i]'); if (!b) return; var n = Number(b.getAttribute('data-i')); self.setState({ flags: s.flags.map(function (x, q) { return q === n ? !x : x; }) }); },
            flagCount: k === 1 ? '1 flag' : k + ' flags',
            lies: LIES.map(function (nm, i) { return { name: nm, on: s.lies[i], style: chip(s.lies[i]), pick: function () { self.setState({ lies: s.lies.map(function (x, q) { return q === i ? !x : x; }) }); } }; }),
            counts: opts.counts.map(function (n) { return { n: n, on: s.count === n, style: num(s.count === n), pick: function () { self.setState({ count: n }); } }; }),
            minYd: s.min, maxYd: s.max, rangeText: s.min + ' \u2013 ' + s.max + ' yds',
            setMin: function (e) { self.setState({ min: Math.min(Number(e.target.value), s.max - 3) }); },
            setMax: function (e) { self.setState({ max: Math.max(Number(e.target.value), s.min + 3) }); },
            canGo: ok, cannotGo: !ok,
            start: function () { opts.start(zone, s); }
          };
        }
      };
    };
  }
  IMG.screen('ShortRandSetup', { template: IMG.tpl.ShortRandSetup, logic: setupLogic({ back: 'ShortSetup.dc.html', counts: [4, 6, 8, 10], min: 10, max: 25, bottom: 120,
    start: function (zone, s) { S.live.short = { mode: 'rand', zone: zone.id, i: 0, flags: flagsOf(zone), settings: { lies: s.lies.slice(), flags: s.flags.slice(), min: s.min, max: s.max }, shots: randomShots(zone, s, s.count).map(function (x) { x.finish = null; x.feet = 6; return x; }) }; } }) });
  IMG.screen('UpDownRand', { template: IMG.tpl.UpDownRand, logic: setupLogic({ back: 'ShortSetup.dc.html', counts: [6, 9, 12, 18], min: 10, max: 22, bottom: 160,
    start: function (zone, s) { S.live.updown = { mode: 'rand', zone: zone.id, i: 0, flags: flagsOf(zone), holes: randomShots(zone, s, s.count).map(function (x) { x.score = null; return x; }) }; } }) });

  /* ---------- one shot at a time, testing or randomized ---------- */
  var CELLS = [['longL', 'Long left'], ['long', 'Long'], ['longR', 'Long right'], ['left', 'Left'], ['holed', 'Holed'], ['right', 'Right'], ['shortL', 'Short left'], ['short', 'Short'], ['shortR', 'Short right']];
  IMG.screen('ShortShot', {
    template: IMG.tpl.ShortShot,
    logic: function (DC) {
      return class extends DC {
        mounted() { if (!S.live.short) IMG.replace('ShortSetup'); }
        renderVals() {
          var self = this, s = S.live.short;
          if (!s) return { mapHtml: '', mapClick: function () {}, backHref: 'ShortSetup.dc.html', isRand: false, segs: [], grid: [], last: false, notLast: false, label: '', chipText: '', title: '', sub: '', yardsBig: '', small: '', feetText: '', feetUp: function () {}, feetDown: function () {}, next: function () {}, finish: function () {}, reroll: function () {} };
          var zone = Z.get(s.zone), n = s.shots.length, sh = s.shots[s.i], last = s.i === n - 1;
          var cell = function (on, holed) { return 'height: 40px; border-radius: 12px; cursor: pointer; padding: 0; font: 800 11px Archivo, sans-serif; box-sizing: border-box; border: 2px solid ' + (on ? '#002d5b' : (holed ? '#0072ce' : '#e4e7ea')) + '; background: ' + (on ? '#002d5b' : '#ffffff') + '; color: ' + (on ? '#ffffff' : '#002d5b'); };
          return {
            mapHtml: shotMap(zone, sh, s.flags), mapClick: function () {}, isRand: s.mode === 'rand', backHref: s.mode === 'rand' ? 'ShortRandSetup.dc.html' : 'ShortTestOverview.dc.html',
            label: 'Shot ' + (s.i + 1) + ' of ' + n, chipText: s.mode === 'rand' ? 'Auto-generated' : zone.name, title: sh.lie, sub: 'To flag ' + (sh.flag + 1) + ' \u00b7 ' + zone.name, yardsBig: sh.yds + ' yds', small: 'to the flag',
            segs: s.shots.map(function (q, k) { return { style: 'height: 6px; border-radius: 999px; background: ' + (q.finish ? '#0072ce' : (k === s.i ? '#002d5b' : '#d5dbe0')) }; }),
            grid: CELLS.map(function (c) { var on = sh.finish === c[0]; return { label: c[1], on: on, style: cell(on, c[0] === 'holed'), pick: function () { sh.finish = c[0]; sh.feet = c[0] === 'holed' ? 0 : (sh.feet === 0 ? 6 : sh.feet); self.setState({}); } }; }),
            feetText: sh.feet + ' ft', feetUp: function () { sh.feet = Math.min(60, sh.feet + 1); if (sh.finish === 'holed') sh.finish = null; self.setState({}); }, feetDown: function () { sh.feet = Math.max(0, sh.feet - 1); self.setState({}); },
            last: last, notLast: !last,
            next: function () { s.i++; self.setState({}); g.scrollTo(0, 0); },
            finish: function () { var done = s.shots.filter(function (q) { return q.finish; }); if (done.length) S.push('short', { mode: s.mode, zone: s.zone, shots: done.map(function (q) { return { lie: q.lie, yds: q.yds, finish: q.finish, feet: q.feet }; }) }); S.live.short = null; },
            reroll: function () { if (s.settings) { var fresh = randomOne(zone, s.settings); fresh.finish = null; fresh.feet = 6; s.shots[s.i] = fresh; self.setState({}); } }
          };
        }
      };
    }
  });

  /* ---------- up and down: the coach's course ---------- */
  IMG.screen('UpDownCoach', {
    template: IMG.tpl.UpDownCoach,
    logic: function (DC) {
      return class extends DC {
        constructor(p) { super(p); this.state = { pick: 'builtin' }; }
        renderVals() {
          var self = this, zone = Z.get(S.data.zoneChip), pc = pickCourse(this, 'updown', zone.id), course = pc.course, holes = IMG.lib.courseShots(course);
          return {
            mapHtml: overview(zone, holes, 500, 150, course.flags), mapClick: function () {}, zoneName: zone.name, courseName: course.name, holeCount: holes.length + (holes.length === 1 ? ' hole' : ' holes'), zoneBtns: IMG.zoneButtons(self, 'zoneChip', Z.chipping),
            picker: pickerChips(self, pc.list, course),
            stations: holes.map(function (h, i) { return { n: i + 1, lie: h.lie, yds: h.yds + ' yds' }; }),
            start: function () { S.live.updown = { mode: 'coach', zone: zone.id, course: course.name, i: 0, flags: IMG.lib.clone(course.flags), holes: holes.map(function (h) { return Object.assign({}, h, { score: null }); }) }; }
          };
        }
      };
    }
  });

  /* ---------- up and down: score one hole at a time ---------- */
  IMG.screen('UpDownHole', {
    template: IMG.tpl.UpDownHole,
    logic: function (DC) {
      return class extends DC {
        mounted() { if (!S.live.updown) IMG.replace('UpDownCoach'); }
        renderVals() {
          var self = this, s = S.live.updown;
          if (!s) return { mapHtml: '', mapClick: function () {}, segs: [], opts: [], label: '', chipText: '', title: '', sub: '', yardsBig: '', small: '', verdict: '', verdictColor: '#5a6b78', upText: '', totalText: '', showNext: false, showFinish: false, showWait: true, next: function () {}, finish: function () {} };
          var zone = Z.get(s.zone), n = s.holes.length, h = s.holes[s.i], last = s.i === n - 1, sc = h.score;
          var btn = function (on) { return 'height: 64px; border-radius: 16px; cursor: pointer; padding: 0; font-family: \'Barlow Condensed\', \'Arial Narrow\', sans-serif; font-variant-numeric: tabular-nums; font-weight: 700; font-size: 36px; box-sizing: border-box; border: 2px solid ' + (on ? '#002d5b' : '#e4e7ea') + '; background: ' + (on ? '#002d5b' : '#ffffff') + '; color: ' + (on ? '#ffffff' : '#002d5b'); };
          var played = s.holes.filter(function (x) { return x.score !== null; }), ups = played.filter(function (x) { return x.score <= 2; }).length, total = played.reduce(function (a, x) { return a + x.score; }, 0);
          return {
            mapHtml: shotMap(zone, h, s.flags), mapClick: function () {},
            label: 'Hole ' + (s.i + 1) + ' of ' + n, chipText: 'Par 2', title: h.lie, sub: 'To flag ' + (h.flag + 1) + ' \u00b7 ' + zone.name, yardsBig: h.yds + ' yds', small: 'to the flag',
            segs: s.holes.map(function (q, k) { return { style: 'height: 6px; border-radius: 999px; background: ' + (q.score !== null ? '#0072ce' : (k === s.i ? '#002d5b' : '#d5dbe0')) }; }),
            opts: [1, 2, 3, 4, 5].map(function (v) { return { label: v === 5 ? '5+' : String(v), on: sc === v, style: btn(sc === v), pick: function () { h.score = v; self.setState({}); } }; }),
            verdict: sc === null ? 'Tap the number of shots it took' : (sc === 1 ? 'Holed out' : (sc === 2 ? 'Up and down' : 'No up and down')), verdictColor: sc === null ? '#5a6b78' : (sc <= 2 ? '#0072ce' : '#c83a3a'),
            upText: ups + ' of ' + played.length, totalText: String(total),
            showNext: !last && sc !== null, showFinish: last && sc !== null, showWait: sc === null,
            next: function () { s.i++; self.setState({}); g.scrollTo(0, 0); },
            finish: function () { var done = s.holes.filter(function (x) { return x.score !== null; }); if (done.length) S.push('updown', { mode: s.mode, zone: s.zone, holes: done.map(function (x) { return { lie: x.lie, yds: x.yds, score: x.score }; }) }); S.live.updown = null; }
          };
        }
      };
    }
  });

  /* ---------- up and down: results ---------- */
  IMG.screen('UpDownCard', {
    template: IMG.tpl.UpDownCard,
    logic: function (DC) {
      return class extends DC {
        renderVals() {
          var list = S.data.updown, cur = list[list.length - 1];
          if (!cur) return { hasData: false, noData: true, kicker: 'Up & down', rows: [], lieBars: [] };
          var H = cur.holes, n = H.length, ups = H.filter(function (h) { return h.score <= 2; }).length, total = H.reduce(function (a, h) { return a + h.score; }, 0);
          var byLie = {}; H.forEach(function (h) { var b = byLie[h.lie] || (byLie[h.lie] = { n: 0, ups: 0 }); b.n++; if (h.score <= 2) b.ups++; });
          var bars = Object.keys(byLie).map(function (k) { var b = byLie[k], pct = Math.round(b.ups / b.n * 100); return { name: k, pct: pct, fill: 'height: 100%; border-radius: 999px; width: ' + pct + '%; background: ' + (pct < 50 ? '#c83a3a' : '#0072ce'), txt: b.ups + ' of ' + b.n }; });
          var worst = null; bars.forEach(function (b) { if (!worst || b.pct < worst.pct) worst = b; });
          var prev = list.length > 1 ? list[list.length - 2] : null;
          return {
            hasData: true, noData: false, kicker: (cur.mode === 'coach' ? 'Coach\u2019s course' : 'Randomized course') + ' \u00b7 Zone ' + cur.zone + ' \u00b7 ' + n + ' holes',
            ups: ups + ' of ' + n, sub: Math.round(ups / n * 100) + '% \u00b7 ' + total + ' shots on ' + n + ' holes \u00b7 par ' + (n * 2),
            hasPrev: !!prev, prevText: prev ? prev.holes.filter(function (h) { return h.score <= 2; }).length + ' of ' + prev.holes.length : '',
            rows: H.map(function (h, i) { var good = h.score <= 2; return { n: i + 1, lie: h.lie, yds: h.yds + ' yds', score: h.score >= 5 ? '5+' : String(h.score), chip: 'min-width: 40px; height: 36px; border-radius: 12px; font-family: \'Barlow Condensed\', \'Arial Narrow\', sans-serif; font-weight: 700; font-size: 24px; display: flex; align-items: center; justify-content: center; background: ' + (good ? '#0072ce' : '#fdeaea') + '; color: ' + (good ? '#ffffff' : '#8f1f1f') }; }),
            lieBars: bars,
            insightTitle: worst && worst.pct < 100 ? worst.name : 'Clean card', insightText: worst && worst.pct < 100 ? 'You got up and down on ' + worst.txt + ' from the ' + worst.name.toLowerCase() + '. Try a randomized course with only ' + worst.name.toLowerCase() + ' lies.' : 'Every hole finished in two or fewer. Try longer yardages next time.'
          };
        }
      };
    }
  });
})(window);
