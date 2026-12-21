/* Home: greeting, Player / Coach switch, and your coach's assignment. Coach screens reuse the zone maps read-only. */
(function (g) {
  'use strict';
  var IMG = g.IMG, S = IMG.store, G = IMG.golf;
  IMG.screen('Main', {
    template: IMG.tpl.Main,
    logic: function (DC) {
      return class extends DC {
        renderVals() {
          var self = this, d = S.data, name = d.name, coach = d.mode === 'coach';
          var asg = (d.assignments || []).slice(0, 3), done = asg.filter(function (x) { return x.done; }).length;
          return {
            hello: name ? 'Hi ' + name : 'Hi there', initial: name ? name.charAt(0).toUpperCase() : '?',
            sub: coach ? 'Coach view' : 'What are you working on?', isPlayer: !coach, isCoach: coach,
            // the top button opens coach view, and in coach view takes you back (a coach password comes later)
            switchLabel: coach ? 'Player' : 'Coach', switchAria: coach ? 'Back to player view' : 'Open coach view',
            switchMode: function () { S.set('mode', coach ? 'player' : 'coach'); self.setState({}); },
            rename: function () { if (IMG.askName) IMG.askName(); },
            hasAsg: asg.length > 0, noAsg: asg.length === 0, asgDone: done + ' of ' + asg.length + ' done',
            asg: asg.map(function (x, k) {
              return { name: x.name, detail: x.detail, href: x.href, checked: x.done ? 'true' : 'false',
                aria: x.name + '. ' + x.detail + '. Open the drill.', boxAria: x.name + (x.done ? ', done' : ', not done'),
                row: 'display: grid; grid-template-columns: 44px minmax(0, 1fr); align-items: center' + (k ? '; border-top: 1px solid rgba(255, 255, 255, 0.12)' : ''),
                box: 'width: 26px; height: 26px; border-radius: 8px; box-sizing: border-box; display: flex; align-items: center; justify-content: center; color: #ffffff; border: 2px solid ' + (x.done ? '#2fa35a' : 'rgba(255, 255, 255, 0.7)') + '; background: ' + (x.done ? '#2fa35a' : 'transparent'),
                tick: 'opacity: ' + (x.done ? 1 : 0),
                nameStyle: 'font-size: 15px; font-weight: 800; white-space: nowrap; overflow: hidden; text-overflow: ellipsis' + (x.done ? '; text-decoration: line-through; opacity: 0.6' : ''),
                toggle: function () { x.done = !x.done; S.save(); self.setState({}); } };
            })
          };
        }
      };
    }
  });
})(window);
