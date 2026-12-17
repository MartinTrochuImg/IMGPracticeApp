/* IMG Practice: shell. Hash router, iPhone scaling, first-launch name prompt. */
(function (g) {
  'use strict';
  var IMG = g.IMG, doc = document;
  var screenEl = doc.getElementById('screen'), phone = doc.getElementById('phone'), frame = doc.getElementById('frame');
  var current = null, currentName = '';

  function routeOf() {
    var h = (g.location.hash || '').replace(/^#\/?/, '');
    var q = h.indexOf('?'); if (q > -1) h = h.slice(0, q);
    return h || 'Main';
  }
  IMG.current = function () { return current; };
  IMG.go = function (route) { g.location.hash = '#/' + route; };
  IMG.replace = function (route) { g.location.replace('#/' + route); };
  IMG.toast = function (msg) {
    var t = doc.getElementById('toast'); t.textContent = msg; t.classList.add('on');
    clearTimeout(IMG._tt); IMG._tt = setTimeout(function () { t.classList.remove('on'); }, 1800);
  };

  /* scale the 390-wide design to the phone's width; taller screens scroll */
  function fitFrame() {
    var vw = g.innerWidth, vh = g.innerHeight;
    var s = vw < 520 ? Math.min(vw, 460) / 390 : 1;
    var root = screenEl.firstElementChild;
    var designH = 844;
    if (root && root.hasAttribute('data-flow')) { root.style.height = 'auto'; designH = root.offsetHeight || 844; }
    else if (root) { designH = parseFloat(root.getAttribute('data-h')) || parseFloat(root.style.height) || 844; root.setAttribute('data-h', designH); }
    var avail = vw < 520 ? vh / s : Math.min(vh - 56, 920);
    var h = Math.max(designH, avail);
    if (root) root.style.height = h + 'px';
    phone.style.transform = 'scale(' + s + ')';
    frame.style.width = Math.round(390 * s) + 'px';
    frame.style.height = Math.round(h * s) + 'px';
  }

  function show() {
    var name = routeOf(), def = IMG.screens[name];
    if (!def) { IMG.replace('Main'); return; }
    if (current) { current.destroy(); current = null; }
    screenEl.innerHTML = '';
    currentName = name;
    try { current = IMG.mount(screenEl, def, {}); }
    catch (e) { screenEl.innerHTML = '<div style="padding:60px 24px;font:700 15px Archivo,sans-serif;color:#8f1f1f">This screen could not open: ' + String(e && e.message || e) + '</div>'; if (g.console) console.error(e); }
    fitFrame();
    g.scrollTo(0, 0);
    // a screen may ask for a second fit after its content changes size
    if (current && current.logic) current.logic.refit = function () { fitFrame(); };
  }

  function welcome() {
    var box = doc.getElementById('welcome'), form = doc.getElementById('welcomeForm'), input = doc.getElementById('nameInput');
    var open = function () { input.value = IMG.store.data.name || ''; box.hidden = false; setTimeout(function () { try { input.focus(); } catch (e) {} }, 60); };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var n = input.value.replace(/\s+/g, ' ').trim();
      if (!n) return;
      IMG.store.set('name', n.charAt(0).toUpperCase() + n.slice(1));
      box.hidden = true;
      if (current && current.logic && current.logic._rt) current.logic._rt.schedule();
    });
    IMG.askName = open;
    if (!IMG.store.data.name) open();
  }

  g.addEventListener('hashchange', show);
  g.addEventListener('resize', fitFrame);
  g.addEventListener('orientationchange', function () { setTimeout(fitFrame, 120); });
  // after the fonts load, text can change height: fit once more
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(fitFrame);
  welcome();
  show();
  IMG._fit = fitFrame;
})(window);
