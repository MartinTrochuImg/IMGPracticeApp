/* IMG Practice: everything the player logs lives on this phone (localStorage). */
(function (g) {
  'use strict';
  var KEY = 'imgpractice.v1';
  var blank = function () { return { v: 1, name: '', mode: 'player', zonePutt: 6, zoneChip: 8, putting: [], lag: [], short: [], updown: [], iq: [], game: [], gameRounds: [], dispersion: [], benchmark: [], mapRot: {}, drills: [], courses: [], questions: [], todayHoles: {},
    // coach's assignment on Home: up to 3 drills. Examples until the coach can send them.
    assignments: [
      { id: 'a1', name: 'Short Game Dispersion', detail: '9 holes \u00b7 target 25 ft', href: 'DispIntro.dc.html', done: false },
      { id: 'a2', name: 'Lag putting', detail: '9 putts on today\u2019s holes', href: 'LagBuild.dc.html', done: false },
      { id: 'a3', name: 'Up & Down', detail: '6 holes \u00b7 any lies', href: 'UpDownRand.dc.html', done: false }
    ] }; };
  var data = blank();
  try { var raw = g.localStorage && g.localStorage.getItem(KEY); if (raw) { var p = JSON.parse(raw); if (p && p.v === 1) data = Object.assign(blank(), p); } } catch (e) {}
  var live = {}; // the session in progress (not saved until it ends)
  function save() { try { g.localStorage.setItem(KEY, JSON.stringify(data)); return true; } catch (e) { return false; } }
  g.IMG = g.IMG || {};
  g.IMG.store = {
    data: data, live: live, save: save,
    set: function (k, v) { data[k] = v; save(); },
    push: function (list, item) { item.id = Date.now() + '-' + Math.floor(Math.random() * 1e4); item.ts = Date.now(); data[list].push(item); if (data[list].length > 400) data[list].shift(); save(); return item; },
    last: function (list, pred) { for (var i = data[list].length - 1; i >= 0; i--) if (!pred || pred(data[list][i])) return data[list][i]; return null; },
    reset: function () { Object.keys(live).forEach(function (k) { delete live[k]; }); var b = blank(); Object.keys(b).forEach(function (k) { data[k] = b[k]; }); save(); }
  };
})(window);
