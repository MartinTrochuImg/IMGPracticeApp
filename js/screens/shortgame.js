/* Short game on the real zone 8 and 9 maps: shot testing, randomized shots and the up and down course.
   Lies come from the aerial photo itself, distances from its scale bar.
   Every map here zooms and pans (see zoommap.js). A coach's course can use both zones, shot by shot;
   randomized shots come from the flags the player placed today. */
(function (g) {
  'use strict';
  var IMG = g.IMG, S = IMG.store, Z = IMG.zones, M = IMG.maps, L = IMG.lib, G = IMG.golf;
  var LIES = ['Fringe', 'Fairway', 'Rough', 'Bunker'];
  var MAX_FLAGS = 6, COUNTS = [3, 6, 9, 12], ROW = 44;

  /* a flag can only stand on the green, away from its edge */
  function okFlag(zone, p) { return Z.lieAt(zone, p.x, p.y) === 'g' && Z.solid(zone, p.x, p.y, 'g'); }
  function toggleSheet(map) { map.setCollapsed(!map.collapsed); }
  function onZone(list, zid) { return list.filter(function (x) { return x.zone === zid; }); }

  function pickCourse(logic, type, zid) {
    var list = L.courses(type, zid);
    return { list: list, course: list.filter(function (c) { return c.id === logic.state.pick; })[0] || list[0] };
  }
  function pickerChips(logic, list, course) {
    var chip = function (on) { return 'height: 34px; padding: 0 14px; border-radius: 999px; cursor: pointer; flex-shrink: 0; white-space: nowrap; font: 800 12px Archivo, sans-serif; box-sizing: border-box; border: 2px solid ' + (on ? '#002d5b' : '#e4e7ea') + '; background: ' + (on ? '#002d5b' : '#ffffff') + '; color: ' + (on ? '#ffffff' : '#002d5b'); };
    return list.map(function (c) { var on = c.id === course.id; return { label: c.name, on: on, style: chip(on), pick: function () { logic.setState({ pick: c.id }); } }; });
  }

  /* random shots from the settings (lies, today's flags, yard range) */
  function randomOne(zone, st) {
    var lies = []; st.lies.forEach(function (on, i) { if (on) lies.push(LIES[i]); });
    if (!st.flags.length || !lies.length) return null;
    for (var t = 0; t < 40; t++) {
      var f = Math.floor(Math.random() * st.flags.length), l = lies[Math.floor(Math.random() * lies.length)];
      var sp = Z.randomSpot(zone, st.flags[f], [l], st.min, st.max);
      if (sp) return { lie: sp.lie, yds: Math.max(1, Math.round(sp.dist)), flag: f, zone: zone.id, bx: sp.x, by: sp.y };
    }
    for (var k = 0; k < st.flags.length; k++) {
      var any = Z.randomSpot(zone, st.flags[k], lies, Math.max(4, st.min - 4), st.max + 6);
      if (any) return { lie: any.lie, yds: Math.max(1, Math.round(any.dist)), flag: k, zone: zone.id, bx: any.x, by: any.y };
    }
    return null;
  }
  function randomShots(zone, st, n) { var out = []; for (var i = 0; i < n; i++) { var s = randomOne(zone, st); if (s) out.push(s); } return out; }
  IMG.shortgame = { randomShots: randomShots, randomOne: randomOne };

  /* one shot: the flags on its zone, the target ringed, a line, the cone and the ball */
  function drawShot(v, zone, shot, flags) {
    var f = flags[shot.flag], b = { x: shot.bx, y: shot.by }, svg = '', html = '';
    flags.forEach(function (o, i) { if (i !== shot.flag && o.zone === zone.id) { svg += M.flag(v, o.x, o.y, 0.55); html += '<div style="opacity: 0.7">' + M.badge(v, o.x, o.y, i + 1, { dy: -40 }) + '</div>'; } });
    svg += M.ring(v, f.x, f.y) + M.flag(v, f.x, f.y) + M.line(v, b, f) + M.cone(v, b.x, b.y - 9 / v.zoom) + M.ball(v, b.x, b.y);
    html += M.badge(v, f.x, f.y, shot.flag + 1, { dy: -40 });
    var mid = { x: (f.x + b.x) / 2, y: (f.y + b.y) / 2 }, dx = f.x - b.x, dy = f.y - b.y, Ln = Math.hypot(dx, dy) || 1, nx = -dy / Ln, ny = dx / Ln;
    if (M.css(v, mid.x, mid.y).x + nx * 40 < 60 || M.css(v, mid.x, mid.y).x + nx * 40 > 330) { nx = -nx; ny = -ny; }
    html += M.pill(v, mid.x + nx * 36 / v.zoom, mid.y + ny * 36 / v.zoom, shot.yds + ' yds') + M.tag(v, b.x, b.y, shot.lie, { dy: 30 });
    return { svg: svg, html: html };
  }
  /* a whole course on one zone: every shot numbered, with its line to its flag */
  function drawOverview(v, zone, shots, flags) {
    var svg = '', html = '';
    shots.forEach(function (s) { if (s.zone === zone.id) svg += M.line(v, { x: s.bx, y: s.by }, flags[s.flag], { w: 2, op: 0.95 }); });
    shots.forEach(function (s) { if (s.zone === zone.id) svg += M.cone(v, s.bx, s.by - 9 / v.zoom) + M.ball(v, s.bx, s.by, 5); });
    flags.forEach(function (o) { if (o.zone === zone.id) svg += M.flag(v, o.x, o.y); });
    shots.forEach(function (s, i) { if (s.zone === zone.id) html += M.badge(v, s.bx, s.by, i + 1, { dy: -32 }) + M.pill(v, s.bx, s.by, s.yds + ' yds', { dy: 26, size: 15 }); });
    return { svg: svg, html: html };
  }
  function shotPoints(shots, flags, zid) {
    var pts = []; shots.forEach(function (s) { if (s.zone === zid) { pts.push({ x: s.bx, y: s.by }); pts.push(flags[s.flag]); } });
    return pts.length ? pts : onZone(flags, zid);
  }

  /* ---------- the coach's test or course: every shot on the map ---------- */
  function coachLogic(type) {
    var test = type === 'test';
    return function (DC) {
      return class extends DC {
        constructor(p) {
          super(p); var self = this; this.state = { pick: 'builtin' };
          this.map = IMG.zoomMap(this, { sheetH: test ? 404 : 440, maxZ: 1.6, points: function () { return shotPoints(self.shots, self.flags, self.zone.id); }, draw: function (v) { return drawOverview(v, self.zone, self.shots, self.flags); }, tap: function (pt, gr, map) { toggleSheet(map); } });
        }
        mounted(c) { this.map.attach(c); }
        unmount() { this.map.detach(); }
        renderVals() {
          var self = this, zone = this.zone = Z.get(S.data.zoneChip), pc = pickCourse(this, type, zone.id), course = pc.course;
          var shots = this.shots = L.courseShots(course), flags = this.flags = L.courseFlags(course), zones = L.courseZones(course);
          if (this.drawn !== zone.id + '/' + course.id) { this.drawn = zone.id + '/' + course.id; this.map.refit(); }
          var n = shots.length, here = onZone(shots, zone.id).length, both = zones.length > 1;
          var zoneText = both ? 'Zones ' + zones.join(' and ') + ' \u00b7 ' + here + ' of ' + n + ' on ' + zone.name : zone.name;
          var noun = test ? 'shot' : 'hole';
          return Object.assign(this.map.vals(zone), {
            mapLabel: 'Map of ' + zone.name + ' with the ' + (test ? 'test' : 'course') + '. Pinch or use the buttons to zoom.',
            backHref: test ? 'ShortDrills.dc.html' : 'ShortSetup.dc.html',
            zoneName: zoneText, courseName: course.name, zoneBtns: IMG.zoneButtons(self, 'zoneChip', Z.chipping),
            shotCount: n + (n === 1 ? ' shot' : ' shots'), holeCount: n + (n === 1 ? ' hole' : ' holes'),
            picker: pickerChips(self, pc.list, course),
            stations: shots.map(function (s, i) { var away = s.zone !== zone.id ? ' \u00b7 Zone ' + s.zone : ''; return { n: i + 1, lie: s.lie + (test ? '' : away), sub: 'To flag ' + (s.flag + 1) + away, yds: s.yds + ' yds' }; }),
            barTitle: course.name, barSub: n + ' ' + noun + (n === 1 ? '' : 's') + (both ? ' \u00b7 zones ' + zones.join(' and ') : '') + ' \u00b7 pinch to zoom', barBtn: test ? 'Show test' : 'Show course',
            start: function () {
              if (test) S.live.short = { mode: 'test', zone: shots[0].zone, course: course.name, i: 0, flags: flags, shots: shots.map(function (x) { return Object.assign({ finish: null, feet: 6 }, x); }) };
              else S.live.updown = { mode: 'coach', zone: shots[0].zone, course: course.name, i: 0, flags: flags, holes: shots.map(function (h) { return Object.assign({}, h, { score: null, chips: null, putts: null }); }) };
            }
          });
        }
      };
    };
  }
  IMG.screen('ShortTestOverview', { template: IMG.tpl.ShortTestOverview, logic: coachLogic('test') });
  // the coach's up and down course: nothing links here for now, Up & Down goes straight to the randomized setup
  IMG.screen('UpDownCoach', { template: IMG.tpl.UpDownCoach, logic: coachLogic('updown') });

  /* ---------- randomized: place today's flags, then set up ---------- */
  function setupLogic(opts) {
    return function (DC) {
      return class extends DC {
        constructor(p) {
          super(p); var self = this;
          this.state = { lies: [true, true, true, true], count: 6, min: opts.min, max: opts.max };
          this.map = IMG.zoomMap(this, {
            sheetH: opts.sheetH, maxZ: 1.4, pad: 60,
            points: function () { var z = self.zone, fs = L.todayHoles(z.id); return fs.length ? fs : [{ x: z.w * 0.2, y: z.h * 0.15 }, { x: z.w * 0.8, y: z.h * 0.85 }]; },
            draw: function (v) { var svg = '', html = ''; L.todayHoles(self.zone.id).forEach(function (f, i) { svg += M.flag(v, f.x, f.y); html += M.badge(v, f.x, f.y, i + 1, { dy: -40 }); }); return { svg: svg, html: html }; },
            grab: function (pt, map) { return map.collapsed ? self.flagAt(pt, map) : null; },
            dragTo: function (i, pt) { var f = L.todayHoles(self.zone.id)[i], c = { x: Math.round(pt.x), y: Math.round(pt.y) }; if (f && okFlag(self.zone, c)) { f.x = c.x; f.y = c.y; } },
            dropped: function () { S.save(); },
            tap: function (pt, grab, map) { self.tap(pt, grab, map); }
          });
        }
        mounted(c) { this.map.attach(c); }
        unmount() { this.map.detach(); }
        flagAt(pt, map) {
          var fs = L.todayHoles(this.zone.id), r = 28 / map.view.zoom, best = null, bd = 1e9;
          fs.forEach(function (f, i) { var d = Math.hypot(f.x - pt.x, f.y - pt.y); if (d < r && d < bd) { bd = d; best = i; } });
          return best;
        }
        tap(pt, grab, map) {
          if (!map.collapsed) { map.setCollapsed(true); return; }
          var fs = L.todayHoles(this.zone.id);
          if (grab !== null && grab !== undefined) { fs.splice(grab, 1); S.save(); IMG.toast('Flag removed'); this.setState({}); return; }
          var c = { x: Math.round(pt.x), y: Math.round(pt.y) };
          if (!okFlag(this.zone, c)) { IMG.toast('Tap on the green to place a flag'); return; }
          if (fs.length >= MAX_FLAGS) { IMG.toast(MAX_FLAGS + ' flags is the most'); return; }
          fs.push(c); S.save(); this.setState({});
        }
        renderVals() {
          var self = this, s = this.state, zone = this.zone = Z.get(S.data.zoneChip), fs = L.todayHoles(zone.id), n = fs.length;
          var chip = function (on) { return 'height: 44px; border-radius: 14px; cursor: pointer; padding: 0; font: 800 13px Archivo, sans-serif; box-sizing: border-box; border: 2px solid ' + (on ? '#002d5b' : '#e4e7ea') + '; background: ' + (on ? '#002d5b' : '#ffffff') + '; color: ' + (on ? '#ffffff' : '#002d5b'); };
          var num = function (on) { return 'height: 44px; border-radius: 14px; cursor: pointer; padding: 0; font-family: \'Barlow Condensed\', \'Arial Narrow\', sans-serif; font-weight: 700; font-size: 24px; box-sizing: border-box; border: 2px solid ' + (on ? '#002d5b' : '#e4e7ea') + '; background: ' + (on ? '#002d5b' : '#ffffff') + '; color: ' + (on ? '#ffffff' : '#002d5b'); };
          var lieOk = s.lies.some(Boolean), flagsText = n === 1 ? '1 flag' : n + ' flags';
          return Object.assign(this.map.vals(zone), {
            mapLabel: 'Map of ' + zone.name + ' with ' + flagsText + ' placed. Pinch or use the buttons to zoom.',
            backHref: opts.back, zoneBtns: IMG.zoneButtons(self, 'zoneChip', Z.chipping),
            flagHint: n ? flagsText + ' today on ' + zone.name + ' \u00b7 up to ' + MAX_FLAGS : 'Place today\u2019s flags on ' + zone.name,
            placeText: n ? 'Edit flags' : 'Place flags',
            lies: LIES.map(function (nm, i) { return { name: nm, on: s.lies[i], style: chip(s.lies[i]), pick: function () { self.setState({ lies: s.lies.map(function (x, q) { return q === i ? !x : x; }) }); } }; }),
            counts: COUNTS.map(function (k) { return { n: k, on: s.count === k, style: num(s.count === k), pick: function () { self.setState({ count: k }); } }; }),
            minYd: s.min, maxYd: s.max, rangeText: s.min + ' \u2013 ' + s.max + ' yds',
            setMin: function (e) { self.setState({ min: Math.min(Number(e.target.value), s.max - 3) }); },
            setMax: function (e) { self.setState({ max: Math.max(Number(e.target.value), s.min + 3) }); },
            canGo: n > 0 && lieOk, cannotGo: !(n > 0 && lieOk), cannotText: n ? 'Pick at least one lie' : 'Place at least one flag',
            barTitle: n ? flagsText + ' placed' : 'Place today\u2019s flags',
            barSub: n >= MAX_FLAGS ? 'That is the most. Tap a flag to remove it, drag to move it.' : 'Tap the green to add a flag. Tap a flag to remove it, drag to move it.',
            barBtn: 'Done',
            start: function (e) {
              var st = { lies: s.lies.slice(), flags: fs.map(function (f) { return { x: f.x, y: f.y }; }), min: s.min, max: s.max }, shots = randomShots(zone, st, s.count);
              if (!shots.length) { if (e && e.preventDefault) e.preventDefault(); IMG.toast('No spots in that range. Widen it or pick more lies.'); return; }
              opts.start(zone, st, shots, fs.map(function (f) { return { x: f.x, y: f.y, zone: zone.id }; }));
            }
          });
        }
      };
    };
  }
  IMG.screen('ShortRandSetup', { template: IMG.tpl.ShortRandSetup, logic: setupLogic({ back: 'ShortSetup.dc.html', sheetH: 392, min: 10, max: 25,
    start: function (zone, st, shots, flags) { S.live.short = { mode: 'rand', zone: zone.id, i: 0, flags: flags, settings: st, shots: shots.map(function (x) { x.finish = null; x.feet = 6; return x; }) }; } }) });
  IMG.screen('UpDownRand', { template: IMG.tpl.UpDownRand, logic: setupLogic({ back: 'ShortSetup.dc.html', sheetH: 450, min: 10, max: 22,
    start: function (zone, st, shots, flags) { S.live.updown = { mode: 'rand', zone: zone.id, i: 0, flags: flags, holes: shots.map(function (x) { x.score = null; x.chips = null; x.putts = null; return x; }) }; } }) });

  /* the map for one shot or hole: its zone's flags and the ball, so you can tell where you are */
  function sessionMap(logic, sheetH) {
    return IMG.zoomMap(logic, { sheetH: sheetH, maxZ: 1.3, pad: 60,
      points: function () { var c = logic.cur; return onZone(c.flags, c.zone.id).concat([{ x: c.shot.bx, y: c.shot.by }]); },
      draw: function (v) { var c = logic.cur; return drawShot(v, c.zone, c.shot, c.flags); },
      tap: function (pt, gr, map) { toggleSheet(map); } });
  }

  /* ---------- one shot at a time, testing or randomized ---------- */
  var CELLS = [['longL', 'Long left'], ['long', 'Long'], ['longR', 'Long right'], ['left', 'Left'], ['holed', 'Holed'], ['right', 'Right'], ['shortL', 'Short left'], ['short', 'Short'], ['shortR', 'Short right']];
  var FEET = []; for (var ft = 0; ft <= 99; ft++) FEET.push(ft);
  IMG.screen('ShortShot', {
    template: IMG.tpl.ShortShot,
    logic: function (DC) {
      return class extends DC {
        constructor(p) { super(p); this.map = sessionMap(this, 416); }
        mounted(c) { if (!S.live.short) { IMG.replace('ShortSetup'); return; } this.map.attach(c); }
        unmount() { this.map.detach(); }
        /* turn the wheel to the shot's distance (after the screen has drawn) */
        spin(feet) { this.wheelAt = null; g.requestAnimationFrame(function () { var el = g.document.getElementById('feetWheel'); if (el) el.scrollTop = feet * ROW; }); }
        renderVals() {
          var self = this, s = S.live.short;
          if (!s) return { mapBg: '', mapHtml: '', segs: [], grid: [], feetOpts: [], last: false, notLast: false, isRand: false };
          var n = s.shots.length, sh = s.shots[s.i], last = s.i === n - 1, zone = Z.get(sh.zone || s.zone);
          this.cur = { zone: zone, shot: sh, flags: s.flags.map(function (f) { return { x: f.x, y: f.y, zone: f.zone || s.zone }; }) };
          if (this.shown !== s.i) { this.shown = s.i; this.map.refit(); this.spin(sh.feet); }
          var cell = function (on, holed) { return 'height: 40px; border-radius: 12px; cursor: pointer; padding: 0; font: 800 11px Archivo, sans-serif; box-sizing: border-box; border: 2px solid ' + (on ? '#002d5b' : (holed ? '#0072ce' : '#e4e7ea')) + '; background: ' + (on ? '#002d5b' : '#ffffff') + '; color: ' + (on ? '#ffffff' : '#002d5b'); };
          return Object.assign(this.map.vals(zone), {
            mapLabel: 'Shot ' + (s.i + 1) + ': ' + sh.yds + ' yards from the ' + sh.lie.toLowerCase() + ' to flag ' + (sh.flag + 1) + ' on ' + zone.name + '. Pinch or use the buttons to zoom.',
            isRand: s.mode === 'rand', backHref: s.mode === 'rand' ? 'ShortRandSetup.dc.html' : 'ShortTestOverview.dc.html',
            label: 'Shot ' + (s.i + 1) + ' of ' + n, chipText: s.mode === 'rand' ? 'Auto-generated' : zone.name, title: sh.lie, sub: 'To flag ' + (sh.flag + 1) + ' \u00b7 ' + zone.name, yardsBig: sh.yds + ' yds', small: 'to the flag',
            segs: s.shots.map(function (q, k) { return { style: 'height: 6px; border-radius: 999px; background: ' + (q.finish ? '#0072ce' : (k === s.i ? '#002d5b' : '#d5dbe0')) }; }),
            grid: CELLS.map(function (c) { var on = sh.finish === c[0]; return { label: c[1], on: on, style: cell(on, c[0] === 'holed'), pick: function () {
              sh.finish = c[0];
              if (c[0] === 'holed') { sh.feet = 0; self.spin(0); } else if (sh.feet === 0) { sh.feet = 6; self.spin(6); }
              self.setState({});
            } }; }),
            feetOpts: FEET.map(function (f) { var on = f === sh.feet; return { label: f + ' ft', on: on, style: 'height: ' + ROW + 'px; scroll-snap-align: center; display: flex; align-items: center; justify-content: center; font-family: \'Barlow Condensed\', \'Arial Narrow\', sans-serif; font-variant-numeric: tabular-nums; font-weight: 800; white-space: nowrap; font-size: ' + (on ? '26px' : '19px') + '; color: ' + (on ? '#002d5b' : '#8a97a3') }; }),
            wheelScroll: function (e) {
              var v = Math.max(0, Math.min(99, Math.round(e.target.scrollTop / ROW)));
              if (v === sh.feet) return;
              sh.feet = v; if (sh.finish === 'holed' && v > 0) sh.finish = null;
              self.setState({});
            },
            last: last, notLast: !last,
            next: function () { s.i++; self.map.collapsed = false; self.setState({}); g.scrollTo(0, 0); },
            finish: function () { var done = s.shots.filter(function (q) { return q.finish; }); if (done.length) S.push('short', { mode: s.mode, zone: s.zone, shots: done.map(function (q) { return { lie: q.lie, yds: q.yds, finish: q.finish, feet: q.feet }; }) }); S.live.short = null; },
            reroll: function () { if (s.settings) { var fresh = randomOne(zone, s.settings); if (!fresh) return; fresh.finish = null; fresh.feet = 6; s.shots[s.i] = fresh; self.shown = null; self.setState({}); } },
            barTitle: 'Shot ' + (s.i + 1) + ' of ' + n + ' \u00b7 ' + sh.yds + ' yds', barSub: sh.lie + ' \u00b7 flag ' + (sh.flag + 1) + ' \u00b7 ' + zone.name + ' \u00b7 pinch to zoom', barBtn: 'Log shot'
          });
        }
      };
    }
  });

  /* ---------- up and down: chips and putts for one hole ---------- */
  var CHIPS = [['1', '1'], ['2', '2'], ['3', '3+']], PUTTS = [['0', '0'], ['1', '1'], ['2', '2'], ['3', '3'], ['4', '4+']];
  IMG.screen('UpDownHole', {
    template: IMG.tpl.UpDownHole,
    logic: function (DC) {
      return class extends DC {
        constructor(p) { super(p); this.map = sessionMap(this, 436); }
        mounted(c) { if (!S.live.updown) { IMG.replace('UpDownRand'); return; } this.map.attach(c); }
        unmount() { this.map.detach(); }
        renderVals() {
          var self = this, s = S.live.updown;
          if (!s) return { mapBg: '', mapHtml: '', segs: [], chipsOpts: [], puttsOpts: [], showNext: false, showFinish: false, showWait: true };
          var n = s.holes.length, h = s.holes[s.i], last = s.i === n - 1, zone = Z.get(h.zone || s.zone);
          this.cur = { zone: zone, shot: h, flags: s.flags.map(function (f) { return { x: f.x, y: f.y, zone: f.zone || s.zone }; }) };
          if (this.shown !== s.i) { this.shown = s.i; this.map.refit(); }
          var set = function (k) { return function (e) { h[k] = Number(e.target.value); h.score = h.chips != null && h.putts != null ? h.chips + h.putts : null; self.setState({}); }; };
          var sel = function (v) { var on = v != null; return 'width: 100%; height: 48px; border-radius: 12px; cursor: pointer; padding: 0 26px 0 12px; appearance: none; -webkit-appearance: none; box-sizing: border-box; font-family: \'Barlow Condensed\', \'Arial Narrow\', sans-serif; font-weight: 800; font-size: 26px; border: 2px solid ' + (on ? '#002d5b' : '#e4e7ea') + '; background: #ffffff; color: #002d5b'; };
          var sc = h.score, done = sc != null, good = done && sc <= 2;
          var played = s.holes.filter(function (x) { return x.score != null; }), ups = played.filter(function (x) { return x.score <= 2; }).length, total = played.reduce(function (a, x) { return a + x.score; }, 0);
          return Object.assign(this.map.vals(zone), {
            mapLabel: 'Hole ' + (s.i + 1) + ': ' + h.yds + ' yards from the ' + h.lie.toLowerCase() + ' to flag ' + (h.flag + 1) + ' on ' + zone.name + '. Pinch or use the buttons to zoom.',
            backHref: 'UpDownRand.dc.html',
            label: 'Hole ' + (s.i + 1) + ' of ' + n, chipText: 'Par 2', title: h.lie, sub: 'To flag ' + (h.flag + 1) + ' \u00b7 ' + zone.name, yardsBig: h.yds + ' yds', small: 'to the flag',
            segs: s.holes.map(function (q, k) { return { style: 'height: 6px; border-radius: 999px; background: ' + (q.score != null ? '#0072ce' : (k === s.i ? '#002d5b' : '#d5dbe0')) }; }),
            chipsVal: h.chips == null ? '' : String(h.chips), chipsOpts: CHIPS.map(function (o) { return { value: o[0], label: o[1] }; }), setChips: set('chips'), chipsStyle: sel(h.chips),
            puttsVal: h.putts == null ? '' : String(h.putts), puttsOpts: PUTTS.map(function (o) { return { value: o[0], label: o[1] }; }), setPutts: set('putts'), puttsStyle: sel(h.putts),
            totalBig: done ? String(sc) : '\u2013', totalColor: done ? '#ffffff' : '#8a97a3', totalBg: done ? (good ? G.SG_GOOD : G.SG_BAD) : '#f3f7fb', totalLabelColor: done ? 'rgba(255,255,255,0.85)' : '#5a6b78',
            verdict: !done ? 'Pick the chips and the putts it took' : (sc === 1 ? 'Holed out' : (good ? 'Up and down' : 'No up and down')), verdictColor: !done ? '#5a6b78' : (good ? G.SG_GOOD : G.SG_BAD),
            upText: ups + ' of ' + played.length, totalText: String(total),
            showNext: !last && done, showFinish: last && done, showWait: !done,
            next: function () { s.i++; self.map.collapsed = false; self.setState({}); g.scrollTo(0, 0); },
            finish: function () { var d = s.holes.filter(function (x) { return x.score != null; }); if (d.length) S.push('updown', { mode: s.mode, zone: s.zone, holes: d.map(function (x) { return { lie: x.lie, yds: x.yds, score: x.score, chips: x.chips, putts: x.putts }; }) }); S.live.updown = null; },
            barTitle: 'Hole ' + (s.i + 1) + ' of ' + n + ' \u00b7 ' + h.yds + ' yds', barSub: h.lie + ' \u00b7 flag ' + (h.flag + 1) + ' \u00b7 ' + zone.name + ' \u00b7 pinch to zoom', barBtn: 'Score hole'
          });
        }
      };
    }
  });

  /* ---------- shot testing or randomized shots: a quick look at the session just played ---------- */
  var FINISH = {}; CELLS.forEach(function (c) { FINISH[c[0]] = c[1]; });
  IMG.screen('ShortSummary', {
    template: IMG.tpl.ShortSummary,
    logic: function (DC) {
      return class extends DC {
        renderVals() {
          var r = S.last('short'), test = !r || r.mode !== 'rand';
          var base = { kicker: test ? 'Short game testing' : 'Randomized shots', closeHref: test ? 'ShortDrills.dc.html' : 'ShortSetup.dc.html', againHref: test ? 'ShortTestOverview.dc.html' : 'ShortRandSetup.dc.html' };
          if (!r || !r.shots.length) return Object.assign(base, { hasData: false, noData: true, rows: [] });
          var X = r.shots, ft = function (x) { return x.finish === 'holed' ? 0 : x.feet; };
          var avg = X.reduce(function (a, x) { return a + ft(x); }, 0) / X.length, holed = X.filter(function (x) { return x.finish === 'holed'; }).length;
          var best = Math.min.apply(null, X.map(ft)), avgText = avg.toFixed(1).replace(/\.0$/, '');
          return Object.assign(base, {
            hasData: true, noData: false,
            avgBig: avgText, shots: String(X.length), holed: String(holed), best: best === 0 ? 'In' : best + ' ft',
            sumAria: 'Average finish ' + avgText + ' feet from the hole. ' + X.length + ' shots, ' + holed + ' holed, best ' + (best === 0 ? 'holed' : best + ' feet') + '.',
            rows: X.map(function (x, i) {
              var h = x.finish === 'holed';
              return { n: String(i + 1), shot: x.lie + ' \u00b7 ' + x.yds + ' yds', finish: FINISH[x.finish] || '', ft: h ? 'In' : x.feet + ' ft',
                ftStyle: 'font-family: \'Barlow Condensed\', \'Arial Narrow\', sans-serif; font-weight: 800; font-size: 24px; font-variant-numeric: tabular-nums; color: ' + (h ? G.SG_GOOD : '#002d5b'),
                aria: 'Shot ' + (i + 1) + ', ' + x.lie + ', ' + x.yds + ' yards: ' + (h ? 'holed' : (FINISH[x.finish] || '').toLowerCase() + ', ' + x.feet + ' feet') };
            })
          });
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
          var H = cur.holes, n = H.length, ups = H.filter(function (h) { return h.score <= 2; }).length;
          var byLie = {}; H.forEach(function (h) { var b = byLie[h.lie] || (byLie[h.lie] = { n: 0, ups: 0 }); b.n++; if (h.score <= 2) b.ups++; });
          var bars = Object.keys(byLie).map(function (k) { var b = byLie[k], pct = Math.round(b.ups / b.n * 100); return { name: k, pct: pct, fill: 'height: 100%; border-radius: 999px; width: ' + pct + '%; background: ' + (pct < 50 ? '#c83a3a' : '#0072ce'), txt: b.ups + ' of ' + b.n }; });
          return {
            hasData: true, noData: false, kicker: (cur.mode === 'coach' ? 'Coach\u2019s course' : 'Randomized course') + ' \u00b7 Zone ' + cur.zone + ' \u00b7 ' + n + ' holes',
            pct: Math.round(ups / n * 100) + '%', ups: ups + ' of ' + n,
            rows: H.map(function (h, i) { return { n: i + 1, lie: h.lie, yds: h.yds + ' yds', score: String(h.score), chip: 'min-width: 40px; height: 36px; border-radius: 12px; font-family: \'Barlow Condensed\', \'Arial Narrow\', sans-serif; font-weight: 700; font-size: 24px; display: flex; align-items: center; justify-content: center; color: #002d5b' }; }),
            lieBars: bars
          };
        }
      };
    }
  });
})(window);
