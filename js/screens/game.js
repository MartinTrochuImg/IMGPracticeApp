/* Game: the saved scores for hole 10 (the hole screens come from the approved designs, see ported.js). */
(function (g) {
  'use strict';
  var IMG = g.IMG, S = IMG.store;
  function label(strokes) { var d = strokes - 4; return d <= -2 ? 'Eagle' : d === -1 ? 'Birdie' : d === 0 ? 'Par' : d === 1 ? 'Bogey' : d === 2 ? 'Double bogey' : '+' + d; }
  IMG.game = {
    record: function (strokes) { S.push('game', { hole: 10, strokes: strokes }); },
    lastText: function () { var r = S.last('game'); return r ? label(r.strokes) + ' \u00b7 ' + r.strokes : 'No score yet'; },
    chip: function () { var r = S.last('game'); return r ? label(r.strokes) : 'New'; },
    label: label
  };
})(window);
