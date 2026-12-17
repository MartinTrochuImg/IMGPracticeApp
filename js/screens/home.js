/* Home: greeting, Player / Coach switch, and what you did last. Coach screens reuse the zone maps read-only. */
(function (g) {
  'use strict';
  var IMG = g.IMG, S = IMG.store, G = IMG.golf;
  var KINDS = [['putting', 'Putting', 'MyProgress.dc.html'], ['lag', 'Lag putting', 'MyProgress.dc.html'], ['short', 'Short game', 'MyProgress.dc.html'], ['updown', 'Up & down', 'MyProgress.dc.html'], ['iq', 'Golf IQ', 'MyProgress.dc.html'], ['game', 'Game', 'MyProgress.dc.html']];
  function latest() {
    var best = null;
    KINDS.forEach(function (k) { var l = S.last(k[0]); if (l && (!best || l.ts > best.ts)) best = { ts: l.ts, name: k[1], href: k[2], key: k[0], rec: l }; });
    return best;
  }
  function summary(a) {
    var r = a.rec;
    if (a.key === 'putting') return r.putts.length + ' putts \u00b7 ' + G.fmt(G.sumSG(r.putts).total) + ' strokes gained';
    if (a.key === 'lag') return r.putts.length + ' lag putts';
    if (a.key === 'short') return r.shots.length + ' shots';
    if (a.key === 'updown') return r.holes.filter(function (h) { return h.score <= 2; }).length + ' of ' + r.holes.length + ' up and down';
    if (a.key === 'iq') return r.score + ' of ' + r.n + ' right';
    return IMG.game.chip() + ' on hole 10';
  }
  function plural(n, w) { return n === 0 ? 'None yet. Tap to build' : n + ' ' + w + (n === 1 ? '' : 's'); }
  IMG.screen('Main', {
    template: IMG.tpl.Main,
    logic: function (DC) {
      return class extends DC {
        renderVals() {
          var self = this, d = S.data, name = d.name, a = latest(), coach = d.mode === 'coach';
          var seg = function (on) { return 'height: 44px; border: 0; border-radius: 999px; cursor: pointer; font: 800 14px Archivo, sans-serif; background: ' + (on ? '#002d5b' : 'transparent') + '; color: ' + (on ? '#ffffff' : '#5a6b78'); };
          return {
            hello: name ? 'Hi ' + name : 'Hi there', initial: name ? name.charAt(0).toUpperCase() : '?',
            sub: coach ? 'Coach view' : 'What are you working on?', isPlayer: !coach, isCoach: coach,
            modes: [{ label: 'Player', on: !coach, style: seg(!coach), pick: function () { S.set('mode', 'player'); self.setState({}); } }, { label: 'Coach', on: coach, style: seg(coach), pick: function () { S.set('mode', 'coach'); self.setState({}); } }],
            rename: function () { if (IMG.askName) IMG.askName(); },
            drillsSub: plural(d.drills.length, 'drill'), coursesSub: plural(d.courses.length, 'course'), questionsSub: plural(d.questions.length, 'question'),
            actHref: a ? a.href : 'PuttSetupV2.dc.html', actKicker: a ? 'Last session \u00b7 ' + a.name + ' \u00b7 ' + G.dateLabel(a.ts) : 'Your first session', actTitle: a ? summary(a) : 'Start with a few putts'
          };
        }
      };
    }
  });
})(window);
