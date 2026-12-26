/* Products for the Synode homepage: the packed SV-4 vehicle (hero) plus procedural demo products (original geometry) */
(function (G) {
  'use strict';
  var S = G.SYN3D, M4 = S.M4, X = S.X, box = S.box, cyl = S.cyl, lathe = S.lathe, torus = S.torus, pipe = S.pipe, cylAB = S.cylAB;
  var T = M4.T, RX = M4.RX, RY = M4.RY, RZ = M4.RZ, PI = Math.PI;
  var CS = document.currentScript, BASE = CS && CS.src ? CS.src.replace(/[^\/?#]*([?#].*)?$/, '') : '';
  function put(m, part, mat, o) { m.put(part, mat, o.g, o.m); }
  function finLines(g, x0, x1, y0, y1, z, n, vertical) {
    for (var i = 1; i < n; i++) {
      if (vertical) { var x = x0 + (x1 - x0) * i / n; g.edge([x, y0, z], [x, y1, z]); }
      else { var y = y0 + (y1 - y0) * i / n; g.edge([x0, y, z], [x1, y, z]); }
    }
    return g;
  }

  /* ---------- electric motor block ---------- */
  function motorInto(m, part, cx, cy, cz, L, r, mat) {
    mat = mat || 'teal';
    m.put(part, mat, cyl(r, L, 44), X(T(cx, cy, cz), RZ(-PI / 2)));
    for (var i = 0; i < 16; i++) {
      var a = i / 16 * 2 * PI; if (Math.abs(Math.cos(a) + 1) < 0.08) continue;
      m.put(part, mat, box(L * 0.86, r * 0.13, r * 0.07), X(T(cx, cy, cz), RX(a), T(0, r + r * 0.05, 0)));
    }
    m.put(part, 'dark', cyl(r * 0.93, L * 0.2, 44), X(T(cx + L / 2 + L * 0.1, cy, cz), RZ(-PI / 2)));
    m.put(part, 'dark', cyl(r * 0.3, 0.012, 24), X(T(cx + L / 2 + L * 0.205, cy, cz), RZ(-PI / 2)));
    m.put(part, mat, cyl(r * 1.04, L * 0.07, 44), X(T(cx - L / 2, cy, cz), RZ(-PI / 2)));
    m.put(part, mat, box(L * 0.3, r * 0.6, r * 0.85), T(cx + L * 0.05, cy + r * 1.3, cz));
    m.put(part, mat, box(L * 0.32, r * 0.08, r * 0.92), T(cx + L * 0.05, cy + r * 1.64, cz));
    m.put(part, 'dark', cyl(r * 0.1, r * 0.25, 16), X(T(cx + L * 0.05, cy + r * 1.25, cz + r * 0.5), RX(PI / 2)));
    m.put(part, mat, box(L * 0.14, r * 0.3, r * 1.75), T(cx - L * 0.28, cy - r * 0.98, cz));
    m.put(part, mat, box(L * 0.14, r * 0.3, r * 1.75), T(cx + L * 0.3, cy - r * 0.98, cz));
    m.put(part, 'metal', box(L * 0.18, r * 0.3, 0.004), T(cx, cy + r * 0.25, cz + r * 1.13));
  }

  /* ---------- HPU-400 hydraulic power unit ---------- */
  function hpu(rev) {
    var m = new S.Model('HPU-400 hydraulic power unit'), i;
    m.part('frame', { label: 'Base frame', balloon: false, ex: [0, -0.05, 0] });
    [0.4, -0.4].forEach(function (z) { m.put('frame', 'frame', box(1.72, 0.09, 0.07), T(0, 0.045, z)); });
    [-0.8, 0, 0.8].forEach(function (x) { m.put('frame', 'frame', box(0.07, 0.09, 0.74), T(x, 0.045, 0)); });
    for (i = 0; i < 4; i++) m.put('frame', 'metal', cyl(0.022, 0.012, 6), T(i < 2 ? -0.78 : 0.78, 0.096, i % 2 ? 0.4 : -0.4));

    m.part('tank', { label: 'Reservoir', anchor: [-0.5, 0.42, 0.37], ex: [0, -0.02, 0] });
    m.put('tank', 'paint', box(1.3, 0.58, 0.74), T(-0.05, 0.38, 0));
    m.put('tank', 'paint2', box(1.36, 0.035, 0.8), T(-0.05, 0.6875, 0));
    m.put('tank', 'metal', box(0.07, 0.22, 0.008), T(0.35, 0.37, 0.372));
    m.put('tank', 'glass', box(0.045, 0.19, 0.01), T(0.35, 0.37, 0.376));
    m.put('tank', 'metal', cyl(0.024, 0.03, 6), X(T(-0.55, 0.15, 0.385), RX(PI / 2)));
    m.put('tank', 'metal', cyl(0.045, 0.06, 28), T(-0.62, 0.735, 0.22));
    m.put('tank', 'dark', cyl(0.052, 0.018, 28), T(-0.62, 0.774, 0.22));
    var plate = box(0.16, 0.09, 0.004); finLines(plate, -0.07, 0.07, -0.035, 0.035, 0.002, 4, false);
    m.put('tank', 'metal', plate, T(-0.3, 0.45, 0.371));

    m.part('motor', { label: 'Electric motor', anchor: [0.4, 1.0, 0.12], ex: [0.22, 0.12, 0] });
    motorInto(m, 'motor', 0.38, 0.905, 0, 0.46, 0.165);
    m.put('motor', 'metal', cyl(0.15, 0.14, 40, { r2: 0.095 }), X(T(0.06, 0.905, 0), RZ(PI / 2)));

    var pumpMat = rev === 'C' ? 'deep' : 'dark', pl = rev === 'C' ? 0.25 : 0.2;
    m.part('pump', { label: 'Hydraulic pump', anchor: [-0.16, 0.99, 0.06], ex: [-0.16, 0.16, 0.05] });
    m.put('pump', pumpMat, box(0.03, 0.2, 0.2), T(-0.025, 0.905, 0));
    m.put('pump', pumpMat, cyl(0.085, pl, 36), X(T(-0.04 - pl / 2, 0.905, 0), RZ(-PI / 2)));
    m.put('pump', pumpMat, cyl(0.075, 0.04, 36), X(T(-0.06 - pl, 0.905, 0), RZ(-PI / 2)));
    m.put('pump', 'metal', cyl(0.028, 0.03, 20), X(T(-0.095 - pl, 0.905, 0), RZ(-PI / 2)));
    m.put('pump', 'metal', cyl(0.028, 0.06, 20), T(-0.12, 1.015, 0));
    m.put('pump', 'metal', box(0.07, 0.016, 0.07), T(-0.12, 1.05, 0));
    m.put('pump', 'metal', cyl(0.034, 0.13, 20), T(-0.04 - pl * 0.8, 0.765, 0));
    if (rev === 'C') m.put('pump', 'metal', cyl(0.022, 0.05, 20), X(T(-0.2, 0.905, 0.1), RX(PI / 2)));

    m.part('manifold', { label: 'Valve manifold', anchor: [-0.48, 0.9, 0.27], ex: [-0.08, 0.16, 0.12] });
    var blk = box(0.34, 0.1, 0.18); m.put('manifold', 'metal', blk, T(-0.48, 0.755, 0.18));
    [-0.58, -0.48, -0.38].forEach(function (x) {
      m.put('manifold', 'dark', box(0.07, 0.06, 0.13), T(x, 0.835, 0.17));
      m.put('manifold', 'dark', cyl(0.03, 0.075, 24), X(T(x, 0.835, 0.27), RX(PI / 2)));
      m.put('manifold', 'slate', box(0.042, 0.042, 0.03), T(x, 0.835, 0.322));
    });
    m.put('manifold', 'metal', cyl(0.018, 0.08, 18), X(T(-0.69, 0.755, 0.18), RZ(PI / 2)));
    m.put('manifold', 'dark', cyl(0.028, 0.03, 18), X(T(-0.74, 0.755, 0.18), RZ(PI / 2)));

    m.part('acc', { label: 'Accumulator', anchor: [0.74, 0.42, 0.31], ex: [0.18, 0, 0.08] });
    var bottle = lathe([[0, 0], [0.055, 0.004], [0.08, 0.03], [0.088, 0.075], [0.088, 0.4], [0.08, 0.445], [0.055, 0.472], [0.028, 0.482], [0, 0.485]], 36);
    m.put('acc', 'deep', bottle, T(0.74, 0.1, 0.24));
    m.put('acc', 'metal', cyl(0.012, 0.04, 14), T(0.74, 0.605, 0.24));
    m.put('acc', 'frame', torus(0.094, 0.008, 36, 8), T(0.74, 0.36, 0.24));
    m.put('acc', 'frame', box(0.04, 0.3, 0.03), T(0.74, 0.25, 0.135));

    m.part('filter', { label: 'Return filter', anchor: [-0.3, 0.92, -0.22], ex: [0, 0.2, -0.1] });
    m.put('filter', 'white', cyl(0.062, 0.19, 32), T(-0.3, 0.8, -0.22));
    m.put('filter', 'dark', cyl(0.068, 0.035, 32), T(-0.3, 0.912, -0.22));
    m.put('filter', 'teal', cyl(0.014, 0.022, 14), T(-0.3, 0.94, -0.22));
    m.put('filter', 'metal', pipe([[-0.3, 0.86, -0.15], [-0.3, 0.86, -0.05], [-0.42, 0.86, 0.05]], 0.014), M4.I());

    m.part('cooler', { label: 'Oil cooler', anchor: [-0.86, 0.5, 0.18], ex: [-0.2, 0, 0] });
    var core = box(0.06, 0.4, 0.48);
    for (i = 1; i < 24; i++) { var z = -0.24 + i * 0.02; core.edge([-0.031, -0.2, z], [-0.031, 0.2, z]); }
    m.put('cooler', 'metal', core, T(-0.79, 0.4, 0));
    m.put('cooler', 'frame', box(0.08, 0.03, 0.52), T(-0.79, 0.185, 0));
    m.put('cooler', 'frame', box(0.08, 0.03, 0.52), T(-0.79, 0.615, 0));
    m.put('cooler', 'dark', torus(0.17, 0.014, 44, 8), X(T(-0.835, 0.4, 0), RZ(PI / 2)));
    m.put('cooler', 'dark', torus(0.1, 0.007, 36, 6), X(T(-0.835, 0.4, 0), RZ(PI / 2)));
    for (i = 0; i < 6; i++) m.put('cooler', 'dark', box(0.008, 0.34, 0.008), X(T(-0.835, 0.4, 0), RX(i * PI / 6)));
    m.put('cooler', 'dark', cyl(0.045, 0.05, 24), X(T(-0.84, 0.4, 0), RZ(PI / 2)));

    m.part('gauge', { label: 'Pressure gauge', anchor: [-0.29, 0.95, 0.24], ex: [0.02, 0.22, 0.12] });
    m.put('gauge', 'metal', cyl(0.009, 0.1, 12), T(-0.29, 0.86, 0.2));
    m.put('gauge', 'metal', cyl(0.06, 0.035, 40), X(T(-0.29, 0.95, 0.2), RX(PI / 2)));
    var face = cyl(0.052, 0.002, 40); for (i = 0; i <= 10; i++) { var a = -0.8 * PI + i * 0.16 * PI; face.edge([Math.cos(a) * 0.04, 0.001, Math.sin(a) * 0.04], [Math.cos(a) * 0.048, 0.001, Math.sin(a) * 0.048]); }
    m.put('gauge', 'white', face, X(T(-0.29, 0.95, 0.2185), RX(PI / 2)));
    m.put('gauge', 'dark', box(0.004, 0.04, 0.002), X(T(-0.29, 0.95, 0.221), RZ(-0.7), T(0, 0.016, 0)));

    m.part('hoses', { label: 'Hoses', balloon: false, pick: false });
    m.put('hoses', 'rubber', pipe([[-0.12, 1.06, 0], [-0.12, 1.1, 0.02], [-0.36, 1.08, 0.08], [-0.6, 0.96, 0.13], [-0.68, 0.84, 0.17], [-0.66, 0.79, 0.18]], 0.016), M4.I());
    return m.finish();
  }

  /* ---------- RX-6 robot arm ---------- */
  function robot() {
    var m = new S.Model('RX-6 robot arm'), i;
    m.part('base', { label: 'Base', ex: [0, -0.05, 0] });
    m.put('base', 'frame', lathe([[0, 0], [0.24, 0], [0.24, 0.04], [0.2, 0.06], [0.18, 0.14], [0, 0.14]], 48), M4.I());
    for (i = 0; i < 6; i++) { var a = i / 6 * 2 * PI; m.put('base', 'metal', cyl(0.015, 0.02, 6), T(Math.cos(a) * 0.215, 0.05, Math.sin(a) * 0.215)); }
    m.part('turret', { label: 'Turret (axis 1)', ex: [0, 0.02, 0] });
    m.put('turret', 'white', cyl(0.16, 0.16, 44), T(0, 0.22, 0));
    m.put('turret', 'white', box(0.2, 0.22, 0.26), T(0, 0.4, 0));
    m.part('j2', { label: 'Shoulder motor', ex: [0, 0.04, 0.14] });
    m.put('j2', 'dark', cyl(0.105, 0.1, 40), X(T(0, 0.46, 0.18), RX(PI / 2)));
    m.put('j2', 'metal', cyl(0.07, 0.025, 36), X(T(0, 0.46, 0.24), RX(PI / 2)));
    var piv = [0, 0.46, 0.04], a2 = -0.35, L2 = 0.62;
    var E = [piv[0] - Math.sin(a2) * L2, piv[1] + Math.cos(a2) * L2, 0.04];
    m.part('upper', { label: 'Upper arm (axis 2)', ex: [-0.05, 0.08, 0] });
    m.put('upper', 'white', box(0.13, L2, 0.11), X(T(piv[0], piv[1], piv[2]), RZ(a2), T(0, L2 / 2, 0)));
    m.put('upper', 'white', cyl(0.095, 0.15, 40), X(T(piv[0], piv[1], piv[2]), RX(PI / 2)));
    m.part('elbow', { label: 'Elbow (axis 3)', ex: [0, 0.12, 0.06] });
    m.put('elbow', 'dark', cyl(0.088, 0.17, 40), X(T(E[0], E[1], E[2]), RX(PI / 2)));
    m.put('elbow', 'dark', cyl(0.05, 0.14, 28), X(T(E[0] - 0.09, E[1] + 0.03, E[2] - 0.02), RZ(PI / 2)));
    var a3 = -1.75, L3 = 0.56, dir = [-Math.sin(a3), Math.cos(a3), 0];
    m.part('fore', { label: 'Forearm (axis 4)', ex: [0.08, 0.1, 0] });
    m.put('fore', 'white', cyl(0.075, L3, 36, { r2: 0.056 }), X(T(E[0] + dir[0] * L3 / 2, E[1] + dir[1] * L3 / 2, E[2]), RZ(a3)));
    var W = [E[0] + dir[0] * L3, E[1] + dir[1] * L3, E[2]];
    m.part('wrist', { label: 'Wrist (axes 5–6)', ex: [0.14, 0.06, 0] });
    m.put('wrist', 'dark', cyl(0.058, 0.11, 32), X(T(W[0] + dir[0] * 0.055, W[1] + dir[1] * 0.055, W[2]), RZ(a3)));
    var P = [W[0] + dir[0] * 0.14, W[1] + dir[1] * 0.14, W[2]];
    m.put('wrist', 'white', cyl(0.052, 0.12, 32), X(T(P[0], P[1], P[2]), RX(PI / 2)));
    m.part('grip', { label: 'Gripper', ex: [0.16, -0.08, 0] });
    m.put('grip', 'metal', cyl(0.048, 0.03, 32), T(P[0], P[1] - 0.075, P[2]));
    m.put('grip', 'dark', box(0.13, 0.05, 0.065), T(P[0], P[1] - 0.115, P[2]));
    m.put('grip', 'metal', box(0.022, 0.1, 0.04), T(P[0] - 0.045, P[1] - 0.19, P[2]));
    m.put('grip', 'metal', box(0.022, 0.1, 0.04), T(P[0] + 0.045, P[1] - 0.19, P[2]));
    m.part('cable', { label: 'Cable harness', balloon: false, ex: [-0.06, 0.06, -0.1] });
    m.put('cable', 'rubber', pipe([[-0.13, 0.16, -0.04], [-0.15, 0.42, -0.08], [-0.02, 0.82, -0.08], [0.2, 1.1, -0.07], [0.5, 1.02, -0.05]], 0.016), M4.I());
    return m.finish();
  }

  /* ---------- EX-35e electric compact excavator (industries card, fallback) ---------- */
  function boxAB(a, b, wz, t) {
    var d = S.v.sub(b, a), L = S.v.len(d);
    return { g: box(wz, L, t), m: X(T((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), S.alignY(d)) };
  }
  function excavator(rev) {
    var m = new S.Model('EX-35e electric compact excavator'), i, zb = -0.25;
    m.part('tracks', { label: 'Undercarriage and tracks', anchor: [-0.25, 0.44, 0.78], ex: [0, -0.16, 0] });
    [0.62, -0.62].forEach(function (z) {
      var sg = z > 0 ? 1 : -1, belt = box(1.46, 0.44, 0.32);
      for (i = 0; i < 16; i++) { var x = -0.7 + i * 0.0933; belt.edge([x, 0.221, -0.16], [x, 0.221, 0.16]); belt.edge([x, -0.221, -0.16], [x, -0.221, 0.16]); }
      m.put('tracks', 'rubber', belt, T(0, 0.22, z));
      [-0.73, 0.73].forEach(function (x) { m.put('tracks', 'rubber', cyl(0.22, 0.32, 40), X(T(x, 0.22, z), RX(PI / 2))); });
      [-0.73, 0.73].forEach(function (x) { m.put('tracks', 'frame', cyl(x < 0 ? 0.16 : 0.145, 0.03, 32), X(T(x, 0.22, z + sg * 0.17), RX(PI / 2))); });
      for (i = 0; i < 4; i++) m.put('tracks', 'metal', cyl(0.06, 0.02, 20), X(T(-0.42 + i * 0.28, 0.1, z + sg * 0.168), RX(PI / 2)));
      m.put('tracks', 'frame', box(1.25, 0.12, 0.04), T(0, 0.3, z + sg * 0.175));
    });
    m.put('tracks', 'frame', box(1.15, 0.2, 0.92), T(0, 0.34, 0));
    m.part('blade', { label: 'Dozer blade', anchor: [1.12, 0.3, 0.5], ex: [0.25, -0.05, 0] });
    m.put('blade', 'paint', box(0.07, 0.19, 1.5), X(T(1.13, 0.12, 0), RZ(0.28)));
    m.put('blade', 'paint', box(0.07, 0.2, 1.5), X(T(1.08, 0.3, 0), RZ(-0.08)));
    m.put('blade', 'metal', box(0.05, 0.035, 1.5), T(1.17, 0.025, 0));
    [0.38, -0.38].forEach(function (z) { var b = boxAB([0.5, 0.32, z], [1.05, 0.24, z], 0.07, 0.09); m.put('blade', 'frame', b.g, b.m); });
    m.part('swing', { label: 'Swing bearing', anchor: [0.4, 0.52, 0.3], ex: [0, -0.04, 0] });
    m.put('swing', 'dark', cyl(0.5, 0.1, 48), T(0, 0.5, 0));
    m.put('swing', 'metal', cyl(0.54, 0.025, 48), T(0, 0.46, 0));
    m.part('upper', { label: 'Upper structure', anchor: [0.3, 0.95, -0.64], ex: [0, 0.06, 0] });
    m.put('upper', 'frame', box(1.3, 0.08, 1.28), T(-0.05, 0.6, 0));
    var body = box(1.1, 0.5, 1.28); m.put('upper', 'paint', body, T(0.02, 0.89, 0));
    m.part('counter', { label: 'Counterweight', anchor: [-0.9, 0.85, -0.2], ex: [-0.25, 0, 0] });
    m.put('counter', 'paint2', cyl(0.64, 0.48, 56), T(-0.3, 0.88, 0));
    m.put('counter', 'dark', box(0.04, 0.12, 0.4), X(T(-0.93, 0.8, 0), RY(0)));
    m.part('power', { label: 'Battery pack', anchor: [-0.4, 1.3, -0.4], ex: [-0.05, 0.22, -0.1] });
    var hood = box(0.72, 0.14, 0.6); for (i = 1; i < 8; i++) { var hx = -0.3 + i * 0.075; hood.edge([hx, 0.071, -0.22], [hx, 0.071, 0.22]); }
    m.put('power', 'paint', hood, T(-0.38, 1.21, -0.3));
    m.put('power', 'teal', box(0.12, 0.08, 0.02), T(-0.2, 0.98, -0.645));
    m.part('cab', { label: 'Operator cab', anchor: [0.02, 2.24, 0.5], ex: [0, 0.3, 0.12] });
    [[0.42, 0.04], [0.42, 0.6], [-0.44, 0.04], [-0.44, 0.6]].forEach(function (c) { m.put('cab', 'dark', cyl(0.032, 1.08, 12), T(c[0], 1.68, c[1])); });
    m.put('cab', 'dark', box(0.94, 0.06, 0.66), T(-0.01, 2.24, 0.32));
    m.put('cab', 'paint', box(0.98, 0.03, 0.7), T(-0.01, 2.285, 0.32));
    m.put('cab', 'rubber', box(0.38, 0.1, 0.42), T(-0.12, 1.4, 0.32));
    m.put('cab', 'rubber', box(0.08, 0.42, 0.42), X(T(-0.32, 1.62, 0.32), RZ(0.1)));
    [0.14, 0.5].forEach(function (z) { m.put('cab', 'dark', cyl(0.018, 0.2, 10), T(0.12, 1.38, z)); m.put('cab', 'dark', cyl(0.035, 0.05, 12), T(0.12, 1.49, z)); });
    m.part('glass', { label: 'Cab glass', balloon: false, ex: [0, 0.3, 0.12] });
    m.put('glass', 'glass', box(0.012, 0.98, 0.54), T(0.425, 1.68, 0.32));
    m.put('glass', 'glass', box(0.84, 0.98, 0.012), T(-0.01, 1.68, 0.605));
    m.put('glass', 'glass', box(0.84, 0.98, 0.012), T(-0.01, 1.68, 0.035));
    m.put('glass', 'glass', box(0.012, 0.98, 0.54), T(-0.445, 1.68, 0.32));
    var P0 = [0.62, 1.05, zb], K = [1.2, 2.0, zb], A = [1.92, 2.06, zb], B = [2.26, 0.95, zb];
    m.part('boom', { label: 'Boom', anchor: [1.2, 2.1, zb + 0.12], ex: [0.14, 0.14, 0] });
    var bb = boxAB(P0, K, 0.2, 0.2); m.put('boom', 'teal', bb.g, bb.m);
    bb = boxAB(K, A, 0.2, 0.17); m.put('boom', 'teal', bb.g, bb.m);
    m.put('boom', 'teal', cyl(0.11, 0.2, 28), X(T(K[0], K[1], zb), RX(PI / 2)));
    m.put('boom', 'frame', box(0.26, 0.24, 0.34), T(0.6, 0.86, zb));
    m.put('boom', 'metal', cyl(0.06, 0.34, 20), X(T(P0[0], P0[1], zb), RX(PI / 2)));
    m.part('arm', { label: 'Arm', anchor: [2.12, 1.45, zb + 0.1], ex: [0.24, 0.06, 0] });
    bb = boxAB(A, B, 0.16, 0.16); m.put('arm', 'teal', bb.g, bb.m);
    bb = boxAB(A, [1.84, 2.32, zb], 0.16, 0.12); m.put('arm', 'teal', bb.g, bb.m);
    m.put('arm', 'metal', cyl(0.07, 0.26, 20), X(T(A[0], A[1], zb), RX(PI / 2)));
    m.part('bucket', { label: 'Bucket', anchor: [2.42, 0.55, zb + 0.26], ex: [0.34, -0.1, 0] });
    var bp = [[2.28, 0.92, zb], [2.42, 0.66, zb], [2.4, 0.45, zb], [2.22, 0.36, zb], [2.06, 0.38, zb]];
    for (i = 0; i < bp.length - 1; i++) { bb = boxAB(bp[i], bp[i + 1], 0.48, 0.03); m.put('bucket', 'dark', bb.g, bb.m); }
    [0.24, -0.24].forEach(function (dz) { m.put('bucket', 'dark', box(0.34, 0.5, 0.02), T(2.26, 0.62, zb + dz)); });
    for (i = 0; i < 4; i++) { var tz = zb - 0.18 + i * 0.12; m.put('bucket', 'metal', box(0.1, 0.035, 0.05), X(T(2.0, 0.37, tz), RZ(0.12))); }
    m.put('bucket', 'metal', cyl(0.05, 0.4, 16), X(T(B[0], B[1], zb), RX(PI / 2)));
    function hcyl(part, a, b, rb, mat) {
      var d = S.v.sub(b, a), cut = S.v.add(a, S.v.mulS(d, 0.58));
      var c1 = cylAB(a, cut, rb, 20), c2 = cylAB(cut, b, rb * 0.55, 16);
      m.put(part, mat || 'dark', c1.g, c1.m); m.put(part, 'metal', c2.g, c2.m);
      m.put(part, 'metal', cyl(rb * 0.9, 0.12, 16), X(T(a[0], a[1], a[2]), RX(PI / 2)));
    }
    m.part('cyl', { label: 'Hydraulic cylinders', anchor: [0.95, 1.5, zb + 0.14], ex: [0.06, 0.06, -0.14] });
    hcyl('cyl', [0.74, 0.86, zb], [1.08, 1.68, zb], 0.058);
    hcyl('cyl', [1.26, 2.17, zb], [1.83, 2.33, zb], 0.05);
    m.part('bcyl', { label: 'Bucket cylinder', anchor: [2.06, 1.9, zb + 0.1], ex: [0.12, 0.1, -0.16] });
    if (rev === 'C') hcyl('bcyl', [1.96, 2.24, zb], [2.3, 1.12, zb], 0.062, 'deep');
    else hcyl('bcyl', [1.98, 2.2, zb], [2.27, 1.2, zb], 0.05);
    m.part('hoses', { label: 'Hoses', balloon: false, pick: false, ex: [0.14, 0.12, -0.04] });
    m.put('hoses', 'rubber', pipe([[0.66, 1.18, zb - 0.13], [1.18, 2.12, zb - 0.13], [1.9, 2.16, zb - 0.12], [2.08, 1.6, zb - 0.1], [2.16, 1.25, zb - 0.1]], 0.016), M4.I());
    return m.finish();
  }

  /* ---------- TR-60 compact tractor ---------- */
  function tractor() {
    var m = new S.Model('TR-60 compact tractor');
    m.part('chassis', { label: 'Chassis' });
    m.put('chassis', 'frame', box(1.7, 0.24, 0.46), T(0.05, 0.55, 0));
    m.part('wheels', { label: 'Wheels' });
    [0.6, -0.6].forEach(function (z) {
      m.put('wheels', 'rubber', torus(0.42, 0.16, 48, 16), X(T(-0.55, 0.58, z), RX(PI / 2)));
      m.put('wheels', 'teal', cyl(0.3, 0.26, 36), X(T(-0.55, 0.58, z), RX(PI / 2)));
      m.put('wheels', 'rubber', torus(0.24, 0.1, 40, 12), X(T(0.78, 0.34, z * 0.86), RX(PI / 2)));
      m.put('wheels', 'teal', cyl(0.16, 0.16, 28), X(T(0.78, 0.34, z * 0.86), RX(PI / 2)));
    });
    m.put('wheels', 'metal', cyl(0.04, 1.2, 12), X(T(-0.55, 0.58, 0), RX(PI / 2)));
    m.part('hood', { label: 'Hood and engine' });
    m.put('hood', 'deep', box(0.95, 0.42, 0.48), T(0.55, 0.88, 0));
    m.put('hood', 'deep', cyl(0.24, 0.48, 32, { caps: true }), X(T(1.02, 0.85, 0), RX(PI / 2)));
    m.put('hood', 'dark', box(0.04, 0.3, 0.36), T(1.27, 0.82, 0));
    m.put('hood', 'metal', cyl(0.035, 0.5, 12), T(0.35, 1.3, -0.17));
    m.part('fenders', { label: 'Fenders' });
    [0.6, -0.6].forEach(function (z) { m.put('fenders', 'deep', box(0.95, 0.04, 0.32), T(-0.55, 1.08, z)); m.put('fenders', 'deep', box(0.04, 0.3, 0.32), T(-0.08, 0.94, z)); });
    m.part('seat', { label: 'Seat and controls' });
    m.put('seat', 'rubber', box(0.4, 0.1, 0.42), T(-0.5, 1.12, 0));
    m.put('seat', 'rubber', box(0.08, 0.4, 0.42), X(T(-0.7, 1.32, 0), RZ(0.15)));
    m.put('seat', 'dark', torus(0.15, 0.015, 32, 8), X(T(-0.08, 1.4, 0), RZ(0.9)));
    var c = cylAB([0.05, 1.1, 0], [-0.06, 1.38, 0], 0.02, 10); m.put('seat', 'dark', c.g, c.m);
    m.part('rops', { label: 'Roll-over frame' });
    [0.42, -0.42].forEach(function (z) { var p = cylAB([-0.82, 0.7, z], [-0.82, 2.0, z], 0.035, 14); m.put('rops', 'dark', p.g, p.m); });
    var tb = cylAB([-0.82, 2.0, 0.42], [-0.82, 2.0, -0.42], 0.035, 14); m.put('rops', 'dark', tb.g, tb.m);
    m.part('hitch', { label: 'Three-point hitch' });
    [0.22, -0.22].forEach(function (z) { var a = cylAB([-0.8, 0.5, z], [-1.2, 0.38, z], 0.03, 10); m.put('hitch', 'metal', a.g, a.m); });
    var tl = cylAB([-0.85, 0.85, 0], [-1.18, 0.72, 0], 0.03, 10); m.put('hitch', 'metal', tl.g, tl.m);
    return m.finish();
  }

  /* ---------- SV-4 off-road SUV: packed mesh (SYNV v1) ----------
     Layout: 'SYNV' | u32 json length | json {min, ext, parts:[{id, anchor, ex, geos:[{m, nv, ni, ne, b, p, n, o, i, e}]}]} | blob.
     Positions u16 (quantized to min/ext), normals and outline normals i8, indices and edge pairs u16 or u32. */
  var VEH = null, VEH_FILES = { hi: 4, lo: 3 };
  function parseSynv(buf) {
    var dv = new DataView(buf);
    if (dv.getUint32(0, true) !== 0x564e5953) throw new Error('bad vehicle data');
    var ml = dv.getUint32(4, true), meta = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, ml))), base = 8 + ml;
    var mn = meta.min, ex = meta.ext;
    return meta.parts.map(function (pm) {
      var geos = {};
      pm.geos.forEach(function (g) {
        var q = new Uint16Array(buf, base + g.p, g.nv * 3), n8 = new Int8Array(buf, base + g.n, g.nv * 3), o8 = new Int8Array(buf, base + g.o, g.nv * 3);
        var p = new Float32Array(g.nv * 3), n = new Float32Array(g.nv * 3), o = new Float32Array(g.nv * 3), k;
        for (k = 0; k < g.nv * 3; k++) { var a = k % 3; p[k] = mn[a] + q[k] / 65535 * ex[a]; n[k] = n8[k] / 127; o[k] = o8[k] / 127; }
        var I = g.b === 2 ? new Uint16Array(buf, base + g.i, g.ni) : new Uint32Array(buf, base + g.i, g.ni);
        var E = g.b === 2 ? new Uint16Array(buf, base + g.e, g.ne) : new Uint32Array(buf, base + g.e, g.ne), e = new Float32Array(g.ne * 3);
        for (k = 0; k < g.ne; k++) { var v = E[k] * 3; e[k * 3] = p[v]; e[k * 3 + 1] = p[v + 1]; e[k * 3 + 2] = p[v + 2]; }
        geos[g.m] = { p: p, n: n, o: o, i: I, e: e };
      });
      return { id: pm.id, anchor: pm.anchor, ex: pm.ex, geos: geos };
    });
  }
  function gunzip(u8) {
    if (!G.DecompressionStream || !G.Response || !G.Blob) return Promise.reject(new Error('no gzip'));
    return new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  }
  function b64(s) { var bin = atob(s.replace(/\s+/g, '')), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; }
  function loadVehicle() {
    var inline = G.SYN_VEH_B64;
    if (inline) return gunzip(b64(Array.isArray(inline) ? inline.join('') : inline)).then(parseSynv);
    var root = G.SYN_ASSET_BASE || BASE;
    if (!root || !G.fetch) return Promise.reject(new Error('no vehicle source'));
    var lo = (G.matchMedia && G.matchMedia('(max-width: 767px)').matches) || (navigator.connection && navigator.connection.saveData);
    var tier = lo ? 'lo' : 'hi', urls = [];
    for (var i = 0; i < VEH_FILES[tier]; i++) urls.push(root + 'veh-' + tier + '-' + i + '.txt');
    return Promise.all(urls.map(function (u) { return fetch(u).then(function (r) { if (!r.ok) throw new Error(u); return r.text(); }); }))
      .then(function (parts) { return gunzip(b64(parts.join(''))); }).then(parseSynv);
  }
  function vehicle(rev) {
    var m = new S.Model('SV-4 off-road SUV');
    VEH.forEach(function (vp) {
      var p = m.part(vp.id, { label: vp.id, anchor: vp.anchor.slice(), ex: vp.ex.slice() });
      for (var k in vp.geos) p.geos[k] = vp.geos[k];
    });
    if (rev === 'C') {
      /* revision C: FB-210 winch-ready bumper (winch body, drum and fairlead added in front) */
      var bp = m.map.bumperF, mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
      for (var k in bp.geos) { var a = bp.geos[k].p; for (var i = 0; i < a.length; i += 3) for (var j = 0; j < 3; j++) { if (a[i + j] < mn[j]) mn[j] = a[i + j]; if (a[i + j] > mx[j]) mx[j] = a[i + j]; } }
      var cy = (mn[1] + mx[1]) / 2 + 0.03, fx = mx[0];
      m.put('bumperF', 'deep', box(0.16, 0.15, 0.5), T(fx - 0.02, cy, 0));
      m.put('bumperF', 'metal', cyl(0.06, 0.56, 28), X(T(fx + 0.02, cy, 0), RX(PI / 2)));
      m.put('bumperF', 'metal', box(0.025, 0.07, 0.22), T(fx + 0.075, cy, 0));
      m.put('bumperF', 'deep', box(0.05, 0.05, 0.62), T(fx + 0.04, cy - 0.11, 0));
    }
    return m.finish();
  }

  var cache = {};
  function get(name) {
    if ((name === 'veh' || name === 'vehC') && !VEH) return excavator(name === 'vehC' ? 'C' : 'B');
    if (cache[name]) return cache[name];
    var f = { hpu: function () { return hpu('B'); }, hpuC: function () { return hpu('C'); }, robot: robot, exca: function () { return excavator('B'); }, excaC: function () { return excavator('C'); }, tractor: tractor, veh: function () { return vehicle('B'); }, vehC: function () { return vehicle('C'); } }[name];
    return (cache[name] = f());
  }
  var ready = loadVehicle().then(function (parts) { VEH = parts; return true; }, function (e) { if (G.console) console.warn('[synode] vehicle model not loaded, using fallback:', e && e.message); return false; });
  G.SYNP = { get: get, ready: ready };
})(window);
