/* Short game drills: the drill library, and Short Game Dispersion.
   Dispersion: pick one shot around the green, hit 5 balls at one flag, add up how far each finished
   from the hole. A holed ball takes 5 ft off. At or under the target is a pass.
   The player or the coach chooses feet or paces (1 pace counts as 3 ft), their own target, how many
   holes, and how many passes make the session a success. Scores are kept in feet.
   Numbers are set on wheels: swipe the big number up and down (the drill page) or sideways (a ball). */
(function (g) {
  'use strict';
  var IMG = g.IMG, S = IMG.store;
  var SHOTS = ['Chip', 'Pitch', 'Bunker', 'Lob', 'Bump & run'], LIES = ['Fringe', 'Fairway', 'Rough', 'Bunker', 'Other'];
  var BALLS = 5, PACE = 3, HOLED = 5;
  var T_MIN = 5, T_MAX = 60, H_MAX = 18;
  function range(a, b, step) { var out = []; for (var v = a; v <= b + 1e-9; v += step) out.push(Math.round(v * 2) / 2); return out; }
  var TARGET_VALUES = range(T_MIN, T_MAX, 1), HOLE_VALUES = range(1, H_MAX, 1);
  var DIST = { ft: range(1, 60, 1), pace: range(0.5, 20, 0.5) };

  /* ---------- the drill's settings, kept on the phone ---------- */
  function settings() {
    var d = S.data.dispSet || {}, holes = d.holes >= 1 && d.holes <= H_MAX ? Math.round(d.holes) : 9;
    return { unit: d.unit === 'pace' ? 'pace' : 'ft', target: d.target >= T_MIN && d.target <= T_MAX ? Math.round(d.target) : 25, holes: holes, need: Math.max(1, Math.min(holes, d.need > 0 ? d.need : Math.ceil(holes * 5 / 9))) };
  }
  function keep(st) { S.data.dispSet = { unit: st.unit, target: st.target, holes: st.holes, need: st.need }; S.save(); }
  function tighter(t) { return t - 5 >= T_MIN ? t - 5 : null; }

  /* ---------- numbers ---------- */
  function half(v) { var r = Math.round(v * 2) / 2, w = Math.floor(r); return r === w ? String(w) : (w ? w : '') + '\u00bd'; }
  function unitWord(unit, v) { return unit === 'pace' ? (v === 1 ? 'pace' : 'paces') : 'ft'; }
  function feet(b, unit) { return !b || b.holed ? 0 : unit === 'pace' ? b.v * PACE : b.v; }
  function holeTotal(h, unit) { var t = 0; h.balls.forEach(function (b) { if (b) t += feet(b, unit) - (b.holed ? HOLED : 0); }); return Math.round(t * 2) / 2; }
  function holeDone(h) { return h.balls.every(function (b) { return !!b; }); }
  function ftText(v) { return (v < 0 ? '\u2212' + half(-v) : half(v)) + ' ft'; }

  /* ---------- a session ---------- */
  function newHole(target, shot, lie) { var b = []; for (var i = 0; i < BALLS; i++) b.push(null); return { shot: shot || 'Chip', lie: lie || 'Fringe', target: target, balls: b }; }
  function newSession(st) { return { unit: st.unit, need: st.need, planned: st.holes, start: st.target, holes: [newHole(st.target)], i: 0, sel: 0, edit: false, savedId: null }; }
  function inProgress() { var G = S.live.disp; return G && !G.savedId && (G.i > 0 || G.holes[0].balls.some(Boolean)) ? G : null; }

  /* the shared look */
  var NAVY = '#002d5b', GREEN = '#1a7f3c', RED = '#c83a3a';
  function seg(on) { return 'height: 54px; border-radius: 12px; cursor: pointer; padding: 0 6px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px; box-sizing: border-box; font: 800 14px Archivo, sans-serif; border: 2px solid ' + (on ? NAVY : '#e4e7ea') + '; background: ' + (on ? NAVY : '#ffffff') + '; color: ' + (on ? '#ffffff' : NAVY); }

  /* ---------- a number wheel: the values in a row (x) or a column (y) that snaps to the middle ----------
     The middle value is the chosen one. Swipe, tap a value, or use the arrow keys. */
  function wheel(name, values, cur, size, axis, fmt, set) {
    var idx = Math.max(0, values.indexOf(cur)), pos = function (el) { return axis === 'x' ? el.scrollLeft : el.scrollTop; };
    var go = function (el, i, smooth) { var o = {}; o[axis === 'x' ? 'left' : 'top'] = i * size; o.behavior = smooth ? 'smooth' : 'auto'; if (el.scrollTo) el.scrollTo(o); else if (axis === 'x') el.scrollLeft = i * size; else el.scrollTop = i * size; };
    return {
      items: values.map(function (v, i) {
        var d = Math.abs(i - idx), fs = axis === 'x' ? [48, 28, 20][Math.min(d, 2)] : [52, 30, 22][Math.min(d, 2)];
        return { label: fmt(v), aria: fmt(v), style: 'flex-shrink: 0; ' + (axis === 'x' ? 'width: ' + size + 'px; height: 100%' : 'height: ' + size + 'px; width: 100%') + '; scroll-snap-align: center; border: 0; background: transparent; padding: 0; cursor: pointer; display: flex; align-items: center; justify-content: center; font-family: \'Barlow Condensed\', \'Arial Narrow\', sans-serif; font-weight: 800; font-variant-numeric: tabular-nums; line-height: 1; color: ' + (d === 0 ? NAVY : '#8a99a6') + '; font-size: ' + fs + 'px; opacity: ' + [1, 0.75, 0.4][Math.min(d, 2)] + '; transition: font-size 0.12s ease',
          pick: function (e) { var el = e.currentTarget.parentNode; go(el, i, true); set(v); } };
      }),
      scroll: function (e) { if (!e.currentTarget.isConnected) return; var i = Math.max(0, Math.min(values.length - 1, Math.round(pos(e.currentTarget) / size))); if (values[i] !== cur) { cur = values[i]; set(values[i]); } },
      key: function (e) {
        var step = { ArrowRight: 1, ArrowUp: axis === 'x' ? 1 : -1, ArrowLeft: -1, ArrowDown: axis === 'x' ? -1 : 1 }[e.key];
        if (!step) return; if (e.preventDefault) e.preventDefault();
        var i = Math.max(0, Math.min(values.length - 1, idx + step)); go(e.currentTarget, i, true); set(values[i]);
      },
      /* put the chosen value in the middle (after a render, when the wheel may be new) */
      sync: function (root) { var el = root && root.querySelector('[data-wheel="' + name + '"]'); if (el && Math.round(pos(el) / size) !== idx) go(el, idx, false); }
    };
  }
  function syncSoon(self, fn) { setTimeout(function () { if (!self.dead) fn(); }, 0); }
  IMG.wheel = wheel; IMG.syncSoon = syncSoon; // the Benchmark drill uses them too (benchmark.js)

  /* ---------- the library ---------- */
  var ICONS = {
    test: '<svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l5 14H7z"/><path d="M4 21h16"/></svg>',
    bench: '<svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',
    disp: '<svg aria-hidden="true" width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 13V3l6 2.5-6 2.5"/><circle cx="12" cy="13" r="1.2" fill="currentColor"/><circle cx="5" cy="10" r="1.6"/><circle cx="19" cy="12" r="1.6"/><circle cx="7" cy="18" r="1.6"/><circle cx="16" cy="19" r="1.6"/><circle cx="12" cy="21" r="1.4"/></svg>'
  };
  IMG.screen('ShortDrills', {
    template: IMG.tpl.ShortDrills,
    logic: function (DC) {
      return class extends DC {
        renderVals() {
          var st = settings(), lastD = S.last('dispersion'), tests = (S.data.short || []).filter(function (x) { return x.mode === 'test'; }).length;
          var status = function (on) { return 'height: 26px; padding: 0 10px; border-radius: 999px; font-size: 12px; font-weight: 800; display: flex; align-items: center; white-space: nowrap; background: ' + (on ? '#e3f4e8' : '#e3eefa') + '; color: ' + (on ? GREEN : '#004a8f'); };
          var drills = [
            { id: 'disp', name: 'Short Game Dispersion', desc: 'Five balls, one flag. Keep the total under your target.', tags: '5 balls \u00b7 10\u201320 min', href: 'DispIntro.dc.html',
              status: lastD ? 'Target ' + st.target + ' ft' : 'New', done: !!lastD },
            { id: 'bench', name: 'Short Game Benchmark', href: 'BenchIntro.dc.html' },
            { id: 'test', name: 'Short game testing', desc: 'Shots from your coach\u2019s course on the zone map, scored by where they finish.', tags: 'Coach course \u00b7 About 10 min', href: 'ShortTestOverview.dc.html',
              status: tests ? tests + (tests === 1 ? ' test' : ' tests') + ' done' : 'New', done: !!tests }
          ];
          return {
            drills: drills.map(function (d) { return { name: d.name, desc: d.desc, tags: d.tags, href: d.href, icon: ICONS[d.id], status: d.status, statusStyle: status(d.done), aria: d.name }; })
          };
        }
      };
    }
  });

  /* ---------- Short Game Dispersion: the drill page and its settings ---------- */
  /* "How it works": 5 photos to swipe through */
  var SLIDES = [
    { alt: 'Step 1, pick a spot: five balls and a cone on the grass short of the green, flags in the distance.', cap: 'Drop 5 balls off the green and pick one flag. Chip, pitch, bunker, lob or bump & run: your choice.' },
    { alt: 'Step 2, hit all 5 shots: five balls finished around the flag, numbered 1 to 5.', cap: 'Hit all 5 balls at that flag. Leave each one where it stops.' },
    { alt: 'Step 3, measure them: a measuring wheel shows ball 1 is 4 feet from the hole.', cap: 'Measure each ball to the hole, in feet or paces, and swipe the number into the app.' },
    { alt: 'Step 4, add them up: 4 + 2 + 1 + 4 + 5 = 16 feet, under the 25 foot target. A pass.', cap: 'The app adds the 5 up. At or under your target is a pass. Holed one? Take 5 ft off.' },
    { alt: 'Step 5, move and repeat: five balls and a cone at a new spot, with several flags on the green.', cap: 'Move to a new spot and go again. Play all your holes and reach your goal.' }
  ].map(function (s, k) { s.src = 'assets/drills/disp-step' + (k + 1) + '.jpg'; return s; });

  IMG.screen('DispIntro', {
    template: IMG.tpl.DispIntro,
    logic: function (DC) {
      return class extends DC {
        constructor(p) { super(p); this.state = { st: settings(), slide: 0 }; }
        mounted(c) { var self = this; this.root = c; syncSoon(this, function () { self.wheels().t.sync(c); self.wheels().h.sync(c); }); }
        unmount() { this.dead = true; }
        set(k, v) {
          var st = Object.assign({}, this.state.st); st[k] = v;
          if (k === 'holes') st.need = Math.max(1, Math.min(v, st.need));
          keep(st); this.setState({ st: st });
        }
        /* the carousel: which photo is showing, and jump to one from its dot */
        slideBox() { return this.root && this.root.querySelector('[data-slides]'); }
        slideStep(box) { var one = box.querySelector('[data-slide]'); return one ? one.offsetWidth + 10 : 1; }
        showSlide(k) { var box = this.slideBox(); if (!box) return; box.scrollTo({ left: k * this.slideStep(box), behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
        wheels() {
          var self = this, st = this.state.st;
          return { t: wheel('target', TARGET_VALUES, st.target, 56, 'y', String, function (v) { self.set('target', v); }),
            h: wheel('holes', HOLE_VALUES, st.holes, 56, 'y', String, function (v) { self.set('holes', v); }) };
        }
        renderVals() {
          var self = this, st = this.state.st, live = inProgress(), w = this.wheels();
          return {
            slides: SLIDES, slideText: (this.state.slide + 1) + ' of ' + SLIDES.length,
            slideScroll: function (e) {
              var box = e.currentTarget; if (!box.isConnected) return;
              var k = box.scrollLeft + box.clientWidth >= box.scrollWidth - 4 ? SLIDES.length - 1 : Math.round(box.scrollLeft / self.slideStep(box));
              k = Math.max(0, Math.min(SLIDES.length - 1, k)); if (k !== self.state.slide) self.setState({ slide: k });
            },
            dots: SLIDES.map(function (s, k) { var on = k === self.state.slide; return { aria: 'Step ' + (k + 1) + ' of ' + SLIDES.length + (on ? ', showing' : ''), go: function () { self.showSlide(k); },
              style: 'display: block; height: 8px; border-radius: 999px; transition: width 0.2s ease; width: ' + (on ? '20px' : '8px') + '; background: ' + (on ? NAVY : '#cfd8e2') }; }),
            targetText: st.target + ' feet or less',
            unitVal: st.unit, unitOpts: [{ value: 'ft', label: 'Feet \u00b7 tape measure' }, { value: 'pace', label: 'Paces \u00b7 1 pace = 3 ft' }],
            setUnit: function (e) { self.set('unit', e.target.value === 'pace' ? 'pace' : 'ft'); },
            tItems: w.t.items, tScroll: w.t.scroll, tKey: w.t.key, tAria: 'Target: ' + st.target + ' feet. Swipe up or down, or use the arrow keys.',
            hItems: w.h.items, hScroll: w.h.scroll, hKey: w.h.key, hAria: 'Holes: ' + st.holes + '. Swipe up or down, or use the arrow keys.',
            needText: st.need + ' of ' + st.holes, needSub: 'holes at or under the target',
            needMinus: function () { if (st.need > 1) self.set('need', st.need - 1); },
            needPlus: function () { if (st.need < st.holes) self.set('need', st.need + 1); },
            hasLive: !!live, liveText: live ? 'Hole ' + (live.i + 1) + ' of ' + live.planned + ' \u00b7 ' + live.holes.filter(holeDone).length + ' done' : '',
            start: function () { keep(st); S.live.disp = newSession(st); }
          };
        }
      };
    }
  });

  /* ---------- the scorecard: one hole at a time, swipe the distance of each ball ---------- */
  function targetOptions(t) { var o = range(T_MIN, T_MAX, 5); if (o.indexOf(t) < 0) o.push(t); return o.sort(function (a, b) { return a - b; }); }
  IMG.screen('DispHole', {
    template: IMG.tpl.DispHole,
    logic: function (DC) {
      return class extends DC {
        constructor(p) {
          super(p); if (!S.live.disp || S.live.disp.savedId) S.live.disp = newSession(settings()); this.G = S.live.disp;
          // back on a finished hole (the app was left during the pop-up): carry on with the next one
          var G = this.G; if (holeDone(this.hole()) && G.i + 1 < G.planned) { var h = this.hole(); G.holes.push(newHole(h.target, h.shot, h.lie)); G.i++; G.sel = 0; }
          this.state = { pick: this.defaultPick(), flash: null };
        }
        mounted(c) { this.root = c; this.resync(); }
        unmount() { this.dead = true; clearTimeout(this.timer); }
        /* the hole is done: Pass or Over pops up for a moment, then the next hole (or the session) */
        finishHole() {
          var self = this, G = this.G, h = this.hole(), tot = holeTotal(h, G.unit), last = G.i + 1 >= G.planned;
          this.setState({ flash: { pass: tot <= h.target, tot: tot, target: h.target } });
          clearTimeout(this.timer);
          this.timer = setTimeout(function () {
            if (self.dead) return;
            if (last) { IMG.go('DispResults'); return; }
            self.state.flash = null; self.newHole(h.target);
          }, 1300);
        }
        resync() { var self = this; syncSoon(this, function () { self.distWheel().sync(self.root); }); }
        hole() { return this.G.holes[this.G.i]; }
        /* the wheel starts on this ball's distance, or the last one entered */
        defaultPick() {
          var G = this.G, h = this.hole(), b = h.balls[G.sel], vals = DIST[G.unit];
          if (b && !b.holed) return b.v;
          for (var k = G.sel - 1; k >= 0; k--) if (h.balls[k] && !h.balls[k].holed) return h.balls[k].v;
          return G.unit === 'pace' ? 1 : 3;
        }
        distWheel() { var self = this, unit = this.G.unit; return wheel('dist', DIST[unit], this.state.pick, 64, 'x', half, function (v) { self.setState({ pick: v }); }); }
        put(b) {
          var G = this.G, h = this.hole(); h.balls[G.sel] = b;
          var next = -1; for (var k = 1; k <= BALLS; k++) { var j = (G.sel + k) % BALLS; if (!h.balls[j]) { next = j; break; } }
          if (next > -1) { G.sel = next; this.setState({ pick: this.defaultPick() }); this.resync(); }
          else { G.edit = false; this.finishHole(); }
        }
        newHole(target) { var G = this.G, h = this.hole(); G.holes.push(newHole(target, h.shot, h.lie)); G.i++; G.sel = 0; G.edit = false; this.setState({ pick: this.defaultPick() }); this.resync(); }
        renderVals() {
          var self = this, G = this.G, h = this.hole(), unit = G.unit, done = holeDone(h), tot = holeTotal(h, unit), pass = done && tot <= h.target;
          var fl = this.state.flash, showPad = !done && !fl, isLast = G.i + 1 >= G.planned, nt = tighter(h.target), under = tot <= h.target, w = this.distWheel(), pick = this.state.pick;
          var dots = []; for (var k = 0; k < Math.max(G.planned, G.holes.length); k++) {
            var hh = G.holes[k], st = k === G.i ? 'cur' : hh && holeDone(hh) ? (holeTotal(hh, unit) <= hh.target ? 'pass' : 'fail') : 'todo';
            dots.push({ style: 'flex: 1; height: 8px; border-radius: 999px; background: ' + ({ cur: NAVY, pass: GREEN, fail: RED, todo: '#dfe6ee' })[st] + (st === 'cur' ? '; box-shadow: 0 0 0 2px #ffffff, 0 0 0 4px ' + NAVY : '') });
          }
          var balls = h.balls.map(function (b, k) {
            var on = showPad && k === G.sel;
            return { n: 'Ball ' + (k + 1), val: b ? (b.holed ? 'In' : half(b.v)) : '\u2013', sub: b ? (b.holed ? '\u22125 ft' : unitWord(unit, b.v)) : on ? 'now' : '',
              aria: 'Ball ' + (k + 1) + ': ' + (b ? (b.holed ? 'holed' : half(b.v) + ' ' + unitWord(unit, b.v)) : 'not entered') + '. Tap to change.',
              style: 'height: 74px; border-radius: 16px; cursor: pointer; padding: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; box-sizing: border-box; font-family: Archivo, sans-serif; border: 2px solid ' + (on ? NAVY : b && b.holed ? GREEN : '#e4e7ea') + '; background: ' + (on ? '#e3eefa' : b && b.holed ? '#e3f4e8' : '#ffffff') + '; color: ' + (b && b.holed ? GREEN : NAVY),
              pick: function () { if (fl || done) return; G.sel = k; self.setState({ pick: self.defaultPick() }); self.resync(); } };
          });
          var opt = function (list, cur) { return list.map(function (x) { return { value: String(x), label: String(x) }; }); };
          return {
            kicker: 'Hole ' + (G.i + 1) + ' of ' + G.planned, dots: dots,
            targetVal: String(h.target), targetOpts: targetOptions(h.target).map(function (t) { return { value: String(t), label: t + ' ft' }; }),
            setTarget: function (e) { h.target = Number(e.target.value); self.setState({}); },
            shotVal: h.shot, shotOpts: opt(SHOTS), setShot: function (e) { h.shot = e.target.value; self.setState({}); },
            lieVal: h.lie, lieOpts: opt(LIES), setLie: function (e) { h.lie = e.target.value; self.setState({}); },
            totalBig: (tot < 0 ? '\u2212' + half(-tot) : half(tot)), totalNote: unit === 'pace' ? 'feet \u00b7 your paces \u00d7 3' : 'feet so far',
            roomText: done ? (pass ? 'Under the target' : 'Over by ' + ftText(tot - h.target)) : under ? ftText(h.target - tot) + ' to spare' : 'Over by ' + ftText(tot - h.target),
            roomStyle: 'height: 30px; padding: 0 12px; border-radius: 999px; font-size: 13px; font-weight: 800; display: flex; align-items: center; white-space: nowrap; background: ' + (under ? '#e3f4e8' : '#fbe7e7') + '; color: ' + (under ? GREEN : RED),
            barStyle: 'height: 100%; border-radius: 999px; transition: width 0.25s ease; width: ' + Math.max(0, Math.min(100, tot / h.target * 100)) + '%; background: ' + (under ? '#7fd39a' : '#ff8a8a'),
            targetLabel: 'of ' + h.target + ' ft',
            balls: balls,
            showPad: showPad, padTitle: 'Ball ' + (G.sel + 1) + ': how far from the hole?', padUnit: unit === 'pace' ? 'paces' : 'feet',
            dItems: w.items, dScroll: w.scroll, dKey: w.key, dAria: 'Distance: ' + half(pick) + ' ' + unitWord(unit, pick) + '. Swipe left for less, right for more, or use the arrow keys.',
            enterText: 'Enter ' + half(pick) + ' ' + unitWord(unit, pick),
            enter: function () { self.put({ v: self.state.pick, holed: false }); },
            holed: function () { self.put({ v: 0, holed: true }); },
            flashOn: !!fl, flashPass: !!fl && fl.pass, flashOver: !!fl && !fl.pass,
            flashTitle: fl ? (fl.pass ? 'Pass' : 'Over the target') : '',
            flashText: fl ? (fl.pass ? ftText(fl.tot) + ' \u00b7 target ' + fl.target + ' ft' : 'Over by ' + ftText(fl.tot - fl.target)) : '',
            flashNext: fl ? (isLast ? 'Your session is next' : 'Hole ' + (G.i + 2) + ' next') : '',
            showFinish: done && !fl
          };
        }
      };
    }
  });

  /* ---------- the session: holes passed, and whether the goal was reached ---------- */
  function record(G) {
    var holes = G.holes.filter(holeDone).map(function (h) { var t = holeTotal(h, G.unit); return { shot: h.shot, lie: h.lie, target: h.target, balls: h.balls.map(function (b) { return { v: b.v, holed: b.holed }; }), total: t, pass: t <= h.target }; });
    if (!holes.length) return null;
    return S.push('dispersion', { unit: G.unit, need: G.need, planned: G.planned, start: G.start, holes: holes, passes: holes.filter(function (h) { return h.pass; }).length });
  }
  function sample() {
    var totals = [[18, 'Chip', 'Fringe'], [27, 'Chip', 'Fairway'], [22, 'Pitch', 'Fairway'], [14, 'Pitch', 'Rough'], [31, 'Bunker', 'Bunker'], [24, 'Bunker', 'Bunker'], [19, 'Lob', 'Rough'], [26, 'Lob', 'Fairway'], [21, 'Bump & run', 'Fringe']];
    var holes = totals.map(function (t) { return { shot: t[1], lie: t[2], target: 25, total: t[0], pass: t[0] <= 25, balls: [] }; });
    return { sample: true, unit: 'ft', need: 5, planned: 9, start: 25, holes: holes, passes: holes.filter(function (h) { return h.pass; }).length, ts: Date.now() };
  }
  IMG.screen('DispResults', {
    template: IMG.tpl.DispResults,
    logic: function (DC) {
      return class extends DC {
        constructor(p) {
          super(p); var G = S.live.disp, r = null;
          if (G && !G.savedId) { r = record(G); if (r) G.savedId = r.id; }
          else if (G && G.savedId) r = S.last('dispersion', function (x) { return x.id === G.savedId; });
          this.r = r || S.last('dispersion') || sample();
        }
        renderVals() {
          var r = this.r, H = r.holes, goal = r.passes >= r.need, T = r.start || H[0].target;
          var totals = H.map(function (h) { return h.total; }), avg = totals.reduce(function (a, b) { return a + b; }, 0) / totals.length;
          return {
            passBig: String(r.passes), passOf: '/' + H.length,
            goal: goal, notGoal: !goal,
            target: T + ' ft', goalText: r.need + ' of ' + (r.planned || H.length), avg: ftText(Math.round(avg * 2) / 2),
            sumAria: 'Passed ' + r.passes + ' of ' + H.length + '. ' + (goal ? 'Goal reached.' : 'Goal not reached, try again.') + ' Target ' + T + ' feet, goal ' + r.need + ', average ' + ftText(Math.round(avg * 2) / 2) + '.',
            rows: H.map(function (h, i) {
              return { n: String(i + 1), shot: h.shot + (h.lie ? ' \u00b7 ' + h.lie : ''), sub: h.target !== T ? 'Target ' + h.target + ' ft' : '', hasSub: h.target !== T, total: ftText(h.total),
                aria: 'Hole ' + (i + 1) + ', ' + h.shot + (h.lie ? ', ' + h.lie : '') + ', ' + ftText(h.total) + ', ' + (h.pass ? 'passed' : 'over the target'),
                numStyle: 'width: 30px; height: 30px; flex-shrink: 0; border-radius: 999px; background: ' + (h.pass ? GREEN : RED) + '; color: #ffffff; font-size: 13px; font-weight: 800; display: flex; align-items: center; justify-content: center' };
            }),
            again: function () { S.live.disp = newSession(settings()); }
          };
        }
      };
    }
  });
})(window);
