/* Putting: quick card (see ported.js), proper session, follow-up after a miss, results. */
(function (g) {
  'use strict';
  var IMG = g.IMG, S = IMG.store, G = IMG.golf;

  /* ---------- sessions ---------- */
  IMG.putting = {
    begin: function (kind) {
      S.live.putt = { kind: kind, i: 0, pending: null, putts: G.randomSet(9).map(function (p) { p.putts = null; p.first = null; p.leave = null; p.speedOk = true; p.lineOk = true; return p; }) };
      return S.live.putt;
    },
    ensure: function (kind) { var s = S.live.putt; return s && s.kind === kind ? s : IMG.putting.begin(kind); },
    finish: function () {
      var s = S.live.putt; if (!s) return;
      var done = s.putts.filter(function (p) { return p.putts; });
      if (done.length) S.push('putting', { kind: s.kind, putts: done });
      S.live.putt = null;
    }
  };

  /* top-down sketch of the putt: break arrows, ball, hole and the line the ball should take */
  function diagram(p) {
    var arrows = '', ang = null;
    var hx = p.brk === 'rtl' ? -1 : p.brk === 'ltr' ? 1 : 0, vy = p.slope === 'up' ? 1 : p.slope === 'down' ? -1 : 0;
    if (hx || vy) ang = Math.atan2(vy * 0.8, hx) * 180 / Math.PI;
    var spots = [[138, 52], [70, 76], [146, 100], [46, 124], [122, 140], [40, 44]];
    if (ang !== null) spots.forEach(function (s) {
      arrows += '<g transform="translate(' + s[0] + ' ' + s[1] + ') rotate(' + (-ang) + ')" fill="none" stroke="#4f7f44" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M-7 0H7M2 -4L7 0L2 4"/></g>';
    });
    var d = p.brk === 'rtl' ? 'M88 146 C 128 112, 120 62, 90 32' : p.brk === 'ltr' ? 'M88 146 C 48 112, 56 62, 82 32' : 'M88 146 L85 32';
    var hint = p.slope === 'flat' && p.brk === 'str' ? '<text x="85" y="95" text-anchor="middle" font-family="Archivo,sans-serif" font-size="11" font-weight="800" fill="#4f7f44">flat and straight</text>' : '';
    return '<svg role="img" aria-label="Green seen from behind the ball" width="170" height="170" viewBox="0 0 170 170" style="display:block"><rect width="170" height="170" fill="#d9ecd2"/>' +
      '<path d="M-10 118 C 40 98, 100 130, 180 98" fill="none" stroke="#c2dcb7" stroke-width="2"/><path d="M-10 62 C 50 42, 110 72, 180 42" fill="none" stroke="#c2dcb7" stroke-width="2"/>' + arrows + hint +
      '<path d="' + d + '" fill="none" stroke="#ffffff" stroke-width="7" stroke-linecap="round" opacity="0.9"/><path d="' + d + '" fill="none" stroke="#002d5b" stroke-width="3" stroke-linecap="round"/>' +
      '<circle cx="84" cy="26" r="10" fill="#10212f"/><circle cx="88" cy="146" r="7" fill="#ffffff" stroke="#10212f" stroke-width="1.5"/></svg>';
  }
  IMG.putting.diagram = diagram;

  var MISS = { longL: 'Long left', long: 'Long', longR: 'Long right', left: 'Left', right: 'Right', shortL: 'Short left', short: 'Short', shortR: 'Short right' };
  var DIR = { longL: [-1, -1], long: [0, -1], longR: [1, -1], left: [-1, 0], right: [1, 0], shortL: [-1, 1], short: [0, 1], shortR: [1, 1] };

  function segs(s) { return s.putts.map(function (p, k) { return { style: 'height: 6px; border-radius: 999px; background: ' + (p.putts ? '#0072ce' : (k === s.i ? '#002d5b' : '#d5dbe0')) }; }); }
  function sgTotal(s) { var t = G.sumSG(s.putts); return t; }

  /* ---------- the putt itself ---------- */
  IMG.screen('ProperPutt', {
    template: IMG.tpl.ProperPutt,
    logic: function (DC) {
      return class extends DC {
        constructor(p) { super(p); this.s = IMG.putting.ensure('proper'); }
        advance() {
          var s = this.s;
          if (s.i < s.putts.length - 1) { s.i++; this.setState({}); g.scrollTo(0, 0); } else { IMG.putting.finish(); IMG.go('PuttResultsV2'); }
        }
        renderVals() {
          var s = this.s, n = s.putts.length, p = s.putts[s.i], self = this;
          var chip = function (ok) { return 'flex: 1; height: 44px; border-radius: 999px; cursor: pointer; padding: 0 8px; display: flex; align-items: center; justify-content: center; gap: 6px; font: 800 12px Archivo, sans-serif; white-space: nowrap; box-sizing: border-box; border: 2px solid ' + (ok ? '#0072ce' : '#c83a3a') + '; background: ' + (ok ? '#ffffff' : '#fdeaea') + '; color: ' + (ok ? '#002d5b' : '#8f1f1f'); };
          var tileBase = 'height: 62px; border-radius: 16px; background: #ffffff; border: 2px solid #e4e7ea; box-sizing: border-box; color: #002d5b; font: 800 14px Archivo, sans-serif; display: flex; align-items: center; justify-content: center; text-align: center; line-height: 1.15; cursor: pointer; padding: 0';
          var madeStyle = 'height: 62px; border-radius: 16px; background: #002d5b; border: 2px solid #002d5b; box-sizing: border-box; color: #ffffff; font-family: \'Barlow Condensed\', \'Arial Narrow\', sans-serif; font-weight: 700; font-size: 30px; letter-spacing: 0.04em; text-transform: uppercase; display: flex; align-items: center; justify-content: center; cursor: pointer; padding: 0';
          var order = ['longL', 'long', 'longR', 'left', 'made', 'right', 'shortL', 'short', 'shortR'];
          var tiles = order.map(function (k) {
            return { label: k === 'made' ? 'Made' : MISS[k], style: k === 'made' ? madeStyle : tileBase, pick: function () {
              if (k === 'made') { p.putts = 1; p.first = 'made'; self.advance(); }
              else { s.pending = k; IMG.go('ProperLeave'); }
            } };
          });
          var navs = s.putts.map(function (q, k) {
            var base = 'flex: 1; height: 44px; border-radius: 12px; font-weight: 800; font-size: 14px; display: flex; align-items: center; justify-content: center; box-sizing: border-box; ';
            var st = q.putts ? base + 'background: #d6e8f7; color: #002d5b' : (k === s.i ? base + 'background: #002d5b; color: #ffffff' : base + 'background: #ffffff; border: 1px solid #e4e7ea; color: #5a6b78');
            return { n: k + 1, style: st, aria: 'Putt ' + (k + 1) + (q.putts ? ', done' : k === s.i ? ', current' : '') };
          });
          var t = sgTotal(s), exp = G.expected(p);
          return {
            label: 'Putt ' + (s.i + 1) + ' of ' + n, segs: segs(s), navs: navs, tiles: tiles,
            ftText: p.ft + ' ft', slopeText: G.SLOPE_NAME[p.slope], brkText: G.BRK_NAME[p.brk],
            expText: exp.toFixed(2), makeText: G.makePct(p) + '%', gainText: G.fmt(exp - 1), diagram: diagram(p),
            speedOk: p.speedOk, lineOk: p.lineOk, speedStyle: chip(p.speedOk), lineStyle: chip(p.lineOk),
            speedLabel: p.speedOk ? '\u2713 Speed read' : '\u2715 Speed misread', lineLabel: p.lineOk ? '\u2713 Line read' : '\u2715 Line misread',
            toggleSpeed: function () { p.speedOk = !p.speedOk; self.setState({}); }, toggleLine: function () { p.lineOk = !p.lineOk; self.setState({}); },
            sgText: t.n ? G.fmt(t.total) : '0.00', sgColor: t.total >= 0 ? '#0072ce' : '#c83a3a', doneText: t.n + ' of ' + n + ' logged',
            finish: function () { IMG.putting.finish(); }
          };
        }
      };
    }
  });

  /* ---------- after a miss ---------- */
  var LEAVES = [['Tap in', 1], ['3 ft', 3], ['4 ft', 4], ['5 ft', 5], ['6 ft', 6], ['7 ft', 7], ['8 ft', 8], ['9 ft or more', 10]];
  function leaveSvg(code, ft) {
    var k = 4.4, d = DIR[code] || [0, 1], l = Math.hypot(d[0], d[1]) || 1, r = Math.min(ft * k, 50);
    var x = 60 + d[0] / l * r, y = 55 + d[1] / l * r;
    return '<svg role="img" aria-label="Where the ball finished around the hole" width="120" height="110" viewBox="0 0 120 110" style="display:block"><rect width="120" height="110" fill="#d9ecd2"/>' +
      '<circle cx="60" cy="55" r="' + 3 * k + '" fill="none" stroke="#b3d1a8" stroke-width="1.5"/><circle cx="60" cy="55" r="' + 6 * k + '" fill="none" stroke="#b3d1a8" stroke-width="1.5"/><circle cx="60" cy="55" r="' + 9 * k + '" fill="none" stroke="#b3d1a8" stroke-width="1.5" stroke-dasharray="3 4"/>' +
      '<circle cx="60" cy="55" r="5" fill="#10212f"/><path d="M60 55L' + x.toFixed(1) + ' ' + y.toFixed(1) + '" stroke="#002d5b" stroke-width="2" stroke-dasharray="3 3" stroke-linecap="round"/>' +
      '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="6.5" fill="#ffffff" stroke="#10212f" stroke-width="1.5"/></svg>';
  }
  IMG.screen('ProperLeave', {
    template: IMG.tpl.ProperLeave,
    logic: function (DC) {
      return class extends DC {
        constructor(p) { super(p); this.s = IMG.putting.ensure('proper'); this.state = { leave: 2, holed: true }; }
        mounted() { if (!this.s.pending) IMG.replace('ProperPutt'); }
        renderVals() {
          var s = this.s, st = this.state, self = this, n = s.putts.length, p = s.putts[s.i], code = s.pending || 'short';
          var ft = LEAVES[st.leave][1], last = s.i === n - 1;
          var btn = function (on) { return 'height: 58px; border-radius: 16px; cursor: pointer; padding: 0 2px; font: 800 13px Archivo, sans-serif; line-height: 1.15; box-sizing: border-box; border: 2px solid ' + (on ? '#002d5b' : '#e4e7ea') + '; background: ' + (on ? '#002d5b' : '#ffffff') + '; color: ' + (on ? '#ffffff' : '#002d5b'); };
          var big = function (on) { return 'height: 56px; border-radius: 999px; cursor: pointer; font: 800 16px Archivo, sans-serif; border: 2px solid #002d5b; background: ' + (on ? '#002d5b' : '#ffffff') + '; color: ' + (on ? '#ffffff' : '#002d5b'); };
          var putts = st.holed ? 2 : 3, exp = G.expected(p), sg = exp - putts;
          return {
            label: 'Putt ' + (s.i + 1) + ' of ' + n, segs: segs(s),
            firstLabel: p.ft + ' ft \u00b7 ' + G.SLOPE_NAME[p.slope] + ' \u00b7 ' + G.BRK_SHORT[p.brk],
            leaveSvg: leaveSvg(code, ft), resultText: 'Missed, ' + (MISS[code] || '').toLowerCase(),
            leaves: LEAVES.map(function (l, i) { return { label: l[0], on: st.leave === i, style: btn(st.leave === i), pick: function () { self.setState({ leave: i }); } }; }),
            holed: st.holed, missed: !st.holed, holedStyle: big(st.holed), missedStyle: big(!st.holed),
            pickHoled: function () { self.setState({ holed: true }); }, pickMissed: function () { self.setState({ holed: false }); },
            puttsN: String(putts), expText: exp.toFixed(2), sgText: G.fmt(sg), sgColor: sg >= 0 ? '#0072ce' : '#c83a3a',
            nextHref: last ? 'PuttResultsV2.dc.html' : 'ProperPutt.dc.html', nextText: last ? 'See results' : 'Next putt',
            commit: function () {
              p.putts = putts; p.first = code; p.leave = ft; s.pending = null;
              if (!last) s.i++; else IMG.putting.finish();
            }
          };
        }
      };
    }
  });

  /* ---------- results ---------- */
  var BUCKETS = [['3 \u2013 6 ft', 0, 6], ['7 \u2013 12 ft', 7, 12], ['13 \u2013 20 ft', 13, 20], ['21 ft and up', 21, 999]];
  function bars(groups) {
    var max = 0.5; groups.forEach(function (x) { if (x.n) max = Math.max(max, Math.abs(x.sg)); });
    return groups.filter(function (x) { return x.n; }).map(function (x) {
      var w = Math.min(50, Math.abs(x.sg) / max * 50), good = x.sg >= 0;
      return { name: x.name, value: G.fmt(x.sg), color: good ? '#0072ce' : '#c83a3a', fill: 'position: absolute; top: 2px; bottom: 2px; border-radius: 3px; background: ' + (good ? '#0072ce' : '#c83a3a') + '; width: ' + w.toFixed(1) + '%; ' + (good ? 'left: 50%' : 'right: 50%') };
    });
  }
  IMG.screen('PuttResultsV2', {
    template: IMG.tpl.PuttResultsV2,
    logic: function (DC) {
      return class extends DC {
        renderVals() {
          var list = S.data.putting, cur = list[list.length - 1];
          if (!cur) return { noData: true, hasData: false, kicker: 'Putting', tiles: [], distRows: [], slopeRows: [], hasCompare: false };
          var P = cur.putts, n = P.length, tot = G.sumSG(P), taken = 0, expTotal = 0, made = 0, expMade = 0, three = 0, spd = 0, line = 0;
          P.forEach(function (p) { taken += p.putts; expTotal += G.expected(p); if (p.putts === 1) made++; expMade += G.makePct(p) / 100; if (p.putts >= 3) three++; if (p.speedOk === false) spd++; if (p.lineOk === false) line++; });
          var proper = cur.kind === 'proper';
          var tiles = [
            { name: 'First putt made', value: made + ' of ' + n, color: '#002d5b', sub: expMade.toFixed(1) + ' expected' },
            { name: 'Three-putts', value: String(three), color: three ? '#c83a3a' : '#002d5b', sub: 'of ' + n + ' putts' }
          ];
          if (proper) tiles.push({ name: 'Speed misreads', value: String(spd), color: spd ? '#c83a3a' : '#002d5b', sub: 'of ' + n + ' putts' }, { name: 'Line misreads', value: String(line), color: line ? '#c83a3a' : '#002d5b', sub: 'of ' + n + ' putts' });
          else tiles.push({ name: 'Putts taken', value: String(taken), color: '#002d5b', sub: expTotal.toFixed(1) + ' expected' }, { name: 'Average per putt', value: (taken / n).toFixed(1), color: '#002d5b', sub: 'strokes' });
          var dist = BUCKETS.map(function (b) { var sg = 0, c = 0; P.forEach(function (p) { if (p.ft >= b[1] && p.ft <= b[2]) { sg += G.expected(p) - p.putts; c++; } }); return { name: b[0], sg: sg, n: c }; });
          var slopes = ['up', 'flat', 'down'].map(function (k) { var sg = 0, c = 0; P.forEach(function (p) { if (p.slope === k) { sg += G.expected(p) - p.putts; c++; } }); return { name: G.SLOPE_NAME[k], sg: sg, n: c, key: k }; });
          var worst = null;
          dist.concat(slopes).forEach(function (x) { if (x.n && (!worst || x.sg < worst.sg)) worst = x; });
          var title, text;
          if (worst && worst.sg < -0.05) {
            var isSlope = !!worst.key;
            title = isSlope ? worst.name + ' putts' : 'Putts from ' + worst.name;
            text = (isSlope ? worst.name + ' putts' : 'Putts from ' + worst.name) + ' cost you ' + Math.abs(worst.sg).toFixed(2) + ' strokes across ' + worst.n + (worst.n === 1 ? ' putt.' : ' putts.') + (spd > line && spd > 0 ? ' Most of your misreads were speed, so next time pick a speed before you pick a line.' : ' Try ten of them next time and only think about pace.');
          } else { title = 'Keep it going'; text = 'No part of your putting lost strokes this time. Next time try a longer distance range and see where it breaks down.'; }
          var prev = list.length > 1 ? G.sumSG(list[list.length - 2].putts).total : null, best = -1e9;
          list.forEach(function (s) { best = Math.max(best, G.sumSG(s.putts).total); });
          return {
            hasData: true, noData: false, kicker: (proper ? 'Proper' : 'Quick') + ' session \u00b7 ' + n + (n === 1 ? ' putt' : ' putts'),
            sgText: G.fmt(tot.total), subText: taken + ' putts taken \u00b7 ' + expTotal.toFixed(1) + ' expected',
            hasCompare: prev !== null, lastText: prev === null ? '' : G.fmt(prev), bestText: G.fmt(best),
            tiles: tiles, distRows: bars(dist), slopeRows: bars(slopes), insightTitle: title, insightText: text
          };
        }
      };
    }
  });
})(window);
