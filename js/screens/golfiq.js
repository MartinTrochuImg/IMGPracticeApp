/* Golf IQ: saves each finished quiz and builds the score screen from the answers given. */
(function (g) {
  'use strict';
  var IMG = g.IMG, S = IMG.store;
  var TOTAL = { mcq: 10, rules: 20 };
  IMG.iq = {
    record: function (quiz, i, pick, right, n) {
      var L = S.live.iq;
      if (i === 0 || !L || L.quiz !== quiz) L = S.live.iq = { quiz: quiz, answers: [], saved: false, qs: quiz === 'coach' ? IMG.quizdata.coach.map(function (q) { return { q: q.q, opts: q.opts, ans: q.ans, why: q.why, topic: q.topic }; }) : null };
      L.answers[i] = { i: i, pick: pick, right: !!right };
      var count = 0, score = 0; L.answers.forEach(function (a) { if (a) { count++; if (a.right) score++; } });
      if (count === n && !L.saved) { L.saved = true; var rec = { quiz: quiz, n: n, score: score, answers: L.answers.slice() }; if (L.qs) rec.qs = L.qs; S.push('iq', rec); }
    },
    attempts: function (quiz) { return S.data.iq.filter(function (a) { return a.quiz === quiz; }); },
    best: function (quiz) { var b = null; IMG.iq.attempts(quiz).forEach(function (a) { if (!b || a.score > b.score) b = a; }); return b; },
    bestText: function (quiz) { var b = IMG.iq.best(quiz); return b ? 'best ' + b.score + '/' + b.n : 'not taken yet'; }
  };
  function results(quiz, againHref, kicker) {
    return function (DC) {
      return class extends DC {
        renderVals() {
          var list = IMG.iq.attempts(quiz), cur = list[list.length - 1];
          if (!cur) return { hasData: false, noData: true, kicker: kicker, topics: [], misses: [], againHref: againHref };
          var Q = cur.qs || IMG.quizdata[quiz], prev = list.length > 1 ? list[list.length - 2] : null, best = IMG.iq.best(quiz), by = {}, misses = [];
          cur.answers.forEach(function (a) {
            var q = Q[a.i], t = by[q.topic] || (by[q.topic] = { n: 0, r: 0 }); t.n++; if (a.right) t.r++;
            else misses.push({ n: a.i + 1, q: q.q, yours: q.opts[a.pick], right: q.opts[q.ans], why: q.why });
          });
          var topics = Object.keys(by).map(function (k) { var t = by[k], pct = Math.round(t.r / t.n * 100); return { name: k, txt: t.r + '/' + t.n, fill: 'height: 100%; border-radius: 999px; width: ' + pct + '%; background: ' + (pct < 60 ? '#c83a3a' : '#0072ce') }; });
          return {
            hasData: true, noData: false, kicker: kicker, score: cur.score + '/' + cur.n, pct: Math.round(cur.score / cur.n * 100) + '% right',
            hasPrev: !!prev, prevText: prev ? prev.score + '/' + prev.n : '', bestText: best.score + '/' + best.n,
            topics: topics, misses: misses, hasMiss: misses.length > 0, noMiss: misses.length === 0, againHref: againHref
          };
        }
      };
    };
  }
  IMG.screen('GolfIQResults', { template: IMG.tpl.GolfIQResults, logic: results('mcq', 'GolfIQQuiz.dc.html', 'Multiple choice \u00b7 10 questions') });
  IMG.screen('CoachResults', { template: IMG.tpl.CoachResults, logic: results('coach', 'CoachQuiz.dc.html', 'Coach\u2019s questions') });
  IMG.screen('RulesResults', { template: IMG.tpl.RulesResults, logic: results('rules', 'RulesQuiz.dc.html', 'Rules of golf \u00b7 20 questions') });
})(window);
