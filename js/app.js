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

  /* the safe area (status bar, Dynamic Island, home bar) the phone reports, in css px */
  var probe = null;
  function safeArea() {
    if (!probe) { probe = doc.createElement('div'); probe.style.cssText = 'position: fixed; left: 0; top: 0; width: 0; height: 0; visibility: hidden; pointer-events: none; padding-top: env(safe-area-inset-top, 0px); padding-bottom: env(safe-area-inset-bottom, 0px)'; doc.body.appendChild(probe); }
    var cs = g.getComputedStyle(probe);
    return { top: parseFloat(cs.paddingTop) || 0, bottom: parseFloat(cs.paddingBottom) || 0 };
  }

  /* like an app: on a phone every screen is exactly the phone's height, whatever the phone.
     The 390-wide design is scaled to the width; the height is whatever the phone has.
     The page itself never scrolls: a screen with more than fits scrolls inside itself.
     On a computer the screen shows in an 844-tall phone frame. */
  function fitFrame() {
    var vw = g.innerWidth, vh = g.innerHeight, onPhone = vw < 520;
    var s = onPhone ? Math.min(vw, 460) / 390 : 1;
    var root = screenEl.firstElementChild;
    // the designs leave about 48 px for the status bar; newer iPhones (Dynamic Island) need a little more
    var extraTop = onPhone ? Math.max(0, safeArea().top / s - 48) : 0;
    var h = (onPhone ? vh / s : 844) - extraTop;
    if (root) {
      root.style.height = h + 'px'; root.style.minHeight = '0';
      root.style.overflowX = 'hidden';
      root.style.overscrollBehavior = 'contain'; root.style.webkitOverflowScrolling = 'touch';
    }
    screenEl.style.paddingTop = extraTop + 'px';
    if (root && extraTop) frame.style.background = g.getComputedStyle(root).backgroundColor;
    else frame.style.background = '';
    phone.style.transform = 'scale(' + s + ')';
    frame.style.width = Math.round(390 * s) + 'px';
    frame.style.height = onPhone ? vh + 'px' : Math.round((h + extraTop) * s) + 'px';
    pinBars();
  }

  /* Bars and sheets drawn at the bottom of a screen stay pinned there (like an app's buttons).
     When the rest does not fit above them, only that content scrolls, behind the bar;
     when everything fits, nothing scrolls at all. */
  var watcher = null, pending = false;
  function pinBars() {
    var root = screenEl.firstElementChild;
    if (!root || root.nodeType !== 1) return;
    var kids = root.children, H = root.clientHeight, rr = root.getBoundingClientRect();
    var k = rr.height ? rr.height / root.offsetHeight : 1;
    var bandTop = H, low = 0, spacer = null;
    for (var i = 0; i < kids.length; i++) {
      var el = kids[i], st = el.style;
      if (el.hasAttribute('data-spacer')) { spacer = el; continue; }
      if (el.getAttribute('aria-hidden') === 'true') continue;
      if (st.position === 'absolute' && st.bottom !== '' && st.top === '') el.setAttribute('data-pin', '');
      var r = el.getBoundingClientRect();
      if (!r.height) continue;
      if (el.hasAttribute('data-pin')) { bandTop = Math.min(bandTop, (r.top - rr.top) / k); continue; }
      if (st.top !== '' && st.bottom !== '') continue;        // a background layer (a map)
      if (r.height / k >= H - 1) continue;
      low = Math.max(low, (r.bottom - rr.top) / k + root.scrollTop);
    }
    // the content has to scroll up clear of the bar
    var need = bandTop < H ? low + (H - bandTop) + 12 : 0;
    if (need > H) {
      if (!spacer) { spacer = doc.createElement('div'); spacer.setAttribute('data-spacer', ''); spacer.setAttribute('aria-hidden', 'true'); spacer.style.cssText = 'position: absolute; left: 0; width: 1px; height: 1px; pointer-events: none'; root.appendChild(spacer); }
      spacer.style.top = Math.ceil(need - 1) + 'px';
    } else if (spacer) spacer.remove();
    root.style.overflowY = root.scrollHeight > H + 1 ? 'auto' : 'hidden';
    if (!watcher && g.MutationObserver) watcher = new MutationObserver(function () {
      if (pending) return; pending = true;
      (g.requestAnimationFrame || setTimeout)(function () { pending = false; pinBars(); });
    });
    if (watcher && watcher.root !== root) { watcher.disconnect(); watcher.observe(root, { childList: true, subtree: true, characterData: true }); watcher.root = root; }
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
