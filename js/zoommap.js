/* IMG Practice: a full-screen map with a bottom sheet, used by the putting and short game screens.
   - the map fills the screen; the sheet covers the bottom part of it
   - tap the map to slide the sheet down (the map gets the whole screen), tap the bar to bring it back
   - pinch, drag, the mouse wheel and the + / - / fit buttons zoom and pan at any time
   - twist two fingers to turn the map, so it matches the way you face; the angle is kept per zone
     (every map of that zone opens turned the same way) and the compass button turns it back to north
   A screen makes one with IMG.zoomMap(logic, options) and spreads map.vals() into its template values. */
(function (g) {
  'use strict';
  var IMG = g.IMG, M = IMG.maps, S = IMG.store;
  var W = 390, TOP = 112, BAR = 96, MAXZ = 3, SNAP = 4;
  var rotPt = M.rotPt;
  function norm(d) { d = d % 360; if (d > 180) d -= 360; if (d <= -180) d += 360; return d; }

  /* the angle each zone is turned to, kept on the phone */
  function savedRot(zid) { var r = S.data.mapRot && S.data.mapRot[zid]; return typeof r === 'number' && isFinite(r) ? r : 0; }
  function keepRot(zid, r) { if (!S.data.mapRot) S.data.mapRot = {}; S.data.mapRot[zid] = Math.round(r * 10) / 10; S.save(); }
  IMG.mapRot = { get: savedRot, set: keepRot };

  function ZoomMap(logic, o) {
    this.logic = logic; this.o = o;
    this.collapsed = false; this.zone = null; this.view = null; this.H = 844;
    this.ptrs = {}; this.drag = null; this.pinch = null;
  }
  var P = ZoomMap.prototype;

  /* the phone can be taller than the 844 design: the map uses the real height */
  P.attach = function (container) {
    var self = this;
    this.root = container && container.firstElementChild;
    this.onResize = function () { self.view = null; self.redraw(); };
    g.addEventListener('resize', this.onResize);
    g.requestAnimationFrame(function () { self.view = null; self.redraw(); });
  };
  P.detach = function () { this.dead = true; if (this.onResize) g.removeEventListener('resize', this.onResize); };
  P.redraw = function () { this.logic.setState({}); };
  P.sheetH = function () { return this.o.sheetH; };
  P.inset = function () { return this.collapsed ? BAR + 24 : this.sheetH() - 24; };
  P.minZ = function () { return W / this.zone.w; }; // zoomed right out, the photo still fills the width
  P.clampZ = function (z) { return Math.max(this.minZ(), Math.min(MAXZ, z)); };
  P.rot = function () { return this.view ? this.view.rot : savedRot(this.zone.id); };

  /* the view that shows the points this screen cares about, above the sheet (worked out on the turned points) */
  P.fit = function () {
    var th = savedRot(this.zone.id), pts = this.o.points().map(function (p) { return rotPt(p, th); });
    var v = M.fit(this.zone, pts, { W: W, H: this.H, top: TOP, bottom: this.inset(), pad: this.o.pad || 48, maxZ: this.o.maxZ || 1.2, minZ: this.minZ() });
    var c = rotPt({ x: v.x0 + W / v.zoom / 2, y: v.y0 + this.H / v.zoom / 2 }, -th);
    this.view = { zoom: v.zoom, cx: c.x, cy: c.y, rot: th };
  };
  P.refit = function () { this.view = null; };
  /* keep the photo on screen as far as it goes: the part of the screen above the panel stays on the photo
     (turned, the box around that part does), so empty corners only show when there is no photo left to show */
  P.clamp = function () {
    var s = this.view, z = this.zone, th = s.rot * Math.PI / 180, c = Math.abs(Math.cos(th)), sn = Math.abs(Math.sin(th));
    var Hv = this.H - this.inset(), off = rotPt({ x: 0, y: (Hv - this.H) / 2 / s.zoom }, -s.rot);
    var hx = (W / 2 * c + Hv / 2 * sn) / s.zoom, hy = (W / 2 * sn + Hv / 2 * c) / s.zoom;
    var px = s.cx + off.x, py = s.cy + off.y; // the map point in the middle of the visible part
    var lim = function (v, a, b) { return a <= b ? Math.max(a, Math.min(b, v)) : Math.max(b, Math.min(a, v)); };
    px = lim(px, hx, z.w - hx); py = lim(py, hy, z.h - hy);
    s.cx = px - off.x; s.cy = py - off.y;
  };
  P.v = function () { this.clamp(); var s = this.view; return { zoom: s.zoom, x0: s.cx - W / s.zoom / 2, y0: s.cy - this.H / s.zoom / 2, W: W, H: this.H, rot: s.rot }; };

  /* screen point (css px inside the 390-wide phone) and the map point under it */
  P.screenPt = function (e, el) { var r = el.getBoundingClientRect(), k = r.width ? W / r.width : 1; return { x: (e.clientX - r.left) * k, y: (e.clientY - r.top) * k }; };
  P.toMap = function (s) { var v = this.view, q = rotPt({ x: (s.x - W / 2) / v.zoom, y: (s.y - this.H / 2) / v.zoom }, -v.rot); return { x: v.cx + q.x, y: v.cy + q.y }; };
  /* put map point m under screen point s, at zoom z */
  P.centerOn = function (m, s, z) { var q = rotPt({ x: (s.x - W / 2) / z, y: (s.y - this.H / 2) / z }, -this.view.rot); this.view.zoom = z; this.view.cx = m.x - q.x; this.view.cy = m.y - q.y; };
  P.zoomAt = function (z, s) { this.centerOn(this.toMap(s), s, this.clampZ(z)); };
  P.mid = function () { return { x: W / 2, y: (TOP + this.H - this.inset()) / 2 }; };
  /* turn to an angle, keeping the middle of the visible map where it is */
  P.turnTo = function (deg) { var s = this.mid(), m = this.toMap(s); this.view.rot = norm(deg); this.centerOn(m, s, this.view.zoom); };
  /* the compass: turn back to north, smoothly */
  P.northUp = function () {
    var self = this, from = this.view.rot, t0 = null, zid = this.zone.id;
    keepRot(zid, 0);
    if (g.matchMedia && g.matchMedia('(prefers-reduced-motion: reduce)').matches) { this.turnTo(0); this.redraw(); return; }
    var step = function (t) {
      if (self.dead || !self.view || !self.zone || self.zone.id !== zid) return;
      if (t0 === null) t0 = t; var k = Math.min(1, (t - t0) / 260), e = 1 - Math.pow(1 - k, 3);
      self.turnTo(from * (1 - e)); self.redraw(); if (k < 1) g.requestAnimationFrame(step);
    };
    g.requestAnimationFrame(step);
  };

  P.down = function (e) {
    var el = e.currentTarget, s = this.screenPt(e, el);
    try { el.setPointerCapture(e.pointerId); } catch (x) {}
    this.ptrs[e.pointerId] = s;
    var ids = Object.keys(this.ptrs);
    if (ids.length === 2) {
      var a = this.ptrs[ids[0]], b = this.ptrs[ids[1]], mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      this.pinch = { d0: Math.hypot(a.x - b.x, a.y - b.y) || 1, a0: Math.atan2(b.y - a.y, b.x - a.x), z0: this.view.zoom, r0: this.view.rot, at: this.toMap(mid) };
      this.drag = null;
    } else if (ids.length === 1) {
      this.drag = { s0: s, moved: false, cx: this.view.cx, cy: this.view.cy, grab: this.o.grab ? this.o.grab(this.toMap(s), this) : null };
    }
  };
  P.move = function (e) {
    if (!this.ptrs[e.pointerId]) return;
    var el = e.currentTarget, s = this.screenPt(e, el); this.ptrs[e.pointerId] = s;
    if (this.pinch) {
      var ids = Object.keys(this.ptrs); if (ids.length < 2) return;
      var a = this.ptrs[ids[0]], b = this.ptrs[ids[1]], mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, p = this.pinch;
      // pinch zooms, twist turns: both about the point between the fingers
      this.view.rot = norm(p.r0 + (Math.atan2(b.y - a.y, b.x - a.x) - p.a0) * 180 / Math.PI);
      this.centerOn(p.at, mid, this.clampZ(p.z0 * Math.hypot(a.x - b.x, a.y - b.y) / p.d0));
      this.redraw(); return;
    }
    var d = this.drag; if (!d) return;
    var dx = s.x - d.s0.x, dy = s.y - d.s0.y;
    if (!d.moved && Math.hypot(dx, dy) < 6) return;
    d.moved = true;
    if (d.grab !== null && d.grab !== undefined && this.o.dragTo) this.o.dragTo(d.grab, this.toMap(s), this);
    else { var q = rotPt({ x: dx, y: dy }, -this.view.rot); this.view.cx = d.cx - q.x / this.view.zoom; this.view.cy = d.cy - q.y / this.view.zoom; }
    this.redraw();
  };
  P.up = function (e) {
    if (!this.ptrs[e.pointerId]) return;
    var s = this.screenPt(e, e.currentTarget);
    delete this.ptrs[e.pointerId];
    if (this.pinch) {
      if (Object.keys(this.ptrs).length < 2) {
        // a turn of a few degrees from north snaps back to north; the angle is kept for this zone
        if (Math.abs(this.view.rot) < SNAP) { this.turnTo(0); this.redraw(); }
        keepRot(this.zone.id, this.view.rot); this.pinch = null;
      }
      this.drag = null; return;
    }
    var d = this.drag; this.drag = null; if (!d) return;
    if (d.moved) { if (d.grab !== null && d.grab !== undefined && this.o.dropped) this.o.dropped(d.grab, this); return; }
    if (this.o.tap) this.o.tap(this.toMap(s), d.grab, this);
  };
  P.wheel = function (e) {
    e.preventDefault();
    this.zoomAt(this.view.zoom * (e.deltaY < 0 ? 1.15 : 1 / 1.15), this.screenPt(e, e.currentTarget));
    this.redraw();
  };
  P.setCollapsed = function (c) { this.collapsed = c; this.redraw(); };

  /* the values every map screen's template uses */
  P.vals = function (zone) {
    var self = this;
    if (this.root && this.root.offsetHeight && this.root.offsetHeight !== this.H) { this.H = this.root.offsetHeight; this.view = null; }
    if (!this.zone || this.zone.id !== zone.id) { this.zone = zone; this.view = null; }
    if (!this.view) this.fit();
    var v = this.v(), d = this.o.draw(v, this), sh = this.sheetH(), lay = M.layers(zone, v), turned = Math.abs(v.rot) > 0.5;
    return {
      mapBg: 'background: transparent', mapHtml: M.overlay(zone, v, d.svg, d.html),
      mapPhoto: lay.photo, mapBlur: lay.blur,
      mapDown: function (e) { self.down(e); }, mapMove: function (e) { self.move(e); }, mapUp: function (e) { self.up(e); }, mapWheel: function (e) { self.wheel(e); },
      zoomIn: function () { self.zoomAt(self.view.zoom * 1.4, self.mid()); self.redraw(); },
      zoomOut: function () { self.zoomAt(self.view.zoom / 1.4, self.mid()); self.redraw(); },
      fitMap: function () { self.view = null; self.redraw(); },
      turned: turned, northUp: function () { self.northUp(); },
      compassStyle: 'display: block; transform: rotate(' + Math.round(v.rot) + 'deg)',
      compassLabel: 'The map is turned ' + Math.round(Math.abs(v.rot)) + ' degrees. Turn it back to north up.',
      collapsed: this.collapsed, expanded: !this.collapsed,
      collapse: function () { self.setCollapsed(true); }, expand: function () { self.setCollapsed(false); },
      sheetStyle: 'position: absolute; left: 0; right: 0; bottom: 0; height: ' + sh + 'px; background: #ffffff; border-radius: 28px 28px 0 0; box-shadow: 0 -12px 32px rgba(16,33,47,0.16); padding: 0 16px 24px; display: flex; flex-direction: column; gap: 12px; overflow: hidden; box-sizing: border-box; transition: transform 0.28s ease; transform: translateY(' + (this.collapsed ? '110%' : '0') + ')',
      barStyle: 'position: absolute; left: 12px; right: 12px; bottom: 20px; min-height: ' + (BAR - 20) + 'px; background: #ffffff; border-radius: 24px; box-shadow: 0 10px 30px rgba(16,33,47,0.25); padding: 10px 10px 10px 18px; display: flex; align-items: center; gap: 12px; box-sizing: border-box; transition: opacity 0.2s ease, transform 0.28s ease; ' + (this.collapsed ? 'opacity: 1; transform: none' : 'opacity: 0; pointer-events: none; transform: translateY(30px)')
    };
  };

  IMG.zoomMap = function (logic, o) { return new ZoomMap(logic, o); };
  IMG.zoomMap.W = W;
})(window);
