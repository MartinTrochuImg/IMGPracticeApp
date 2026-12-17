/* Coach view: build putting drills and short game courses on the real maps, write quiz questions,
   and share all of it with players by code or file. */
(function (g) {
  'use strict';
  var IMG = g.IMG, S = IMG.store, Z = IMG.zones, M = IMG.maps, L = IMG.lib;
  var W = 390, H = 420;
  var chip = function (on) { return 'height: 44px; padding: 0 16px; border-radius: 999px; cursor: pointer; font: 800 13px Archivo, sans-serif; box-sizing: border-box; border: 2px solid ' + (on ? '#002d5b' : '#e4e7ea') + '; background: ' + (on ? '#002d5b' : '#ffffff') + '; color: ' + (on ? '#ffffff' : '#002d5b'); };

  var KIND = {
    drill: { list: 'drills', route: 'PuttingGreen', editor: 'DrillEditor', parents: 'holes', kids: 'balls', link: 'hole', dist: 'ft', unit: 'ft', maxD: 120, noun: 'drill', zones: Z.putting,
      tools: ['Move', 'Add hole', 'Add ball'], pName: 'Hole', kName: 'Ball', listTitle: 'Ball spots, in the order players putt them', empty: 'No ball spots yet. Add a hole, then tap the green to add balls.' },
    course: { list: 'courses', route: 'ChippingCourse', editor: 'CourseEditor', parents: 'flags', kids: 'shots', link: 'flag', dist: 'yds', unit: 'yds', maxD: 80, noun: 'course', zones: Z.chipping,
      tools: ['Move', 'Add flag', 'Add shot'], pName: 'Flag', kName: 'Shot', listTitle: 'Shots, in the order players hit them', empty: 'No shots yet. Add a flag, then tap the map to add shots.' }
  };

  /* ---------- the lists ---------- */
  function listLogic(K) {
    return function (DC) {
      return class extends DC {
        constructor(p) { super(p); this.state = { creating: false, zone: K.zones[0], type: 'test', confirm: null }; }
        open(item, isNew) { S.live.edit = { kind: K.noun, item: item, isNew: isNew }; }
        renderVals() {
          var self = this, st = this.state, items = S.data[K.list].slice().reverse(), drill = K.noun === 'drill';
          var blank = function () { var o = { id: L.uid(), name: '', zone: st.zone }; if (drill) { o.holes = []; o.balls = []; } else { o.type = st.type; o.flags = []; o.shots = []; } return o; };
          var copy = function () {
            var b = drill ? L.builtinDrill(st.zone) : L.builtinCourse(st.type, st.zone), o = L.clone(b); o.id = L.uid(); delete o.builtin; o.name = 'Copy of ' + b.name.toLowerCase(); if (!drill) o.type = st.type; return o;
          };
          return {
            kicker: 'Coach view', title: drill ? 'Putting drills' : 'Short game courses',
            intro: drill ? 'Build drills on the putting greens, zones 6 and 7. Players find them in Lag putting.' : 'Build shot tests and up & down courses on the chipping greens, zones 8 and 9. Players find them in Short game.',
            creating: st.creating, notCreating: !st.creating, hasTypes: !drill, editorHref: K.editor + '.dc.html',
            newText: drill ? 'New drill' : 'New course', openCreate: function () { self.setState({ creating: true }); }, closeCreate: function () { self.setState({ creating: false }); },
            zoneOpts: K.zones.map(function (z) { return { label: 'Zone ' + z, on: st.zone === z, style: chip(st.zone === z), pick: function () { self.setState({ zone: z }); } }; }),
            typeOpts: [['test', 'Shot test'], ['updown', 'Up & down']].map(function (t) { return { label: t[1], on: st.type === t[0], style: chip(st.type === t[0]), pick: function () { self.setState({ type: t[0] }); } }; }),
            startBlank: function () { self.open(blank(), true); }, startCopy: function () { self.open(copy(), true); },
            hasItems: items.length > 0, noItems: items.length === 0,
            emptyText: drill ? 'No drills yet. Tap New drill to build one on a putting green.' : 'No courses yet. Tap New course to build one on a chipping green.',
            items: items.map(function (it) {
              var n = drill ? it.balls.length : it.shots.length;
              return { name: it.name || 'Untitled', sub: (drill ? 'Zone ' + it.zone : (function (zs) { return (zs.length > 1 ? 'Zones ' : 'Zone ') + zs.join(' + '); })(L.courseZones(it))) + ' \u00b7 ' + (drill ? n + (n === 1 ? ' putt' : ' putts') : (it.type === 'updown' ? 'Up & down' : 'Shot test') + ' \u00b7 ' + n + (n === 1 ? ' shot' : ' shots')) + (it.imported ? ' \u00b7 from a code' : ''),
                edit: function () { self.open(L.clone(it), false); },
                share: function () { S.live.share = { kind: drill ? 'drill' : 'course', item: it, back: K.route + '.dc.html', what: 'This ' + K.noun + ' (' + (it.name || 'Untitled') + ').' }; },
                delText: st.confirm === it.id ? 'Tap again to delete' : 'Delete',
                del: function () { if (st.confirm === it.id) { S.data[K.list] = S.data[K.list].filter(function (x) { return x.id !== it.id; }); S.save(); self.setState({ confirm: null }); } else self.setState({ confirm: it.id }); } };
            }),
            shareAll: function () { S.live.share = { kind: 'all', item: null, back: K.route + '.dc.html', what: 'Everything you have built: ' + S.data.drills.length + ' drills, ' + S.data.courses.length + ' courses and ' + S.data.questions.length + ' questions.' }; }
          };
        }
      };
    };
  }
  IMG.screen('PuttingGreen', { template: IMG.tpl.PuttingGreen, logic: listLogic(KIND.drill) });
  IMG.screen('ChippingCourse', { template: IMG.tpl.ChippingCourse, logic: listLogic(KIND.course) });

  /* ---------- the map editor ---------- */
  function editorLogic(K) {
    var drill = K.noun === 'drill';
    return function (DC) {
      return class extends DC {
        constructor(p) {
          super(p); var e = S.live.edit; this.ok = !!(e && e.kind === K.noun); this.state = { tool: 'select', sel: null };
          if (!this.ok) return;
          this.item = e.item;
          /* a course can use both chipping greens: every flag keeps its own zone, the map shows one zone at a time */
          if (!drill) this.item.flags.forEach(function (f) { f.zone = L.flagZone(this.item, f); }, this);
          this.showZone(this.item.zone);
        }
        showZone(zid) {
          this.zone = Z.get(zid); this.unit = Z.unit(this.zone); this.fitZoom = Math.min(W / this.zone.w, H / this.zone.h);
          var self = this, pts = this.item[K.parents].filter(function (p) { return self.here(p); });
          this.item[K.kids].forEach(function (k) { if (self.here(self.par(k))) pts.push(self.kidPos(k)); });
          if (pts.length) { var v = M.fit(this.zone, pts, { W: W, H: H, top: 30, bottom: 30, pad: 50, maxZ: 1.4, minZ: 0.4 }); this.zoom = v.zoom; this.cx = v.x0 + W / v.zoom / 2; this.cy = v.y0 + H / v.zoom / 2; }
          else { this.zoom = drill ? 0.6 : this.fitZoom; this.cx = this.zone.w / 2; this.cy = this.zone.h / 2; }
        }
        zoneOf(p) { return drill ? this.zone : Z.get(L.flagZone(this.item, p)); }
        here(p) { return drill || this.zoneOf(p).id === this.zone.id; }
        mounted() { if (!this.ok) IMG.replace(K.route); }
        view() { return { zoom: this.zoom, x0: this.cx - W / this.zoom / 2, y0: this.cy - H / this.zoom / 2, W: W, H: H }; }
        par(k) { return this.item[K.parents][k[K.link]]; }
        kidPos(k) { var par = this.par(k); return Z.at(this.zoneOf(par), par, k[K.dist], k.deg); }
        okParent(p) { var z = this.zoneOf(p); return drill ? Z.onSurface(z, p.x, p.y) : Z.lieAt(z, p.x, p.y) === 'g' && Z.solid(z, p.x, p.y, 'g'); }
        okKid(p, z) { z = z || this.zone; return drill ? Z.onSurface(z, p.x, p.y) : !!L.shotLie(z, p); }
        kidValid(k) { return this.okKid(this.kidPos(k), this.zoneOf(this.par(k))); }
        invalidCount() { var self = this, n = 0; this.item[K.parents].forEach(function (p) { if (!self.okParent(p)) n++; }); this.item[K.kids].forEach(function (k) { if (!self.kidValid(k)) n++; }); return n; }
        pt(e) { var r = e.currentTarget.getBoundingClientRect(), k = r.width ? W / r.width : 1, v = this.view(); return { x: v.x0 + ((e.clientX - r.left) * k) / v.zoom, y: v.y0 + ((e.clientY - r.top) * k) / v.zoom, k: k }; }
        polar(par, p) { var d = Math.max(1, Math.min(K.maxD, Math.round(Math.hypot(p.x - par.x, p.y - par.y) / this.unit))); return { d: d, deg: Math.round(Math.atan2(p.x - par.x, -(p.y - par.y)) * 180 / Math.PI) }; }
        down(e) {
          var t = e.target.closest && e.target.closest('[data-k]');
          this.drag = { sx: e.clientX, sy: e.clientY, moved: false, cx: this.cx, cy: this.cy, t: t ? { k: t.getAttribute('data-k'), i: Number(t.getAttribute('data-i')) } : null };
          if (this.drag.t) this.setState({ sel: this.drag.t });
          try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
        }
        move(e) {
          var d = this.drag; if (!d) return;
          var dx = e.clientX - d.sx, dy = e.clientY - d.sy;
          if (!d.moved && Math.hypot(dx, dy) < 6) return;
          d.moved = true; var p = this.pt(e);
          if (d.t) { this.dragMarker(d.t, p); }
          else { this.cx = d.cx - dx * p.k / this.zoom; this.cy = d.cy - dy * p.k / this.zoom; this.setState({}); }
        }
        up(e) {
          var d = this.drag; this.drag = null; if (!d || d.moved) return;
          if (!d.t) this.tap(this.pt(e));
        }
        dragMarker(t, p) {
          var it = this.item;
          if (t.k === 'p') { var c = { x: Math.round(p.x), y: Math.round(p.y), zone: it[K.parents][t.i].zone }; if (this.okParent(c)) { it[K.parents][t.i].x = c.x; it[K.parents][t.i].y = c.y; } }
          else { var kid = it[K.kids][t.i], po = this.polar(this.par(kid), p), cand = Object.assign({}, kid); cand[K.dist] = po.d; cand.deg = po.deg; if (this.kidValid(cand)) { kid[K.dist] = po.d; kid.deg = po.deg; } }
          this.setState({});
        }
        tap(p) {
          var st = this.state, it = this.item, P = it[K.parents];
          if (st.tool === 'parent') {
            var c = { x: Math.round(p.x), y: Math.round(p.y) }; if (!drill) c.zone = this.zone.id;
            if (!this.okParent(c)) { IMG.toast(drill ? 'Tap on the green to place a hole' : 'Tap on the green to place a flag'); return; }
            if (P.length >= (drill ? 12 : 10)) { IMG.toast('That is the most you can add'); return; }
            if (drill) c.name = ''; P.push(c); this.setState({ sel: { k: 'p', i: P.length - 1 }, tool: 'kid' });
          } else if (st.tool === 'kid') {
            var si = st.sel ? (st.sel.k === 'p' ? st.sel.i : it[K.kids][st.sel.i][K.link]) : -1;
            if (si < 0) { IMG.toast('Select a ' + K.pName.toLowerCase() + ' first'); return; }
            if (!this.here(P[si])) { IMG.toast('Select a flag on ' + this.zone.name + ' first'); return; }
            if (it[K.kids].length >= (drill ? 40 : 30)) { IMG.toast('That is the most you can add'); return; }
            var po = this.polar(P[si], p), kid = { deg: po.deg }; kid[K.link] = si; kid[K.dist] = po.d;
            if (!this.kidValid(kid)) { IMG.toast(drill ? 'That spot is off the green' : 'That spot is on the green or out of play'); return; }
            it[K.kids].push(kid); this.setState({ sel: { k: 'k', i: it[K.kids].length - 1 } });
          } else this.setState({ sel: null });
        }
        edit(fn) { var it = this.item, st = this.state; if (!st.sel) return; fn(it, st.sel); this.setState({}); }
        renderVals() {
          var self = this, st = this.state;
          if (!this.ok) return { mapHtml: '', mapBg: '', down: function () {}, move: function () {}, up: function () {}, tools: [], rows: [], hasSel: false, backHref: K.route + '.dc.html', cancel: function () {}, typeOpts: [] };
          var it = this.item, P = it[K.parents], Kd = it[K.kids], v = this.view(), svg = '', html = '', sel = st.sel;
          var kHere = function (k) { return self.here(self.par(k)); };
          Kd.forEach(function (k, j) { if (!kHere(k)) return; var po = self.par(k), pos = self.kidPos(k), bad = !self.kidValid(k); svg += M.line(v, po, pos, { w: 1.8, op: 0.85, color: bad ? '#ff8a8a' : '#ffffff' }); });
          P.forEach(function (p, i) { if (!self.here(p)) return; svg += M.flag(v, p.x, p.y); if (!self.okParent(p)) svg += M.mark(v, p.x, p.y, '#ff4d4d'); });
          Kd.forEach(function (k) { if (!kHere(k)) return; var pos = self.kidPos(k), bad = !self.kidValid(k); svg += drill ? M.dot(v, pos.x, pos.y) : (M.cone(v, pos.x, pos.y - 9 / v.zoom) + M.ball(v, pos.x, pos.y, 5)); if (bad) svg += M.mark(v, pos.x, pos.y, '#ff4d4d'); });
          if (sel) { var sp = sel.k === 'p' ? (self.here(P[sel.i]) ? P[sel.i] : null) : (Kd[sel.i] && kHere(Kd[sel.i]) ? self.kidPos(Kd[sel.i]) : null); if (sp) svg += M.mark(v, sp.x, sp.y, '#ffd34d'); }
          P.forEach(function (p, i) { if (self.here(p)) html += M.badge(v, p.x, p.y, i + 1, { dy: -34 }); });
          Kd.forEach(function (k, j) { if (!kHere(k)) return; var pos = self.kidPos(k); html += M.pill(v, pos.x, pos.y, (j + 1) + '', { dy: 24, size: 14, bg: '#ffffff', fg: '#002d5b' }); });
          Kd.forEach(function (k, j) { if (!kHere(k)) return; var pos = self.kidPos(k); html += M.hit(v, pos.x, pos.y, 'k', j); });
          P.forEach(function (p, i) { if (self.here(p)) html += M.hit(v, p.x, p.y, 'p', i); });
          var tools = [['select', K.tools[0]], ['parent', K.tools[1]], ['kid', K.tools[2]]].map(function (t) {
            var on = st.tool === t[0];
            return { label: t[1], on: on, style: 'height: 46px; border-radius: 14px; cursor: pointer; font: 800 13px Archivo, sans-serif; box-sizing: border-box; border: 2px solid ' + (on ? '#002d5b' : '#e4e7ea') + '; background: ' + (on ? '#002d5b' : '#ffffff') + '; color: ' + (on ? '#ffffff' : '#002d5b'), pick: function () { self.setState({ tool: t[0] }); } };
          });
          var hint = st.tool === 'select' ? 'Drag a marker to move it. Drag the map to pan. Use + and \u2212 to zoom.' : st.tool === 'parent' ? (drill ? 'Tap the green to place a hole.' : 'Tap the green to place a flag.') : 'Tap the map to add a ' + K.kName.toLowerCase() + ' to the selected ' + K.pName.toLowerCase() + '. Its distance is measured from the photo scale.';
          var selK = sel && sel.k === 'k' ? Kd[sel.i] : null, selP = sel && sel.k === 'p' ? P[sel.i] : null;
          var tryKid = function (patch) {
            self.edit(function (item, s) { var kid = item[K.kids][s.i], cand = Object.assign({}, kid, patch); cand[K.dist] = Math.max(1, Math.min(K.maxD, cand[K.dist])); if (!self.kidValid(cand)) { IMG.toast(drill ? 'That spot would be off the green' : 'That spot would be on the green or out of play'); return; } Object.assign(kid, cand); });
          };
          var multi = !drill && L.courseZones(it).length > 1;
          var rows = Kd.map(function (k, j) {
            var on = sel && sel.k === 'k' && sel.i === j, bad = !self.kidValid(k), par = self.par(k), kz = self.zoneOf(par), lie = drill ? '' : (L.shotLie(kz, self.kidPos(k)) || 'Out of play');
            return { n: j + 1, text: drill ? ((par.name || K.pName + ' ' + (k[K.link] + 1)) + ' \u00b7 ' + k.ft + ' ft') : (lie + ' \u00b7 flag ' + (k.flag + 1) + (multi ? ' \u00b7 Zone ' + kz.id : '')), right: drill ? (bad ? 'Off the green' : '') : (k.yds + ' yds'), on: on,
              style: 'min-height: 46px; padding: 6px 12px; border-radius: 14px; cursor: pointer; display: flex; align-items: center; gap: 10px; font: 700 13px Archivo, sans-serif; box-sizing: border-box; border: 2px solid ' + (on ? '#002d5b' : (bad ? '#c83a3a' : '#e4e7ea')) + '; background: ' + (on ? '#e3eefa' : '#ffffff') + '; color: ' + (bad ? '#8f1f1f' : '#002d5b'),
              numStyle: 'width: 24px; height: 24px; border-radius: 999px; background: #002d5b; color: #ffffff; font-size: 12px; font-weight: 800; display: flex; align-items: center; justify-content: center; flex-shrink: 0',
              pick: function () { if (kz.id !== self.zone.id) self.showZone(kz.id); self.setState({ sel: { k: 'k', i: j } }); } };
          });
          var bad = this.invalidCount();
          return {
            mapHtml: M.overlay(this.zone, v, svg, html), mapBg: M.bgStyle(this.zone, v), down: function (e) { self.down(e); }, move: function (e) { self.move(e); }, up: function (e) { self.up(e); },
            zoneLabel: this.zone.name + ' \u00b7 ' + this.zone.title,
            zoneBtns: drill ? [] : K.zones.map(function (id) {
              var on = self.zone.id === id;
              return { label: 'Zone ' + id, on: on, style: 'height: 36px; padding: 0 14px; border-radius: 999px; border: 0; cursor: pointer; font: 800 13px Archivo, sans-serif; background: ' + (on ? '#002d5b' : 'transparent') + '; color: ' + (on ? '#ffffff' : '#5a6b78'),
                pick: function () { if (!on) { self.showZone(id); self.setState({ sel: null }); } } };
            }), backHref: K.route + '.dc.html', cancel: function () { S.live.edit = null; },
            zoomIn: function () { self.zoom = Math.min(3, self.zoom * 1.35); self.setState({}); }, zoomOut: function () { self.zoom = Math.max(self.fitZoom * 0.9, self.zoom / 1.35); self.setState({}); }, fit: function () { self.zoom = self.fitZoom; self.cx = self.zone.w / 2; self.cy = self.zone.h / 2; self.setState({}); },
            tools: tools, hint: bad ? bad + ' marker' + (bad === 1 ? ' is' : 's are') + ' out of place (red). Move them before you save.' : hint,
            hasSel: !!sel, selIsParent: !!selP, selIsKid: !!selK, hasName: drill,
            selTitle: selP ? K.pName + ' ' + (sel.i + 1) : selK ? K.kName + ' ' + (sel.i + 1) : '', selDist: selK ? selK[K.dist] + ' ' + K.unit : '',
            parentName: selP ? (selP.name || '') : '', setParentName: function (e) { if (selP) { selP.name = e.target.value; self.setState({}); } },
            distUp: function () { if (selK) tryKid(Object.fromEntries([[K.dist, selK[K.dist] + 1]])); }, distDown: function () { if (selK) tryKid(Object.fromEntries([[K.dist, selK[K.dist] - 1]])); },
            rotL: function () { if (selK) tryKid({ deg: selK.deg - 15 }); }, rotR: function () { if (selK) tryKid({ deg: selK.deg + 15 }); },
            earlier: function () { self.edit(function (item, s) { if (s.i > 0) { var a = item[K.kids]; var t = a[s.i - 1]; a[s.i - 1] = a[s.i]; a[s.i] = t; s.i--; self.state.sel = { k: 'k', i: s.i }; } }); },
            later: function () { self.edit(function (item, s) { var a = item[K.kids]; if (s.i < a.length - 1) { var t = a[s.i + 1]; a[s.i + 1] = a[s.i]; a[s.i] = t; self.state.sel = { k: 'k', i: s.i + 1 }; } }); },
            delText: selP ? 'Delete this ' + K.pName.toLowerCase() + ' and its ' + K.kName.toLowerCase() + 's' : 'Delete this ' + K.kName.toLowerCase(),
            del: function () {
              if (selP) { var i = sel.i; it[K.kids] = it[K.kids].filter(function (k) { return k[K.link] !== i; }); it[K.kids].forEach(function (k) { if (k[K.link] > i) k[K.link]--; }); P.splice(i, 1); }
              else if (selK) Kd.splice(sel.i, 1);
              self.setState({ sel: null });
            },
            listTitle: K.listTitle, rows: rows, noRows: rows.length === 0, emptyRows: K.empty,
            isCourse: !drill, typeOpts: drill ? [] : [['test', 'Shot test'], ['updown', 'Up & down']].map(function (t) { return { label: t[1], on: it.type === t[0], style: chip(it.type === t[0]), pick: function () { it.type = t[0]; self.setState({}); } }; }),
            nameLabel: 'Name your ' + K.noun, namePlaceholder: drill ? 'For example Ladder and lag' : 'For example Bunker day', itemName: it.name || '', setName: function (e) { it.name = e.target.value; },
            saveText: S.live.edit && S.live.edit.isNew ? 'Save ' + K.noun : 'Save changes',
            save: function () {
              if (!P.length || !Kd.length) { IMG.toast('Add at least one ' + K.pName.toLowerCase() + ' and one ' + K.kName.toLowerCase()); return; }
              if (self.invalidCount()) { IMG.toast('Move the red markers before you save'); return; }
              if (!drill) it.zone = it.flags[0].zone;
              it.name = String(it.name || '').trim().slice(0, 40) || ('My ' + K.noun + ' ' + (S.data[K.list].length + 1));
              var list = S.data[K.list], idx = -1; list.forEach(function (x, q) { if (x.id === it.id) idx = q; });
              if (idx > -1) list[idx] = it; else list.push(it);
              S.save(); S.live.edit = null; IMG.toast('Saved'); IMG.go(K.route);
            }
          };
        }
      };
    };
  }
  IMG.screen('DrillEditor', { template: IMG.tpl.DrillEditor, logic: editorLogic(KIND.drill) });
  IMG.screen('CourseEditor', { template: IMG.tpl.CourseEditor, logic: editorLogic(KIND.course) });

  /* ---------- sharing and importing ---------- */
  IMG.screen('ShareCode', {
    template: IMG.tpl.ShareCode,
    logic: function (DC) {
      return class extends DC {
        constructor(p) { super(p); this.sh = S.live.share; this.code = this.sh ? L.shareCode(this.sh.kind, this.sh.item) : ''; }
        mounted() { if (!this.sh) IMG.replace('Main'); }
        renderVals() {
          var self = this, code = this.code;
          return {
            backHref: this.sh ? this.sh.back : 'Main.dc.html', what: this.sh ? this.sh.what : '', code: code,
            selectAll: function (e) { try { e.target.select(); } catch (x) {} },
            copy: function () {
              var done = function () { IMG.toast('Code copied'); };
              if (g.navigator.clipboard && g.navigator.clipboard.writeText) g.navigator.clipboard.writeText(code).then(done, function () { IMG.toast('Press and hold the code to copy it'); });
              else { var box = document.getElementById('codeBox'); try { box.select(); document.execCommand('copy'); done(); } catch (x) { IMG.toast('Press and hold the code to copy it'); } }
            },
            saveFile: function () {
              try { var blob = new g.Blob([code], { type: 'text/plain' }), a = document.createElement('a'); a.href = g.URL.createObjectURL(blob); a.download = 'img-practice-code.txt'; document.body.appendChild(a); a.click(); setTimeout(function () { document.body.removeChild(a); g.URL.revokeObjectURL(a.href); }, 500); }
              catch (x) { IMG.toast('Could not save a file. Copy the code instead.'); }
            },
            canShare: !!g.navigator.share, nativeShare: function () { try { g.navigator.share({ title: 'IMG Practice', text: code }); } catch (x) {} }
          };
        }
      };
    }
  });

  /* ---------- quiz builder: questions go into Course management (mcq) or Rules of golf, with an optional picture ---------- */
  var TESTS = [['mcq', 'Course management'], ['rules', 'Rules of golf']];
  function testName(id) { return id === 'rules' ? TESTS[1][1] : TESTS[0][1]; }
  /* photos are shrunk on the phone so they fit in its storage: 900 px on the long side, JPEG */
  function shrinkPicture(file, done) {
    if (!file || !/^image\//.test(file.type)) { IMG.toast('Pick a photo. Videos are not supported.'); return; }
    var r = new g.FileReader();
    r.onload = function () {
      var im = new g.Image();
      im.onload = function () {
        var k = Math.min(1, 900 / Math.max(im.width, im.height)), c = g.document.createElement('canvas');
        c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        done(c.toDataURL('image/jpeg', 0.8));
      };
      im.onerror = function () { IMG.toast('That picture could not be opened'); };
      im.src = r.result;
    };
    r.readAsDataURL(file);
  }
  IMG.screen('QuizBuilder', {
    template: IMG.tpl.QuizBuilder,
    logic: function (DC) {
      return class extends DC {
        constructor(p) { super(p); this.state = { edit: null, confirm: null }; }
        renderVals() {
          var self = this, st = this.state, e = st.edit, qs = S.data.questions.slice().reverse(), letters = ['A', 'B', 'C', 'D'];
          var patch = function (o) { self.setState({ edit: Object.assign({}, self.state.edit, o) }); };
          return {
            editing: !!e, notEditing: !e, hasQs: qs.length > 0, noQs: qs.length === 0,
            add: function () { self.setState({ edit: { id: null, q: '', opts: ['', '', '', ''], ans: 0, why: '', topic: '', quiz: 'mcq', img: '' } }); },
            testOpts: e ? TESTS.map(function (t) { var on = (e.quiz || 'mcq') === t[0]; return { label: t[1], on: on, style: chip(on), pick: function () { patch({ quiz: t[0] }); } }; }) : [],
            hasImg: !!(e && e.img), noImg: !(e && e.img), imgSrc: e && e.img ? e.img : '',
            pickImg: function (ev) { var input = ev.target, file = input.files && input.files[0]; shrinkPicture(file, function (url) { patch({ img: url }); }); input.value = ''; },
            removeImg: function () { patch({ img: '' }); },
            cancel: function () { self.setState({ edit: null }); },
            qText: e ? e.q : '', setQ: function (ev) { patch({ q: ev.target.value }); }, qWhy: e ? e.why : '', setWhy: function (ev) { patch({ why: ev.target.value }); }, qTopic: e ? e.topic : '', setTopic: function (ev) { patch({ topic: ev.target.value }); },
            opts: e ? e.opts.map(function (v, i) {
              var on = e.ans === i;
              return { letter: letters[i], value: v, on: on, aria: 'Answer ' + letters[i] + (on ? ', marked right' : ''), field: 'Answer ' + letters[i],
                markStyle: 'width: 44px; height: 44px; flex-shrink: 0; border-radius: 12px; cursor: pointer; padding: 0; font: 800 15px Archivo, sans-serif; border: 2px solid #002d5b; background: ' + (on ? '#002d5b' : '#ffffff') + '; color: ' + (on ? '#ffffff' : '#002d5b'),
                mark: function () { patch({ ans: i }); }, set: function (ev) { var o = self.state.edit.opts.slice(); o[i] = ev.target.value; patch({ opts: o }); } };
            }) : [],
            save: function () {
              var e = self.state.edit; if (!e) return;
              var q = String(e.q).trim(), opts = e.opts.map(function (o) { return String(o).trim(); });
              if (!q) { IMG.toast('Write the question first'); return; }
              if (opts.some(function (o) { return !o; })) { IMG.toast('Fill in all four answers'); return; }
              var rec = { id: e.id || L.uid(), q: q.slice(0, 300), opts: opts.map(function (o) { return o.slice(0, 120); }), ans: e.ans, why: String(e.why).trim().slice(0, 300), topic: String(e.topic).trim().slice(0, 40) || 'Coach questions', quiz: e.quiz === 'rules' ? 'rules' : 'mcq', img: e.img || '' };
              var list = S.data.questions, idx = -1; list.forEach(function (x, i) { if (x.id === rec.id) idx = i; });
              var old = idx > -1 ? list[idx] : null; if (idx > -1) list[idx] = rec; else list.push(rec);
              if (S.save() === false) { if (idx > -1) list[idx] = old; else list.pop(); IMG.toast('The phone is out of room for pictures. Try a smaller one.'); return; }
              IMG.toast('Saved'); self.setState({ edit: null });
            },
            qs: qs.map(function (q) {
              return { text: q.q, kicker: testName(q.quiz) + ' \u00b7 ' + q.topic, hasImg: !!q.img, img: q.img || '', right: letters[q.ans] + ': ' + q.opts[q.ans],
                edit: function () { self.setState({ edit: { id: q.id, q: q.q, opts: q.opts.slice(), ans: q.ans, why: q.why, topic: q.topic, quiz: q.quiz || 'mcq', img: q.img || '' } }); },
                share: function () { S.live.share = { kind: 'question', item: q, back: 'QuizBuilder.dc.html', what: 'This question.' }; },
                delText: st.confirm === q.id ? 'Tap again to delete' : 'Delete',
                del: function () { if (st.confirm === q.id) { S.data.questions = S.data.questions.filter(function (x) { return x.id !== q.id; }); S.save(); self.setState({ confirm: null }); } else self.setState({ confirm: q.id }); } };
            }),
            shareAll: function () { S.live.share = { kind: 'all', item: null, back: 'QuizBuilder.dc.html', what: 'Everything you have built: ' + S.data.drills.length + ' drills, ' + S.data.courses.length + ' courses and ' + S.data.questions.length + ' questions.' }; }
          };
        }
      };
    }
  });
})(window);
