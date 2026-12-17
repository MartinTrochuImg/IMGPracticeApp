/* Lag putting on the real zone 6 and 7 maps: the coach's drill, or random putts you generate. */
(function (g) {
  'use strict';
  var IMG = g.IMG, S = IMG.store, Z = IMG.zones, M = IMG.maps;
  var RESULTS = [['Holed', 0], ['Inside 3 ft', 1.5], ['3 \u2013 6 ft', 4.5], ['6 \u2013 10 ft', 8], ['Over 10 ft', 13]];

  /* zone buttons shown at the top of every map screen */
  IMG.zoneButtons = function (logic, key, ids, after) {
    return ids.map(function (id) {
      var on = S.data[key] === id;
      return { label: 'Zone ' + id, on: on, style: 'height: 36px; padding: 0 14px; border-radius: 999px; border: 0; cursor: pointer; font: 800 13px Archivo, sans-serif; background: ' + (on ? '#002d5b' : 'transparent') + '; color: ' + (on ? '#ffffff' : '#5a6b78'),
        pick: function () { S.set(key, id); if (after) after(id); logic.setState({}); } };
    });
  };

  IMG.lag = {
    coachSession: function (drill) { S.live.lag = { mode: 'coach', zone: drill.zone, drill: drill.name, i: 0, holes: IMG.lib.clone(drill.holes), putts: IMG.lib.drillPutts(drill) }; },
    ownSession: function (zid, holes, count) {
      var zone = Z.get(zid), pool = [], hs = [];
      for (var i = 0; i < 3; i++) { var m = Z.marker(zone, i); hs.push({ x: m.x, y: m.y }); }
      holes.forEach(function (on, i) { if (on) pool.push(i); });
      var putts = [];
      for (var k = 0; k < count; k++) {
        var h = pool[Math.floor(Math.random() * pool.length)];
        var sp = Z.randomPutt(zone, h, 20, 60) || Z.puttSpot(zone, h, 30, 180);
        putts.push({ hole: h, ft: sp.ft, bx: sp.x, by: sp.y, station: null, result: null });
      }
      S.live.lag = { mode: 'own', zone: zid, i: 0, holes: hs, putts: putts };
    },
    finish: function () {
      var s = S.live.lag; if (!s) return;
      var done = s.putts.filter(function (p) { return p.result !== null; });
      if (done.length) S.push('lag', { mode: s.mode, zone: s.zone, drill: s.drill || '', putts: done.map(function (p) { return { ft: p.ft, result: p.result, hole: p.hole }; }) });
      S.live.lag = null;
    }
  };

  /* ---------- the coach's drill: pick one, see every station on the map ---------- */
  IMG.screen('LagCoach', {
    template: IMG.tpl.LagCoach,
    logic: function (DC) {
      return class extends DC {
        constructor(p) { super(p); this.state = { pick: 'builtin' }; }
        renderVals() {
          var self = this, zid = S.data.zonePutt, zone = Z.get(zid), list = IMG.lib.drills(zid);
          var drill = list.filter(function (d) { return d.id === self.state.pick; })[0] || list[0];
          var putts = IMG.lib.drillPutts(drill), pts = [], svg = '', html = '', by = {};
          drill.holes.forEach(function (h) { pts.push(h); }); putts.forEach(function (p) { pts.push({ x: p.bx, y: p.by }); (by[p.hole] = by[p.hole] || []).push(p); });
          var v = M.fit(zone, pts, { H: 500, top: 118, bottom: 110, pad: 36, maxZ: 1.7 });
          Object.keys(by).forEach(function (k) {
            var h = drill.holes[k], far = by[k].reduce(function (a, p) { return p.ft > a.ft ? p : a; }, by[k][0]);
            svg += M.line(v, { x: far.bx, y: far.by }, h, { w: 2, op: 0.95 });
            by[k].forEach(function (p) { svg += M.dot(v, p.bx, p.by); });
          });
          drill.holes.forEach(function (h, i) { svg += M.flag(v, h.x, h.y); if (by[i]) html += M.pill(v, h.x, h.y, (i + 1) + ' \u00b7 ' + by[i].map(function (p) { return p.ft; }).join(' \u00b7 ') + ' ft', { dx: 0, dy: 24, size: 15 }); });
          var chip = function (on) { return 'height: 34px; padding: 0 14px; border-radius: 999px; cursor: pointer; flex-shrink: 0; white-space: nowrap; font: 800 12px Archivo, sans-serif; box-sizing: border-box; border: 2px solid ' + (on ? '#002d5b' : '#e4e7ea') + '; background: ' + (on ? '#002d5b' : '#ffffff') + '; color: ' + (on ? '#ffffff' : '#002d5b'); };
          return {
            mapHtml: M.render(zone, v, svg, html), mapClick: function () {}, zoneName: zone.name, drillName: drill.name, puttCount: putts.length + (putts.length === 1 ? ' putt' : ' putts'),
            zoneBtns: IMG.zoneButtons(self, 'zonePutt', Z.putting),
            picker: list.map(function (d) { var on = d.id === drill.id; return { label: d.name, on: on, style: chip(on), pick: function () { self.setState({ pick: d.id }); } }; }),
            stations: Object.keys(by).map(function (k) { var h = drill.holes[k]; return { n: Number(k) + 1, name: h.name || 'Hole ' + (Number(k) + 1), desc: by[k].length + (by[k].length === 1 ? ' putt' : ' putts'), dist: by[k].map(function (p) { return p.ft; }).join(' \u00b7 ') + ' ft' }; }),
            start: function () { IMG.lag.coachSession(drill); }
          };
        }
      };
    }
  });

  /* ---------- build my own: pick the holes that are open ---------- */
  IMG.screen('LagBuild', {
    template: IMG.tpl.LagBuild,
    logic: function (DC) {
      return class extends DC {
        constructor(p) { super(p); this.state = { holes: [true, true, true], count: 9 }; }
        renderVals() {
          var self = this, s = this.state, zid = S.data.zonePutt, zone = Z.get(zid), pts = [], svg = '', html = '';
          for (var i = 0; i < 3; i++) pts.push(Z.marker(zone, i));
          var v = M.fit(zone, pts, { H: 500, top: 118, bottom: 80, pad: 50, maxZ: 1.5 });
          for (var j = 0; j < 3; j++) { var h = Z.marker(zone, j); svg += M.flag(v, h.x, h.y, s.holes[j] ? 1 : 0.5); html += M.disc(v, h.x, h.y, j, 'Hole ' + (j + 1) + (s.holes[j] ? ', in play' : ', not in play'), s.holes[j]); }
          var k = s.holes.filter(Boolean).length;
          var num = function (on) { return 'height: 44px; border-radius: 14px; cursor: pointer; padding: 0; font-family: \'Barlow Condensed\', \'Arial Narrow\', sans-serif; font-weight: 700; font-size: 24px; box-sizing: border-box; border: 2px solid ' + (on ? '#002d5b' : '#e4e7ea') + '; background: ' + (on ? '#002d5b' : '#ffffff') + '; color: ' + (on ? '#ffffff' : '#002d5b'); };
          return {
            mapHtml: M.render(zone, v, svg, html), zoneName: zone.name, zoneBtns: IMG.zoneButtons(self, 'zonePutt', Z.putting),
            mapClick: function (e) { var b = e.target.closest && e.target.closest('[data-i]'); if (!b) return; var n = Number(b.getAttribute('data-i')); self.setState({ holes: s.holes.map(function (x, q) { return q === n ? !x : x; }) }); },
            holeCount: k === 1 ? '1 hole' : k + ' holes', canGo: k > 0, cannotGo: k === 0,
            counts: [6, 9, 12].map(function (n) { return { n: n, on: s.count === n, style: num(s.count === n), pick: function () { self.setState({ count: n }); } }; }),
            start: function () { IMG.lag.ownSession(zid, s.holes, s.count); }
          };
        }
      };
    }
  });

  /* ---------- one putt at a time ---------- */
  IMG.screen('LagPutt', {
    template: IMG.tpl.LagPutt,
    logic: function (DC) {
      return class extends DC {
        mounted() { if (!S.live.lag) IMG.replace('LagCoach'); }
        renderVals() {
          var self = this, s = S.live.lag;
          if (!s) return { mapHtml: '', mapClick: function () {}, segs: [], results: [], label: '', chipText: '', title: '', sub: '', ftBig: '', small: '', hasResult: false, noResult: true, finish: function () {}, next: function () {}, nextHref: 'LagCoach.dc.html', nextText: '' };
          var zone = Z.get(s.zone), n = s.putts.length, p = s.putts[s.i], h = s.holes[p.hole], b = { x: p.bx, y: p.by };
          var v = M.fit(zone, [h, b], { H: 500, top: 118, bottom: 100, pad: 56, maxZ: 2.4, minZ: 0.8 });
          var svg = M.ring(v, h.x, h.y) + M.flag(v, h.x, h.y) + M.line(v, b, h) + M.ball(v, b.x, b.y);
          var mid = { x: (h.x + b.x) / 2, y: (h.y + b.y) / 2 };
          var dx = h.x - b.x, dy = h.y - b.y, L = Math.hypot(dx, dy) || 1, sx = -dy / L, sy = dx / L; if (M.css(v, mid.x, mid.y).x + sx * 40 < 50) { sx = -sx; sy = -sy; }
          var html = M.pill(v, mid.x + sx * 40 / v.zoom, mid.y + sy * 40 / v.zoom, p.ft + ' ft') + M.tag(v, b.x, b.y, 'From', { dy: 26 }) + M.tag(v, h.x, h.y, 'To \u00b7 hole ' + (p.hole + 1), { dx: 60, dy: -4 });
          var last = s.i === n - 1;
          var segs = s.putts.map(function (q, k) { return { style: 'height: 6px; border-radius: 999px; background: ' + (q.result !== null ? '#0072ce' : (k === s.i ? '#002d5b' : '#d5dbe0')) }; });
          var spans = [2, 2, 2, 3, 3];
          var results = RESULTS.map(function (r, i) {
            var on = p.result === i;
            return { label: r[0], on: on, style: 'grid-column: span ' + spans[i] + '; height: 44px; border-radius: 14px; cursor: pointer; padding: 0; font: 800 13px Archivo, sans-serif; box-sizing: border-box; border: 2px solid ' + (on ? '#002d5b' : '#e4e7ea') + '; background: ' + (on ? '#002d5b' : '#ffffff') + '; color: ' + (on ? '#ffffff' : '#002d5b'), pick: function () { p.result = i; self.setState({}); } };
          });
          return {
            mapHtml: M.render(zone, v, svg, html), mapClick: function () {},
            label: 'Putt ' + (s.i + 1 < 10 ? '0' : '') + (s.i + 1) + ' of ' + n, chipText: p.station || 'Auto-generated', segs: segs,
            title: p.station ? p.station : 'To hole ' + (p.hole + 1), sub: zone.name + ' \u00b7 hole ' + (p.hole + 1), ftBig: p.ft + ' ft', small: 'from the hole',
            results: results, hasResult: p.result !== null, noResult: p.result === null,
            nextHref: last ? 'LagResults.dc.html' : 'LagPutt.dc.html', nextText: last ? 'See results' : 'Next putt',
            next: function () { if (!last) { s.i++; self.setState({}); } else IMG.lag.finish(); },
            finish: function () { IMG.lag.finish(); }
          };
        }
      };
    }
  });

  /* ---------- results ---------- */
  IMG.screen('LagResults', {
    template: IMG.tpl.LagResults,
    logic: function (DC) {
      return class extends DC {
        renderVals() {
          var cur = S.last('lag');
          if (!cur) return { hasData: false, noData: true, kicker: 'Lag putting', bars: [] };
          var P = cur.putts, n = P.length, counts = [0, 0, 0, 0, 0], sum = 0;
          P.forEach(function (p) { counts[p.result]++; sum += RESULTS[p.result][1]; });
          var inside6 = counts[0] + counts[1] + counts[2], avg = sum / n;
          var bars = RESULTS.map(function (r, i) { return { name: r[0], n: counts[i], fill: 'height: 100%; border-radius: 999px; width: ' + Math.round(counts[i] / n * 100) + '%; background: ' + (i >= 3 ? '#c83a3a' : '#0072ce') }; });
          return {
            hasData: true, noData: false, kicker: (cur.mode === 'coach' ? (cur.drill || 'Coach\u2019s drill') : 'Random putts') + ' \u00b7 Zone ' + cur.zone + ' \u00b7 ' + n + (n === 1 ? ' putt' : ' putts'),
            avg: avg.toFixed(1) + ' ft', sub: counts[0] + ' holed \u00b7 ' + inside6 + ' of ' + n + ' inside 6 ft', bars: bars,
            insight: inside6 / n >= 0.6 ? 'Most of your lag putts finished inside 6 ft. Try a longer range next time to push your speed control.' : 'Only ' + inside6 + ' of ' + n + ' finished inside 6 ft. Hit ten putts from 30 ft and think only about pace.'
          };
        }
      };
    }
  });
})(window);
