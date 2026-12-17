/* Golf IQ: saves each finished quiz and builds the score screen from the answers given.
   Scores show as a letter grade, A+ to F, from the percentage right. */
(function (g) {
  'use strict';
  var IMG = g.IMG, S = IMG.store;
  var GRADES = [[97, 'A+'], [93, 'A'], [90, 'A-'], [87, 'B+'], [83, 'B'], [80, 'B-'], [77, 'C+'], [73, 'C'], [70, 'C-'], [67, 'D+'], [63, 'D'], [60, 'D-'], [0, 'F']];
  /* each grade has a colour: A green, B yellow, C red, D and F black; within a letter, + is darkest and - lightest.
     [background, text on it] */
  var COLORS = { 'A+': ['#0f5c2e', '#ffffff'], 'A': ['#1a7f3c', '#ffffff'], 'A-': ['#2e9150', '#ffffff'],
    'B+': ['#c99700', '#10212f'], 'B': ['#e6b800', '#10212f'], 'B-': ['#f5d443', '#10212f'],
    'C+': ['#b91c1c', '#ffffff'], 'C': ['#dc2626', '#ffffff'], 'C-': ['#e85454', '#ffffff'],
    'D+': ['#111111', '#ffffff'], 'D': ['#262626', '#ffffff'], 'D-': ['#3d3d3d', '#ffffff'], 'F': ['#000000', '#ffffff'] };
  function gradeColor(gr) { return (COLORS[gr] || COLORS.F)[0]; }
  function gradeText(gr) { return (COLORS[gr] || COLORS.F)[1]; }
  /* the big letter sits on a white card: the yellows are a little deeper there so they stay readable */
  var DEEP = { 'B+': '#b08300', 'B': '#c99700', 'B-': '#dcaa00' };
  function letterColor(gr) { return DEEP[gr] || gradeColor(gr); }
  function grade(right, n) { var p = n ? right / n * 100 : 0; for (var i = 0; i < GRADES.length; i++) if (p >= GRADES[i][0] - 1e-9) return GRADES[i][1]; return 'F'; }
  IMG.iq = {
    grade: grade, gradeColor: gradeColor, gradeText: gradeText, letterColor: letterColor,
    /* the questions asked are kept with the attempt (the coach can add or change questions later) */
    record: function (quiz, i, pick, right, n) {
      var L = S.live.iq;
      if (i === 0 || !L || L.quiz !== quiz) L = S.live.iq = { quiz: quiz, answers: [], saved: false, qs: IMG.lib.quizQuestions(quiz).map(function (q) { return { q: q.q, opts: q.opts, ans: q.ans, why: q.why, topic: q.topic }; }) };
      L.answers[i] = { i: i, pick: pick, right: !!right };
      var count = 0, score = 0; L.answers.forEach(function (a) { if (a) { count++; if (a.right) score++; } });
      if (count === n && !L.saved) { L.saved = true; S.push('iq', { quiz: quiz, n: n, score: score, answers: L.answers.slice(), qs: L.qs }); }
    },
    attempts: function (quiz) { return S.data.iq.filter(function (a) { return a.quiz === quiz; }); },
    best: function (quiz) { var b = null; IMG.iq.attempts(quiz).forEach(function (a) { if (!b || a.score / a.n > b.score / b.n) b = a; }); return b; },
    bestText: function (quiz) { var b = IMG.iq.best(quiz); return b ? 'best ' + grade(b.score, b.n) : 'not taken yet'; }
  };
  function results(quiz, againHref, name) {
    return function (DC) {
      return class extends DC {
        renderVals() {
          var list = IMG.iq.attempts(quiz), cur = list[list.length - 1];
          if (!cur) return { hasData: false, noData: true, kicker: name, topics: [], misses: [], againHref: againHref };
          var Q = cur.qs || IMG.quizdata[quiz], by = {}, misses = [];
          cur.answers.forEach(function (a) {
            var q = Q[a.i]; if (!q) return;
            var t = by[q.topic] || (by[q.topic] = { n: 0, r: 0 }); t.n++; if (a.right) t.r++;
            else misses.push({ n: a.i + 1, q: q.q, why: q.why });
          });
          var topics = Object.keys(by).map(function (k) { var t = by[k], pct = Math.round(t.r / t.n * 100); var gr = grade(t.r, t.n), col = gradeColor(gr); return { name: k, grade: gr, chip: 'min-width: 40px; height: 28px; padding: 0 8px; box-sizing: border-box; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-family: \'Barlow Condensed\', \'Arial Narrow\', sans-serif; font-weight: 800; font-size: 18px; background: ' + col + '; color: ' + gradeText(gr), fill: 'height: 100%; border-radius: 999px; width: ' + pct + '%; background: ' + col }; });
          return {
            hasData: true, noData: false, kicker: name + ' \u00b7 ' + cur.n + ' questions', grade: grade(cur.score, cur.n), gradeColor: letterColor(grade(cur.score, cur.n)), heroStyle: 'margin: 14px 16px 0; background: #ffffff; box-shadow: 0 1px 2px rgba(16,33,47,0.06), 0 8px 20px rgba(16,33,47,0.06); color: #002d5b; border-radius: 26px; padding: 18px 18px 16px; display: flex; flex-direction: column; gap: 6px', score: cur.score + '/' + cur.n,
            topics: topics, misses: misses, hasMiss: misses.length > 0, noMiss: misses.length === 0, againHref: againHref
          };
        }
      };
    };
  }
  IMG.screen('GolfIQResults', { template: IMG.tpl.GolfIQResults, logic: results('mcq', 'GolfIQQuiz.dc.html', 'Course management') });
  IMG.screen('RulesResults', { template: IMG.tpl.RulesResults, logic: results('rules', 'RulesQuiz.dc.html', 'Rules of golf') });
})(window);
