/* Products for the Synode homepage: packed meshes (SV-4 vehicle hero + industry models) plus procedural fallbacks */
(function (G) {
  'use strict';
  var S = G.SYN3D, M4 = S.M4, X = S.X, box = S.box, cyl = S.cyl, lathe = S.lathe, torus = S.torus, pipe = S.pipe, cylAB = S.cylAB;
  var T = M4.T, RX = M4.RX, RY = M4.RY, RZ = M4.RZ, PI = Math.PI;
  var CS = document.currentScript, BASE = CS && CS.src ? CS.src.replace(/[^\/?#]*([?#].*)?$/, '') : '';
  function put(m, part, mat, o) { m.put(part, mat, o.g, o.m); }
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

  /* ---------- UT-4 utility vehicle: packed mesh (SYNV v1), engine EN-450 as an inner layer ----------
     Layout: 'SYNV' | u32 json length | json {min, ext, parts:[{id, anchor, ex, geos:[{m, nv, ni, ne, b, p, n, o, i, e}]}]} | blob.
     Positions u16 (quantized to min/ext), normals and outline normals i8, indices and edge pairs u16 or u32. */
  var VEH = null, VEH_FILES = { hi: 4, lo: 3 };
  function parseSynv(buf) {
    var dv = new DataView(buf);
    if (dv.getUint32(0, true) !== 0x564e5953) throw new Error('bad vehicle data');
    var ml = dv.getUint32(4, true), meta = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, ml))), base = 8 + ml;
    var mn = meta.min, ex = meta.ext;
    if (meta.mats) for (var mk in meta.mats) S.MAT[mk] = meta.mats[mk];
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
    var lo = (G.matchMedia && G.matchMedia('(max-width: 767px)').matches) || (navigator.connection && navigator.connection.saveData);
    var tier = lo ? 'lo' : 'hi';
    return fetchParts('veh-' + tier, VEH_FILES[tier]);
  }
  function fetchParts(prefix, n) {
    var root = G.SYN_ASSET_BASE || BASE, urls = [];
    if (!root || !G.fetch) return Promise.reject(new Error('no asset source'));
    for (var i = 0; i < n; i++) urls.push(root + prefix + '-' + i + '.txt');
    return Promise.all(urls.map(function (u) { return fetch(u).then(function (r) { if (!r.ok) throw new Error(u); return r.text(); }); }))
      .then(function (parts) { return gunzip(b64(parts.join(''))); }).then(parseSynv);
  }
  function vehicle(rev) {
    var m = new S.Model('UT-4 utility vehicle');
    VEH.forEach(function (vp) {
      var p = m.part(vp.id, { label: vp.id, anchor: vp.anchor.slice(), ex: vp.ex.slice() });
      for (var k in vp.geos) p.geos[k] = vp.geos[k];
    });
    if (rev === 'C') {
      /* revision C: FB-210 winch-ready bumper (winch body, drum and fairlead added in front of the bumper) */
      var bp = m.map.front, mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
      for (var k in bp.geos) { var a = bp.geos[k].p; for (var i = 0; i < a.length; i += 3) for (var j = 0; j < 3; j++) { if (a[i + j] < mn[j]) mn[j] = a[i + j]; if (a[i + j] > mx[j]) mx[j] = a[i + j]; } }
      var cy = mn[1] + 0.21, fx = mx[0];
      m.put('front', 'deep', box(0.13, 0.12, 0.38), T(fx + 0.03, cy, 0));
      m.put('front', 'metal', cyl(0.045, 0.42, 24), X(T(fx + 0.07, cy, 0), RX(PI / 2)));
      m.put('front', 'metal', box(0.022, 0.06, 0.18), T(fx + 0.115, cy, 0));
      m.put('front', 'deep', box(0.04, 0.04, 0.5), T(fx + 0.06, cy - 0.085, 0));
    }
    return m.finish();
  }

  var cache = {};
  function get(name) {
    if ((name === 'veh' || name === 'vehC') && !VEH) return excavator(name === 'vehC' ? 'C' : 'B');
    if (cache[name]) return cache[name];
    var f = { exca: function () { return excavator('B'); }, excaC: function () { return excavator('C'); }, tractor: tractor, veh: function () { return vehicle('B'); }, vehC: function () { return vehicle('C'); } }[name];
    return (cache[name] = f());
  }
  var ready = loadVehicle().then(function (parts) { VEH = parts; return true; }, function (e) { if (G.console) console.warn('[synode] vehicle model not loaded, using fallback:', e && e.message); return false; });
  /* pre-rendered images (WebP, stored as base64 text next to the bundle so they can live on the same CDN) */
  var IMG = {};
  function image(name) {
    if (IMG[name]) return IMG[name];
    var inline = G.SYN_IMG && G.SYN_IMG[name], root = G.SYN_ASSET_BASE || BASE;
    return (IMG[name] = inline ? Promise.resolve(inline) : !root || !G.fetch ? Promise.reject(new Error('no asset source')) :
      fetch(root + name + '.txt').then(function (r) { if (!r.ok) throw new Error(name); return r.text(); }).then(function (t) { return 'data:image/webp;base64,' + t.trim(); }));
  }
  G.SYNP = { get: get, ready: ready, image: image };
})(window);
