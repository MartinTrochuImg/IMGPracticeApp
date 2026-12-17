/* IMG Practice: a small template engine.
   Screens are written as a template (with {{holes}}, <sc-if>, <sc-for>) plus a logic class with
   state, setState() and renderVals(). The engine keeps the DOM in place and patches only what changed,
   so drags, focus and open dropdowns survive every update. */
(function (global) {
  'use strict';
  var SVGNS = 'http://www.w3.org/2000/svg';
  var HOLE = /\{\{\s*([^}]*?)\s*\}\}/g;
  var WHOLE = /^\s*\{\{\s*([^}]*?)\s*\}\}\s*$/;

  function lookup(scope, path) {
    if (path === 'true') return true;
    if (path === 'false') return false;
    if (path === 'null') return null;
    if (/^-?\d+(\.\d+)?$/.test(path)) return Number(path);
    var parts = path.split('.'), v = scope;
    for (var i = 0; i < parts.length; i++) {
      if (v == null) return undefined;
      v = v[parts[i]];
    }
    return v;
  }
  function interpolate(str, scope) {
    return str.replace(HOLE, function (_, p) { var v = lookup(scope, p); return v == null || v === false ? '' : String(v); });
  }

  /* ---------- parts: small objects that know how to patch one thing ---------- */
  function textPart(node, tpl) {
    var last;
    return { update: function (scope) { var v = interpolate(tpl, scope); if (v !== last) { node.nodeValue = v; last = v; } } };
  }
  function attrPart(el, name, tpl) {
    var last, whole = WHOLE.exec(tpl);
    if (name === 'inner-html') {
      return { update: function (scope) { var v = whole ? lookup(scope, whole[1]) : interpolate(tpl, scope); v = v == null ? '' : String(v); if (v !== last) { el.innerHTML = v; last = v; } } };
    }
    return {
      deferred: name === 'value' && el.tagName === 'SELECT',
      update: function (scope) {
        var v = whole ? lookup(scope, whole[1]) : interpolate(tpl, scope);
        if (name === 'value' && (el.tagName === 'SELECT' || el.tagName === 'INPUT' || el.tagName === 'TEXTAREA')) { v = v == null ? '' : String(v); if (el.value !== v) el.value = v; last = v; return; }
        if (v === false || v == null) v = whole && /^aria-/.test(name) ? 'false' : (whole ? null : v);
        else if (v === true) v = /^aria-/.test(name) ? 'true' : '';
        else v = String(v);
        if (name === 'href') v = fixHref(v);
        var key = v === null ? '\u0000null' : v;
        if (key === last) return;
        last = key;
        if (v === null) el.removeAttribute(name); else el.setAttribute(name, v);
      }
    };
  }
  function eventPart(el, evt, expr) {
    el.__h = el.__h || {};
    if (!el.__bound) el.__bound = {};
    if (!el.__bound[evt]) { el.__bound[evt] = true; el.addEventListener(evt, function (e) { var f = el.__h[evt]; if (typeof f === 'function') f(e); }); }
    return { update: function (scope) { el.__h[evt] = lookup(scope, expr); } };
  }

  function fixHref(v) { return typeof v === 'string' ? v.replace(/^([A-Za-z0-9_]+)\.dc\.html$/, '#/$1') : v; }
  function createEl(tn) { return document.createElementNS(tn.namespaceURI, tn.localName); }

  /* ---------- instantiate template nodes into live DOM + parts ---------- */
  function inst(tnodes) {
    var frag = document.createDocumentFragment(), parts = [];
    for (var i = 0; i < tnodes.length; i++) frag.appendChild(cloneNode(tnodes[i], parts));
    return { frag: frag, parts: parts, nodes: Array.prototype.slice.call(frag.childNodes) };
  }
  function evName(attr, el) {
    var n = attr.slice(2).toLowerCase();
    if (n === 'change' && el.tagName === 'TEXTAREA') return 'input';
    if (n === 'change' && el.tagName === 'INPUT' && /^(range|text|search|number)$/.test(el.type || '')) return 'input';
    return n;
  }
  function cloneNode(tn, parts) {
    if (tn.nodeType === 3) {
      var t = tn.nodeValue;
      if (t.indexOf('{{') > -1) { var n = document.createTextNode(''); parts.push(textPart(n, t)); return n; }
      return document.createTextNode(t);
    }
    if (tn.nodeType !== 1) return document.createComment('');
    var tag = tn.localName;
    if (tag === 'template' && tn.getAttribute('data-sc') === 'if') { var p1 = ifPart(tn); parts.push(p1); return markers(p1); }
    if (tag === 'template' && tn.getAttribute('data-sc') === 'for') { var p2 = forPart(tn); parts.push(p2); return markers(p2); }
    var el = createEl(tn), skipKids = false;
    for (var i = 0; i < tn.attributes.length; i++) {
      var at = tn.attributes[i], nm = at.name, v = at.value;
      if (/^on[a-z]/i.test(nm) && WHOLE.test(v)) { parts.push(eventPart(el, evName(nm, el), WHOLE.exec(v)[1])); continue; }
      if (nm === 'inner-html') { parts.push(attrPart(el, nm, v)); skipKids = true; continue; }
      if (v.indexOf('{{') > -1) { parts.push(attrPart(el, nm, v)); continue; }
      if (nm === 'hint-placeholder-val' || nm === 'hint-placeholder-count') continue;
      el.setAttribute(nm, nm === 'href' ? fixHref(v) : v);
    }
    if (!skipKids) for (var k = 0; k < tn.childNodes.length; k++) el.appendChild(cloneNode(tn.childNodes[k], parts));
    return el;
  }
  function updateParts(parts, scope) {
    var later = [];
    for (var i = 0; i < parts.length; i++) { if (parts[i].deferred) later.push(parts[i]); else parts[i].update(scope); }
    for (var j = 0; j < later.length; j++) later[j].update(scope);
  }
  function clearBetween(start, end) { while (start.nextSibling && start.nextSibling !== end) start.parentNode.removeChild(start.nextSibling); }
  function removeRange(start, end) { clearBetween(start, end); if (start.parentNode) start.parentNode.removeChild(start); if (end.parentNode) end.parentNode.removeChild(end); }
  function markers(part) { var f = document.createDocumentFragment(); f.appendChild(part.start); f.appendChild(part.end); return f; }

  function ifPart(tn) {
    var expr = WHOLE.exec(tn.getAttribute('value') || '');
    var kids = Array.prototype.slice.call(tn.content.childNodes), live = null;
    var part = { start: document.createComment('if'), end: document.createComment('/if') };
    part.update = function (scope) {
      var on = !!(expr ? lookup(scope, expr[1]) : false);
      if (on && !live) { live = inst(kids); part.end.parentNode.insertBefore(live.frag, part.end); }
      else if (!on && live) { clearBetween(part.start, part.end); live = null; return; }
      if (live) updateParts(live.parts, scope);
    };
    return part;
  }
  function forPart(tn) {
    var expr = WHOLE.exec(tn.getAttribute('list') || ''), as = tn.getAttribute('as') || 'item';
    var kids = Array.prototype.slice.call(tn.content.childNodes), rows = [];
    var part = { start: document.createComment('for'), end: document.createComment('/for') };
    part.update = function (scope) {
      var list = expr ? lookup(scope, expr[1]) : [];
      if (!Array.isArray(list)) list = [];
      for (var i = 0; i < list.length; i++) {
        var row = rows[i];
        if (!row) {
          var rs = document.createComment('r'), re = document.createComment('/r'), ins = inst(kids), parent = part.end.parentNode;
          parent.insertBefore(rs, part.end); parent.insertBefore(ins.frag, part.end); parent.insertBefore(re, part.end);
          row = rows[i] = { parts: ins.parts, rs: rs, re: re };
        }
        var s = Object.create(scope); s[as] = list[i]; s.$index = i;
        updateParts(row.parts, s);
      }
      while (rows.length > list.length) { var r = rows.pop(); removeRange(r.rs, r.re); }
    };
    return part;
  }

  /* ---------- logic base class ---------- */
  function DCLogic(props) { this.props = props || {}; this.state = {}; this._rt = null; }
  DCLogic.prototype.setState = function (patch) {
    if (typeof patch === 'function') patch = patch(this.state);
    for (var k in patch) this.state[k] = patch[k];
    if (this._rt) this._rt.schedule();
  };
  DCLogic.prototype.renderVals = function () { return {}; };
  DCLogic.prototype.go = function (route) { global.IMG.go(route); };

  /* ---------- a mounted screen ---------- */
  function mount(container, def, params) {
    var tpl = document.createElement('template');
    tpl.innerHTML = String(def.template).replace(/<sc-(if|for)\b/g, '<template data-sc="$1"').replace(/<\/sc-(if|for)>/g, '</template>');
    var tnodes = Array.prototype.slice.call(tpl.content.childNodes).filter(function (n) { return n.nodeType === 1 || (n.nodeType === 3 && n.nodeValue.trim()); });
    var Logic = def.logic(DCLogic, global.IMG);
    var logic = new Logic(params || {});
    var live = inst(tnodes);
    container.appendChild(live.frag);
    var pending = false, dead = false;
    var rt = {
      update: function () { pending = false; if (dead) return; updateParts(live.parts, logic.renderVals()); },
      schedule: function () { if (pending || dead) return; pending = true; Promise.resolve().then(rt.update); },
      destroy: function () { dead = true; if (logic.unmount) logic.unmount(); }
    };
    logic._rt = rt;
    if (logic.mounted) logic.mounted(container);
    rt.update();
    return { logic: logic, root: live.nodes[0] || null, destroy: rt.destroy };
  }

  global.IMG = global.IMG || {};
  global.IMG.DCLogic = DCLogic;
  global.IMG.mount = mount;
  global.IMG.screens = global.IMG.screens || {};
  global.IMG.screen = function (name, def) { global.IMG.screens[name] = def; };
})(window);
