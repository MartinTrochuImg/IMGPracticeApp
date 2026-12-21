/* Lag putting on the real zone 6 and 7 maps: the coach's drill, or putts generated from the holes you place today. */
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

  var todayHoles = IMG.lib.todayHoles, MAX_HOLES = 9; // today's holes are kept for the day, per zone (see library.js)

  /* a starting spot on the green for a hole, as far as the green allows */
  function spotFor(zone, h) {
    return Z.randomPutt(zone, h, 20, 60) || Z.randomPutt(zone, h, 10, 30) || Z.puttSpot(zone, h, 12, 180) || Z.randomPutt(zone, h, 4, 12);
  }

  IMG.lag = {
    todayHoles: todayHoles, MAX_HOLES: MAX_HOLES,
    coachSession: function (drill) { S.live.lag = { mode: 'coach', zone: drill.zone, drill: drill.name, i: 0, holes: IMG.lib.clone(drill.holes), putts: IMG.lib.drillPutts(drill) }; },
    /* holes: the spots the player placed today. Every hole gets used before any repeats. */
    ownSession: function (zid, holes, count) {
      var zone = Z.get(zid), hs = holes.map(function (h) { return { x: h.x, y: h.y }; }), order = [], putts = [];
      for (var k = 0; putts.length < count && k < count * 3; k++) {
        if (!order.length) { order = hs.map(function (h, i) { return i; }); order.sort(function () { return Math.random() - 0.5; }); }
        var i = order.pop(), sp = spotFor(zone, hs[i]);
        if (sp) putts.push({ hole: i, ft: sp.ft, bx: sp.x, by: sp.y, station: null, result: null });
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

  /* tap the map to hide or show the panel */
  function toggleSheet(map) { map.setCollapsed(!map.collapsed); }

  /* ---------- the coach's drill: pick one, see every station on the map.
     Nothing links here for now: coach drills will live in Putting > Drills. ---------- */
  IMG.screen('LagCoach', {
    template: IMG.tpl.LagCoach,
    logic: function (DC) {
      return class extends DC {
        constructor(p) {
          super(p); var self = this; this.state = { pick: 'builtin' };
          this.map = IMG.zoomMap(this, { sheetH: 404, maxZ: 1.3, points: function () { return self.pts; }, draw: function (v) { return self.draw(v); }, tap: function (pt, g, map) { toggleSheet(map); } });
        }
        mounted(c) { this.map.attach(c); }
        unmount() { this.map.detach(); }
        draw(v) {
          var d = this.cur, svg = '', html = '';
          Object.keys(d.by).forEach(function (k) {
            var h = d.drill.holes[k], far = d.by[k].reduce(function (a, p) { return p.ft > a.ft ? p : a; }, d.by[k][0]);
            svg += M.line(v, { x: far.bx, y: far.by }, h, { w: 2, op: 0.95 });
            d.by[k].forEach(function (p) { svg += M.dot(v, p.bx, p.by); });
          });
          d.drill.holes.forEach(function (h, i) { svg += M.flag(v, h.x, h.y); if (d.by[i]) html += M.pill(v, h.x, h.y, (i + 1) + ' \u00b7 ' + d.by[i].map(function (p) { return p.ft; }).join(' \u00b7 ') + ' ft', { dx: 0, dy: 24, size: 15 }); });
          return { svg: svg, html: html };
        }
        renderVals() {
          var self = this, zid = S.data.zonePutt, zone = Z.get(zid), list = IMG.lib.drills(zid);
          var drill = list.filter(function (d) { return d.id === self.state.pick; })[0] || list[0];
          var putts = IMG.lib.drillPutts(drill), pts = [], by = {};
          drill.holes.forEach(function (h) { pts.push(h); }); putts.forEach(function (p) { pts.push({ x: p.bx, y: p.by }); (by[p.hole] = by[p.hole] || []).push(p); });
          if (this.drawn !== zid + '/' + drill.id) { this.drawn = zid + '/' + drill.id; this.map.refit(); }
          this.pts = pts; this.cur = { drill: drill, by: by };
          var chip = function (on) { return 'height: 34px; padding: 0 14px; border-radius: 999px; cursor: pointer; flex-shrink: 0; white-space: nowrap; font: 800 12px Archivo, sans-serif; box-sizing: border-box; border: 2px solid ' + (on ? '#002d5b' : '#e4e7ea') + '; background: ' + (on ? '#002d5b' : '#ffffff') + '; color: ' + (on ? '#ffffff' : '#002d5b'); };
          var holes = Object.keys(by).length;
          return Object.assign(this.map.vals(zone), {
            mapLabel: 'Map of ' + zone.name + ' with the drill. Pinch or use the buttons to zoom.',
            zoneName: zone.name, drillName: drill.name, puttCount: putts.length + (putts.length === 1 ? ' putt' : ' putts'),
            zoneBtns: IMG.zoneButtons(self, 'zonePutt', Z.putting),
            picker: list.map(function (d) { var on = d.id === drill.id; return { label: d.name, on: on, style: chip(on), pick: function () { self.setState({ pick: d.id }); } }; }),
            stations: Object.keys(by).map(function (k) { var h = drill.holes[k]; return { n: Number(k) + 1, name: h.name || 'Hole ' + (Number(k) + 1), desc: by[k].length + (by[k].length === 1 ? ' putt' : ' putts'), dist: by[k].map(function (p) { return p.ft; }).join(' \u00b7 ') + ' ft' }; }),
            barTitle: drill.name, barSub: putts.length + (putts.length === 1 ? ' putt' : ' putts') + ' \u00b7 ' + holes + (holes === 1 ? ' hole' : ' holes') + ' \u00b7 pinch to zoom', barBtn: 'Show drill',
            start: function () { IMG.lag.coachSession(drill); }
          });
        }
      };
    }
  });

  /* ---------- build my own: place today's holes on the green ---------- */
  IMG.screen('LagBuild', {
    template: IMG.tpl.LagBuild,
    logic: function (DC) {
      return class extends DC {
        constructor(p) {
          super(p); var self = this; this.state = { count: 9, confirm: false };
          this.map = IMG.zoomMap(this, {
            sheetH: 392, maxZ: 1.1, pad: 60,
            points: function () { var z = self.zone, hs = todayHoles(z.id); return hs.length ? hs : [{ x: z.w * 0.15, y: z.h * 0.1 }, { x: z.w * 0.85, y: z.h * 0.9 }]; },
            draw: function (v) { return self.draw(v); },
            grab: function (pt, map) { return map.collapsed ? self.holeAt(pt, map) : null; },
            dragTo: function (i, pt) { var h = todayHoles(self.zone.id)[i], c = { x: Math.round(pt.x), y: Math.round(pt.y) }; if (h && Z.onSurface(self.zone, c.x, c.y)) { h.x = c.x; h.y = c.y; } },
            dropped: function () { S.save(); },
            tap: function (pt, grab, map) { self.tap(pt, grab, map); }
          });
        }
        mounted(c) { this.map.attach(c); }
        unmount() { this.map.detach(); }
        holeAt(pt, map) {
          var hs = todayHoles(this.zone.id), r = 28 / map.view.zoom, best = null, bd = 1e9;
          hs.forEach(function (h, i) { var d = Math.hypot(h.x - pt.x, h.y - pt.y); if (d < r && d < bd) { bd = d; best = i; } });
          return best;
        }
        tap(pt, grab, map) {
          if (!map.collapsed) { map.setCollapsed(true); return; }
          var hs = todayHoles(this.zone.id);
          if (grab !== null && grab !== undefined) { hs.splice(grab, 1); S.save(); IMG.toast('Hole removed'); this.setState({ confirm: false }); return; }
          var c = { x: Math.round(pt.x), y: Math.round(pt.y) };
          if (!Z.onSurface(this.zone, c.x, c.y)) { IMG.toast('Tap on the putting green'); return; }
          if (hs.length >= MAX_HOLES) { IMG.toast(MAX_HOLES + ' holes is the most'); return; }
          hs.push(c); S.save(); this.setState({ confirm: false });
        }
        draw(v) {
          var svg = '', html = '';
          todayHoles(this.zone.id).forEach(function (h, i) { svg += M.flag(v, h.x, h.y); html += M.badge(v, h.x, h.y, i + 1, { dy: -40 }); });
          return { svg: svg, html: html };
        }
        renderVals() {
          var self = this, s = this.state, zid = S.data.zonePutt, zone = this.zone = Z.get(zid), hs = todayHoles(zid), n = hs.length;
          var num = function (on) { return 'height: 44px; border-radius: 14px; cursor: pointer; padding: 0; font-family: \'Barlow Condensed\', \'Arial Narrow\', sans-serif; font-weight: 700; font-size: 24px; box-sizing: border-box; border: 2px solid ' + (on ? '#002d5b' : '#e4e7ea') + '; background: ' + (on ? '#002d5b' : '#ffffff') + '; color: ' + (on ? '#ffffff' : '#002d5b'); };
          var holesText = n === 1 ? '1 hole' : n + ' holes';
          return Object.assign(this.map.vals(zone), {
            mapLabel: 'Map of ' + zone.name + ' with ' + holesText + ' placed. Pinch or use the buttons to zoom.',
            zoneName: zone.name, zoneBtns: IMG.zoneButtons(self, 'zonePutt', Z.putting, function () { self.setState({ confirm: false }); }),
            holeCount: holesText, hasHoles: n > 0,
            holeHint: n ? 'Kept for today on ' + zone.name + '. Up to ' + MAX_HOLES + '.' : 'Place the holes cut today on ' + zone.name + '.',
            placeText: n ? 'Edit holes' : 'Place holes', placeCols: n ? 'minmax(0, 1.5fr) minmax(0, 1fr)' : 'minmax(0, 1fr)',
            clearText: s.confirm ? 'Tap to confirm' : 'Clear all',
            clearHoles: function () { if (!s.confirm) { self.setState({ confirm: true }); return; } hs.splice(0, hs.length); S.save(); self.map.refit(); self.setState({ confirm: false }); },
            barTitle: n ? holesText + ' placed' : 'Place today\u2019s holes',
            barSub: n >= MAX_HOLES ? 'That is the most. Tap a hole to remove it, drag to move it.' : 'Tap the green to add a hole. Tap a hole to remove it, drag to move it.',
            barBtn: 'Done',
            counts: [6, 9, 12].map(function (k) { return { n: k, on: s.count === k, style: num(s.count === k), pick: function () { self.setState({ count: k }); } }; }),
            canGo: n > 0, cannotGo: n === 0,
            start: function () { IMG.lag.ownSession(zid, hs, s.count); }
          });
        }
      };
    }
  });

  /* ---------- one putt at a time ---------- */
  var EMPTY_PUTT = { mapBg: '', mapHtml: '', segs: [], results: [], label: '', chipText: '', title: '', sub: '', ftBig: '', small: '', hasResult: false, noResult: true, nextHref: 'LagBuild.dc.html', backHref: 'LagBuild.dc.html', nextText: '', barTitle: '', barSub: '', barBtn: '' };
  IMG.screen('LagPutt', {
    template: IMG.tpl.LagPutt,
    logic: function (DC) {
      return class extends DC {
        constructor(p) {
          super(p); var self = this;
          this.map = IMG.zoomMap(this, { sheetH: 384, maxZ: 0.9, pad: 70, points: function () { return self.pts; }, draw: function (v) { return self.draw(v); }, tap: function (pt, g, map) { toggleSheet(map); } });
        }
        mounted(c) { if (!S.live.lag) { IMG.replace('LagBuild'); return; } this.map.attach(c); }
        unmount() { this.map.detach(); }
        /* the current hole and ball stand out; the other holes stay on the map, faded, so you can tell where you are */
        draw(v) {
          var s = S.live.lag, p = s.putts[s.i], h = s.holes[p.hole], b = { x: p.bx, y: p.by }, svg = '', html = '';
          s.holes.forEach(function (o, i) { if (i !== p.hole) { svg += M.flag(v, o.x, o.y, 0.55); } });
          svg += M.ring(v, h.x, h.y) + M.flag(v, h.x, h.y) + M.line(v, b, h) + M.ball(v, b.x, b.y);
          s.holes.forEach(function (o, i) { if (i !== p.hole) html += '<div style="opacity: 0.7">' + M.badge(v, o.x, o.y, i + 1, { dy: -40 }) + '</div>'; });
          var mid = { x: (h.x + b.x) / 2, y: (h.y + b.y) / 2 };
          var dx = h.x - b.x, dy = h.y - b.y, L = Math.hypot(dx, dy) || 1, sx = -dy / L, sy = dx / L; if (M.css(v, mid.x, mid.y).x + sx * 40 < 50) { sx = -sx; sy = -sy; }
          html += M.pill(v, mid.x + sx * 40 / v.zoom, mid.y + sy * 40 / v.zoom, p.ft + ' ft') + M.tag(v, b.x, b.y, 'From', { dy: 26 }) + M.tag(v, h.x, h.y, 'To \u00b7 hole ' + (p.hole + 1), { dx: 64, dy: -4 });
          return { svg: svg, html: html };
        }
        renderVals() {
          var self = this, s = S.live.lag;
          if (!s) return EMPTY_PUTT;
          var zone = Z.get(s.zone), n = s.putts.length, p = s.putts[s.i], h = s.holes[p.hole];
          if (this.shown !== s.i) { this.shown = s.i; this.map.refit(); }
          this.pts = s.holes.concat([{ x: p.bx, y: p.by }]); // open on the whole drill: every hole and the ball
          var last = s.i === n - 1;
          var segs = s.putts.map(function (q, k) { return { style: 'height: 6px; border-radius: 999px; background: ' + (q.result !== null ? '#0072ce' : (k === s.i ? '#002d5b' : '#d5dbe0')) }; });
          var spans = [2, 2, 2, 3, 3];
          var results = RESULTS.map(function (r, i) {
            var on = p.result === i;
            return { label: r[0], on: on, style: 'grid-column: span ' + spans[i] + '; height: 44px; border-radius: 14px; cursor: pointer; padding: 0; font: 800 13px Archivo, sans-serif; box-sizing: border-box; border: 2px solid ' + (on ? '#002d5b' : '#e4e7ea') + '; background: ' + (on ? '#002d5b' : '#ffffff') + '; color: ' + (on ? '#ffffff' : '#002d5b'), pick: function () { p.result = i; self.setState({}); } };
          });
          var num = (s.i + 1 < 10 ? '0' : '') + (s.i + 1);
          return Object.assign(this.map.vals(zone), {
            mapLabel: 'Putt ' + (s.i + 1) + ': ' + p.ft + ' ft to hole ' + (p.hole + 1) + ' on ' + zone.name + '. Pinch or use the buttons to zoom.',
            backHref: 'LagBuild.dc.html',
            label: 'Putt ' + num + ' of ' + n, chipText: p.station || 'Auto-generated', segs: segs,
            title: p.station ? p.station : 'To hole ' + (p.hole + 1), sub: zone.name + ' \u00b7 hole ' + (p.hole + 1), ftBig: p.ft + ' ft', small: 'from the hole',
            results: results, hasResult: p.result !== null, noResult: p.result === null,
            nextHref: last ? 'LagResults.dc.html' : 'LagPutt.dc.html', nextText: last ? 'See results' : 'Next putt',
            next: function () { if (!last) { s.i++; self.map.collapsed = false; self.setState({}); } else IMG.lag.finish(); },
            finish: function () { IMG.lag.finish(); },
            barTitle: 'Putt ' + num + ' of ' + n + ' \u00b7 ' + p.ft + ' ft', barSub: 'To hole ' + (p.hole + 1) + (p.station ? ' \u00b7 ' + p.station : '') + ' \u00b7 pinch to zoom', barBtn: 'Log result'
          });
        }
      };
    }
  });

  /* ---------- Putting > Drills: coach drills will be listed here. None yet. ---------- */
  IMG.screen('PuttDrills', { template: IMG.tpl.PuttDrills, logic: function (DC) { return class extends DC { renderVals() { return {}; } }; } });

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
            avg: avg.toFixed(1) + ' ft', sub: counts[0] + ' holed \u00b7 ' + inside6 + ' of ' + n + ' inside 6 ft', bars: bars
          };
        }
      };
    }
  });
})(window);
