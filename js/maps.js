/* IMG Practice: draws a practice zone (photo + markers) inside a 390-wide box.
   Everything is placed in image pixels, so distances on screen are the real distances. */
(function (g) {
  'use strict';
  var NAVY = '#002d5b', RED = '#c83a3a';
  function n1(v) { return Math.round(v * 10) / 10; }

  /* choose a zoom and a window onto the zone that fits the given points */
  function fit(zone, pts, o) {
    o = o || {};
    var W = o.W || 390, H = o.H || 500, top = o.top == null ? 110 : o.top, bottom = o.bottom == null ? 40 : o.bottom, pad = o.pad == null ? 46 : o.pad;
    var minx = 1e9, miny = 1e9, maxx = -1e9, maxy = -1e9;
    pts.forEach(function (p) { minx = Math.min(minx, p.x); maxx = Math.max(maxx, p.x); miny = Math.min(miny, p.y); maxy = Math.max(maxy, p.y); });
    var bw = Math.max(maxx - minx, 40), bh = Math.max(maxy - miny, 40);
    var z = Math.min((W - 2 * pad) / bw, (H - top - bottom - 2 * pad) / bh);
    z = Math.max(o.minZ || 0.35, Math.min(o.maxZ || 2.2, z));
    var cx = (minx + maxx) / 2, cy = (miny + maxy) / 2;
    var shift = (top + (H - top - bottom) / 2) - H / 2;
    var vcy = cy - shift / z;
    return { zoom: z, x0: cx - W / z / 2, y0: vcy - H / z / 2, W: W, H: H };
  }
  /* a map can be turned (v.rot, degrees, clockwise) about the middle of its box: points turn with it,
     labels are placed at the turned spot but stay level */
  function rotPt(p, deg) { var a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return { x: p.x * c - p.y * s, y: p.x * s + p.y * c }; }
  function css(v, x, y) {
    var p = { x: (x - v.x0) * v.zoom, y: (y - v.y0) * v.zoom };
    if (!v.rot) return p;
    var q = rotPt({ x: p.x - v.W / 2, y: p.y - v.H / 2 }, v.rot); return { x: v.W / 2 + q.x, y: v.H / 2 + q.y };
  }
  /* svg pieces that should stay standing when the map turns (flags, cones) are turned back about their foot */
  function upright(v, x, y, inner) { return v.rot ? '<g transform="rotate(' + n1(-v.rot) + ' ' + n1(x) + ' ' + n1(y) + ')">' + inner + '</g>' : inner; }
  /* ---- svg pieces (image px) ---- */
  function flag(v, x, y, op) {
    var s = 1 / v.zoom, h = 26 * s;
    return upright(v, x, y, '<g opacity="' + (op == null ? 1 : op) + '"><path d="M' + n1(x) + ' ' + n1(y) + 'v' + n1(-h) + '" stroke="#10212f" stroke-width="' + n1(2 * s) + '"/>' +
      '<path d="M' + n1(x) + ' ' + n1(y - h) + 'l' + n1(13 * s) + ' ' + n1(4.5 * s) + '-' + n1(13 * s) + ' ' + n1(4.5 * s) + 'z" fill="' + RED + '"/>' +
      '<circle cx="' + n1(x) + '" cy="' + n1(y) + '" r="' + n1(3.5 * s) + '" fill="#10212f"/></g>');
  }
  function ring(v, x, y, strong) {
    var s = 1 / v.zoom;
    return '<circle cx="' + n1(x) + '" cy="' + n1(y) + '" r="' + n1(19 * s) + '" fill="rgba(255,255,255,0.24)" stroke="#ffffff" stroke-width="' + n1(3 * s) + '"/>' +
      (strong === false ? '' : '<circle cx="' + n1(x) + '" cy="' + n1(y) + '" r="' + n1(29 * s) + '" fill="none" stroke="#ffffff" stroke-width="' + n1(1.5 * s) + '" stroke-dasharray="' + n1(3 * s) + ' ' + n1(4 * s) + '" opacity="0.9"/>');
  }
  function ball(v, x, y, r) { var s = 1 / v.zoom; return '<circle cx="' + n1(x) + '" cy="' + n1(y) + '" r="' + n1((r || 7) * s) + '" fill="#ffffff" stroke="' + NAVY + '" stroke-width="' + n1(3 * s) + '"/>'; }
  function dot(v, x, y, hollow) { var s = 1 / v.zoom; return '<circle cx="' + n1(x) + '" cy="' + n1(y) + '" r="' + n1(5 * s) + '" fill="' + (hollow ? 'rgba(255,255,255,0.35)' : '#ffffff') + '" stroke="' + NAVY + '" stroke-width="' + n1(2 * s) + '"/>'; }
  // the cone sits just above a ball (callers pass y 9 px above it): it stays standing, turned about the ball
  function cone(v, x, y) { var s = 1 / v.zoom; return upright(v, x, y + 9 * s, '<path d="M' + n1(x) + ' ' + n1(y - 20 * s) + 'l' + n1(9 * s) + ' ' + n1(17 * s) + 'h' + n1(-18 * s) + 'z" fill="#f08a24" stroke="#7a3d0a" stroke-width="' + n1(s) + '"/>'); }
  function line(v, a, b, o) { var s = 1 / v.zoom; o = o || {}; return '<path d="M' + n1(a.x) + ' ' + n1(a.y) + 'L' + n1(b.x) + ' ' + n1(b.y) + '" stroke="' + (o.color || '#ffffff') + '" stroke-width="' + n1((o.w || 2.5) * s) + '" stroke-dasharray="' + n1(6 * s) + ' ' + n1(5 * s) + '" fill="none" stroke-linecap="round"' + (o.op ? ' opacity="' + o.op + '"' : '') + '/>'; }

  /* ---- html overlays (css px) ---- */
  function pill(v, x, y, text, o) {
    o = o || {}; var p = css(v, x, y);
    return '<div style="position:absolute;left:' + Math.round(p.x + (o.dx || 0)) + 'px;top:' + Math.round(p.y + (o.dy || 0)) + 'px;transform:translate(-50%,-50%);pointer-events:none;background:' + (o.bg || NAVY) + ';color:' + (o.fg || '#ffffff') + ';border-radius:999px;padding:2px 11px 3px;font-family:\'Barlow Condensed\',\'Arial Narrow\',sans-serif;font-weight:700;font-size:' + (o.size || 18) + 'px;line-height:1.15;white-space:nowrap;box-shadow:0 2px 8px rgba(16,33,47,0.35)">' + text + '</div>';
  }
  function badge(v, x, y, n, o) {
    o = o || {}; var p = css(v, x, y);
    return '<div style="position:absolute;left:' + Math.round(p.x + (o.dx || 0) - 13) + 'px;top:' + Math.round(p.y + (o.dy || 0) - 13) + 'px;width:26px;height:26px;border-radius:999px;background:' + NAVY + ';color:#fff;border:2px solid #fff;font:800 13px Archivo,sans-serif;display:flex;align-items:center;justify-content:center;box-sizing:border-box;pointer-events:none">' + n + '</div>';
  }
  function tag(v, x, y, text, o) {
    o = o || {}; var p = css(v, x, y);
    return '<div style="position:absolute;left:' + Math.round(p.x + (o.dx || 0)) + 'px;top:' + Math.round(p.y + (o.dy || 0)) + 'px;transform:translate(-50%,-50%);pointer-events:none;background:#ffffff;color:' + NAVY + ';border-radius:999px;padding:4px 10px;font-size:11px;font-weight:800;white-space:nowrap;box-shadow:0 2px 8px rgba(16,33,47,0.25)">' + text + '</div>';
  }
  /* tappable disc over a hole or flag: the screen listens for clicks on [data-i] */
  function disc(v, x, y, i, label, on) {
    var p = css(v, x, y);
    return '<button type="button" data-i="' + i + '" aria-pressed="' + (on ? 'true' : 'false') + '" aria-label="' + label + '" style="position:absolute;left:' + Math.round(p.x - 24) + 'px;top:' + Math.round(p.y - 24) + 'px;width:48px;height:48px;border-radius:999px;box-sizing:border-box;padding:0;cursor:pointer;font-family:\'Barlow Condensed\',\'Arial Narrow\',sans-serif;font-weight:700;font-size:24px;display:flex;align-items:center;justify-content:center;border:' + (on ? '3px solid #ffffff' : '2px dashed rgba(255,255,255,0.95)') + ';background:' + (on ? 'rgba(0,45,91,0.78)' : 'rgba(16,33,47,0.5)') + ';color:#ffffff">' + (i + 1) + '</button>';
  }

  /* an invisible 44 px target the editor can grab to select or drag a marker */
  function hit(v, x, y, k, i) {
    var p = css(v, x, y);
    return '<div data-k="' + k + '" data-i="' + i + '" style="position:absolute;left:' + Math.round(p.x - 22) + 'px;top:' + Math.round(p.y - 22) + 'px;width:44px;height:44px;border-radius:999px"></div>';
  }
  function mark(v, x, y, color) { var s = 1 / v.zoom; return '<circle cx="' + n1(x) + '" cy="' + n1(y) + '" r="' + n1(15 * s) + '" fill="none" stroke="' + color + '" stroke-width="' + n1(3 * s) + '"/>'; }
  /* editor: the photo is a CSS background (it never gets re-created while dragging), markers are drawn on top */
  function bgStyle(zone, v) {
    return 'background-color:#6c8f5b;background-image:url(' + zone.img + ');background-repeat:no-repeat;background-size:' + n1(zone.w * v.zoom) + 'px ' + n1(zone.h * v.zoom) + 'px;background-position:' + n1(-v.x0 * v.zoom) + 'px ' + n1(-v.y0 * v.zoom) + 'px';
  }
  /* a zoom map's photo in its own box, turned about the middle of the screen, and under it a blurred, larger
     copy of the same photo: when the map is turned or zoomed out, the corners past the photo blend in.
     They are styles for two plain boxes, so the photo is never re-created while dragging. */
  function layers(zone, v) {
    var L = -v.x0 * v.zoom, T = -v.y0 * v.zoom, w = zone.w * v.zoom, h = zone.h * v.zoom, r = n1(v.rot || 0);
    var box = 'position:absolute;left:' + n1(L) + 'px;top:' + n1(T) + 'px;width:' + n1(w) + 'px;height:' + n1(h) + 'px;pointer-events:none;background:url(' + zone.img + ') center / 100% 100% no-repeat;transform-origin:' + n1(v.W / 2 - L) + 'px ' + n1(v.H / 2 - T) + 'px;';
    var dx = n1(L + w / 2 - v.W / 2), dy = n1(T + h / 2 - v.H / 2);
    // turned, the photo's edges fade into the blurred copy instead of stopping on a hard line
    var fe = Math.round(Math.min(40, 30 * v.zoom)) + 'px', fade = 'linear-gradient(to right,transparent,#000 ' + fe + ',#000 calc(100% - ' + fe + '),transparent),linear-gradient(to bottom,transparent,#000 ' + fe + ',#000 calc(100% - ' + fe + '),transparent)';
    var mask = Math.abs(v.rot || 0) > 0.5 ? ';-webkit-mask-image:' + fade + ';-webkit-mask-composite:source-in;mask-image:' + fade + ';mask-composite:intersect' : '';
    return { photo: box + 'transform:rotate(' + r + 'deg)' + mask,
      blur: box + 'filter:blur(24px);transform:rotate(' + r + 'deg) translate(' + dx + 'px,' + dy + 'px) scale(1.7) translate(' + (-dx) + 'px,' + (-dy) + 'px)' };
  }
  /* the svg turns its content about the middle of the view, so the box itself always fills the screen */
  function turnG(v) { return v.rot ? '<g transform="rotate(' + n1(v.rot) + ' ' + n1(v.x0 + v.W / v.zoom / 2) + ' ' + n1(v.y0 + v.H / v.zoom / 2) + ')">' : '<g>'; }
  function overlay(zone, v, svgInner, htmlInner) {
    var rw = v.W / v.zoom, rh = v.H / v.zoom;
    return '<svg width="' + v.W + '" height="' + v.H + '" viewBox="' + n1(v.x0) + ' ' + n1(v.y0) + ' ' + n1(rw) + ' ' + n1(rh) + '" style="position:absolute;left:0;top:0;display:block" aria-hidden="true">' + turnG(v) + (svgInner || '') + '</g></svg>' + (htmlInner || '');
  }
  /* a still map (no zoom): the photo is inside the svg, with a soft larger copy under it for the corners */
  function render(zone, v, svgInner, htmlInner) {
    var rw = v.W / v.zoom, rh = v.H / v.zoom, big = rw + rh;
    return '<svg width="' + v.W + '" height="' + v.H + '" viewBox="' + n1(v.x0) + ' ' + n1(v.y0) + ' ' + n1(rw) + ' ' + n1(rh) + '" style="position:absolute;left:0;top:0;display:block" aria-hidden="true">' +
      '<defs><filter id="mapSoft" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="' + n1(16 / v.zoom) + '"/></filter></defs>' + turnG(v) +
      '<rect x="' + n1(v.x0 - big) + '" y="' + n1(v.y0 - big) + '" width="' + n1(rw + 2 * big) + '" height="' + n1(rh + 2 * big) + '" fill="#6c8f5b"/>' +
      '<image href="' + zone.img + '" x="' + n1(-zone.w * 0.35) + '" y="' + n1(-zone.h * 0.35) + '" width="' + n1(zone.w * 1.7) + '" height="' + n1(zone.h * 1.7) + '" preserveAspectRatio="none" filter="url(#mapSoft)"/>' +
      '<image href="' + zone.img + '" x="0" y="0" width="' + zone.w + '" height="' + zone.h + '"/>' + (svgInner || '') + '</g></svg>' + (htmlInner || '');
  }
  g.IMG = g.IMG || {};
  g.IMG.maps = { fit: fit, css: css, flag: flag, ring: ring, ball: ball, dot: dot, cone: cone, line: line, pill: pill, badge: badge, tag: tag, disc: disc, hit: hit, mark: mark, bgStyle: bgStyle, overlay: overlay, render: render, layers: layers, rotPt: rotPt, turnG: turnG };
})(window);
