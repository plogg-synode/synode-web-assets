/* Extra fictional products for the static renders of the Synode industry and use case pages (v2). Uses window.SYN3D. */
(function (G) {
  'use strict';
  var S = G.SYN3D; if (!S) return;
  var M4 = S.M4, X = S.X, box = S.box, cyl = S.cyl, lathe = S.lathe, torus = S.torus, pipe = S.pipe, cylAB = S.cylAB;
  var T = M4.T, RX = M4.RX, RY = M4.RY, RZ = M4.RZ, PI = Math.PI;
  var MX = { walnut: { c: [0.55, 0.4, 0.28], m: 0, r: 0.6 }, birch: { c: [0.86, 0.79, 0.66], m: 0, r: 0.62 }, cone: { c: [0.16, 0.17, 0.18], m: 0.05, r: 0.7 },
    alu: { c: [0.8, 0.82, 0.83], m: 1, r: 0.28 }, ral: { c: [0.86, 0.87, 0.86], m: 0.05, r: 0.55 }, orange: { c: [0.9, 0.48, 0.16], m: 0, r: 0.45 },
    green: { c: [0.2, 0.6, 0.35], m: 0, r: 0.45 }, gray: { c: [0.55, 0.58, 0.58], m: 0.1, r: 0.5 } };
  for (var k in MX) if (!S.MAT[k]) S.MAT[k] = MX[k];
  function tube(m, part, mat, a, b, r, seg, opt) { var c = cylAB(a, b, r, seg || 16, opt); m.put(part, mat, c.g, c.m); }

  /* ---------- TS-8 tower speaker ---------- */
  function speaker(rev) {
    var m = new S.Model('TS-8 tower speaker'), i;
    var Wd = 0.24, Hh = 1.0, D = 0.32, y0 = 0.06;
    m.part('cabinet', { label: 'Cabinet CB-8', anchor: [-Wd / 2, 0.8, 0], ex: [0, 0, -0.18] });
    m.put('cabinet', 'walnut', box(Wd, Hh, D - 0.02), T(0, y0 + Hh / 2, -0.01));
    m.part('baffle', { label: 'Front baffle FB-8', anchor: [Wd / 2, 0.95, D / 2], ex: [0, 0, 0.1] });
    m.put('baffle', 'graphite', box(Wd, Hh, 0.02), T(0, y0 + Hh / 2, D / 2 - 0.01));
    function driver(part, y, r, mat) {
      var z = D / 2 + 0.002;
      m.put(part, 'dark', cyl(r * 1.15, 0.012, 40), X(T(0, y, z), RX(PI / 2)));
      m.put(part, 'rubber', torus(r * 0.92, r * 0.08, 40, 10), X(T(0, y, z + 0.008), RX(PI / 2)));
      m.put(part, mat, lathe([[0, -0.03], [r * 0.25, -0.02], [r * 0.84, 0.004], [0, 0.004]], 32), X(T(0, y, z + 0.004), RX(PI / 2)));
      m.put(part, 'graphite', S.sphere(r * 0.22, 16), X(T(0, y, z + 0.006)));
    }
    m.part('tweeter', { label: 'Tweeter TW-25', anchor: [0.07, 0.93, D / 2 + 0.02], ex: [0, 0.03, 0.2] });
    m.put('tweeter', 'dark', cyl(0.045, 0.012, 32), X(T(0, 0.93, D / 2 + 0.002), RX(PI / 2)));
    m.put('tweeter', 'alu', S.sphere(0.018, 16), T(0, 0.93, D / 2 + 0.01));
    m.part('mid', { label: 'Midrange MD-13', anchor: [0.09, 0.78, D / 2 + 0.02], ex: [0, 0.02, 0.22] });
    driver('mid', 0.78, 0.065, 'alu');
    m.part('woofers', { label: rev === 'C' ? 'Woofers WF-20 (2)' : 'Woofers WF-18 (2)', anchor: [0.1, 0.45, D / 2 + 0.02], ex: [0, 0, 0.26] });
    var wr = rev === 'C' ? 0.092 : 0.082;
    driver('woofers', 0.56, wr, 'cone'); driver('woofers', 0.34, wr, 'cone');
    m.put('baffle', 'dark', torus(0.03, 0.006, 24, 8), X(T(0, 0.16, D / 2 + 0.002), RX(PI / 2)));
    m.part('crossover', { label: 'Crossover XO-3', anchor: [0, 0.3, 0], ex: [-0.22, 0, 0] });
    m.put('crossover', 'pcb', box(0.006, 0.18, 0.2), T(-0.07, 0.3, -0.02));
    for (i = 0; i < 3; i++) m.put('crossover', 'copper', cyl(0.022, 0.03, 18), X(T(-0.055, 0.25 + i * 0.05, -0.05), RZ(PI / 2)));
    m.put('crossover', 'dark', cyl(0.012, 0.04, 14), X(T(-0.055, 0.32, 0.04), RZ(PI / 2)));
    m.part('plinth', { label: 'Plinth and spikes PL-8', anchor: [Wd / 2 + 0.04, 0.03, D / 2], ex: [0, -0.12, 0] });
    m.put('plinth', 'graphite', box(Wd + 0.08, 0.03, D + 0.06), T(0, y0 - 0.015 + 0.01, 0));
    [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(function (s) { m.put('plinth', 'alu', cyl(0.012, 0.04, 16, { r2: 0.002 }), X(T(s[0] * (Wd / 2 + 0.02), 0.0, s[1] * (D / 2 + 0.01)), RX(PI))); });
    m.part('grille', { label: 'Grille GR-8', balloon: false, pick: false, ex: [0, 0, 0.42] });
    m.part('posts', { label: 'Binding posts BP-2', anchor: [0, 0.2, -D / 2 - 0.02], ex: [0, 0, -0.1] });
    for (i = 0; i < 2; i++) m.put('posts', i ? 'vtail' : 'dark', cyl(0.01, 0.03, 14), X(T(-0.03 + i * 0.06, 0.2, -D / 2 - 0.012), RX(PI / 2)));
    return m.finish();
  }

  /* ---------- EC-600 control cabinet, door open ---------- */
  function cabinet(rev) {
    var m = new S.Model('EC-600 control cabinet'), i;
    var Wd = 0.6, Hh = 0.8, D = 0.25, y0 = 0.08;
    m.part('enclosure', { label: 'Enclosure EN-600', anchor: [-Wd / 2, 0.85, 0], ex: [0, 0, -0.12] });
    m.put('enclosure', 'ral', box(Wd, Hh, 0.015), T(0, y0 + Hh / 2, -D / 2 + 0.0075));
    [-1, 1].forEach(function (s) { m.put('enclosure', 'ral', box(0.015, Hh, D), T(s * (Wd / 2 - 0.0075), y0 + Hh / 2, 0)); });
    m.put('enclosure', 'ral', box(Wd, 0.015, D), T(0, y0 + Hh - 0.0075, 0));
    m.put('enclosure', 'ral', box(Wd, 0.015, D), T(0, y0 + 0.0075, 0));
    m.put('enclosure', 'gray', box(Wd + 0.04, y0, D + 0.04), T(0, y0 / 2, 0));
    for (i = 0; i < 4; i++) m.put('enclosure', 'dark', cyl(0.014, 0.02, 14), T(-0.18 + i * 0.12, y0 + 0.004, 0.02));
    m.part('plate', { label: 'Mounting plate MP-6', balloon: false, ex: [0, 0, -0.05] });
    m.put('plate', 'orange', box(Wd - 0.06, Hh - 0.06, 0.006), T(0, y0 + Hh / 2, -D / 2 + 0.02));
    var zr = -D / 2 + 0.035;
    m.part('ducts', { label: 'Cable ducts CD-40', anchor: [0, 0.62, zr + 0.03], ex: [0, 0, 0.04] });
    [0.24, 0.48, 0.72].forEach(function (y) { var g = box(Wd - 0.1, 0.04, 0.04); for (var j = 0; j < 18; j++) { var x = -0.24 + j * 0.028; g.edge([x, 0.02, 0.0201], [x, 0.008, 0.0201]); } m.put('ducts', 'gray', g, T(0, y0 + y, zr + 0.02)); });
    m.part('breakers', { label: rev === 'C' ? 'Circuit breakers CB-16 (8)' : 'Circuit breakers CB-16 (6)', anchor: [-0.12, 0.72, zr + 0.08], ex: [0, 0.02, 0.12] });
    var nb = rev === 'C' ? 8 : 6;
    for (i = 0; i < nb; i++) { m.put('breakers', 'white', box(0.018, 0.08, 0.065), T(-0.24 + i * 0.02, y0 + 0.6, zr + 0.035)); m.put('breakers', 'dark', box(0.006, 0.02, 0.01), T(-0.24 + i * 0.02, y0 + 0.62, zr + 0.071)); }
    m.part('plc', { label: 'PLC and I/O PL-200', anchor: [0.14, 0.72, zr + 0.09], ex: [0.04, 0.02, 0.16] });
    m.put('plc', 'graphite', box(0.12, 0.1, 0.07), T(0.12, y0 + 0.6, zr + 0.037));
    for (i = 0; i < 3; i++) m.put('plc', 'gray', box(0.025, 0.1, 0.065), T(0.2 + i * 0.027, y0 + 0.6, zr + 0.035));
    m.put('plc', 'green', box(0.03, 0.01, 0.002), T(0.09, y0 + 0.63, zr + 0.073));
    m.part('terminals', { label: 'Terminal blocks TB-4', anchor: [0, 0.36, zr + 0.07], ex: [0, -0.02, 0.1] });
    for (i = 0; i < 26; i++) m.put('terminals', i % 5 === 4 ? 'teal' : 'gray', box(0.0062, 0.06, 0.05), T(-0.2 + i * 0.0064 * 2.2, y0 + 0.36, zr + 0.028));
    m.part('psu', { label: 'Power supply PS-24', anchor: [0.17, 0.42, zr + 0.08], ex: [0.06, 0, 0.12] });
    m.put('psu', 'alu', box(0.1, 0.12, 0.07), T(0.17, y0 + 0.36, zr + 0.037));
    m.part('door', { label: 'Door and HMI screen HM-7', anchor: [Wd / 2 + 0.25, 0.75, D / 2 + 0.3], ex: [0.15, 0, 0.15] });
    var hx = Wd / 2, hz = D / 2, ang = 1.95;
    var door = X(T(hx, 0, hz), RY(ang), T(-Wd / 2, 0, 0.008));
    m.put('door', 'ral', box(Wd, Hh, 0.016), X(door, T(0, y0 + Hh / 2, 0)));
    m.put('door', 'screen', box(0.2, 0.13, 0.01), X(door, T(0, y0 + Hh * 0.68, 0.012)));
    m.put('door', 'dark', box(0.22, 0.15, 0.006), X(door, T(0, y0 + Hh * 0.68, 0.009)));
    m.put('door', 'vtail', cyl(0.022, 0.02, 20), X(door, T(-0.12, y0 + Hh * 0.45, 0.012), RX(PI / 2)));
    m.put('door', 'green', cyl(0.016, 0.02, 16), X(door, T(0.0, y0 + Hh * 0.45, 0.012), RX(PI / 2)));
    m.put('door', 'gray', box(0.12, 0.12, 0.02), X(door, T(0.1, y0 + Hh * 0.2, 0.015)));
    return m.finish();
  }

  /* ---------- FD-6 flat-pack dresser, one drawer open ---------- */
  function dresser(rev) {
    var m = new S.Model('FD-6 dresser'), i, j;
    var Wd = 1.2, Hh = 0.82, D = 0.45, t = 0.018, y0 = 0.07;
    m.part('carcass', { label: 'Side panels SP-6', anchor: [-Wd / 2, 0.6, D / 2], ex: [0, 0, 0] });
    [-1, 1].forEach(function (s) { m.put('carcass', 'birch', box(t, Hh, D), T(s * (Wd / 2 - t / 2), y0 + Hh / 2, 0)); });
    m.put('carcass', 'birch', box(Wd - 2 * t, t, D), T(0, y0 + t / 2, 0));
    m.put('carcass', 'birch', box(t, Hh - t, D), T(0, y0 + Hh / 2, 0));
    m.part('top', { label: 'Top panel TP-6', anchor: [0.3, y0 + Hh + 0.02, 0.1], ex: [0, 0.22, 0] });
    m.put('top', 'birch', box(Wd + 0.02, 0.026, D + 0.02), T(0, y0 + Hh + 0.013, 0));
    m.part('back', { label: 'Back panel BK-6', balloon: false, ex: [0, 0, -0.18] });
    m.put('back', 'white', box(Wd - 0.01, Hh - 0.01, 0.004), T(0, y0 + Hh / 2, -D / 2 + 0.002));
    m.part('base', { label: 'Plinth and feet PF-6', anchor: [Wd / 2, 0.03, D / 2], ex: [0, -0.1, 0] });
    m.put('base', 'walnut', box(Wd - 0.04, y0, D - 0.06), T(0, y0 / 2, -0.01));
    m.part('drawers', { label: 'Drawer fronts DF-6', anchor: [-0.3, 0.55, D / 2 + 0.02], ex: [0, 0, 0.16] });
    m.part('open', { label: 'Drawer box DB-6', anchor: [0.3, 0.3, D / 2 + 0.3], ex: [0, 0, 0.2] });
    m.part('slides', { label: rev === 'C' ? 'Soft-close slides SL-450' : 'Drawer slides SL-400', anchor: [Wd / 2 - 0.03, 0.2, D / 2 + 0.15], ex: [0.1, 0, 0.1] });
    m.part('knobs', { label: 'Knobs KN-2', anchor: [-0.3, 0.41, D / 2 + 0.05], ex: [0, 0, 0.26] });
    var rowH = (Hh - 2 * t) / 3;
    for (j = 0; j < 3; j++) for (i = 0; i < 2; i++) {
      var cx = (i ? 1 : -1) * (Wd / 4 - t / 4), cy = y0 + t + rowH * (j + 0.5), pull = (j === 0 && i === 1) ? 0.3 : 0;
      var part = pull ? 'open' : 'drawers';
      m.put(part, 'white', box(Wd / 2 - t * 1.6, rowH - 0.01, 0.018), T(cx, cy, D / 2 + 0.009 + pull));
      m.put('knobs', 'walnut', cyl(0.016, 0.025, 16), X(T(cx, cy, D / 2 + 0.03 + pull), RX(PI / 2)));
      if (pull) {
        m.put('open', 'birch', box(Wd / 2 - 0.07, rowH - 0.06, 0.012), T(cx, cy - 0.005, D / 2 - 0.39 + pull));
        [-1, 1].forEach(function (s) { m.put('open', 'birch', box(0.012, rowH - 0.06, 0.38), T(cx + s * (Wd / 4 - 0.04), cy - 0.005, D / 2 - 0.2 + pull)); });
        m.put('open', 'white', box(Wd / 2 - 0.07, 0.006, 0.38), T(cx, cy - rowH / 2 + 0.03, D / 2 - 0.2 + pull));
        [-1, 1].forEach(function (s) { m.put('slides', rev === 'C' ? 'deep' : 'steel', box(0.01, 0.035, 0.42), T(cx + s * (Wd / 4 - 0.027), cy - 0.01, D / 2 - 0.2 + pull * 0.5)); });
      }
    }
    return m.finish();
  }

  /* ---------- TR-60 compact tractor (from the homepage bundle) ---------- */
  function tractor() {
    var m = new S.Model('TR-60 compact tractor');
    m.part('chassis', { label: 'Chassis CH-60' });
    m.put('chassis', 'frame', box(1.7, 0.24, 0.46), T(0.05, 0.55, 0));
    m.part('wheels', { label: 'Wheels WH-60' });
    [0.6, -0.6].forEach(function (z) {
      m.put('wheels', 'rubber', torus(0.42, 0.16, 48, 16), X(T(-0.55, 0.58, z), RX(PI / 2)));
      m.put('wheels', 'teal', cyl(0.3, 0.26, 36), X(T(-0.55, 0.58, z), RX(PI / 2)));
      m.put('wheels', 'rubber', torus(0.24, 0.1, 40, 12), X(T(0.78, 0.34, z * 0.86), RX(PI / 2)));
      m.put('wheels', 'teal', cyl(0.16, 0.16, 28), X(T(0.78, 0.34, z * 0.86), RX(PI / 2)));
    });
    m.put('wheels', 'metal', cyl(0.04, 1.2, 12), X(T(-0.55, 0.58, 0), RX(PI / 2)));
    m.part('hood', { label: 'Hood and engine EN-60' });
    m.put('hood', 'deep', box(0.95, 0.42, 0.48), T(0.55, 0.88, 0));
    m.put('hood', 'deep', cyl(0.24, 0.48, 32, { caps: true }), X(T(1.02, 0.85, 0), RX(PI / 2)));
    m.put('hood', 'dark', box(0.04, 0.3, 0.36), T(1.27, 0.82, 0));
    m.put('hood', 'metal', cyl(0.035, 0.5, 12), T(0.35, 1.3, -0.17));
    m.part('fenders', { label: 'Fenders FD-60' });
    [0.6, -0.6].forEach(function (z) { m.put('fenders', 'deep', box(0.95, 0.04, 0.32), T(-0.55, 1.08, z)); m.put('fenders', 'deep', box(0.04, 0.3, 0.32), T(-0.08, 0.94, z)); });
    m.part('seat', { label: 'Seat and controls SC-60' });
    m.put('seat', 'rubber', box(0.4, 0.1, 0.42), T(-0.5, 1.12, 0));
    m.put('seat', 'rubber', box(0.08, 0.4, 0.42), X(T(-0.7, 1.32, 0), RZ(0.15)));
    m.put('seat', 'dark', torus(0.15, 0.015, 32, 8), X(T(-0.08, 1.4, 0), RZ(0.9)));
    tube(m, 'seat', 'dark', [0.05, 1.1, 0], [-0.06, 1.38, 0], 0.02, 10);
    m.part('rops', { label: 'Roll-over frame RF-60' });
    [0.42, -0.42].forEach(function (z) { tube(m, 'rops', 'dark', [-0.82, 0.7, z], [-0.82, 2.0, z], 0.035, 14); });
    tube(m, 'rops', 'dark', [-0.82, 2.0, 0.42], [-0.82, 2.0, -0.42], 0.035, 14);
    m.part('hitch', { label: 'Three-point hitch HT-60' });
    [0.22, -0.22].forEach(function (z) { tube(m, 'hitch', 'metal', [-0.8, 0.5, z], [-1.2, 0.38, z], 0.03, 10); });
    tube(m, 'hitch', 'metal', [-0.85, 0.85, 0], [-1.18, 0.72, 0], 0.03, 10);
    return m.finish();
  }

  var B = { speaker: function () { return speaker('B'); }, speakerC: function () { return speaker('C'); }, cabinet: function () { return cabinet('B'); }, cabinetC: function () { return cabinet('C'); },
    dresser: function () { return dresser('B'); }, dresserC: function () { return dresser('C'); }, tractor: tractor };
  var cache = {};
  G.SYNP2 = { get: function (n) { return B[n] ? (cache[n] || (cache[n] = B[n]())) : null; }, names: Object.keys(B) };
})(window);
