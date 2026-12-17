/* IMG Practice: a full-screen map with a bottom sheet, used by the lag putting screens.
   - the map fills the screen; the sheet covers the bottom part of it
   - tap the map to slide the sheet down (the map gets the whole screen), tap the bar to bring it back
   - pinch, drag, the mouse wheel and the + / - / fit buttons zoom and pan at any time
   A screen makes one with IMG.zoomMap(logic, options) and spreads map.vals() into its template values. */
(function (g) {
  'use strict';
  var IMG = g.IMG, M = IMG.maps;
  var W = 390, TOP = 112, BAR = 96, MAXZ = 3;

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
  P.detach = function () { if (this.onResize) g.removeEventListener('resize', this.onResize); };
  P.redraw = function () { this.logic.setState({}); };
  P.sheetH = function () { return this.o.sheetH; };
  P.inset = function () { return this.collapsed ? BAR + 24 : this.sheetH() - 24; };
  P.minZ = function () { return W / this.zone.w; }; // zoomed right out, the photo still fills the width
  P.clampZ = function (z) { return Math.max(this.minZ(), Math.min(MAXZ, z)); };

  /* the view that shows the points this screen cares about, above the sheet */
  P.fit = function () {
    var v = M.fit(this.zone, this.o.points(), { W: W, H: this.H, top: TOP, bottom: this.inset(), pad: this.o.pad || 48, maxZ: this.o.maxZ || 1.2, minZ: this.minZ() });
    this.view = { zoom: v.zoom, cx: v.x0 + W / v.zoom / 2, cy: v.y0 + this.H / v.zoom / 2 };
  };
  P.refit = function () { this.view = null; };
  /* keep the photo on screen: no empty edges at the sides, the top, or above the panel */
  P.clamp = function () {
    var s = this.view, z = this.zone, hw = W / 2 / s.zoom, hh = this.H / 2 / s.zoom;
    var x1 = hw, x2 = z.w - hw, y1 = hh, y2 = z.h - (this.H / 2 - this.inset()) / s.zoom;
    s.cx = x1 > x2 ? z.w / 2 : Math.max(x1, Math.min(x2, s.cx));
    s.cy = y1 > y2 ? (y1 + y2) / 2 : Math.max(y1, Math.min(y2, s.cy));
  };
  P.v = function () { this.clamp(); var s = this.view; return { zoom: s.zoom, x0: s.cx - W / s.zoom / 2, y0: s.cy - this.H / s.zoom / 2, W: W, H: this.H }; };

  /* screen point (css px inside the 390-wide phone) and the map point under it */
  P.screenPt = function (e, el) { var r = el.getBoundingClientRect(), k = r.width ? W / r.width : 1; return { x: (e.clientX - r.left) * k, y: (e.clientY - r.top) * k }; };
  P.toMap = function (s) { var v = this.v(); return { x: v.x0 + s.x / v.zoom, y: v.y0 + s.y / v.zoom }; };
  P.zoomAt = function (z, s) {
    var before = this.toMap(s); z = this.clampZ(z);
    this.view.zoom = z; this.view.cx = before.x - (s.x - W / 2) / z; this.view.cy = before.y - (s.y - this.H / 2) / z;
  };

  P.down = function (e) {
    var el = e.currentTarget, s = this.screenPt(e, el);
    try { el.setPointerCapture(e.pointerId); } catch (x) {}
    this.ptrs[e.pointerId] = s;
    var ids = Object.keys(this.ptrs);
    if (ids.length === 2) {
      var a = this.ptrs[ids[0]], b = this.ptrs[ids[1]], mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      this.pinch = { d0: Math.hypot(a.x - b.x, a.y - b.y) || 1, z0: this.view.zoom, at: this.toMap(mid) };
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
      var a = this.ptrs[ids[0]], b = this.ptrs[ids[1]], mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      var z = this.clampZ(this.pinch.z0 * Math.hypot(a.x - b.x, a.y - b.y) / this.pinch.d0);
      this.view.zoom = z; this.view.cx = this.pinch.at.x - (mid.x - W / 2) / z; this.view.cy = this.pinch.at.y - (mid.y - this.H / 2) / z;
      this.redraw(); return;
    }
    var d = this.drag; if (!d) return;
    var dx = s.x - d.s0.x, dy = s.y - d.s0.y;
    if (!d.moved && Math.hypot(dx, dy) < 6) return;
    d.moved = true;
    if (d.grab !== null && d.grab !== undefined && this.o.dragTo) this.o.dragTo(d.grab, this.toMap(s), this);
    else { this.view.cx = d.cx - dx / this.view.zoom; this.view.cy = d.cy - dy / this.view.zoom; }
    this.redraw();
  };
  P.up = function (e) {
    if (!this.ptrs[e.pointerId]) return;
    var s = this.screenPt(e, e.currentTarget);
    delete this.ptrs[e.pointerId];
    if (this.pinch) { if (Object.keys(this.ptrs).length < 2) this.pinch = null; this.drag = null; return; }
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
    var v = this.v(), d = this.o.draw(v, this), sh = this.sheetH();
    return {
      mapBg: M.bgStyle(zone, v), mapHtml: M.overlay(zone, v, d.svg, d.html),
      mapDown: function (e) { self.down(e); }, mapMove: function (e) { self.move(e); }, mapUp: function (e) { self.up(e); }, mapWheel: function (e) { self.wheel(e); },
      zoomIn: function () { self.zoomAt(self.view.zoom * 1.4, { x: W / 2, y: (TOP + self.H - self.inset()) / 2 }); self.redraw(); },
      zoomOut: function () { self.zoomAt(self.view.zoom / 1.4, { x: W / 2, y: (TOP + self.H - self.inset()) / 2 }); self.redraw(); },
      fitMap: function () { self.view = null; self.redraw(); },
      collapsed: this.collapsed, expanded: !this.collapsed,
      collapse: function () { self.setCollapsed(true); }, expand: function () { self.setCollapsed(false); },
      sheetStyle: 'position: absolute; left: 0; right: 0; bottom: 0; height: ' + sh + 'px; background: #ffffff; border-radius: 28px 28px 0 0; box-shadow: 0 -12px 32px rgba(16,33,47,0.16); padding: 0 16px 24px; display: flex; flex-direction: column; gap: 12px; overflow: hidden; box-sizing: border-box; transition: transform 0.28s ease; transform: translateY(' + (this.collapsed ? '110%' : '0') + ')',
      barStyle: 'position: absolute; left: 12px; right: 12px; bottom: 20px; min-height: ' + (BAR - 20) + 'px; background: #ffffff; border-radius: 24px; box-shadow: 0 10px 30px rgba(16,33,47,0.25); padding: 10px 10px 10px 18px; display: flex; align-items: center; gap: 12px; box-sizing: border-box; transition: opacity 0.2s ease, transform 0.28s ease; ' + (this.collapsed ? 'opacity: 1; transform: none' : 'opacity: 0; pointer-events: none; transform: translateY(30px)')
    };
  };

  IMG.zoomMap = function (logic, o) { return new ZoomMap(logic, o); };
  IMG.zoomMap.W = W;
})(window);
