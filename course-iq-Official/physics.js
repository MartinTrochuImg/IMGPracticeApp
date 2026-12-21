/* Ball flight for Course IQ.
   A golf ball under gravity, drag and lift (Magnus effect from spin), with a tilted spin axis for curve and wind that grows with height.
   Units inside: metres, seconds, radians. Inputs: mph, degrees, rpm. Coordinates: x = right, y = up, z = toward the target line.
   Drag and lift coefficients are tuned so tour-average TrackMan launches give tour-average carry, height and landing angle. */
(function (g) {
  'use strict';
  var MPH = 0.44704, YD = 0.9144, RPM = Math.PI / 30;
  var R = 0.02135, MASS = 0.04593, RHO = 1.2, A = Math.PI * R * R, K = RHO * A / (2 * MASS), G = 9.81;
  var C = { cd0: 0.2346, cd1: 0.2055, cl1: 1.615, clMax: 0.3013, tau: 60 };

  // wind speed grows from the ground up (reported wind is at about 10 m)
  function windAt(y, w) { var f = Math.pow(Math.max(0.3, y + 0.3) / 10, 0.2); return [w[0] * f, w[1] * f]; }

  /* shot: { speed mph, launch deg, dir deg (+ = right), spin rpm, axis deg (+ = curves right) }
     wind: [wx, wz] in m/s (blowing toward +x, +z). Returns the path and landing data. */
  function fly(shot, wind, keepPath) {
    var v0 = shot.speed * MPH, la = shot.launch * Math.PI / 180, dir = shot.dir * Math.PI / 180, ax = shot.axis * Math.PI / 180;
    var vx = v0 * Math.cos(la) * Math.sin(dir), vy = v0 * Math.sin(la), vz = v0 * Math.cos(la) * Math.cos(dir);
    // spin axis: horizontal, at right angles to the start line, tilted by the axis angle
    var c = Math.cos(dir), s = Math.sin(dir);
    var ox = -Math.cos(ax) * c, oy = Math.sin(ax), oz = Math.cos(ax) * s;
    var w0 = shot.spin * RPM, x = 0, y = 0, z = 0, t = 0, dt = 0.01, maxY = 0, path = keepPath ? [[0, 0, 0]] : null;
    wind = wind || [0, 0];
    for (var i = 0; i < 2000; i++) {
      var wa = windAt(y, wind), rx = vx - wa[0], ry = vy, rz = vz - wa[1];
      var vr = Math.sqrt(rx * rx + ry * ry + rz * rz) || 1e-6;
      var w = w0 * Math.exp(-t / C.tau), S = R * w / vr;
      var cd = C.cd0 + C.cd1 * S, cl = Math.min(C.clMax, C.cl1 * S);
      // lift direction: spin axis x relative velocity, kept at right angles to the velocity
      var lx = oy * rz - oz * ry, ly = oz * rx - ox * rz, lz = ox * ry - oy * rx, ll = Math.sqrt(lx * lx + ly * ly + lz * lz) || 1;
      var kd = K * cd * vr, kl = K * cl * vr * vr / ll;
      var axx = -kd * rx + kl * lx, ayy = -G - kd * ry + kl * ly, azz = -kd * rz + kl * lz;
      vx += axx * dt; vy += ayy * dt; vz += azz * dt;
      x += vx * dt; y += vy * dt; z += vz * dt; t += dt;
      if (y > maxY) maxY = y;
      if (path && i % 5 === 4) path.push([x, y, z]);
      if (y < 0 && vy < 0) {
        var f = y / (vy * dt); x -= vx * dt * f; z -= vz * dt * f; t -= dt * f;
        if (path) path.push([x, 0, z]);
        var vh = Math.sqrt(vx * vx + vz * vz);
        return { x: x, z: z, t: t, apex: maxY, landAngle: Math.atan2(-vy, vh) * 180 / Math.PI, vx: vx, vz: vz, vh: vh, path: path };
      }
    }
    return { x: x, z: z, t: t, apex: maxY, landAngle: 45, vx: vx, vz: vz, vh: 1, path: path };
  }

  /* roll after landing, in metres: depends on landing angle, speed, spin left and how firm the ground is */
  function roll(land, spin, firm) {
    var a = land.landAngle, base = Math.max(0, (56 - a) / 20);
    var r = (0.6 + base * base * 1.6) * land.vh * 0.55 * firm / (1 + spin / 9000);
    return Math.max(0.3, r);
  }

  // find the launch angle that gives this carry (yards) for this speed and spin, with no wind
  function launchForCarry(speed, spin, carryYds) {
    var lo = 2, hi = 40;
    for (var i = 0; i < 30; i++) {
      var mid = (lo + hi) / 2, c = fly({ speed: speed, launch: mid, dir: 0, spin: spin, axis: 0 }).z / YD;
      // carry rises with launch up to a peak; stay on the low side of it
      var c2 = fly({ speed: speed, launch: mid + 0.5, dir: 0, spin: spin, axis: 0 }).z / YD;
      if (c < carryYds && c2 > c) lo = mid; else hi = mid;
    }
    return (lo + hi) / 2;
  }

  g.IQPhysics = { fly: fly, roll: roll, launchForCarry: launchForCarry, C: C, MPH: MPH, YD: YD };
})(typeof window !== 'undefined' ? window : globalThis);
