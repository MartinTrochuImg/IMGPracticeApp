/* Short Game Benchmark: the IMG short game scorecard.
   9 fixed holes on zones 8 and 9, one shot each, played as a loop three times (27 shots).
   Each shot is measured in feet from the hole (holed = 0). On every hole the best 2 of the 3 shots
   count, and the 9 holes add up to the total distance in feet: lower is better.
   Nothing is saved until all 27 shots are in. */
(function (g) {
  'use strict';
  var IMG = g.IMG, S = IMG.store, Z = IMG.zones, M = IMG.maps;
  var NAVY = '#002d5b', GREEN = '#1a7f3c', RED = '#c83a3a';
  var LOOPS = 3, FEET = []; for (var f = 1; f <= 99; f++) FEET.push(f);

  /* the 9 holes: start (ball) and pin, in zone image pixels, each at its exact distance.
     Placed for now; the coach will adjust them once the real spots are set. */
  var HOLES = [
    { yds: 10, shot: 'Chip', zone: 8, pin: { x: 308, y: 188 }, ball: { x: 354, y: 234 } },
    { yds: 30, shot: 'Pitch', zone: 8, pin: { x: 308, y: 188 }, ball: { x: 448, y: 323 } },
    { yds: 20, shot: 'Flop', zone: 8, pin: { x: 308, y: 188 }, ball: { x: 437, y: 197 } },
    { yds: 10, shot: 'Bunker', zone: 8, pin: { x: 316, y: 276 }, ball: { x: 374, y: 305 } },
    { yds: 30, shot: 'Bunker', zone: 8, pin: { x: 308, y: 188 }, ball: { x: 408, y: 354 } },
    { yds: 20, shot: 'Bunker', zone: 9, pin: { x: 268, y: 164 }, ball: { x: 148, y: 115 } },
    { yds: 20, shot: 'Chip', zone: 9, pin: { x: 268, y: 164 }, ball: { x: 302, y: 289 } },
    { yds: 20, shot: 'Pitch', zone: 9, pin: { x: 268, y: 164 }, ball: { x: 331, y: 51 } },
    { yds: 10, shot: 'Pitch', zone: 9, pin: { x: 244, y: 124 }, ball: { x: 268, y: 64 } }
  ];
  var N = HOLES.length, TOTAL = N * LOOPS;
  function name(h) { return h.yds + ' yd ' + h.shot.toLowerCase(); }

  /* ---------- scoring ---------- */
  /* the best 2 of a hole's 3 shots, and which one is dropped */
  function best2(shots) {
    var got = shots.filter(function (v) { return v != null; });
    if (got.length < LOOPS) return { sum: null, drop: -1 };
    var drop = 0; shots.forEach(function (v, k) { if (v > shots[drop]) drop = k; });
    return { sum: got.reduce(function (a, b) { return a + b; }, 0) - shots[drop], drop: drop };
  }
  function scoreOf(shots) { // shots[loop * 9 + hole]
    var holes = HOLES.map(function (h, i) { var s = []; for (var l = 0; l < LOOPS; l++) s.push(shots[l * N + i]); var b = best2(s); return { shots: s, best: b.sum, drop: b.drop }; });
    return { holes: holes, total: holes.reduce(function (a, h) { return a + (h.best || 0); }, 0) };
  }
  function newSession() { var s = []; for (var k = 0; k < TOTAL; k++) s.push(null); return { i: 0, shots: s, savedId: null }; }
  function inProgress() { var B = S.live.bench; return B && !B.savedId && B.i > 0 ? B : null; }
  function list() { return S.data.benchmark || (S.data.benchmark = []); }

  /* ---------- the map pieces ---------- */
  function drawZone(v, zid, on) {
    var svg = '', html = '', pins = {};
    HOLES.forEach(function (h, i) { if (h.zone === zid) svg += M.line(v, h.ball, h.pin, { w: i === on ? 3 : 2, op: 0.95 }); });
    HOLES.forEach(function (h) { if (h.zone === zid) svg += M.cone(v, h.ball.x, h.ball.y - 9 / v.zoom) + M.ball(v, h.ball.x, h.ball.y, 5); });
    HOLES.forEach(function (h) { var k = h.pin.x + ',' + h.pin.y; if (h.zone === zid && !pins[k]) { pins[k] = 1; svg += M.flag(v, h.pin.x, h.pin.y); } });
    HOLES.forEach(function (h, i) { if (h.zone === zid) html += M.badge(v, h.ball.x, h.ball.y, i + 1, { dy: -32 }) + M.pill(v, h.ball.x, h.ball.y, h.yds + ' yds', { dy: 26, size: 15 }); });
    return { svg: svg, html: html };
  }
  function zonePoints(zid) { var p = []; HOLES.forEach(function (h) { if (h.zone === zid) { p.push(h.ball); p.push(h.pin); } }); return p; }
  /* the small map on the hole page: this hole's start and pin, turned like the zone's other maps.
     It does not zoom; one finger turns it like a dial, or twist two fingers. */
  var MW = 358, MH = 176;
  function smallMap(h, rot) {
    var zone = Z.get(h.zone), pts = [h.ball, h.pin].map(function (p) { return M.rotPt(p, rot); });
    var f = M.fit(zone, pts, { W: MW, H: MH, top: 0, bottom: 0, pad: 44, maxZ: 1.6, minZ: 0.4 });
    var c = M.rotPt({ x: f.x0 + MW / f.zoom / 2, y: f.y0 + MH / f.zoom / 2 }, -rot);
    var v = { zoom: f.zoom, x0: c.x - MW / f.zoom / 2, y0: c.y - MH / f.zoom / 2, W: MW, H: MH, rot: rot };
    var mid = { x: (h.ball.x + h.pin.x) / 2, y: (h.ball.y + h.pin.y) / 2 };
    var svg = M.ring(v, h.pin.x, h.pin.y) + M.flag(v, h.pin.x, h.pin.y) + M.line(v, h.ball, h.pin) + M.cone(v, h.ball.x, h.ball.y - 9 / v.zoom) + M.ball(v, h.ball.x, h.ball.y);
    return M.render(zone, v, svg, M.pill(v, mid.x, mid.y, h.yds + ' yds', { size: 16 }));
  }

  /* ---------- the drill page: every hole on the map, then start ---------- */
  IMG.screen('BenchIntro', {
    template: IMG.tpl.BenchIntro,
    logic: function (DC) {
      return class extends DC {
        constructor(p) {
          super(p); var self = this; this.state = { zone: 8, on: -1 };
          this.map = IMG.zoomMap(this, { sheetH: 480, maxZ: 1.6, points: function () { return zonePoints(self.state.zone); }, draw: function (v) { return drawZone(v, self.state.zone, self.state.on); }, tap: function (pt, gr, map) { map.setCollapsed(!map.collapsed); } });
        }
        mounted(c) { this.map.attach(c); }
        unmount() { this.map.detach(); }
        renderVals() {
          var self = this, zid = this.state.zone, live = inProgress(), last = S.last('benchmark');
          var zb = function (id) { var on = zid === id; return { label: 'Zone ' + id, on: on, pick: function () { self.map.refit(); self.setState({ zone: id, on: -1 }); },
            style: 'height: 36px; padding: 0 14px; border-radius: 999px; border: 0; cursor: pointer; font: 800 13px Archivo, sans-serif; background: ' + (on ? NAVY : 'transparent') + '; color: ' + (on ? '#ffffff' : '#5a6b78') }; };
          return Object.assign(this.map.vals(Z.get(zid)), {
            mapLabel: 'Map of zone ' + zid + ' with the benchmark holes played there, each from its start to its pin. Pinch or use the buttons to zoom.',
            zoneBtns: [zb(8), zb(9)],
            chipText: last ? 'Last ' + last.total + ' ft' : N + ' holes \u00b7 ' + LOOPS + ' loops',
            holes: HOLES.map(function (h, i) {
              var on = i === self.state.on;
              return { n: i + 1, name: h.shot, yds: h.yds + ' yds', aria: 'Hole ' + (i + 1) + ', ' + name(h) + ', zone ' + h.zone + '. Show it on the map.',
                style: 'width: 100%; min-height: 44px; display: flex; align-items: center; gap: 10px; border: 0; border-bottom: 1px solid #e4e7ea; padding: 0 4px; cursor: pointer; text-align: left; font-family: Archivo, sans-serif; color: #10212f; background: ' + (on ? '#e3eefa' : 'transparent'),
                pick: function () { if (h.zone !== zid) self.map.refit(); self.setState({ zone: h.zone, on: i }); } };
            }),
            hasLive: !!live, noLive: !live, liveText: live ? 'Carry on \u00b7 hole ' + (live.i % N + 1) + ', loop ' + (Math.floor(live.i / N) + 1) : '',
            start: function () { S.live.bench = newSession(); },
            barTitle: 'Short Game Benchmark', barSub: 'Zone ' + zid + ' \u00b7 pinch to zoom', barBtn: 'Show holes'
          });
        }
      };
    }
  });

  /* ---------- one shot at a time: the hole, its small map, and how far it finished ---------- */
  IMG.screen('BenchHole', {
    template: IMG.tpl.BenchHole,
    logic: function (DC) {
      return class extends DC {
        constructor(p) {
          super(p); if (!S.live.bench || S.live.bench.savedId) S.live.bench = newSession(); this.B = S.live.bench;
          this.state = { pick: this.defaultPick() };
        }
        mounted(c) { this.root = c; this.resync(); }
        unmount() { this.dead = true; }
        /* turning the small map: one finger goes round its middle like a dial, two fingers twist */
        turnAngle(e) {
          var ids = Object.keys(this.ptrs), a = this.ptrs[ids[0]], b = this.ptrs[ids[1]];
          if (b) return Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
          return Math.atan2(a.y - MH / 2, a.x - MW / 2) * 180 / Math.PI;
        }
        mapPt(e) { var r = e.currentTarget.getBoundingClientRect(), k = r.width ? MW / r.width : 1; return { x: (e.clientX - r.left) * k, y: (e.clientY - r.top) * k }; }
        turnStart() { this.turn = { a0: this.turnAngle(), r0: IMG.mapRot.get(this.zid) }; }
        resync() { var self = this; IMG.syncSoon(this, function () { self.distWheel().sync(self.root); }); }
        defaultPick() { var B = this.B, v = B.shots[B.i]; if (v) return v; for (var k = B.i - 1; k >= 0; k--) if (B.shots[k]) return B.shots[k]; return 6; }
        distWheel() { var self = this; return IMG.wheel('dist', FEET, this.state.pick, 64, 'x', String, function (v) { self.setState({ pick: v }); }); }
        put(v) {
          var B = this.B; B.shots[B.i] = v;
          if (B.i + 1 >= TOTAL) { IMG.go('BenchResults'); return; }
          B.i++; this.setState({ pick: this.defaultPick() }); this.resync(); g.scrollTo(0, 0);
        }
        renderVals() {
          var self = this, B = this.B, i = B.i, hi = i % N, loop = Math.floor(i / N), h = HOLES[hi], w = this.distWheel(), pick = this.state.pick;
          var dots = HOLES.map(function (x, k) { var st = k === hi ? 'cur' : B.shots[loop * N + k] != null ? 'done' : 'todo';
            return { style: 'flex: 1; height: 8px; border-radius: 999px; background: ' + ({ cur: NAVY, done: '#0072ce', todo: '#dfe6ee' })[st] + (st === 'cur' ? '; box-shadow: 0 0 0 2px #f3f7fb, 0 0 0 4px ' + NAVY : '') }; });
          var slots = []; for (var l = 0; l < LOOPS; l++) {
            var v = B.shots[l * N + hi], on = l === loop;
            slots.push({ n: 'Shot ' + (l + 1), val: v == null ? '\u2013' : v === 0 ? 'In' : v + ' ft',
              style: 'flex: 1; height: 52px; border-radius: 14px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px; box-sizing: border-box; border: 2px solid ' + (on ? NAVY : '#e4e7ea') + '; background: ' + (on ? '#e3eefa' : '#ffffff') + '; color: ' + (v === 0 ? GREEN : NAVY) });
          }
          var rot = IMG.mapRot.get(h.zone); this.zid = h.zone; if (!this.ptrs) this.ptrs = {};
          var norm = function (d) { d = d % 360; if (d > 180) d -= 360; if (d <= -180) d += 360; return d; };
          return {
            kicker: 'Hole ' + (hi + 1) + ' of ' + N, loopText: 'Loop ' + (loop + 1) + ' of ' + LOOPS, dots: dots,
            mapHtml: smallMap(h, rot), mapLabel: 'Hole ' + (hi + 1) + ' on zone ' + h.zone + ': ' + name(h) + ' from the start to the pin. Turn the map with one finger or two.',
            mapDown: function (e) { try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) {} self.ptrs[e.pointerId] = self.mapPt(e); self.turnStart(); },
            mapMove: function (e) {
              if (!self.ptrs[e.pointerId] || !self.turn) return; self.ptrs[e.pointerId] = self.mapPt(e);
              var d = self.turnAngle() - self.turn.a0; if (Object.keys(self.ptrs).length === 1 && Math.hypot(self.ptrs[e.pointerId].x - MW / 2, self.ptrs[e.pointerId].y - MH / 2) < 12) return;
              (S.data.mapRot || (S.data.mapRot = {}))[self.zid] = norm(self.turn.r0 + d); self.setState({});
            },
            mapUp: function (e) {
              if (!self.ptrs[e.pointerId]) return; delete self.ptrs[e.pointerId];
              var r = IMG.mapRot.get(self.zid); IMG.mapRot.set(self.zid, Math.abs(r) < 4 ? 0 : r);
              if (Object.keys(self.ptrs).length) self.turnStart(); else self.turn = null;
              self.setState({});
            },
            turned: Math.abs(rot) > 0.5, northUp: function () { IMG.mapRot.set(self.zid, 0); self.setState({}); },
            compassStyle: 'display: block; transform: rotate(' + Math.round(rot) + 'deg)', compassLabel: 'The map is turned ' + Math.round(Math.abs(rot)) + ' degrees. Turn it back to north up.',
            ydsBig: h.yds + ' yd', shotName: h.shot, zoneText: 'Zone ' + h.zone,
            slots: slots,
            dItems: w.items, dScroll: w.scroll, dKey: w.key, dAria: 'Distance: ' + pick + ' feet. Swipe left for less, right for more, or use the arrow keys.',
            enterText: 'Enter ' + pick + ' ft',
            enter: function () { self.put(self.state.pick); },
            holed: function () { self.put(0); },
            canUndo: i > 0, undo: function () { if (B.i > 0) { B.i--; B.shots[B.i] = null; self.setState({ pick: self.defaultPick() }); self.resync(); } }
          };
        }
      };
    }
  });

  /* ---------- the scorecard: shots 1 to 3 and the best 2 on every hole, then the total ---------- */
  function sample() { // shown when there is no benchmark yet
    var S3 = [[3, 5, 2], [9, 6, 12], [7, 4, 5], [6, 11, 4], [14, 9, 10], [8, 5, 7], [4, 0, 3], [6, 8, 5], [2, 3, 4]], shots = [];
    for (var l = 0; l < LOOPS; l++) S3.forEach(function (h) { shots.push(h[l]); });
    var sc = scoreOf(shots); return { sample: true, shots: shots, total: sc.total, ts: Date.now() };
  }
  IMG.screen('BenchResults', {
    template: IMG.tpl.BenchResults,
    logic: function (DC) {
      return class extends DC {
        constructor(p) {
          super(p); var B = S.live.bench, r = null; list();
          if (B && !B.savedId && B.shots.every(function (v) { return v != null; })) { r = S.push('benchmark', { shots: B.shots.slice(), total: scoreOf(B.shots).total }); B.savedId = r.id; }
          else if (B && B.savedId) r = S.last('benchmark', function (x) { return x.id === B.savedId; });
          this.r = r || S.last('benchmark') || sample();
        }
        renderVals() {
          var r = this.r, sc = scoreOf(r.shots), L = list(), at = L.indexOf(r), prev = at > 0 ? L[at - 1] : null;
          var diff = prev ? r.total - prev.total : 0;
          var cell = function (v, dropped) { return { v: v === 0 ? 'In' : String(v), style: 'text-align: center; font-family: \'Barlow Condensed\', \'Arial Narrow\', sans-serif; font-variant-numeric: tabular-nums; font-weight: 700; font-size: 20px; ' + (dropped ? 'color: #a3afba; text-decoration: line-through' : 'color: ' + (v === 0 ? GREEN : '#10212f')) }; };
          return {
            totalBig: String(r.total), sample: !!r.sample,
            hasPrev: !!prev, noPrev: !prev,
            prevText: prev ? prev.total + ' ft' : '',
            diffText: !prev ? '' : diff < 0 ? (-diff) + ' ft better' : diff > 0 ? diff + ' ft more' : 'Same as last time',
            diffStyle: 'height: 28px; padding: 0 12px; border-radius: 999px; color: #ffffff; font-size: 12px; font-weight: 800; display: flex; align-items: center; white-space: nowrap; background: ' + (diff < 0 ? GREEN : diff > 0 ? RED : 'rgba(255,255,255,0.18)'),
            sumAria: 'Total distance ' + r.total + ' feet' + (prev ? ', last time ' + prev.total + ' feet' : '') + '.',
            rows: sc.holes.map(function (h, i) {
              return { n: String(i + 1), name: name(HOLES[i]), cells: h.shots.map(function (v, k) { return cell(v, k === h.drop); }), best: String(h.best),
                aria: 'Hole ' + (i + 1) + ', ' + name(HOLES[i]) + ': shots ' + h.shots.join(', ') + ' feet, best 2 of 3 ' + h.best + ' feet.' };
            }),
            again: function () { S.live.bench = newSession(); }
          };
        }
      };
    }
  });

  IMG.bench = { holes: HOLES, score: scoreOf, newSession: newSession };
})(window);
