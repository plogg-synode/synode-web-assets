/* Synode homepage bundle v5 (UT-4 utility vehicle, EN-450 engine layer) */
/* Synode 3D: dependency-free WebGL viewer for industrial products (procedural or packed meshes).
   Technical-illustration look: light solids, hairline crease edges, silhouette outlines, floor grid. */
(function (G) {
  'use strict';

  /* ---------- math ---------- */
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function mulS(a, s) { return [a[0] * s, a[1] * s, a[2] * s]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function len(a) { return Math.sqrt(dot(a, a)); }
  function norm(a) { var l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  var M4 = {
    I: function () { return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; },
    mul: function (a, b) {
      var o = new Array(16), c, r, k, s;
      for (c = 0; c < 4; c++) for (r = 0; r < 4; r++) { s = 0; for (k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; }
      return o;
    },
    T: function (x, y, z) { return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]; },
    S: function (x, y, z) { return [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1]; },
    RX: function (a) { var c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; },
    RY: function (a) { var c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; },
    RZ: function (a) { var c = Math.cos(a), s = Math.sin(a); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; },
    persp: function (fov, asp, n, f) { var t = 1 / Math.tan(fov / 2), nf = 1 / (n - f); return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) * nf, -1, 0, 0, 2 * f * n * nf, 0]; },
    look: function (e, c, u) {
      var z = norm(sub(e, c)), x = norm(cross(u, z)), y = cross(z, x);
      return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1];
    },
    ap: function (m, p) { return [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]]; },
    apD: function (m, p) { return [m[0] * p[0] + m[4] * p[1] + m[8] * p[2], m[1] * p[0] + m[5] * p[1] + m[9] * p[2], m[2] * p[0] + m[6] * p[1] + m[10] * p[2]]; },
    apH: function (m, p) { var x = p[0], y = p[1], z = p[2]; return [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14], m[3] * x + m[7] * y + m[11] * z + m[15]]; }
  };
  function X() { var m = M4.I(); for (var i = 0; i < arguments.length; i++) m = M4.mul(m, arguments[i]); return m; }
  /* rotation that maps +Y onto dir */
  function alignY(dir) {
    var y = norm(dir), h = Math.abs(y[1]) < 0.95 ? [0, 1, 0] : [1, 0, 0];
    var x = norm(cross(h, y)), z = cross(x, y);
    return [x[0], x[1], x[2], 0, y[0], y[1], y[2], 0, z[0], z[1], z[2], 0, 0, 0, 0, 1];
  }

  /* ---------- geometry ---------- */
  function Geo() { this.p = []; this.n = []; this.o = []; this.i = []; this.e = []; }
  Geo.prototype.v = function (p, n, o) {
    this.p.push(p[0], p[1], p[2]); this.n.push(n[0], n[1], n[2]);
    var q = o || n; this.o.push(q[0], q[1], q[2]); return this.p.length / 3 - 1;
  };
  Geo.prototype.tri = function (a, b, c) { this.i.push(a, b, c); };
  Geo.prototype.quad = function (a, b, c, d) { this.i.push(a, b, c, a, c, d); };
  Geo.prototype.edge = function (p, q) { this.e.push(p[0], p[1], p[2], q[0], q[1], q[2]); };
  Geo.prototype.add = function (g, m) {
    m = m || M4.I();
    var base = this.p.length / 3, k, P, N, O;
    for (k = 0; k < g.p.length; k += 3) {
      P = M4.ap(m, [g.p[k], g.p[k + 1], g.p[k + 2]]);
      N = norm(M4.apD(m, [g.n[k], g.n[k + 1], g.n[k + 2]]));
      O = norm(M4.apD(m, [g.o[k], g.o[k + 1], g.o[k + 2]]));
      this.p.push(P[0], P[1], P[2]); this.n.push(N[0], N[1], N[2]); this.o.push(O[0], O[1], O[2]);
    }
    for (k = 0; k < g.i.length; k++) this.i.push(g.i[k] + base);
    for (k = 0; k < g.e.length; k += 3) { P = M4.ap(m, [g.e[k], g.e[k + 1], g.e[k + 2]]); this.e.push(P[0], P[1], P[2]); }
    return this;
  };
  function ringEdge(g, r, y, s) {
    for (var k = 0; k < s; k++) {
      var a = k / s * 2 * Math.PI, b = (k + 1) / s * 2 * Math.PI;
      g.edge([Math.cos(a) * r, y, Math.sin(a) * r], [Math.cos(b) * r, y, Math.sin(b) * r]);
    }
  }
  function box(w, h, d) {
    var g = new Geo(), x = w / 2, y = h / 2, z = d / 2;
    var F = [
      [[1, 0, 0], [[x, -y, -z], [x, y, -z], [x, y, z], [x, -y, z]]],
      [[-1, 0, 0], [[-x, -y, z], [-x, y, z], [-x, y, -z], [-x, -y, -z]]],
      [[0, 1, 0], [[-x, y, -z], [-x, y, z], [x, y, z], [x, y, -z]]],
      [[0, -1, 0], [[-x, -y, z], [-x, -y, -z], [x, -y, -z], [x, -y, z]]],
      [[0, 0, 1], [[-x, -y, z], [x, -y, z], [x, y, z], [-x, y, z]]],
      [[0, 0, -1], [[x, -y, -z], [-x, -y, -z], [-x, y, -z], [x, y, -z]]]
    ];
    F.forEach(function (f) {
      var id = f[1].map(function (p) { return g.v(p, f[0], norm([Math.sign(p[0]), Math.sign(p[1]), Math.sign(p[2])])); });
      g.quad(id[0], id[1], id[2], id[3]);
    });
    var c = [[-x, -y, -z], [x, -y, -z], [x, y, -z], [-x, y, -z], [-x, -y, z], [x, -y, z], [x, y, z], [-x, y, z]];
    [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]].forEach(function (e) { g.edge(c[e[0]], c[e[1]]); });
    return g;
  }
  /* cylinder / cone along Y, centred; opt: r2, seg, caps (default true), edges (default true) */
  function cyl(r, h, seg, opt) {
    opt = opt || {};
    var s = seg || 32, r2 = opt.r2 != null ? opt.r2 : r, g = new Geo(), y0 = -h / 2, y1 = h / 2, slope = (r - r2) / h, k, a, c, sn, R0 = [], R1 = [];
    for (k = 0; k <= s; k++) {
      a = k / s * 2 * Math.PI; c = Math.cos(a); sn = Math.sin(a);
      var nn = norm([c, slope, sn]);
      R0.push(g.v([c * r, y0, sn * r], nn, norm([c, -0.35, sn])));
      R1.push(g.v([c * r2, y1, sn * r2], nn, norm([c, 0.35, sn])));
    }
    for (k = 0; k < s; k++) g.quad(R0[k], R1[k], R1[k + 1], R0[k + 1]);
    if (opt.caps !== false) {
      var ct = g.v([0, y1, 0], [0, 1, 0], [0, 1, 0]), cb = g.v([0, y0, 0], [0, -1, 0], [0, -1, 0]), T = [], B = [];
      for (k = 0; k <= s; k++) {
        a = k / s * 2 * Math.PI; c = Math.cos(a); sn = Math.sin(a);
        T.push(g.v([c * r2, y1, sn * r2], [0, 1, 0], norm([c, 0.35, sn])));
        B.push(g.v([c * r, y0, sn * r], [0, -1, 0], norm([c, -0.35, sn])));
      }
      for (k = 0; k < s; k++) { g.tri(ct, T[k + 1], T[k]); g.tri(cb, B[k], B[k + 1]); }
    }
    if (opt.edges !== false) { ringEdge(g, r, y0, s); ringEdge(g, r2, y1, s); }
    return g;
  }
  /* surface of revolution around Y. pr = [[r,y],...] from axis bottom, outward, up, back to axis top */
  function lathe(pr, seg) {
    var s = seg || 40, g = new Geo(), n = pr.length, sn = [], i, k;
    function n2(v) { var l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; }
    for (i = 0; i < n - 1; i++) { var dr = pr[i + 1][0] - pr[i][0], dy = pr[i + 1][1] - pr[i][1]; sn.push(n2([dy, -dr])); }
    var ymin = pr[0][1], ymax = pr[n - 1][1], mid = (ymin + ymax) / 2, H = (ymax - ymin) || 1;
    for (i = 0; i < n - 1; i++) {
      var A = pr[i], B = pr[i + 1], na = sn[i], nb = sn[i];
      var smA = i > 0 && (sn[i - 1][0] * sn[i][0] + sn[i - 1][1] * sn[i][1]) > 0.82;
      var smB = i < n - 2 && (sn[i][0] * sn[i + 1][0] + sn[i][1] * sn[i + 1][1]) > 0.82;
      if (smA) na = n2([sn[i - 1][0] + sn[i][0], sn[i - 1][1] + sn[i][1]]);
      if (smB) nb = n2([sn[i][0] + sn[i + 1][0], sn[i][1] + sn[i + 1][1]]);
      var r0 = [], r1 = [];
      for (k = 0; k <= s; k++) {
        var t = k / s * 2 * Math.PI, c = Math.cos(t), si = Math.sin(t);
        r0.push(g.v([c * A[0], A[1], si * A[0]], [c * na[0], na[1], si * na[0]], norm([c, (A[1] - mid) / H, si])));
        r1.push(g.v([c * B[0], B[1], si * B[0]], [c * nb[0], nb[1], si * nb[0]], norm([c, (B[1] - mid) / H, si])));
      }
      for (k = 0; k < s; k++) g.quad(r0[k], r1[k], r1[k + 1], r0[k + 1]);
      if (i > 0 && !smA && A[0] > 1e-4) ringEdge(g, A[0], A[1], s);
    }
    return g;
  }
  /* torus around Y; u0..u1 sweep (radians) for bends */
  function torus(R, r, su, sv, u0, u1) {
    var g = new Geo(), U = su || 40, V = sv || 14, a0 = u0 || 0, a1 = u1 == null ? Math.PI * 2 : u1, rows = [], i, j;
    for (i = 0; i <= U; i++) {
      var u = a0 + (a1 - a0) * i / U, cu = Math.cos(u), su2 = Math.sin(u), row = [];
      for (j = 0; j <= V; j++) {
        var v = j / V * 2 * Math.PI, cv = Math.cos(v), sv2 = Math.sin(v);
        var nn = [cv * cu, sv2, cv * su2];
        row.push(g.v([(R + r * cv) * cu, r * sv2, (R + r * cv) * su2], nn, nn));
      }
      rows.push(row);
    }
    for (i = 0; i < U; i++) for (j = 0; j < V; j++) g.quad(rows[i][j], rows[i][j + 1], rows[i + 1][j + 1], rows[i + 1][j]);
    return g;
  }
  function sphere(r, s) {
    var pr = [], k, n = 10;
    for (k = 0; k <= n; k++) { var a = -Math.PI / 2 + Math.PI * k / n; pr.push([Math.cos(a) * r, Math.sin(a) * r]); }
    pr[0][0] = 0; pr[n][0] = 0;
    var g = lathe(pr, s || 24); g.e = []; return g;
  }
  /* pipe through points with rounded joints */
  function pipe(pts, r, seg) {
    var g = new Geo(), s = seg || 16;
    for (var i = 0; i < pts.length - 1; i++) {
      var a = pts[i], b = pts[i + 1], d = sub(b, a), L = len(d);
      if (L < 1e-5) continue;
      g.add(cyl(r, L, s, { caps: false, edges: false }), X(M4.T((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), alignY(d)));
      if (i > 0) g.add(sphere(r, s), M4.T(a[0], a[1], a[2]));
    }
    return g;
  }
  /* cylinder placed between two points */
  function cylAB(a, b, r, seg, opt) {
    var d = sub(b, a);
    return { g: cyl(r, len(d), seg, opt), m: X(M4.T((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), alignY(d)) };
  }

  /* ---------- materials ---------- */
  var MAT = {
    paint: { c: [0.905, 0.918, 0.912], m: 0, r: 0.55 },
    paint2: { c: [0.835, 0.852, 0.846], m: 0, r: 0.6 },
    frame: { c: [0.33, 0.385, 0.378], m: 0.1, r: 0.6 },
    dark: { c: [0.2, 0.235, 0.232], m: 0.12, r: 0.5 },
    metal: { c: [0.72, 0.75, 0.745], m: 1, r: 0.32 },
    teal: { c: [0.31, 0.45, 0.43], m: 0.05, r: 0.45 },
    deep: { c: [0.1, 0.29, 0.268], m: 0.05, r: 0.4 },
    brass: { c: [0.7, 0.57, 0.36], m: 1, r: 0.35 },
    glass: { c: [0.66, 0.76, 0.78], m: 0.35, r: 0.06 },
    rubber: { c: [0.15, 0.16, 0.16], m: 0, r: 0.85 },
    white: { c: [0.965, 0.968, 0.96], m: 0, r: 0.5 },
    screen: { c: [0.08, 0.14, 0.15], m: 0.3, r: 0.12 },
    slate: { c: [0.46, 0.55, 0.6], m: 0, r: 0.55 },
    floor: { c: [0.95, 0.957, 0.952], m: 0, r: 0.9 },
    /* packed vehicle: paint is Synode teal #0E7F6E; a < 1 draws in the transparent pass */
    vpaint: { c: [0.055, 0.498, 0.431], m: 0.35, r: 0.3 },
    vblack: { c: [0.14, 0.15, 0.15], m: 0.15, r: 0.45 },
    vgloss: { c: [0.08, 0.09, 0.09], m: 0.3, r: 0.2 },
    vrubber: { c: [0.12, 0.125, 0.125], m: 0, r: 0.85 },
    vtire: { c: [0.13, 0.135, 0.135], m: 0, r: 0.9 },
    vmetal: { c: [0.62, 0.65, 0.645], m: 1, r: 0.35 },
    vrim: { c: [0.58, 0.61, 0.605], m: 0.9, r: 0.3 },
    vdark: { c: [0.26, 0.28, 0.28], m: 0.3, r: 0.5 },
    vchrome: { c: [0.85, 0.87, 0.87], m: 1, r: 0.15 },
    vglass: { c: [0.2, 0.27, 0.29], m: 0.3, r: 0.05, a: 0.38 },
    vlens: { c: [0.85, 0.88, 0.9], m: 0.2, r: 0.05, a: 0.32 },
    vtail: { c: [0.4, 0.17, 0.17], m: 0.1, r: 0.3 },
    vamber: { c: [0.8, 0.55, 0.2], m: 0, r: 0.4 },
    vint: { c: [0.17, 0.18, 0.18], m: 0, r: 0.7 },
    vlight: { c: [0.75, 0.77, 0.76], m: 0, r: 0.5 }
  };

  /* Model builder: parts with merged geometry per material */
  function Model(name) { this.name = name; this.parts = []; this.map = {}; }
  Model.prototype.part = function (id, o) {
    var p = { id: id, label: (o && o.label) || id, geos: {}, anchor: o && o.anchor, ex: (o && o.ex) || [0, 0, 0], pick: !(o && o.pick === false), balloon: !(o && o.balloon === false) };
    this.parts.push(p); this.map[id] = p; return p;
  };
  Model.prototype.put = function (partId, mat, g, m) {
    var p = this.map[partId]; if (!p.geos[mat]) p.geos[mat] = new Geo();
    p.geos[mat].add(g, m || M4.I()); return this;
  };
  Model.prototype.bounds = function () {
    var mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    this.parts.forEach(function (p) { for (var k in p.geos) { var a = p.geos[k].p; for (var i = 0; i < a.length; i += 3) for (var j = 0; j < 3; j++) { if (a[i + j] < mn[j]) mn[j] = a[i + j]; if (a[i + j] > mx[j]) mx[j] = a[i + j]; } } });
    return { min: mn, max: mx, center: mulS(add(mn, mx), 0.5), radius: len(sub(mx, mn)) / 2 };
  };
  Model.prototype.finish = function () {
    var b = this.bounds(); this.b = b;
    this.parts.forEach(function (p) {
      var mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
      for (var k in p.geos) { var a = p.geos[k].p; for (var i = 0; i < a.length; i += 3) for (var j = 0; j < 3; j++) { if (a[i + j] < mn[j]) mn[j] = a[i + j]; if (a[i + j] > mx[j]) mx[j] = a[i + j]; } }
      p.center = mulS(add(mn, mx), 0.5); p.min = mn; p.max = mx;
      if (!p.anchor) p.anchor = p.center;
      if (!p.ex || (p.ex[0] === 0 && p.ex[1] === 0 && p.ex[2] === 0)) {
        var d = sub(p.center, b.center); d[1] *= 0.6; p.ex = mulS(norm(d), b.radius * 0.28);
      }
    });
    return this;
  };

  /* ---------- shaders ---------- */
  var VS = 'attribute vec3 aP;attribute vec3 aN;uniform mat4 uM;uniform mat4 uVP;varying vec3 vN;varying vec3 vW;' +
    'void main(){vec4 w=uM*vec4(aP,1.);vW=w.xyz;vN=mat3(uM[0].xyz,uM[1].xyz,uM[2].xyz)*aN;gl_Position=uVP*w;}';
  var FS = 'precision highp float;uniform vec3 uC;uniform float uMet;uniform float uRo;uniform vec3 uEye;uniform vec3 uTint;uniform float uTA;uniform float uFlat;uniform float uA;' +
    'varying vec3 vN;varying vec3 vW;' +
    'void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;vec3 v=normalize(uEye-vW);' +
    'vec3 L1=normalize(vec3(-.45,.85,.55));vec3 L2=normalize(vec3(.75,.35,-.35));vec3 L3=normalize(vec3(.2,.25,1.));' +
    'vec3 b=mix(uC,uTint,uTA);float hemi=.5+.5*n.y;vec3 amb=mix(vec3(.74,.75,.74),vec3(1.),hemi)*.5;' +
    'float d1=max(dot(n,L1),0.),d2=max(dot(n,L2),0.),d3=max(dot(n,L3),0.);' +
    'vec3 dif=b*(amb+d1*.5+d2*.16+d3*.14)*(1.-uMet*.4);vec3 h=normalize(L1+v);' +
    'float sp=pow(max(dot(n,h),0.),mix(90.,14.,uRo));vec3 sc=mix(vec3(1.),b,uMet);' +
    'float fr=pow(1.-max(dot(n,v),0.),3.);vec3 r=reflect(-v,n);' +
    'vec3 col=dif+sc*sp*mix(.22,.55,uMet)+vec3(1.)*fr*.1+uMet*b*.28*smoothstep(-.1,.9,r.y);' +
    'col=mix(col,vec3(1.),uFlat);gl_FragColor=vec4(col,uA);}';
  var VL = 'attribute vec3 aP;uniform mat4 uM;uniform mat4 uVP;void main(){gl_Position=uVP*uM*vec4(aP,1.);gl_Position.z-=.0006*gl_Position.w;}';
  var FL = 'precision mediump float;uniform vec4 uC;void main(){gl_FragColor=uC;}';
  var VO = 'attribute vec3 aP;attribute vec3 aO;uniform mat4 uM;uniform mat4 uVP;uniform vec2 uRes;uniform float uW;' +
    'void main(){vec4 c=uVP*uM*vec4(aP,1.);vec4 d=uVP*uM*vec4(aP+aO*.02,1.);vec2 s=d.xy/d.w-c.xy/c.w;float l=length(s);' +
    'vec2 o=l>1e-6?s/l:vec2(0.);c.xy+=o*uW*2./uRes*c.w;gl_Position=c;}';
  var VG = 'attribute vec3 aP;uniform mat4 uVP;uniform vec3 uCen;uniform float uR;varying float vF;' +
    'void main(){vF=1.-smoothstep(uR*.35,uR,length(aP.xz-uCen.xz));gl_Position=uVP*vec4(aP,1.);}';
  var FG = 'precision mediump float;uniform vec4 uC;varying float vF;void main(){gl_FragColor=vec4(uC.rgb,uC.a*vF);}';
  var VSH = 'attribute vec3 aP;uniform mat4 uVP;varying vec2 vU;void main(){vU=aP.xz;gl_Position=uVP*vec4(aP,1.);}';
  var FSH = 'precision mediump float;uniform vec3 uCen;uniform vec2 uR;uniform float uA;varying vec2 vU;' +
    'void main(){vec2 d=(vU-uCen.xz)/uR;float k=1.-smoothstep(.15,1.,length(d));gl_FragColor=vec4(.05,.1,.1,uA*k*k);}';

  function compile(gl, vs, fs) {
    function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }
    var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    var u = {}, a = {}, i, n;
    n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (i = 0; i < n; i++) { var ui = gl.getActiveUniform(p, i); u[ui.name] = gl.getUniformLocation(p, ui.name); }
    n = gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES); for (i = 0; i < n; i++) { var ai = gl.getActiveAttrib(p, i); a[ai.name] = gl.getAttribLocation(p, ai.name); }
    return { p: p, u: u, a: a };
  }

  var reduced = G.matchMedia ? G.matchMedia('(prefers-reduced-motion: reduce)').matches : false;
  function hex(h) { h = h.replace('#', ''); return [parseInt(h.substr(0, 2), 16) / 255, parseInt(h.substr(2, 2), 16) / 255, parseInt(h.substr(4, 2), 16) / 255]; }
  var MINT = hex('#2ED3B4');

  /* ---------- viewer ---------- */
  function Viewer(host, opt) {
    opt = opt || {};
    this.host = host; this.opt = opt;
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'syn3d-canvas';
    this.canvas.setAttribute('aria-hidden', 'true');
    host.appendChild(this.canvas);
    var attrs = { antialias: true, alpha: true, premultipliedAlpha: false, preserveDrawingBuffer: !!opt.preserve };
    var gl = this.canvas.getContext('webgl', attrs) || this.canvas.getContext('experimental-webgl', attrs);
    if (!gl) { this.failed = true; return; }
    this.gl = gl;
    this.u32 = !!gl.getExtension('OES_element_index_uint');
    try {
      this.P = compile(gl, VS, FS); this.PL = compile(gl, VL, FL); this.PO = compile(gl, VO, FL);
      this.PG = compile(gl, VG, FG); this.PS = compile(gl, VSH, FSH); this.PK = compile(gl, VL.replace('gl_Position.z-=.0006*gl_Position.w;', ''), FL);
    } catch (e) { this.failed = true; return; }
    this.items = []; this.ev = {};
    this.yaw = opt.yaw != null ? opt.yaw : 0.72; this.pitch = opt.pitch != null ? opt.pitch : 0.38; this.zoom = 1;
    this.tYaw = this.yaw; this.tPitch = this.pitch; this.tZoom = 1;
    this.exT = 0; this.exTarget = 0; this.shade = 1; this.tShade = 1;
    this.sel = null; this.hov = null; this.ghost = null; this.hidden = {};
    this.xray = 0; this.tXray = 0; this.xrayIds = null;
    this.auto = opt.auto && !reduced; this.visible = true; this.dirty = true;
    this.style = opt.style || 'shaded';
    this.lineCol = opt.lineColor ? hex(opt.lineColor) : [0.055, 0.1, 0.105];
    this.digitalEdge = opt.digitalEdge ? hex(opt.digitalEdge) : null; this.partTint = null; this.partTintColor = null;
    this.edgeAlpha = opt.edgeAlpha != null ? opt.edgeAlpha : 0.62;
    this.grid = opt.grid !== false;
    this._bindInput();
    var self = this;
    if (G.ResizeObserver) { this.ro = new ResizeObserver(function () { self.resize(); }); this.ro.observe(host); }
    if (G.IntersectionObserver && !opt.preserve) {
      this.io = new IntersectionObserver(function (en) { self.visible = en[0].isIntersecting; if (self.visible) self.kick(); }, { rootMargin: '120px' });
      this.io.observe(host);
    }
    this.resize();
  }
  Viewer.prototype.on = function (n, f) { (this.ev[n] = this.ev[n] || []).push(f); return this; };
  Viewer.prototype.emit = function (n, a) { (this.ev[n] || []).forEach(function (f) { f(a); }); };
  Viewer.prototype.resize = function () {
    if (this.failed) return;
    var dpr = Math.min(G.devicePixelRatio || 1, this.opt.maxDpr || 2), w = this.host.clientWidth, h = this.host.clientHeight;
    if (!w || !h) return;
    this.cw = w; this.ch = h;
    this.canvas.width = Math.round(w * dpr); this.canvas.height = Math.round(h * dpr);
    this.canvas.style.width = w + 'px'; this.canvas.style.height = h + 'px';
    this.dpr = dpr; this.pickFB = null; this.kick();
  };
  function upload(gl, geo, u32) {
    var b = {};
    b.p = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b.p); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(geo.p), gl.STATIC_DRAW);
    b.n = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b.n); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(geo.n), gl.STATIC_DRAW);
    b.o = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b.o); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(geo.o), gl.STATIC_DRAW);
    var big = geo.p.length / 3 > 65535;
    b.i = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.i);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, big && u32 ? new Uint32Array(geo.i) : new Uint16Array(geo.i), gl.STATIC_DRAW);
    b.it = big && u32 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT; b.ni = geo.i.length;
    if (geo.e.length) { b.e = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b.e); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(geo.e), gl.STATIC_DRAW); b.ne = geo.e.length / 3; }
    return b;
  }
  /* items: [{model, m (matrix), key}] */
  Viewer.prototype.setScene = function (items, keepView) {
    if (this.failed) return;
    var gl = this.gl, self = this;
    this.items = items.map(function (it, idx) {
      var model = it.model;
      if (!model._gpu) model._gpu = new WeakMap();
      var gpu = model._gpu.get(gl);
      if (!gpu) {
        gpu = model.parts.map(function (p) { var o = {}; for (var k in p.geos) o[k] = upload(gl, p.geos[k], self.u32); return o; });
        model._gpu.set(gl, gpu);
      }
      return { model: model, m: it.m || M4.I(), key: it.key || ('i' + idx), gpu: gpu, tint: it.tint || 0 };
    });
    var mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    this.items.forEach(function (it) {
      var b = it.model.b, c = [];
      for (var i = 0; i < 8; i++) c.push(M4.ap(it.m, [i & 1 ? b.max[0] : b.min[0], i & 2 ? b.max[1] : b.min[1], i & 4 ? b.max[2] : b.min[2]]));
      c.forEach(function (p) { for (var j = 0; j < 3; j++) { mn[j] = Math.min(mn[j], p[j]); mx[j] = Math.max(mx[j], p[j]); } });
    });
    var B = { min: mn, max: mx, center: mulS(add(mn, mx), 0.5), radius: len(sub(mx, mn)) / 2 };
    if (!keepView || !this.B) { this.B = B; this.target = B.center.slice(); }
    else { this.tB = B; }
    this.floorY = mn[1];
    this._buildGrid();
    this.sel = null; this.hov = null; this.ghost = null;
    this.kick();
  };
  Viewer.prototype.setModel = function (model, keepView) { this.setScene([{ model: model, key: 'main' }], keepView); };
  Viewer.prototype._buildGrid = function () {
    var gl = this.gl, B = this.B, R = B.radius * 2.2, step = this.opt.gridStep || Math.pow(10, Math.floor(Math.log10(B.radius))) / 2, a = [], y = this.floorY - 0.001;
    var n = Math.ceil(R / step), cx = Math.round(B.center[0] / step) * step, cz = Math.round(B.center[2] / step) * step;
    for (var i = -n; i <= n; i++) { a.push(cx + i * step, y, cz - n * step, cx + i * step, y, cz + n * step, cx - n * step, y, cz + i * step, cx + n * step, y, cz + i * step); }
    if (!this.gridBuf) this.gridBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.gridBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(a), gl.STATIC_DRAW); this.gridN = a.length / 3;
    var s = R * 0.9, q = [B.center[0] - s, y + 0.0005, B.center[2] - s, B.center[0] + s, y + 0.0005, B.center[2] - s, B.center[0] + s, y + 0.0005, B.center[2] + s, B.center[0] - s, y + 0.0005, B.center[2] + s];
    if (!this.shBuf) this.shBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.shBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([q[0], q[1], q[2], q[3], q[4], q[5], q[6], q[7], q[8], q[0], q[1], q[2], q[6], q[7], q[8], q[9], q[10], q[11]]), gl.STATIC_DRAW);
  };
  Viewer.prototype.camera = function () {
    var B = this.B, fov = 0.62, asp = this.cw / this.ch;
    var fitR = B.radius * (this.opt.fit || 1.0);
    var dist = fitR / Math.sin(fov / 2) / Math.min(1, asp * 0.95) * this.zoom;
    var cp = Math.cos(this.pitch), eye = [this.target[0] + Math.sin(this.yaw) * cp * dist, this.target[1] + Math.sin(this.pitch) * dist, this.target[2] + Math.cos(this.yaw) * cp * dist];
    var V = M4.look(eye, this.target, [0, 1, 0]), Pm = M4.persp(fov, asp, dist * 0.05, dist * 6);
    if (this.opt.shiftX) { Pm[8] = this.opt.shiftX; }
    return { eye: eye, VP: M4.mul(Pm, V), dist: dist };
  };
  Viewer.prototype.partMatrix = function (it, pi) {
    var p = it.model.parts[pi], e = this.exT * (this.opt.exScale || 1);
    var m = it.m;
    if (e > 0 && this.items.length === 1) m = M4.mul(m, M4.T(p.ex[0] * e, p.ex[1] * e, p.ex[2] * e));
    if (it.offset && it.offset[p.id]) { var o = it.offset[p.id]; m = M4.mul(m, M4.T(o[0], o[1], o[2])); }
    return m;
  };
  Viewer.prototype.project = function (pt, VP) {
    var c = M4.apH(VP || this._VP, pt);
    if (c[3] <= 0) return null;
    return { x: (c[0] / c[3] * 0.5 + 0.5) * this.cw, y: (1 - (c[1] / c[3] * 0.5 + 0.5)) * this.ch, z: c[2] / c[3] };
  };
  /* screen positions of part anchors (single-model viewers) */
  Viewer.prototype.anchors = function () {
    var out = [], self = this;
    if (!this.items.length || !this._VP) return out;
    var it = this.items[0];
    it.model.parts.forEach(function (p, pi) {
      if (!p.balloon) return;
      var w = M4.ap(self.partMatrix(it, pi), p.anchor), s = self.project(w);
      if (s) out.push({ id: p.id, x: s.x, y: s.y, z: s.z, label: p.label });
    });
    return out;
  };
  Viewer.prototype.kick = function () {
    this.dirty = true;
    if (this.raf || this.failed) return;
    var self = this;
    this.raf = requestAnimationFrame(function loop(t) {
      self.raf = 0;
      var anim = self.step(t);
      if (self.visible && (anim || self.dirty)) { self.draw(); self.dirty = false; }
      if (self.visible && (anim || self.dirty)) self.raf = requestAnimationFrame(loop);
    });
  };
  Viewer.prototype.step = function (t) {
    var dt = this.lastT ? Math.min(50, t - this.lastT) : 16; this.lastT = t;
    var k = reduced ? 1 : 1 - Math.pow(0.0015, dt / 1000), anim = false;
    if (this.auto && !this.dragging && !this.userTouched) { this.tYaw += dt * 0.00011; anim = true; }
    var d;
    d = this.tYaw - this.yaw; if (Math.abs(d) > 1e-4) { this.yaw += d * k * 1.6 > Math.abs(d) ? d : d * Math.min(1, k * 1.6); anim = true; } else this.yaw = this.tYaw;
    d = this.tPitch - this.pitch; if (Math.abs(d) > 1e-4) { this.pitch += d * Math.min(1, k * 1.6); anim = true; } else this.pitch = this.tPitch;
    d = this.tZoom - this.zoom; if (Math.abs(d) > 1e-4) { this.zoom += d * Math.min(1, k * 1.4); anim = true; } else this.zoom = this.tZoom;
    var es = reduced ? 1 : dt / 650; d = this.exTarget - this.exT;
    if (Math.abs(d) > 1e-4) { this.exT += Math.sign(d) * Math.min(Math.abs(d), es); anim = true; }
    d = this.tShade - this.shade; if (Math.abs(d) > 1e-3) { this.shade += Math.sign(d) * Math.min(Math.abs(d), reduced ? 1 : dt / 700); anim = true; } else this.shade = this.tShade;
    d = this.tXray - this.xray; if (Math.abs(d) > 1e-3) { this.xray += Math.sign(d) * Math.min(Math.abs(d), reduced ? 1 : dt / 500); anim = true; } else this.xray = this.tXray;
    if (this.tB) {
      var self = this; ['center'].forEach(function () { for (var j = 0; j < 3; j++) { var dd = self.tB.center[j] - self.target[j]; self.target[j] += dd * Math.min(1, k); } });
      var dr = this.tB.radius - this.B.radius; this.B = { min: this.tB.min, max: this.tB.max, center: this.target, radius: this.B.radius + dr * Math.min(1, k) };
      if (Math.abs(dr) < 1e-4 && len(sub(this.tB.center, this.target)) < 1e-4) { this.B = this.tB; this.target = this.tB.center.slice(); this.tB = null; this._buildGrid(); }
      anim = true;
    }
    if (this.anim) { anim = this.anim(dt) || anim; }
    return anim;
  };
  Viewer.prototype.easeExplode = function (on) { this.exTarget = on ? 1 : 0; this.kick(); };
  Viewer.prototype.setStyle = function (s, instant) { this.tShade = s === 'drawing' ? 0 : 1; if (instant) this.shade = this.tShade; this.kick(); };
  Viewer.prototype.select = function (id, silent) { this.sel = id; this.kick(); if (!silent) this.emit('select', id); };
  Viewer.prototype.setGhost = function (ids) { this.ghost = ids; this.kick(); };
  Viewer.prototype.reset = function () { this.tYaw = this.opt.yaw != null ? this.opt.yaw : 0.72; this.tPitch = this.opt.pitch != null ? this.opt.pitch : 0.38; this.tZoom = 1; this.userTouched = false; this.kick(); };
  Viewer.prototype.zoomBy = function (f) { this.tZoom = Math.max(0.45, Math.min(2.2, this.tZoom * f)); this.userTouched = true; this.kick(); };
  Viewer.prototype.orbit = function (dy, dp) { this.tYaw += dy; this.tPitch = Math.max(-0.1, Math.min(1.35, this.tPitch + dp)); this.userTouched = true; this.kick(); };

  Viewer.prototype.draw = function (forPick) {
    var gl = this.gl, cam = this.camera(), self = this;
    this._VP = cam.VP; this._eye = cam.eye;
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    var lines = this.style === 'lines';
    if (this.grid && !lines) {
      gl.depthMask(false);
      var P = this.PG; gl.useProgram(P.p);
      gl.uniformMatrix4fv(P.u.uVP, false, cam.VP); gl.uniform3fv(P.u.uCen, this.B.center); gl.uniform1f(P.u.uR, this.B.radius * 2.1);
      gl.uniform4fv(P.u.uC, this.opt.dark ? [0.66, 0.76, 0.74, 0.16] : [0.06, 0.16, 0.15, 0.13]);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.gridBuf); gl.enableVertexAttribArray(P.a.aP); gl.vertexAttribPointer(P.a.aP, 3, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.LINES, 0, this.gridN);
      var S = this.PS; gl.useProgram(S.p);
      gl.uniformMatrix4fv(S.u.uVP, false, cam.VP);
      this.items.forEach(function (it) {
        if (it.model.map.slab) return;
        var b = it.model.b, c = M4.ap(it.m, b.center), r = [Math.max(b.max[0] - b.min[0], 0.2) * 0.62, Math.max(b.max[2] - b.min[2], 0.2) * 0.62];
        gl.uniform3fv(S.u.uCen, c); gl.uniform2fv(S.u.uR, r); gl.uniform1f(S.u.uA, self.opt.dark ? 0.35 : 0.2);
        gl.bindBuffer(gl.ARRAY_BUFFER, self.shBuf); gl.enableVertexAttribArray(S.a.aP); gl.vertexAttribPointer(S.a.aP, 3, gl.FLOAT, false, 0, 0);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      });
      gl.depthMask(true);
    }
    var sel = this.sel, hov = this.hov, ghost = this.ghost, res = [this.canvas.width, this.canvas.height];
    var lc = this.lineCol;
    if (this.digitalEdge) { var dz = 1 - this.shade, de = this.digitalEdge; lc = [lc[0] + (de[0] - lc[0]) * dz, lc[1] + (de[1] - lc[1]) * dz, lc[2] + (de[2] - lc[2]) * dz]; }
    var ptm = this.partTint, ptc = this.partTintColor || MINT;
    /* fade 0..1 per part: ghosted parts (not in the ghost list) and x-ray parts become a see-through shell,
       so inner layers (engine, frame) stay visible behind them */
    var xr = this.xray, xids = this.xrayIds, GA = this.opt.dark ? 0.16 : 0.06;
    function fadeOf(p, it) {
      var f = ghost && ghost.indexOf(p.id) < 0 && ghost.indexOf(it.key) < 0 ? 1 : 0;
      if (xr > 0.001 && xids && xids.indexOf(p.id) >= 0) f = Math.max(f, xr);
      return f;
    }
    // faces: 0 = opaque, 1 = transparent materials (m.a < 1), 2 = faded shell (all materials)
    var F = this.P;
    function faces(mode) {
      gl.useProgram(F.p);
      gl.uniformMatrix4fv(F.u.uVP, false, cam.VP); gl.uniform3fv(F.u.uEye, cam.eye);
      self.items.forEach(function (it) {
        it.model.parts.forEach(function (p, pi) {
          if (self.hidden[p.id]) return;
          var isSel = sel && (sel === p.id || sel === it.key), isHov = hov && (hov === p.id || hov === it.key);
          var f = isSel ? 0 : fadeOf(p, it), faded = f > 0.02;
          if ((mode === 2) !== faded) return;
          var bufs = it.gpu[pi], setM = false;
          for (var k in bufs) {
            var m = MAT[k] || MAT.paint, b = bufs[k], tr = m.a != null && m.a < 1;
            if (mode !== 2 && tr !== (mode === 1)) continue;
            if (!setM) { gl.uniformMatrix4fv(F.u.uM, false, self.partMatrix(it, pi)); setM = true; }
            gl.uniform3fv(F.u.uC, m.c); gl.uniform1f(F.u.uMet, m.m); gl.uniform1f(F.u.uRo, m.r);
            var tint = MINT, ta = 0, a = tr ? m.a : 1;
            if (isSel) ta = 0.55; else if (isHov) ta = 0.28; else if (it.tint) ta = it.tint;
            var pt = ptm && ptm[p.id];
            if (pt && !isSel) { tint = ptc; ta = Math.max(ta, pt); }
            else if (faded) { tint = [0.975, 0.98, 0.978]; ta = 0.72 * f; a *= 1 - f * (1 - GA); }
            gl.uniform3fv(F.u.uTint, tint); gl.uniform1f(F.u.uTA, ta);
            gl.uniform1f(F.u.uFlat, (1 - self.shade) * (isSel ? 0.25 : 1)); gl.uniform1f(F.u.uA, a);
            bind(gl, F.a.aP, b.p); bind(gl, F.a.aN, b.n); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.i); gl.drawElements(gl.TRIANGLES, b.ni, b.it, 0);
          }
        });
      });
      gl.disableVertexAttribArray(F.a.aN);
    }
    gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK);
    gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1, 1);
    if (lines) gl.colorMask(false, false, false, false);
    faces(0);
    gl.colorMask(true, true, true, true);
    gl.disable(gl.POLYGON_OFFSET_FILL);
    // silhouettes
    gl.enable(gl.CULL_FACE); gl.cullFace(gl.FRONT);
    var O = this.PO; gl.useProgram(O.p);
    gl.uniformMatrix4fv(O.u.uVP, false, cam.VP); gl.uniform2fv(O.u.uRes, res); gl.uniform1f(O.u.uW, 1.15 * this.dpr);
    this.items.forEach(function (it) {
      it.model.parts.forEach(function (p, pi) {
        if (self.hidden[p.id]) return;
        var g = sel && (sel === p.id || sel === it.key) ? 0 : fadeOf(p, it);
        gl.uniform4fv(O.u.uC, [lc[0], lc[1], lc[2], 0.85 - 0.67 * g]);
        gl.uniformMatrix4fv(O.u.uM, false, self.partMatrix(it, pi));
        var bufs = it.gpu[pi];
        for (var k in bufs) { var b = bufs[k]; bind(gl, O.a.aP, b.p); bind(gl, O.a.aO, b.o); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.i); gl.drawElements(gl.TRIANGLES, b.ni, b.it, 0); }
      });
    });
    gl.disableVertexAttribArray(O.a.aO);
    gl.disable(gl.CULL_FACE); gl.cullFace(gl.BACK);
    // crease edges
    var L = this.PL; gl.useProgram(L.p); gl.uniformMatrix4fv(L.u.uVP, false, cam.VP);
    var ea = lines ? 0.9 : this.edgeAlpha * (0.55 + 0.45 * (1 - this.shade) + 0.0);
    this.items.forEach(function (it) {
      it.model.parts.forEach(function (p, pi) {
        if (self.hidden[p.id]) return;
        var isSel = sel && (sel === p.id || sel === it.key);
        var g = isSel ? 0 : fadeOf(p, it);
        gl.uniformMatrix4fv(L.u.uM, false, self.partMatrix(it, pi));
        gl.uniform4fv(L.u.uC, isSel ? [0.05, 0.5, 0.43, 0.95] : [lc[0], lc[1], lc[2], ea * (1 - 0.7 * g)]);
        var bufs = it.gpu[pi];
        for (var k in bufs) { var b = bufs[k]; if (!b.e) continue; bind(gl, L.a.aP, b.e); gl.drawArrays(gl.LINES, 0, b.ne); }
      });
    });
    // transparent materials (glass, lenses)
    if (!lines) { gl.depthMask(false); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); faces(2); gl.disable(gl.CULL_FACE); faces(1); gl.depthMask(true); }
    this.emit('frame', this);
  };
  function bind(gl, loc, buf) { gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 0, 0); }

  /* GPU picking: returns {key, id} or null */
  Viewer.prototype.pick = function (x, y) {
    if (this.failed || !this.items.length) return null;
    var gl = this.gl, w = this.canvas.width, h = this.canvas.height;
    if (!this.pickFB || this.pickW !== w || this.pickH !== h) {
      this.pickFB = gl.createFramebuffer(); this.pickTex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, this.pickTex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      var rb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h);
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.pickFB);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.pickTex, 0);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb);
      this.pickW = w; this.pickH = h;
    }
    var cam = this.camera(), self = this;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.pickFB);
    gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    var K = this.PK; gl.useProgram(K.p); gl.uniformMatrix4fv(K.u.uVP, false, cam.VP);
    var table = [], idx = 1;
    this.items.forEach(function (it) {
      it.model.parts.forEach(function (p, pi) {
        if (self.hidden[p.id]) return;
        var id = p.pick ? idx++ : 0; if (p.pick) table[id] = { key: it.key, id: p.id };
        gl.uniform4fv(K.u.uC, [(id & 255) / 255, ((id >> 8) & 255) / 255, 0, 1]);
        gl.uniformMatrix4fv(K.u.uM, false, self.partMatrix(it, pi));
        var bufs = it.gpu[pi];
        for (var k in bufs) { var b = bufs[k]; bind(gl, K.a.aP, b.p); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.i); gl.drawElements(gl.TRIANGLES, b.ni, b.it, 0); }
      });
    });
    var px = new Uint8Array(4);
    gl.readPixels(Math.round(x * this.dpr), Math.round(h - y * this.dpr), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.enable(gl.BLEND);
    this.dirty = true; this.kick();
    var id2 = px[0] + (px[1] << 8);
    return id2 ? table[id2] : null;
  };

  Viewer.prototype._bindInput = function () {
    var c = this.canvas, self = this, sx = 0, sy = 0, moved = 0, pid = null;
    if (this.opt.interactive === false) { c.style.pointerEvents = 'none'; return; }
    c.style.touchAction = 'pan-y';
    c.addEventListener('pointerdown', function (e) {
      pid = e.pointerId; sx = e.clientX; sy = e.clientY; moved = 0; self.dragging = true;
      try { c.setPointerCapture(pid); } catch (er) { /* ignore */ }
    });
    c.addEventListener('pointermove', function (e) {
      var r = c.getBoundingClientRect();
      if (self.dragging && e.pointerId === pid) {
        var dx = e.clientX - sx, dy = e.clientY - sy; sx = e.clientX; sy = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
        if (e.pointerType === 'touch' && Math.abs(dy) > Math.abs(dx) * 1.2) return;
        self.orbit(-dx * 0.0085, e.pointerType === 'touch' ? 0 : dy * 0.006);
        return;
      }
      if (e.pointerType === 'mouse' && self.opt.hover !== false) {
        var now = performance.now(); if (now - (self._ht || 0) < 60) return; self._ht = now;
        var hit = self.pick(e.clientX - r.left, e.clientY - r.top), hv = hit ? (self.items.length > 1 ? hit.key : hit.id) : null;
        if (hv !== self.hov) { self.hov = hv; c.style.cursor = hv ? 'pointer' : 'grab'; self.kick(); self.emit('hover', hv); }
      }
    });
    function up(e) {
      if (!self.dragging) return; self.dragging = false;
      try { c.releasePointerCapture(pid); } catch (er) { /* ignore */ }
      if (moved < 6) {
        var r = c.getBoundingClientRect(), hit = self.pick(e.clientX - r.left, e.clientY - r.top);
        var v = hit ? (self.items.length > 1 ? hit.key : hit.id) : null;
        self.emit('pick', { id: v, part: hit && hit.id, key: hit && hit.key });
      }
    }
    c.addEventListener('pointerup', up); c.addEventListener('pointercancel', function () { self.dragging = false; });
    c.addEventListener('pointerleave', function () { if (self.hov) { self.hov = null; self.kick(); self.emit('hover', null); } });
    c.addEventListener('wheel', function (e) {
      if (!(e.ctrlKey || e.metaKey) && !self.focusedZoom) return;
      e.preventDefault(); self.zoomBy(e.deltaY > 0 ? 1.08 : 0.93);
    }, { passive: false });
  };

  /* one shared offscreen renderer for still images */
  var snapV = null;
  function snapshot(items, o) {
    o = o || {};
    var host = document.createElement('div');
    host.style.cssText = 'position:fixed;left:-9999px;top:0;width:' + (o.w || 480) + 'px;height:' + (o.h || 320) + 'px;pointer-events:none';
    document.body.appendChild(host);
    if (!snapV) snapV = new Viewer(host, { preserve: true, interactive: false });
    else { host.appendChild(snapV.canvas); snapV.host = host; }
    if (snapV.failed) { host.remove(); return null; }
    snapV.opt = Object.assign({ preserve: true, interactive: false }, o);
    snapV.style = o.style || 'shaded'; snapV.lineCol = o.lineColor ? hex(o.lineColor) : [0.055, 0.1, 0.105];
    snapV.grid = o.grid !== false; snapV.edgeAlpha = o.edgeAlpha != null ? o.edgeAlpha : 0.62;
    snapV.digitalEdge = o.digitalEdge ? hex(o.digitalEdge) : null; snapV.partTint = o.partTint || null; snapV.partTintColor = o.partTintColor ? hex(o.partTintColor) : null; snapV.hidden = o.hidden || {};
    snapV.dpr = Math.min(G.devicePixelRatio || 1, 2);
    snapV.cw = o.w || 480; snapV.ch = o.h || 320;
    snapV.canvas.width = snapV.cw * snapV.dpr; snapV.canvas.height = snapV.ch * snapV.dpr;
    snapV.setScene(Array.isArray(items) ? items : [{ model: items }]);
    snapV.yaw = snapV.tYaw = o.yaw != null ? o.yaw : 0.72; snapV.pitch = snapV.tPitch = o.pitch != null ? o.pitch : 0.38;
    snapV.zoom = snapV.tZoom = o.zoom || 1; snapV.exT = snapV.exTarget = o.explode || 0;
    snapV.shade = snapV.tShade = o.style === 'drawing' ? 0 : 1;
    snapV.sel = o.select || null; snapV.ghost = o.ghost || null;
    snapV.xrayIds = o.xrayIds || null; snapV.xray = snapV.tXray = o.xray || 0;
    snapV.draw();
    var url = snapV.canvas.toDataURL('image/png'), anchors = snapV.anchors();
    host.remove();
    return { url: url, anchors: anchors, w: snapV.cw, h: snapV.ch };
  }

  G.SYN3D = {
    Viewer: Viewer, Model: Model, Geo: Geo, MAT: MAT, M4: M4, X: X,
    box: box, cyl: cyl, lathe: lathe, torus: torus, sphere: sphere, pipe: pipe, cylAB: cylAB, alignY: alignY,
    snapshot: snapshot, reduced: reduced, hex: hex,
    v: { add: add, sub: sub, mulS: mulS, norm: norm, len: len, cross: cross, dot: dot }
  };
})(window);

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

/* Synode homepage demo data. The UT-4 name, part numbers, documents and figures are fictional. [en, fr] pairs. */
(function (G) {
  'use strict';
  var D = {};
  D.ui = {
    pn: ['Part number', 'Numéro de pièce'], rev: ['Revision', 'Révision'], material: ['Material', 'Matériau'], linked: ['Linked content', 'Contenu lié'],
    items: ['items', 'éléments'], fromCad: ['From CAD', 'Issu de la CAO'], pick: ['Select a part in either window. The structure is the same in CAD and in Synode.', 'Sélectionnez une pièce dans l’une ou l’autre fenêtre. La structure est la même dans la CAO et dans Synode.'],
    sources: ['Sources', 'Sources'], physical: ['Physical product', 'Produit physique'], digital: ['Digital product', 'Produit numérique'],
    compare: ['Compare physical and digital', 'Comparer le physique et le numérique'], fallback: ['3D preview is not available on this device.', 'L’aperçu 3D n’est pas disponible sur cet appareil.']
  };
  D.product = { name: 'UT-4', full: ['UT-4 utility vehicle', 'Véhicule utilitaire UT-4'], parts: '1,240' };
  /* id: [name, part number, revision, material, linked content count] */
  D.parts = {
    body: [['Body panels and floor', 'Carrosserie et plancher'], 'BD-410', 'C', ['Polymer, steel', 'Polymère, acier'], 8],
    hood: [['Hood', 'Capot'], 'HD-120', 'B', ['Polymer', 'Polymère'], 3],
    front: [['Front bumper and lamps', 'Pare-chocs avant et phares'], 'FB-200', 'B', ['Steel, LED', 'Acier, DEL'], 12],
    cage: [['Roll cage (ROPS)', 'Arceau de sécurité'], 'RC-300', 'B', ['Tubular steel', 'Acier tubulaire'], 9],
    bed: [['Cargo box and tail lamps', 'Benne et feux arrière'], 'CB-700', 'A', ['Steel, polymer', 'Acier, polymère'], 6],
    frame: [['Chassis frame', 'Châssis'], 'CH-100', 'C', ['Steel', 'Acier'], 5],
    wheels: [['Wheels and tires', 'Roues et pneus'], 'WT-27', 'B', ['Aluminum, rubber', 'Aluminium, caoutchouc'], 7],
    brakes: [['Brake system', 'Système de freinage'], 'BR-350', 'A', ['Cast iron, steel', 'Fonte, acier'], 5],
    susp: [['Suspension', 'Suspension'], 'SU-510', 'B', ['Steel, forged aluminum', 'Acier, aluminium forgé'], 7],
    interior: [['Seats and controls', 'Sièges et commandes'], 'IN-600', 'C', ['Polymer, textile', 'Polymère, textile'], 6],
    engine: [['Engine and exhaust', 'Moteur et échappement'], 'EN-450', 'B', ['Aluminum, steel', 'Aluminium, acier'], 11]
  };
  D.alias = {};
  /* outer parts that turn see-through to show the engine layer */
  D.shell = ['body', 'hood', 'front', 'cage', 'bed', 'interior'];
  /* inner layers: selecting one turns the shell see-through */
  D.inner = ['engine', 'frame'];

  D.better = { scrapRot: [-7, 4, -3, 8, -5, 6, -9, 3] };

  D.ai = {
    typing: ['Prepare this product for manufacturing, operator training and service.', 'Prépare ce produit pour la fabrication, la formation des opérateurs et le service.'],
    run: ['Run', 'Lancer'], again: ['Run again', 'Relancer'], generate: ['Draft the selected tasks', 'Rédiger les tâches choisies'],
    status: { draft: ['Draft ready', 'Brouillon prêt'], approved: ['Approved', 'Approuvé'], writing: ['Drafting…', 'Rédaction…'], skipped: ['Not selected', 'Non retenue'] },
    approve: ['Approve', 'Approuver'], approveAll: ['Approve all drafts', 'Approuver tous les brouillons'], edit: ['Open draft', 'Ouvrir le brouillon'],
    done: ['Approved drafts are published to revision B. Nothing ships without a review.', 'Les brouillons approuvés sont publiés dans la révision B. Rien n’est publié sans révision.'],
    pickFirst: ['Keep at least one task.', 'Gardez au moins une tâche.'],
    tasks: {
      assembly: { parts: ['frame', 'engine', 'body', 'cage', 'bed', 'wheels', 'interior'], out: ['Assembly instructions, 16 steps', 'Instructions d’assemblage, 16 étapes'] },
      training: { parts: ['interior', 'cage', 'brakes', 'wheels'], out: ['Operator lesson, 6 checks', 'Leçon opérateur, 6 vérifications'] },
      parts: { parts: ['engine', 'brakes', 'wheels', 'susp'], out: ['Wear parts list, 11 items', 'Liste de pièces d’usure, 11 éléments'] },
      trouble: { parts: ['engine'], out: ['Article: engine loses power under load', 'Article : le moteur perd de la puissance en charge'] }
    }
  };

  D.studio = {
    steps: [
      [['Tilt the cargo box', 'Basculer la benne'], ['Park on level ground, switch off the engine and tilt the cargo box until the prop rod locks.', 'Stationner sur un sol plat, couper le moteur et basculer la benne jusqu’au verrouillage de la béquille.'], ['bed'], 0.55],
      [['Open the engine access', 'Ouvrir l’accès moteur'], ['Remove the four bolts on the engine cover under the box.', 'Retirer les quatre boulons du couvercle moteur sous la benne.'], ['engine', 'bed'], 0.55],
      [['Remove the air filter', 'Retirer le filtre à air'], ['Release the two airbox clips and lift the AF-12 element straight out.', 'Libérer les deux attaches du boîtier et sortir l’élément AF-12 bien droit.'], ['engine'], 0.3],
      [['Inspect the housing', 'Inspecter le boîtier'], ['Look for dust past the seal. Wipe the housing with a dry cloth, never compressed air.', 'Chercher de la poussière au-delà du joint. Essuyer le boîtier avec un chiffon sec, jamais à l’air comprimé.'], ['engine'], 0.3],
      [['Fit the new element', 'Poser l’élément neuf'], ['Seat the new AF-12 evenly and close both clips.', 'Poser l’AF-12 neuf bien à plat et refermer les deux attaches.'], ['engine'], 0.3],
      [['Close and log it', 'Refermer et consigner'], ['Refit the cover, torque the bolts to 10 N·m, lower the box and record the engine hours.', 'Remonter le couvercle, serrer les boulons à 10 N·m, abaisser la benne et noter les heures moteur.'], ['bed', 'engine'], 0]
    ],
    stepOf: ['Step {i} of {n}', 'Étape {i} sur {n}'], prev: ['Previous', 'Précédente'], next: ['Next step', 'Étape suivante'], restart: ['Start again', 'Recommencer'],
    article: { t: ['Engine loses power under load', 'Le moteur perd de la puissance en charge'], p: ['Usually a clogged air filter or a loose intake clamp. Check the AF-12 filter first, then torque the intake clamp to 4 N·m.', 'Le plus souvent un filtre à air colmaté ou un collier d’admission desserré. Vérifiez d’abord le filtre AF-12, puis serrez le collier à 4 N·m.'], parts: ['engine'] },
    q: ['What torque for the wheel nuts?', 'Quel couple pour les écrous de roue ?'], a: ['110 N·m, in a star pattern. Re-check after the first 10 hours.', '110 N·m, en étoile. Revérifier après les 10 premières heures.'], src: ['Service manual UT-4, section 4.3', 'Manuel de service UT-4, section 4.3'],
    ask: ['Ask', 'Demander'], askPart: 'wheels',
    viewer: { explode: ['Explode', 'Vue éclatée'], assemble: ['Assemble', 'Assembler'], drawing: ['Drawing style', 'Style dessin'], shaded: ['Shaded', 'Ombré'], share: ['Copy share link', 'Copier le lien de partage'], copied: ['Link copied', 'Lien copié'], hint: ['Drag to rotate. Click a part to select it.', 'Faites glisser pour faire pivoter. Cliquez sur une pièce pour la sélectionner.'] },
    cust: [
      ['bed', ['Rear', 'Arrière'], [['Cargo box', 'Benne'], ['Bare chassis', 'Châssis nu']]],
      ['cage', ['Roll cage', 'Arceau'], [['Fitted', 'Installé'], ['Removed for shipping', 'Retiré pour l’expédition']]]
    ],
    custNote: ['The configuration updates its parts list and guides automatically.', 'La configuration met à jour sa liste de pièces et ses guides automatiquement.'],
    custShare: ['Share this configuration', 'Partager cette configuration'],
    more: [
      [['Parts catalog', 'Catalogue de pièces'], ['front', 'wheels', 'engine']],
      [['Inspection checklists', 'Listes d’inspection'], ['susp', 'brakes', 'wheels']],
      [['Troubleshooting assistant', 'Assistant de dépannage'], ['engine']],
      [['Your own app, through the API', 'Votre propre application, via l’API'], ['body']]
    ]
  };

  D.flows = {
    detail: [
      ['Trigger: a new revision of the front bumper is released in CAD.', 'Déclencheur : une nouvelle révision du pare-chocs avant est publiée dans la CAO.'],
      ['AI analysis: 12 content items reference the front bumper. 3 guides need new steps.', 'Analyse IA : 12 contenus font référence au pare-chocs avant. 3 guides ont besoin de nouvelles étapes.'],
      ['Instruction update: drafts are prepared in your format and linked to revision C.', 'Mise à jour des instructions : les brouillons sont préparés dans votre format et liés à la révision C.'],
      ['Human approval: the assigned engineer reviews every change before it moves on.', 'Approbation humaine : l’ingénieur responsable révise chaque changement avant la suite.'],
      ['Distribution: stations, dealers and connected apps receive the approved version.', 'Diffusion : les postes, les concessionnaires et les applications connectées reçoivent la version approuvée.']
    ],
    run: ['Run the flow', 'Lancer le flux'], running: ['Running…', 'En cours…'], waiting: ['Waiting for approval', 'En attente d’approbation'], approve: ['Approve and continue', 'Approuver et continuer'],
    done: ['Done. Revision C is live for every team, and the old version is kept in history. Preview of a coming capability.', 'Terminé. La révision C est en ligne pour toutes les équipes, et l’ancienne version reste dans l’historique. Aperçu d’une fonction à venir.'],
    devShow: ['How it connects to your systems', 'Comment le tout se connecte à vos systèmes'], devHide: ['Hide the details', 'Masquer les détails']
  };

  D.source = {
    part: 'front',
    sim: ['Simulate an engineering change', 'Simuler un changement d’ingénierie'], back: ['Show revision B', 'Revenir à la révision B'],
    relB: ['Revision B, released', 'Révision B, diffusée'], wait: ['Revision C, waiting for approval', 'Révision C, en attente d’approbation'], relC: ['Revision C, released', 'Révision C, diffusée'],
    tagB: 'FB-200', tagC: 'FB-210'
  };

  /* Build on Synode: what an app or an agent gets back (illustrative, endpoint and tool names are examples) */
  D.platform = {
    agent: {
      lines: [
        ['who', ['Technician', 'Technicien'], ['UT-4, serial 0418, loses power under load. What do I check?', 'UT-4, série 0418, perd de la puissance en charge. Que dois-je vérifier ?']],
        ['call', 'agent → synode', 'find_procedure(product: "UT-4", serial: "0418", symptom: "power loss under load")'],
        ['ret', 'synode → agent', ['Article KB-112, revision C, approved by service engineering. Part: EN-450 engine, AF-12 air filter.', 'Article KB-112, révision C, approuvé par l’ingénierie service. Pièce : moteur EN-450, filtre à air AF-12.']],
        ['who', ['Agent', 'Agent'], ['Check the AF-12 air filter first (KB-112, rev C). If it is clean, torque the intake clamp to 4 N·m.', 'Vérifiez d’abord le filtre à air AF-12 (KB-112, rév. C). S’il est propre, serrez le collier d’admission à 4 N·m.']]
      ],
      part: 'engine'
    },
    api: {
      code: [
        'GET /v1/products/ut-4/parts/EN-450?rev=current',
        '',
        '{',
        '  "part": "EN-450",',
        '  "revision": "B",',
        '  "status": "released",',
        '  "content": [',
        '    { "procedure": "Replace the air filter" },',
        '    { "article": "Engine loses power under load" }',
        '  ]',
        '}',
        '',
        'webhook: revision.released { "part": "FB-210" }'
      ],
      part: 'engine'
    },
    embed: {
      code: [
        '<synode-viewer',
        '  product="ut-4"',
        '  part="EN-450"',
        '  guide="replace-air-filter">',
        '</synode-viewer>'
      ],
      note: ['Shows the current revision, in your dealer portal or in an app your team generated with AI.', 'Affiche la révision en vigueur, dans votre portail concessionnaire ou dans une application générée par votre équipe avec l’IA.'],
      part: 'engine'
    }
  };

  D.knowledge = {
    workstation: { dev: 'monitor', ui: [['Station 3', 'Poste 3'], ['Step 7 of 16', 'Étape 7 sur 16'], ['Mount the front bumper. Torque the bracket bolts to 60 N·m.', 'Monter le pare-chocs avant. Serrer les boulons de support à 60 N·m.']], parts: ['front'] },
    maintenance: { dev: 'tablet', ui: [['100-hour service', 'Entretien des 100 heures'], ['Air filter', 'Filtre à air'], ['Replace the AF-12 element, then log the engine hours.', 'Remplacer l’élément AF-12, puis noter les heures moteur.']], parts: ['engine'] },
    training: { dev: 'monitor', ui: [['Lesson 2 of 4', 'Leçon 2 sur 4'], ['Pre-shift inspection', 'Inspection avant le quart'], ['Click the brakes to continue.', 'Cliquez sur les freins pour continuer.']], parts: ['brakes'] },
    portal: { dev: 'browser', ui: [['support.yourbrand.com', 'support.votremarque.com'], ['UT-4, serial ending 0418', 'UT-4, série se terminant par 0418'], ['Manuals, spare parts and service history for this vehicle.', 'Manuels, pièces et historique d’entretien pour ce véhicule.']], parts: ['bed', 'wheels'] },
    apps: { dev: 'browser', ui: [['yourbrand.com/ut-4', 'votremarque.com/ut-4'], ['Embedded viewer', 'Visionneuse intégrée'], ['<synode-viewer product="ut-4"></synode-viewer>', '<synode-viewer product="ut-4"></synode-viewer>']], parts: [] },
    assistant: { dev: 'chat', ui: [['Which tires fit the UT-4 for mud?', 'Quels pneus conviennent au UT-4 pour la boue ?'], ['The 27-inch mud tire, part WT-27M. It fits the standard WT-27 wheels.', 'Le pneu boue de 27 pouces, pièce WT-27M. Il se monte sur les roues WT-27 d’origine.'], ['Parts catalog UT-4, page 12', 'Catalogue de pièces UT-4, page 12']], parts: ['wheels'] },
    mobile: { dev: 'phone', ui: [['UT-4', 'UT-4'], ['Scan the serial plate', 'Scannez la plaque de série'], ['Opens the right guides for this vehicle.', 'Ouvre les bons guides pour ce véhicule.']], parts: ['interior'] }
  };

  D.analytics = {
    heat: { engine: 0.62, front: 0.42, wheels: 0.3, interior: 0.12 },
    sent: ['Sent to engineering, linked to {p}', 'Envoyé à l’ingénierie, lié à {p}'],
    loopBack: ['Back to engineering', 'Retour à l’ingénierie']
  };

  D.hero = { left: { bed: 1, engine: 1, cage: 1 } };
  D.compare = { left: D.ui.physical, right: D.ui.digital };
  G.SYND2 = D;
})(window);

/* Synode homepage interactions. Enhances the native Webflow blocks found by data-sn attributes. */
(function (G) {
  'use strict';
  var D = G.SYND2, S = G.SYN3D, P = G.SYNP;
  if (!D || !S || !P) return;
  var doc = document, FR = /^fr/i.test(doc.documentElement.lang || ''), reduced = S.reduced;
  var TEAL = '#0E7F6E', PRODUCT = 'veh', PRODUCT_C = 'vehC';
  function t(p) { return Array.isArray(p) ? (FR ? p[1] : p[0]) : p; }
  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  function el(tag, cls, html) { var e = doc.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fmt(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k]; }); }
  function later(fn, ms) { return setTimeout(fn, reduced ? 0 : ms); }
  function sm(a, b, x) { x = (x - a) / (b - a); x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }
  function pid(id) { return D.alias[id] || id; }
  function pname(id) { var p = D.parts[pid(id)]; return p ? t(p[0]) : id; }
  function btn(e, fn) {
    if (!e) return;
    e.addEventListener('click', function (ev) { ev.preventDefault(); fn(ev, e); });
    e.addEventListener('keydown', function (ev) { if (ev.key === ' ' || ev.key === 'Spacebar') { ev.preventDefault(); fn(ev, e); } });
  }
  function group(list, fn, aria) {
    aria = aria || 'aria-selected';
    function act(b) { list.forEach(function (x) { var on = x === b; x.classList.toggle('is-active', on); x.setAttribute(aria, on ? 'true' : 'false'); if (aria === 'aria-selected') x.setAttribute('tabindex', on ? '0' : '-1'); }); }
    list.forEach(function (b, i) {
      btn(b, function () { act(b); fn(b); });
      b.addEventListener('keydown', function (ev) {
        var k = ev.key, j = -1;
        if (k === 'ArrowRight' || k === 'ArrowDown') j = (i + 1) % list.length;
        if (k === 'ArrowLeft' || k === 'ArrowUp') j = (i - 1 + list.length) % list.length;
        if (j >= 0 && aria === 'aria-selected') { ev.preventDefault(); list[j].focus(); act(list[j]); fn(list[j]); }
      });
    });
    if (aria === 'aria-selected') list.forEach(function (x) { x.setAttribute('tabindex', x.classList.contains('is-active') ? '0' : '-1'); });
    return act;
  }
  function track(name, extra) {
    var o = { event: name, ab_variant: doc.documentElement.getAttribute('data-ab') || '' };
    for (var k in extra) o[k] = extra[k];
    (G.dataLayer = G.dataLayer || []).push(o);
  }
  function whenNear(node, fn, margin) {
    if (!node) return;
    if (!G.IntersectionObserver) { fn(); return; }
    var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { io.disconnect(); fn(); } }, { rootMargin: margin || '300px' });
    io.observe(node);
  }
  function fallback(stage) { stage.appendChild(el('div', 'sx-fallback', esc(t(D.ui.fallback)))); }
  function viewer(stage, o) {
    var v = new S.Viewer(stage, o || {});
    if (v.failed) { fallback(stage); return null; }
    return v;
  }
  function snap(model, o) { return S.snapshot(P.get(model), o); }

  /* ---------- injected styles: generated elements and JS-driven states ---------- */
  var CSSTEXT = [
    '.syn3d-canvas{position:absolute;left:0;top:0;display:block;cursor:grab;z-index:1}',
    '.syn3d-canvas:active{cursor:grabbing}',
    '[data-sn] a:focus-visible,[data-sn] [tabindex]:focus-visible,[data-sn] button:focus-visible{outline:2px solid #0E7F6E;outline-offset:3px}',
    '[data-sn="ai"] a:focus-visible,[data-sn="ai"] button:focus-visible{outline-color:#5FE0C6}',
    '.sx-fallback{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:24px;text-align:center;font-size:14px;color:#5F716F}',
    '.sx-ov{position:absolute;inset:0;z-index:2;pointer-events:none}',
    '.sx-ov svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}',
    '.sx-ov line,.sx-ov path{stroke:#0E1A1B;stroke-opacity:.38;stroke-width:1;fill:none}',
    '.sx-ov circle{fill:#0E7F6E}',
    '.sx-chip{position:absolute;z-index:4;padding:5px 9px;border-radius:999px;background:#0E1A1B;color:#fff;font:600 12px/1.2 "Inter Tight",system-ui,sans-serif;white-space:nowrap;pointer-events:none}',
    '.sx-chip.is-soft{background:#fff;color:#0E1A1B;border:1px solid #DCE3E1}',
    '.sx-tag3d{position:absolute;z-index:4;padding:4px 8px;border-radius:6px;background:#0E1A1B;color:#fff;font:600 12px/1.2 "Inter Tight",system-ui,sans-serif;transform:translate(-50%,-160%);pointer-events:none;white-space:nowrap;transition:background-color .3s}',
    '.sx-tag3d.is-new{background:#0E7F6E}',
    /* hero */
    '[data-sn="hero"].sx-scrub{height:360vh}',
    '[data-sn="hero"].sx-scrub .sn-hero-pin{position:sticky;top:0;height:100vh;height:100svh;min-height:0}',
    '[data-sn="hero"].sx-scrub.sx-tf .sn-hero-pin{position:relative;will-change:transform}',
    '[data-sn="hero"].sx-js .sn-hero-steps{display:block;position:absolute;left:32px;right:32px;top:50%;transform:translateY(-38%);pointer-events:none}',
    '[data-sn="hero"].sx-js .sn-hero-step{position:absolute;left:0;top:0;opacity:0;transform:translateY(16px);transition:opacity .45s ease,transform .45s ease}',
    '[data-sn="hero"].sx-js .sn-hero-step.sx-on{opacity:1;transform:none}',
    '[data-sn="hero"] .sn-hero-intro{transition:opacity .35s ease,transform .35s ease}',
    '[data-sn="hero"] .sn-hero-intro.sx-off{opacity:0;transform:translateY(-14px);visibility:hidden}',
    '[data-sn="hero"].sx-js .sn-hero-pins{display:block;position:absolute;inset:0;z-index:4;pointer-events:none}',
    '[data-sn="hero"].sx-js .sn-pin{position:absolute;left:0;top:0;width:220px;opacity:0;transition:opacity .35s ease;pointer-events:auto;cursor:default}',
    '[data-sn="hero"].sx-js .sn-pin.sx-on{opacity:1}',
    '[data-sn="hero"] .sx-ov line{transition:stroke-opacity .3s}',
    '[data-sn="hero"] .sx-ov circle{transition:opacity .3s}',
    '[data-sn="hero"] .sx-prog{position:absolute;left:32px;bottom:28px;z-index:4;display:flex;gap:6px}',
    '[data-sn="hero"] .sx-prog i{display:block;width:28px;height:2px;border-radius:2px;background:#C9D3D1;transition:background-color .3s}',
    '[data-sn="hero"] .sx-prog i.sx-on{background:#0E1A1B}',
    '[data-sn="hero"] .sx-load{position:absolute;right:32px;top:50%;z-index:2;font-size:13px;color:#6A7C79}',
    '@media (max-width:991px){[data-sn="hero"] .sn-hero-pin{display:flex;flex-direction:column}[data-sn="hero"] .sn-hero-copy{order:-1}[data-sn="hero"].sx-scrub .sn-hero-stage{flex:1 1 auto;height:auto;min-height:0}[data-sn="hero"].sx-js .sn-hero-steps{transform:none;top:120px}[data-sn="hero"].sx-js .sn-pin{width:auto;max-width:46%;padding:6px 9px}[data-sn="hero"].sx-js .sn-pin-k{display:none}[data-sn="hero"] .sx-prog{left:20px}}',
    '@media (max-width:767px){[data-sn="hero"].sx-scrub{height:300vh}[data-sn="hero"].sx-js .sn-hero-steps{left:20px;right:20px;top:104px}[data-sn="hero"].sx-js .sn-pin[data-sn-pin="tail"],[data-sn="hero"].sx-js .sn-pin[data-sn-pin="interior"]{display:none}[data-sn="hero"] .sx-prog{bottom:46px}}',
    /* better */
    '[data-sn="better"].sx-js .sn-scatter{position:absolute;inset:0}',
    '[data-sn="better"].sx-js .sn-scrap{position:absolute;left:0;top:0;transition:box-shadow .2s,border-color .2s;cursor:default}',
    '[data-sn="better"].sx-js .sn-scrap.sx-hl,[data-sn="better"] .sx-calm-tag.sx-hl{border-color:#0E7F6E;box-shadow:0 0 0 3px rgba(46,211,180,.25)}',
    '@keyframes sx-drift{0%,100%{translate:0 0}50%{translate:var(--dx,4px) var(--dy,-6px)}}',
    '[data-sn="better"] .sx-drift{animation:sx-drift 7s ease-in-out infinite}',
    '[data-sn="better"] .sx-tangle path{stroke:#8FA19E;stroke-opacity:.55;stroke-dasharray:3 4;fill:none}',
    '.sx-calm-img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}',
    '.sx-calm-tag{position:absolute;z-index:3;padding:6px 10px;border:1px solid #C9D6D3;border-radius:8px;background:#fff;font:500 13px/1.2 "Inter Tight",system-ui,sans-serif;color:#0E1A1B;white-space:nowrap;transition:box-shadow .2s,border-color .2s}',
    /* engineering */
    '[data-sn="engineering"] .sn-tree-item.sx-on{background:#0E1A1B;color:#fff}',
    '[data-sn="engineering"] .sn-bridge:before{content:"";position:absolute;left:8px;right:8px;top:50%;height:1px;background:#9FB1AE}',
    '@keyframes sx-flow{from{transform:translateX(-40px);opacity:0}20%{opacity:1}80%{opacity:1}to{transform:translateX(40px);opacity:0}}',
    '@keyframes sx-flowv{from{transform:translateY(-26px);opacity:0}20%{opacity:1}80%{opacity:1}to{transform:translateY(26px);opacity:0}}',
    '[data-sn="engineering"] .sx-dot{position:absolute;left:50%;top:50%;width:6px;height:6px;margin:-3px 0 0 -3px;border-radius:50%;background:#0E7F6E;animation:sx-flow 2.4s linear infinite}',
    '@media (max-width:991px){[data-sn="engineering"] .sn-bridge:before{left:50%;right:auto;top:6px;bottom:6px;width:1px;height:auto}[data-sn="engineering"] .sx-dot{animation-name:sx-flowv}}',
    '.sx-props-k{margin:0 0 2px;font-size:12px;color:#6A7C79}',
    '.sx-props-h{margin:0 0 12px;font-size:17px;line-height:1.25;font-weight:600;color:#0E1A1B}',
    '.sx-props dl{margin:0}',
    '.sx-props dl div{display:flex;justify-content:space-between;gap:10px;padding:7px 0;border-top:1px solid #E7ECEA}',
    '.sx-props dt{color:#6A7C79}',
    '.sx-props dd{margin:0;color:#0E1A1B;font-weight:500;text-align:right;font-variant-numeric:tabular-nums}',
    /* ai */
    '[data-sn="ai"] .sn-plan-step{transition:color .3s}',
    '[data-sn="ai"] .sn-plan-step.sx-on{color:#F4F5F2}',
    '[data-sn="ai"] .sn-plan-step.sx-on:before,[data-sn="ai"] .sn-plan-step.sx-ok:before{content:"";display:inline-block;width:7px;height:7px;margin-right:9px;border-radius:50%;background:#2ED3B4;vertical-align:1px}',
    '[data-sn="ai"] .sn-plan-step.sx-on:before{animation:sx-pulse 1s infinite}',
    '[data-sn="ai"] .sn-plan-step.sx-ok{color:#A9C2BD}',
    '@keyframes sx-pulse{50%{box-shadow:0 0 0 4px rgba(46,211,180,.25)}}',
    '[data-sn="ai"].sx-js .sn-tasks li{opacity:0;transform:translateY(6px);transition:opacity .35s,transform .35s}',
    '[data-sn="ai"].sx-js .sn-tasks li.sx-in{opacity:1;transform:none}',
    '[data-sn="ai"] .sn-task[aria-checked="false"]{opacity:.55}',
    '[data-sn="ai"] .sn-task[aria-checked="false"] .sn-task-box{background:transparent}',
    '[data-sn="ai"] .sx-st{display:block;margin-top:6px;font-size:12px;font-weight:600;color:#8FA6A2}',
    '[data-sn="ai"] .sx-st.is-ok{color:#5FE0C6}',
    '[data-sn="ai"] .sx-act{display:flex;gap:10px;margin:2px 0 10px 40px}',
    '[data-sn="ai"] .sx-act a{font-size:12.5px;font-weight:600;color:#F4F5F2;text-decoration:underline;text-underline-offset:3px;cursor:pointer}',
    '[data-sn="ai"] .sx-row{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:14px}',
    '.sx-b{display:inline-flex;align-items:center;padding:9px 14px;border-radius:999px;background:#0E1A1B;color:#fff;font:600 13.5px/1.2 "Inter Tight",system-ui,sans-serif;text-decoration:none;cursor:pointer;border:0}',
    '.sx-b.is-light{background:#F4F5F2;color:#0B1416}',
    '.sx-b.is-ghost{background:transparent;color:#0E1A1B;border:1px solid #9FB1AE}',
    '.sx-b[aria-disabled="true"]{opacity:.45;pointer-events:none}',
    '.sx-msg{margin:10px 0 0;font-size:13px;line-height:1.45;color:#A9C2BD}',
    '[data-sn="ai"] .sn-prompt-text.sx-typing:after{content:"";display:inline-block;width:2px;height:1.05em;margin-left:2px;background:#5FE0C6;vertical-align:-2px;animation:sx-blink 1s steps(1) infinite}',
    '@keyframes sx-blink{50%{opacity:0}}',
    /* studio */
    '.sx-step-k{margin:0 0 6px;font-size:12.5px;font-weight:600;color:#0E7F6E}',
    '.sx-step-h{margin:0 0 6px;font-size:18px;line-height:1.3;font-weight:600;color:#0E1A1B}',
    '.sx-step-p{margin:0;font-size:15px;line-height:1.55;color:#3F5452}',
    '.sx-bar{height:3px;margin:14px 0 16px;border-radius:3px;background:#E7ECEA;overflow:hidden}',
    '.sx-bar i{display:block;height:100%;background:#0E1A1B;transition:width .35s}',
    '.sx-btns{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}',
    '.sx-card{padding:14px;border:1px solid #DCE3E1;border-radius:12px;background:#fff}',
    '.sx-card h4{margin:0 0 6px;font-size:15px;line-height:1.3;color:#0E1A1B}',
    '.sx-card p{margin:0;font-size:14px;line-height:1.5;color:#3F5452}',
    '.sx-links{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}',
    '.sx-links a{padding:4px 9px;border-radius:999px;background:#F4F5F2;color:#0E1A1B;font-size:12.5px;font-weight:500;text-decoration:none;cursor:pointer}',
    '.sx-qa{margin-top:12px}',
    '.sx-q{display:block;width:100%;padding:10px 12px;border:1px solid #DCE3E1;border-radius:10px;background:#fff;color:#0E1A1B;font:500 14px/1.35 "Inter Tight",system-ui,sans-serif;text-align:left;cursor:pointer}',
    '.sx-a{margin:10px 0 0;padding:11px 12px;border-radius:10px;background:#F4F5F2;font-size:14px;line-height:1.5;color:#0E1A1B}',
    '.sx-a small{display:block;margin-top:6px;font-size:12px;color:#5F716F}',
    '.sx-seg-l{margin:14px 0 6px;font-size:13px;font-weight:600;color:#0E1A1B}',
    '.sx-seg{display:inline-flex;padding:3px;border:1px solid #DCE3E1;border-radius:999px;background:#fff}',
    '.sx-seg a{padding:7px 12px;border-radius:999px;color:#3F5452;font-size:13.5px;font-weight:500;text-decoration:none;cursor:pointer}',
    '.sx-seg a[aria-pressed="true"]{background:#0E1A1B;color:#fff}',
    '.sx-tiles{display:grid;gap:8px}',
    '.sx-tiles a{display:block;padding:12px 14px;border:1px solid #DCE3E1;border-radius:12px;color:#0E1A1B;font-size:14.5px;font-weight:500;text-decoration:none;cursor:pointer}',
    '.sx-tiles a:hover,.sx-tiles a[aria-pressed="true"]{border-color:#0E1A1B}',
    '.sx-hint{margin:12px 0 0;font-size:13px;color:#5F716F}',
    '[data-sn="studio"] .sx-chip{left:16px;top:16px}',
    /* flows */
    '[data-sn="flows"] .sn-flow>li{position:relative}',
    '[data-sn="flows"] .sn-flow>li:not(:last-child):after{content:"";position:absolute;top:50%;right:-14px;width:14px;height:1px;background:#9FB1AE}',
    '[data-sn="flows"] .sn-node{height:100%;transition:border-color .25s,box-shadow .25s,background-color .25s}',
    '[data-sn="flows"] .sn-node.sx-run{border-color:#0E7F6E;box-shadow:0 0 0 4px rgba(46,211,180,.22)}',
    '[data-sn="flows"] .sn-node.sx-done{background:#F2FAF8}',
    '[data-sn="flows"] .sn-node.sx-done .sn-node-n:after{content:" \\2713";color:#0E7F6E}',
    '[data-sn="flows"].sx-js:not(.sx-dev-open) .sn-dev{display:none}',
    '@media (max-width:991px){[data-sn="flows"] .sn-flow>li:after{display:none}}',
    /* source */
    '[data-sn="source"] .sn-tl-step{transition:color .3s,border-color .3s}',
    '[data-sn="source"] .sn-tl-step.sx-on{color:#0E1A1B;border-left-color:#2ED3B4}',
    '[data-sn="source"] .sn-tl-step.sx-ok{color:#0E1A1B;border-left-color:#0E1A1B}',
    '[data-sn="source"] .sn-aff-row{transition:background-color .35s}',
    '[data-sn="source"] .sn-aff-row.sx-hit{background:#E9F8F4}',
    /* knowledge */
    '.sx-dev{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:flex;flex-direction:column;background:#0E1A1B;box-shadow:0 30px 60px -36px rgba(14,26,27,.6)}',
    '.sx-dev.is-monitor{width:78%;aspect-ratio:16/10;padding:10px;border-radius:14px}',
    '.sx-dev.is-tablet{width:56%;aspect-ratio:4/3;padding:14px;border-radius:22px}',
    '.sx-dev.is-browser{width:80%;aspect-ratio:16/10;padding:0;border-radius:12px;background:#fff;border:1px solid #DCE3E1}',
    '.sx-dev.is-chat{width:70%;padding:0;border-radius:14px;background:#fff;border:1px solid #DCE3E1}',
    '.sx-dev.is-phone{width:31%;min-width:190px;max-height:92%;aspect-ratio:9/18.5;padding:9px;border-radius:30px}',
    '.sx-scr{position:relative;flex:1;border-radius:6px;background:#F4F5F2;overflow:hidden}',
    '.sx-dev.is-phone .sx-scr{border-radius:22px}',
    '.sx-dev.is-tablet .sx-scr{border-radius:10px}',
    '.sx-scr img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}',
    '.sx-addr{display:flex;align-items:center;gap:6px;padding:9px 12px;border-bottom:1px solid #E7ECEA;font-size:12px;color:#5F716F}',
    '.sx-addr i{width:8px;height:8px;border-radius:50%;background:#DCE3E1}',
    '.sx-addr span{margin-left:8px;padding:3px 10px;border-radius:999px;background:#F4F5F2}',
    '.sx-ui{position:absolute;left:12px;top:12px;max-width:62%;padding:10px 12px;border-radius:10px;background:rgba(255,255,255,.95);border:1px solid #DCE3E1}',
    '.sx-dev.is-phone .sx-ui{left:10px;right:10px;top:auto;bottom:10px;max-width:none}',
    '.sx-ui b{display:block;font-size:11.5px;color:#0E7F6E}',
    '.sx-ui strong{display:block;margin-top:2px;font-size:14px;line-height:1.3;color:#0E1A1B}',
    '.sx-ui p{margin:4px 0 0;font-size:12.5px;line-height:1.45;color:#3F5452}',
    '.sx-ui code{display:block;margin-top:6px;padding:6px 8px;border-radius:6px;background:#0E1A1B;color:#A7F0E0;font:11.5px/1.4 ui-monospace,Menlo,monospace;white-space:normal;word-break:break-all}',
    '.sx-chatlog{display:flex;flex-direction:column;gap:10px;padding:16px}',
    '.sx-chatlog p{margin:0;max-width:85%;padding:10px 12px;border-radius:12px;font-size:13.5px;line-height:1.45}',
    '.sx-chatlog .is-me{align-self:flex-end;background:#0E1A1B;color:#fff}',
    '.sx-chatlog .is-ai{background:#F4F5F2;color:#0E1A1B}',
    '.sx-chatlog small{display:block;margin-top:6px;color:#5F716F;font-size:11.5px}',
    '.sx-chatimg{display:block;height:140px;margin-top:8px;border-radius:10px;background:#fff center/contain no-repeat}',
    '@media (max-width:767px){.sx-dev.is-monitor,.sx-dev.is-browser{width:92%}.sx-dev.is-tablet{width:84%}.sx-dev.is-chat{width:92%}.sx-dev.is-phone{width:48%}.sx-ui{max-width:84%;padding:8px 10px}.sx-ui p{display:none}}',
    /* analytics */
    '[data-sn="analytics"] .sn-loop.sx-on .sn-loop-item{position:absolute;transform:translate(-50%,-50%);padding:7px 12px;border-radius:999px;background:#fff;border:1px solid #DCE3E1;white-space:nowrap;transition:border-color .3s,box-shadow .3s;z-index:2}',
    '[data-sn="analytics"] .sn-loop-item.sx-ping{border-color:#0E7F6E;box-shadow:0 0 0 4px rgba(46,211,180,.25)}',
    '[data-sn="analytics"] .sx-loopsvg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}',
    '[data-sn="analytics"] .sx-loopsvg circle.ring{fill:none;stroke:#C9D3D1;stroke-width:.4}',
    '[data-sn="analytics"] .sx-loopsvg circle.dot{fill:#0E7F6E}',
    '[data-sn="analytics"] .sx-center{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:48%;aspect-ratio:1/1;border-radius:50%;background:#F4F5F2 center/86% no-repeat}',
    '[data-sn="analytics"] .sn-feed-item.sx-sent .sn-feed-act{color:#0E7F6E;text-decoration:none;cursor:default}',
    '[data-sn="analytics"] .sx-legend{position:absolute;left:12px;bottom:12px;z-index:3;display:flex;align-items:center;gap:8px;font-size:12px;color:#3F5452}',
    '[data-sn="analytics"] .sx-legend i{display:block;width:60px;height:6px;border-radius:3px;background:linear-gradient(90deg,#E9F4F1,#2ED3B4)}',
    /* closing */
    '[data-sn="closing"] .sx-front,[data-sn="closing"] .sx-back{position:absolute;inset:0}',
    '[data-sn="closing"] .sx-front{z-index:2}',
    '[data-sn="closing"] .sx-back{z-index:1}',
    '[data-sn="closing"] .sx-handle{position:absolute;top:0;bottom:0;z-index:5;width:2px;margin-left:-1px;background:#0E1A1B;cursor:ew-resize}',
    '[data-sn="closing"] .sx-knob{position:absolute;left:50%;top:50%;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;background:#0E1A1B;color:#fff;display:flex;align-items:center;justify-content:center;font-size:16px;border:0;cursor:ew-resize}',
    '[data-sn="closing"] .sx-lab{position:absolute;top:16px;z-index:5;padding:5px 10px;border-radius:999px;background:rgba(255,255,255,.92);border:1px solid #DCE3E1;font:600 12px/1.2 "Inter Tight",system-ui,sans-serif;color:#0E1A1B}',
    '[data-sn="closing"] .sn-compare{touch-action:pan-y;cursor:ew-resize}',
    /* JS-toggled states (Webflow renames repeated combo classes per block, e.g. is-active-7, so the bundle owns these) */
    '[data-sn] .sn-app-tab.is-active{background-color:#0E1A1B;color:#fff;border-color:#0E1A1B}',
    '[data-sn] .sn-studio-panel{display:none}[data-sn] .sn-studio-panel.is-active{display:block}',
    '[data-sn] .sn-node.is-active{border-color:#0E1A1B}',
    '[data-sn] .sn-env-tab.is-active{color:#0E1A1B;border-bottom-color:#0E1A1B}',
    '[data-sn] .sn-env-cap{display:none}[data-sn] .sn-env-cap.is-active{display:block}',
    /* form */
    '[data-sn] .sn-input.sx-bad{border-color:#E0846B!important}',
    '[data-sn] .sx-ferr{margin:8px 0 0;font-size:13px;color:#F2A58E}',
    '[data-sn] .sn-submit[disabled]{opacity:.6;cursor:wait}',
    '[data-sn] .sx-done-h{margin:0 0 6px;font-size:22px;font-weight:600;color:#F4F5F2}',
    '[data-sn] .sx-cal{display:block;width:100%;height:700px;margin-top:16px;border:0;border-radius:12px;background:#fff}',
    '[data-sn] .sn-form-done a{color:#5FE0C6}',
    /* build on Synode */
    '[data-sn="platform"] .sn-plat-tab.is-active{background-color:#1B3133;color:#F4F5F2}',
    '[data-sn="platform"] .sn-code{min-height:420px}',
    '.sx-cl{display:flex;flex-direction:column;grid-row-gap:3px;margin:0 0 14px;animation:sxCl .35s ease both}',
    '.sx-ck{font-size:11px;letter-spacing:.05em;text-transform:uppercase;color:#6F8784}',
    '.sx-ct{color:#E6ECEA;white-space:normal}',
    '.sx-cl.is-call .sx-ct{color:#7FE3CF}',
    '.sx-cl.is-ret .sx-ct{color:#B9CFCA}',
    '.sx-pre{overflow-x:auto;animation:sxCl .35s ease both}',
    '.sx-pl{display:block;white-space:pre;color:#CFE0DC}',
    '.sx-pl.is-req{color:#7FE3CF}',
    '.sx-pl.is-hook{color:#A7F0E0;margin-top:2px}',
    '.sx-cnote{margin:16px 0 0;font:400 14px/1.5 "Inter Tight",system-ui,sans-serif;color:#A9C2BD}',
    '@keyframes sxCl{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}',
    '@media (prefers-reduced-motion:reduce){[data-sn] *{transition:none!important;animation:none!important}}'
  ].join('\n');
  var st = el('style'); st.id = 'syn-home-v2-css'; st.textContent = CSSTEXT; doc.head.appendChild(st);

  /* ---------- 01 hero: physical product, digital product, then its knowledge ---------- */
  function Hero(root) {
    var pin = $('.sn-hero-pin', root), stage = $('[data-sn-viewer="hero"]', root), intro = $('[data-sn-step="0"]', root);
    var steps = $$('.sn-hero-step', root), pins = $$('.sn-pin', root);
    var wide = G.innerWidth > 991;
    var v = viewer(stage, { fit: wide ? 1.04 : 0.9, shiftX: wide ? -0.14 : 0, yaw: 0.95, pitch: 0.2, digitalEdge: TEAL, hover: false, maxDpr: 1.5 });
    if (!v) return;
    v.canvas.style.opacity = '0'; v.canvas.style.transition = 'opacity .6s ease';
    v.on('frame', function first() { if (v._shown) return; v._shown = true; requestAnimationFrame(function () { v.canvas.style.opacity = '1'; setTimeout(function () { stage.style.backgroundImage = 'none'; }, 700); }); });
    v.setModel(P.get(PRODUCT)); v.xrayIds = D.shell;
    root.classList.add('sx-js');
    var ns = 'http://www.w3.org/2000/svg', ov = el('div', 'sx-ov'), svg = doc.createElementNS(ns, 'svg'); ov.appendChild(svg); pin.appendChild(ov);
    ov.style.zIndex = 3;
    var lines = pins.map(function () { var l = doc.createElementNS(ns, 'line'); svg.appendChild(l); var c = doc.createElementNS(ns, 'circle'); c.setAttribute('r', '2.6'); svg.appendChild(c); return [l, c]; });
    var prog = el('div', 'sx-prog'); [0, 1, 2, 3].forEach(function () { prog.appendChild(el('i')); }); pin.appendChild(prog);
    var progI = $$('i', prog);
    var LEFT = (D.hero && D.hero.left) || {}, shown = pins.map(function () { return 0; });
    function layoutPins() {
      var pr = pin.getBoundingClientRect(), sr = stage.getBoundingClientRect(), ox = sr.left - pr.left, oy = sr.top - pr.top;
      var A = {}; v.anchors().forEach(function (a) { A[a.id] = a; });
      var cols = [[], []];
      pins.forEach(function (p, i) {
        var id = p.getAttribute('data-sn-pin'), a = A[id];
        if (!a || getComputedStyle(p).display === 'none') { lines[i][0].style.strokeOpacity = 0; lines[i][1].style.opacity = 0; return; }
        cols[LEFT[id] ? 0 : 1].push({ p: p, i: i, ax: ox + a.x, ay: oy + a.y, h: p.offsetHeight, w: p.offsetWidth });
      });
      var narrow = sr.width < 560, top = oy + (narrow ? 12 : 70), bottom = oy + sr.height - (narrow ? 12 : 70);
      cols.forEach(function (col, side) {
        col.sort(function (a, b) { return a.ay - b.ay; });
        var y = top;
        col.forEach(function (c) { c.y = Math.max(c.ay - c.h / 2, y); y = c.y + c.h + 14; });
        var over = y - 14 - bottom; if (over > 0) col.forEach(function (c) { c.y -= over; });
        col.forEach(function (c) {
          var x = side ? ox + sr.width - c.w - (narrow ? 8 : 28) : ox + (narrow ? 8 : 28);
          c.p.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(c.y) + 'px)';
          var ex = side ? x : x + c.w, ey = c.y + c.h / 2, L = lines[c.i];
          L[0].setAttribute('x1', c.ax); L[0].setAttribute('y1', c.ay); L[0].setAttribute('x2', ex); L[0].setAttribute('y2', ey);
          L[0].style.strokeOpacity = shown[c.i] ? 0.4 : 0; L[1].setAttribute('cx', c.ax); L[1].setAttribute('cy', c.ay); L[1].style.opacity = shown[c.i] ? 1 : 0;
        });
      });
    }
    v.on('frame', layoutPins);
    function setStep(n) {
      intro.classList.toggle('sx-off', n > 0);
      steps.forEach(function (s, i) { s.classList.toggle('sx-on', i + 1 === n); });
      progI.forEach(function (b, i) { b.classList.toggle('sx-on', i <= n); });
    }
    function setPins(k) {
      var ch = false;
      pins.forEach(function (p, i) { var on = i < k; if (on !== !!shown[i]) { shown[i] = on ? 1 : 0; p.classList.toggle('sx-on', on); ch = true; } });
      if (ch) v.kick();
    }
    pins.forEach(function (p) {
      var id = p.getAttribute('data-sn-pin');
      p.addEventListener('mouseenter', function () { v.select(id, true); });
      p.addEventListener('mouseleave', function () { v.select(null, true); });
    });
    v.on('pick', function (r) { v.select(r.id && pid(r.id) !== v.sel ? pid(r.id) : null, true); });
    if (reduced) { setStep(0); setPins(pins.length); return; }
    function canStick() {
      var clip = G.CSS && G.CSS.supports && G.CSS.supports('overflow', 'clip');
      for (var e = root.parentElement; e && e !== doc.body && e !== doc.documentElement; e = e.parentElement) {
        var cs = getComputedStyle(e);
        if (/hidden|auto|scroll/.test(cs.overflowX + ' ' + cs.overflowY)) { if (clip) e.style.overflow = 'clip'; else return false; }
      }
      return true;
    }
    root.classList.add('sx-scrub');
    if (!canStick()) root.classList.add('sx-tf');
    var last = -1, ticking = false, step = 0;
    function update() {
      ticking = false;
      var r = root.getBoundingClientRect(), vh = G.innerHeight, span = r.height - vh;
      if (span <= 0) return;
      if (root.classList.contains('sx-tf')) { pin.style.transform = 'translateY(' + Math.min(Math.max(-r.top, 0), span) + 'px)'; }
      else if (r.top < -40 && r.bottom > vh + 40 && Math.abs(pin.getBoundingClientRect().top) > 3) { root.classList.add('sx-tf'); pin.style.transform = 'translateY(' + Math.min(Math.max(-r.top, 0), span) + 'px)'; }
      var p = Math.min(Math.max(-r.top / span, 0), 1);
      if (Math.abs(p - last) < 0.0005) return; last = p;
      var n = p < 0.1 ? 0 : p < 0.33 ? 1 : p < 0.58 ? 2 : 3;
      if (n !== step) { step = n; setStep(n); track('syn_hero_step', { step: n }); }
      /* 1: assembly as a CAD drawing, 2: shaded again with the outer shell see-through (engine layer), 3: knowledge pins */
      v.shade = v.tShade = 1 - sm(0.12, 0.26, p) + sm(0.34, 0.44, p);
      v.xray = v.tXray = sm(0.38, 0.5, p) - sm(0.62, 0.72, p);
      v.partTint = v.xray > 0.01 ? { engine: 0.5 * v.xray } : null;
      v.tYaw = 0.95 - 0.55 * sm(0.08, 0.7, p); v.tPitch = 0.2 + 0.12 * sm(0.3, 0.55, p) - 0.04 * sm(0.62, 0.8, p); v.tZoom = 1 + 0.06 * sm(0.55, 0.8, p);
      v.userTouched = true;
      setPins(Math.floor(sm(0.66, 0.9, p) * (pins.length + 0.999)));
      v.kick();
    }
    function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
    G.addEventListener('scroll', onScroll, { passive: true });
    G.addEventListener('resize', onScroll);
    setStep(0); update();
  }

  /* ---------- 02 a better way to build ---------- */
  function Better(root) {
    var stage = $('[data-sn-scatter="stage"]', root), calm = $('[data-sn-calm="stage"]', root); if (!stage || !calm) return;
    var scraps = $$('.sn-scrap', root), ns = 'http://www.w3.org/2000/svg';
    root.classList.add('sx-js');
    var pos = [[4, 6], [52, 2], [22, 30], [62, 34], [8, 62], [44, 66], [70, 74], [30, 86]];
    var tangle = doc.createElementNS(ns, 'svg'); tangle.setAttribute('class', 'sx-tangle'); tangle.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none';
    stage.insertBefore(tangle, stage.firstChild);
    var tags = [];
    var img = el('img', 'sx-calm-img'); img.alt = ''; calm.appendChild(img);
    var ov = el('div', 'sx-ov'), osvg = doc.createElementNS(ns, 'svg'); ov.appendChild(osvg); calm.appendChild(ov);
    scraps.forEach(function (s) {
      var c = el('span', 'sx-calm-tag', esc(s.textContent)); c.setAttribute('data-sn-part', s.getAttribute('data-sn-part')); calm.appendChild(c); tags.push(c);
      function hl(on) { s.classList.toggle('sx-hl', on); c.classList.toggle('sx-hl', on); }
      [s, c].forEach(function (e) { e.addEventListener('mouseenter', function () { hl(true); }); e.addEventListener('mouseleave', function () { hl(false); }); });
    });
    var snapW = 0, anchors = [];
    function layout() {
      var W = stage.clientWidth, H = stage.clientHeight; if (!W) return;
      tangle.innerHTML = '';
      var pts = scraps.map(function (s, i) {
        var x = pos[i][0] / 100 * W, y = pos[i][1] / 100 * H; x = Math.max(0, Math.min(x, W - s.offsetWidth - 4)); y = Math.max(0, Math.min(y, H - s.offsetHeight - 4));
        s.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px) rotate(' + D.better.scrapRot[i] + 'deg)';
        return [x + s.offsetWidth / 2, y + s.offsetHeight / 2];
      });
      [[0, 3], [1, 4], [2, 6], [5, 1], [7, 2], [3, 5], [6, 0], [4, 7]].forEach(function (e) {
        var a = pts[e[0]], b = pts[e[1]], mx = (a[0] + b[0]) / 2 + (e[0] % 2 ? 60 : -60), my = (a[1] + b[1]) / 2 + (e[1] % 2 ? -40 : 40);
        var pth = doc.createElementNS(ns, 'path'); pth.setAttribute('d', 'M' + a[0] + ' ' + a[1] + ' Q' + mx + ' ' + my + ' ' + b[0] + ' ' + b[1]); tangle.appendChild(pth);
      });
      var CW = calm.clientWidth, CH = calm.clientHeight; if (!CW) return;
      if (Math.abs(CW - snapW) > 20) {
        var s = snap(PRODUCT, { w: Math.round(CW * 0.64), h: CH, style: 'drawing', digitalEdge: TEAL, grid: false, fit: 0.92, yaw: 0.75, pitch: 0.2 });
        if (s) { img.src = s.url; img.style.left = Math.round(CW * 0.18) + 'px'; img.style.width = Math.round(CW * 0.64) + 'px'; anchors = s.anchors.map(function (a) { return { id: a.id, x: a.x + CW * 0.18, y: a.y }; }); snapW = CW; }
      }
      var A = {}; anchors.forEach(function (a) { A[a.id] = a; });
      osvg.innerHTML = '';
      var cols = [[], []];
      tags.forEach(function (c) { var a = A[c.getAttribute('data-sn-part')]; if (!a) { c.style.display = 'none'; return; } cols[a.x < CW * 0.5 ? 0 : 1].push({ c: c, a: a }); });
      cols.forEach(function (col, side) {
        col.sort(function (p, q) { return p.a.y - q.a.y; });
        col.forEach(function (o, k) {
          var h = o.c.offsetHeight, w = o.c.offsetWidth, y = (k + 1) / (col.length + 1) * CH - h / 2, x = side ? CW - w : 0;
          o.c.style.left = x + 'px'; o.c.style.top = y + 'px';
          var l = doc.createElementNS(ns, 'line'); l.setAttribute('x1', o.a.x); l.setAttribute('y1', o.a.y); l.setAttribute('x2', side ? x : x + w); l.setAttribute('y2', y + h / 2); osvg.appendChild(l);
          var d = doc.createElementNS(ns, 'circle'); d.setAttribute('cx', o.a.x); d.setAttribute('cy', o.a.y); d.setAttribute('r', '2.4'); osvg.appendChild(d);
        });
      });
    }
    layout();
    if (!reduced) scraps.forEach(function (s, i) { s.style.setProperty('--dx', (i % 2 ? 5 : -5) + 'px'); s.style.setProperty('--dy', (i % 3 ? -6 : 6) + 'px'); s.style.animationDelay = (-i * 0.9) + 's'; s.classList.add('sx-drift'); });
    if (G.ResizeObserver) new ResizeObserver(function () { layout(); }).observe(calm);
  }

  /* ---------- 03 start with your engineering ---------- */
  function Engineering(root) {
    var cadStage = $('[data-sn-cadview]', root), synStage = $('[data-sn-viewer="engineering"]', root), props = $('[data-sn-props]', root), bridge = $('[data-sn-bridge]', root);
    var items = $$('.sn-tree-item', root);
    if (bridge && !reduced) [0, 0.8, 1.6].forEach(function (d) { var dot = el('span', 'sx-dot'); dot.style.animationDelay = d + 's'; bridge.appendChild(dot); });
    var cad = viewer(cadStage, { fit: 0.86, yaw: 0.8, pitch: 0.25, style: 'lines', lineColor: '#3A4A48', grid: false, hover: false });
    var syn = viewer(synStage, { fit: 0.86, yaw: 0.8, pitch: 0.25, maxDpr: 1.5 });
    if (cad) cad.setModel(P.get(PRODUCT));
    if (syn) syn.setModel(P.get(PRODUCT));
    function sel(id) {
      id = pid(id);
      items.forEach(function (i) { i.classList.toggle('sx-on', i.getAttribute('data-sn-part') === id); });
      var inner = D.inner.indexOf(id) >= 0;
      [cad, syn].forEach(function (v) { if (!v) return; v.select(id, true); v.xrayIds = D.shell; v.tXray = inner ? 1 : 0; v.kick(); });
      var p = D.parts[id];
      if (!props) return;
      if (!p) { props.innerHTML = '<p class="sx-hint">' + esc(t(D.ui.pick)) + '</p>'; return; }
      props.innerHTML = '<div class="sx-props"><p class="sx-props-k">' + esc(t(D.ui.fromCad)) + '</p><h3 class="sx-props-h">' + esc(t(p[0])) + '</h3><dl>' +
        '<div><dt>' + esc(t(D.ui.pn)) + '</dt><dd>' + p[1] + '</dd></div><div><dt>' + esc(t(D.ui.rev)) + '</dt><dd>' + p[2] + '</dd></div>' +
        '<div><dt>' + esc(t(D.ui.material)) + '</dt><dd>' + esc(t(p[3])) + '</dd></div><div><dt>' + esc(t(D.ui.linked)) + '</dt><dd>' + p[4] + ' ' + esc(t(D.ui.items)) + '</dd></div></dl></div>';
    }
    items.forEach(function (i) { btn(i, function () { sel(i.getAttribute('data-sn-part')); track('syn_eng_select', { part: i.getAttribute('data-sn-part') }); }); });
    [cad, syn].forEach(function (v) { if (v) v.on('pick', function (r) { if (r.id) sel(r.id); }); });
    sel('engine');
  }

  /* ---------- 04 Synode AI ---------- */
  function AI(root) {
    var box = $('[data-sn-ai]', root), stage = $('[data-sn-viewer="ai"]', root), promptEl = $('[data-sn-prompt]', root), run = $('[data-sn-act="run"]', root);
    var plan = $$('.sn-plan-step', root), lis = $$('.sn-tasks li', root), tasks = $$('.sn-task', root);
    var v = viewer(stage, { fit: 0.8, yaw: 0.85, pitch: 0.24, hover: false, dark: true });
    if (v) v.setModel(P.get(PRODUCT));
    root.classList.add('sx-js');
    var col = tasks.length ? tasks[0].closest('.sn-ai-col') : null, row = el('div', 'sx-row'), msg = el('p', 'sx-msg'), timers = [], phase = 'idle';
    msg.setAttribute('aria-live', 'polite');
    var gen = el('a', 'sx-b is-light', esc(t(D.ai.generate))); gen.href = '#'; gen.setAttribute('role', 'button');
    var appr = el('a', 'sx-b is-light', esc(t(D.ai.approveAll))); appr.href = '#'; appr.setAttribute('role', 'button');
    if (col) { col.appendChild(row); col.appendChild(msg); }
    var full = t(D.ai.typing);
    function clear() { timers.forEach(clearTimeout); timers = []; }
    function T(fn, ms) { timers.push(later(fn, ms)); }
    function key(a) { return a.getAttribute('data-sn-task'); }
    function union(onlyChecked) {
      var u = []; tasks.forEach(function (a) { if (onlyChecked && a.getAttribute('aria-checked') !== 'true') return; D.ai.tasks[key(a)].parts.forEach(function (p) { if (u.indexOf(p) < 0) u.push(p); }); });
      return u;
    }
    function status(a, txt, ok) {
      var s = $('.sx-st', a); if (!s) { s = el('span', 'sx-st'); a.lastElementChild.appendChild(s); }
      s.textContent = txt; s.classList.toggle('is-ok', !!ok);
    }
    function reset() {
      clear(); phase = 'idle'; row.innerHTML = ''; msg.textContent = '';
      plan.forEach(function (p) { p.classList.remove('sx-on', 'sx-ok'); });
      lis.forEach(function (l) { l.classList.remove('sx-in'); var x = $('.sx-act', l); if (x) x.remove(); });
      tasks.forEach(function (a) { a.setAttribute('aria-checked', 'true'); var s = $('.sx-st', a); if (s) s.remove(); });
      if (v) { v.setGhost(null); v.select(null, true); }
    }
    function stepPlan(i) { plan.forEach(function (p, j) { p.classList.toggle('sx-ok', j < i); p.classList.toggle('sx-on', j === i); }); }
    function go() {
      reset(); phase = 'plan'; run.textContent = t(D.ai.again);
      stepPlan(0);
      T(function () { stepPlan(1); if (v) v.setGhost(union(false)); }, 700);
      T(function () { stepPlan(2); lis.forEach(function (l, i) { T(function () { l.classList.add('sx-in'); }, i * 110); }); }, 1500);
      T(function () { phase = 'choose'; row.appendChild(gen); }, 1500 + lis.length * 110 + 200);
      track('syn_ai_run', {});
    }
    function draft() {
      var sel = tasks.filter(function (a) { return a.getAttribute('aria-checked') === 'true'; });
      if (!sel.length) { msg.textContent = t(D.ai.pickFirst); return; }
      phase = 'draft'; row.innerHTML = ''; msg.textContent = ''; stepPlan(3);
      if (v) v.setGhost(union(true));
      tasks.forEach(function (a) { if (a.getAttribute('aria-checked') !== 'true') status(a, t(D.ai.status.skipped)); });
      sel.forEach(function (a, i) {
        status(a, t(D.ai.status.writing));
        T(function () {
          status(a, t(D.ai.tasks[key(a)].out) + '. ' + t(D.ai.status.draft));
          var act = el('div', 'sx-act'), ok = el('a', '', esc(t(D.ai.approve))); ok.href = '#'; ok.setAttribute('role', 'button');
          act.appendChild(ok); a.parentNode.appendChild(act);
          btn(ok, function () { approve(a); });
        }, 700 + i * 550);
      });
      T(function () { phase = 'review'; stepPlan(4); row.appendChild(appr); }, 700 + sel.length * 550 + 100);
      track('syn_ai_draft', { n: sel.length });
    }
    function approve(a) {
      status(a, t(D.ai.tasks[key(a)].out) + '. ' + t(D.ai.status.approved), true);
      var x = $('.sx-act', a.parentNode); if (x) x.remove();
      var left = tasks.filter(function (b) { var s = $('.sx-st', b); return b.getAttribute('aria-checked') === 'true' && !(s && s.classList.contains('is-ok')); });
      if (!left.length) { phase = 'done'; row.innerHTML = ''; plan.forEach(function (p) { p.classList.remove('sx-on'); p.classList.add('sx-ok'); }); msg.textContent = t(D.ai.done); track('syn_ai_approved', {}); }
    }
    btn(gen, draft);
    btn(appr, function () { tasks.forEach(function (a) { if (a.getAttribute('aria-checked') === 'true' && $('.sx-act', a.parentNode)) approve(a); }); });
    tasks.forEach(function (a) {
      btn(a, function () {
        if (phase !== 'choose' && phase !== 'idle') return;
        a.setAttribute('aria-checked', a.getAttribute('aria-checked') === 'true' ? 'false' : 'true');
        if (v) v.setGhost(union(true));
      });
      a.addEventListener('mouseenter', function () { if (v) v.setGhost(D.ai.tasks[key(a)].parts); });
      a.addEventListener('mouseleave', function () { if (v) v.setGhost(phase === 'idle' ? null : union(phase !== 'plan')); });
    });
    btn(run, go);
    function type(done) {
      if (reduced) { promptEl.textContent = full; done(); return; }
      promptEl.textContent = ''; promptEl.classList.add('sx-typing'); var i = 0;
      (function tick() { i++; promptEl.textContent = full.slice(0, i); if (i < full.length) setTimeout(tick, 22); else { promptEl.classList.remove('sx-typing'); done(); } })();
    }
    whenNear(box, function () { type(function () { later(go, 400); }); }, '-20% 0px');
  }

  /* ---------- 05 Synode Studio ---------- */
  function Studio(root) {
    var stage = $('[data-sn-viewer="studio"]', root); if (!stage) return;
    var v = viewer(stage, { fit: 0.84, yaw: 0.8, pitch: 0.24, digitalEdge: TEAL, maxDpr: 1.5 });
    if (v) v.setModel(P.get(PRODUCT));
    var chip = el('div', 'sx-chip is-soft'); stage.appendChild(chip);
    var stepI = 0, app = 'instructions', SD = D.studio;
    function ui(k) { return $('[data-sn-ui="' + k + '"]', root); }
    function a(label, cls) { var x = el('a', 'sx-b ' + (cls || ''), esc(label)); x.href = '#'; x.setAttribute('role', 'button'); return x; }
    function resetView() { if (!v) return; v.hidden = {}; v.tXray = 0; v.setGhost(null); v.select(null, true); v.easeExplode(false); v.setStyle('shaded'); }
    function renderStep() {
      var u = ui('instructions'), s = SD.steps[stepI], n = SD.steps.length;
      u.innerHTML = '<p class="sx-step-k">' + esc(fmt(t(SD.stepOf), { i: stepI + 1, n: n })) + '</p><div class="sx-bar"><i style="width:' + Math.round((stepI + 1) / n * 100) + '%"></i></div><h4 class="sx-step-h">' + esc(t(s[0])) + '</h4><p class="sx-step-p">' + esc(t(s[1])) + '</p><div class="sx-btns"></div>';
      var bx = $('.sx-btns', u), prev = a(t(SD.prev), 'is-ghost'), next = a(stepI === n - 1 ? t(SD.restart) : t(SD.next));
      if (stepI === 0) prev.setAttribute('aria-disabled', 'true');
      bx.appendChild(prev); bx.appendChild(next);
      btn(prev, function () { if (stepI > 0) { stepI--; renderStep(); } });
      btn(next, function () { stepI = stepI === n - 1 ? 0 : stepI + 1; renderStep(); track('syn_studio_step', { step: stepI }); });
      if (v) { v.setGhost(s[2]); v.select(s[2][0], true); v.exTarget = s[3]; v.kick(); }
    }
    var built = {};
    var builders = {
      knowledge: function (u) {
        var ar = SD.article;
        u.innerHTML = '<div class="sx-card"><h4>' + esc(t(ar.t)) + '</h4><p>' + esc(t(ar.p)) + '</p><div class="sx-links">' + ar.parts.map(function (p) { return '<a href="#" role="button" data-p="' + p + '">' + esc(pname(p)) + '</a>'; }).join('') + '</div></div><div class="sx-qa"><button type="button" class="sx-q">' + esc(t(SD.q)) + '</button></div>';
        $$('[data-p]', u).forEach(function (x) { btn(x, function () { if (v) v.select(x.getAttribute('data-p'), true); }); });
        btn($('.sx-q', u), function (e, b) { if ($('.sx-a', u)) return; var ans = el('p', 'sx-a', esc(t(SD.a)) + '<small>' + esc(t(D.ui.sources)) + ': ' + esc(t(SD.src)) + '</small>'); b.parentNode.appendChild(ans); if (v) { v.setGhost([SD.askPart]); v.select(SD.askPart, true); } track('syn_studio_ask', {}); });
      },
      viewer: function (u) {
        var V = SD.viewer, ex = a(t(V.explode), 'is-ghost'), dr = a(t(V.drawing), 'is-ghost'), sh = a(t(V.share));
        var bx = el('div', 'sx-btns'); bx.appendChild(ex); bx.appendChild(dr); bx.appendChild(sh); u.appendChild(bx); u.appendChild(el('p', 'sx-hint', esc(t(V.hint))));
        u._ex = ex; u._dr = dr;
        btn(ex, function () { u._exOn = !u._exOn; ex.textContent = t(u._exOn ? V.assemble : V.explode); if (v) v.easeExplode(u._exOn); });
        btn(dr, function () { u._drOn = !u._drOn; dr.textContent = t(u._drOn ? V.shaded : V.drawing); if (v) v.setStyle(u._drOn ? 'drawing' : 'shaded'); });
        btn(sh, function () { try { navigator.clipboard.writeText(location.href.split('#')[0] + '#synode-studio'); } catch (er) { /* ignore */ } sh.textContent = t(V.copied); setTimeout(function () { sh.textContent = t(V.share); }, 1600); });
      },
      customizer: function (u) {
        SD.cust.forEach(function (c) {
          u.appendChild(el('p', 'sx-seg-l', esc(t(c[1]))));
          var seg = el('div', 'sx-seg'); seg.setAttribute('data-opt', c[0]); u.appendChild(seg);
          c[2].forEach(function (o, i) {
            var x = el('a', '', esc(t(o))); x.href = '#'; x.setAttribute('role', 'button'); x.setAttribute('aria-pressed', i === 0 ? 'true' : 'false'); seg.appendChild(x);
            btn(x, function () { $$('a', seg).forEach(function (y) { y.setAttribute('aria-pressed', y === x ? 'true' : 'false'); }); applyCust(); track('syn_customize', { opt: c[0], v: i }); });
          });
        });
        u.appendChild(el('p', 'sx-hint', esc(t(SD.custNote))));
        var sh = a(t(SD.custShare), 'is-ghost'), bx = el('div', 'sx-btns'); bx.appendChild(sh); u.appendChild(bx);
        btn(sh, function () { sh.textContent = t(SD.viewer.copied); setTimeout(function () { sh.textContent = t(SD.custShare); }, 1600); });
      },
      more: function (u) {
        var tl = el('div', 'sx-tiles'); u.appendChild(tl);
        SD.more.forEach(function (m) {
          var x = el('a', '', esc(t(m[0]))); x.href = '#'; x.setAttribute('role', 'button'); x.setAttribute('aria-pressed', 'false'); tl.appendChild(x);
          btn(x, function () { $$('a', tl).forEach(function (y) { y.setAttribute('aria-pressed', y === x ? 'true' : 'false'); }); if (v) { v.setGhost(m[1]); v.select(m[1][0], true); } });
        });
      }
    };
    function applyCust() {
      if (!v) return;
      $$('[data-sn-ui="customizer"] .sx-seg', root).forEach(function (seg) {
        var second = $$('a', seg)[1].getAttribute('aria-pressed') === 'true';
        v.hidden[seg.getAttribute('data-opt')] = second ? 1 : 0;
      });
      v.kick();
    }
    function show(k) {
      app = k;
      $$('[data-sn-panel]', root).forEach(function (p) { p.classList.toggle('is-active', p.getAttribute('data-sn-panel') === k); });
      var tab = $('[data-sn-app="' + k + '"]', root);
      chip.textContent = (tab ? tab.childNodes[0].textContent.trim() : k) + ', ' + D.product.name;
      resetView();
      if (k === 'instructions') renderStep();
      else if (!built[k] && builders[k]) { builders[k](ui(k)); built[k] = 1; }
      if (k === 'customizer') applyCust();
      if (k === 'viewer') { var u = ui('viewer'); u._exOn = false; u._drOn = false; if (u._ex) u._ex.textContent = t(SD.viewer.explode); if (u._dr) u._dr.textContent = t(SD.viewer.drawing); }
      track('syn_studio_app', { app: k });
    }
    if (v) v.on('pick', function (r) { if (app === 'viewer' || app === 'knowledge') v.select(r.id ? pid(r.id) : null, true); });
    group($$('[data-sn-app]', root), function (b) { show(b.getAttribute('data-sn-app')); });
    show('instructions');
  }

  /* ---------- 06 Synode Flows (coming soon) ---------- */
  function Flows(root) {
    var nodes = $$('.sn-node', root), detail = $('[data-sn-flow-detail]', root), runB = $('[data-sn-act="runflow"]', root), dev = $('[data-sn-act="dev"]', root);
    root.classList.add('sx-js');
    var timers = [], state = 'idle';
    var act = group(nodes, function (b) { detail.textContent = t(D.flows.detail[+b.getAttribute('data-sn-node')]); }, 'aria-pressed');
    function clear() { timers.forEach(clearTimeout); timers = []; }
    function mark(i) { nodes.forEach(function (n, j) { n.classList.toggle('sx-done', j < i); n.classList.toggle('sx-run', j === i); }); if (nodes[i]) { act(nodes[i]); detail.textContent = t(D.flows.detail[i]); } }
    function runTo(from, to, then) { for (var i = from; i <= to; i++) (function (k) { timers.push(later(function () { mark(k); if (k === to && then) then(); }, (k - from) * 900)); })(i); }
    btn(runB, function () {
      if (state === 'running') return;
      if (state === 'waiting') {
        state = 'running'; runB.textContent = t(D.flows.running);
        runTo(4, 4, function () { timers.push(later(function () { nodes.forEach(function (n) { n.classList.remove('sx-run'); n.classList.add('sx-done'); }); detail.textContent = t(D.flows.done); state = 'idle'; runB.textContent = t(D.flows.run); track('syn_flow_done', {}); }, 900)); });
        return;
      }
      clear(); state = 'running'; runB.textContent = t(D.flows.running); nodes.forEach(function (n) { n.classList.remove('sx-done', 'sx-run'); });
      runTo(0, 3, function () { state = 'waiting'; runB.textContent = t(D.flows.approve); detail.textContent = t(D.flows.detail[3]) + ' ' + t(D.flows.waiting) + '.'; });
      track('syn_flow_run', {});
    });
    btn(dev, function () { var open = !root.classList.contains('sx-dev-open'); root.classList.toggle('sx-dev-open', open); dev.setAttribute('aria-expanded', open ? 'true' : 'false'); dev.textContent = t(open ? D.flows.devHide : D.flows.devShow); });
  }

  /* ---------- 07 connected to the source ---------- */
  function Source(root) {
    var stage = $('[data-sn-viewer="source"]', root); if (!stage) return;
    var v = viewer(stage, { fit: 0.82, yaw: 0.75, pitch: 0.22, maxDpr: 1.5 });
    var b = $('[data-sn-act="change"]', root), lab = $('[data-sn-bind="rev"]', root), steps = $$('.sn-tl-step', root), rows = $$('.sn-aff-row', root);
    var tag = el('div', 'sx-tag3d', D.source.tagB); stage.appendChild(tag);
    var isC = false, timers = [], part = D.source.part;
    if (v) {
      v.setModel(P.get(PRODUCT)); v.select(part, true);
      v.on('frame', function () { var a = null; v.anchors().forEach(function (x) { if (x.id === part) a = x; }); if (a) { tag.style.left = a.x + 'px'; tag.style.top = a.y + 'px'; } });
    }
    function reset() {
      timers.forEach(clearTimeout); timers = []; isC = false;
      if (v) { v.setModel(P.get(PRODUCT), true); v.select(part, true); v.setGhost(null); }
      tag.textContent = D.source.tagB; tag.classList.remove('is-new'); lab.textContent = t(D.source.relB); b.textContent = t(D.source.sim);
      steps.forEach(function (s) { s.classList.remove('sx-on', 'sx-ok'); }); rows.forEach(function (r) { r.classList.remove('sx-hit'); });
    }
    function sim() {
      timers.forEach(clearTimeout); timers = []; isC = true; b.textContent = t(D.source.back);
      if (v) { v.setModel(P.get(PRODUCT_C), true); v.select(part, true); v.setGhost([part]); }
      tag.textContent = D.source.tagC; tag.classList.add('is-new');
      steps.forEach(function (s, i) {
        timers.push(later(function () {
          if (i > 0) { steps[i - 1].classList.remove('sx-on'); steps[i - 1].classList.add('sx-ok'); }
          s.classList.add('sx-on');
          if (i === 2) rows.forEach(function (r, j) { timers.push(later(function () { r.classList.add('sx-hit'); }, j * 110)); });
          if (i === 3) { lab.textContent = t(D.source.wait); if (v) v.setGhost(null); }
          if (i === steps.length - 1) timers.push(later(function () { s.classList.remove('sx-on'); s.classList.add('sx-ok'); lab.textContent = t(D.source.relC); }, 600));
        }, i * 700));
      });
      track('syn_change_sim', {});
    }
    btn(b, function () { if (isC) reset(); else sim(); });
  }

  /* ---------- 08 knowledge wherever work happens ---------- */
  function Knowledge(root) {
    var stage = $('[data-sn-envstage]', root); if (!stage) return;
    var cache = {};
    function shot(env, w, h) {
      var k = env + w + 'x' + h; if (cache[k]) return cache[k];
      var cfg = D.knowledge[env], o = { w: w, h: h, grid: false, fit: 0.82, yaw: env === 'portal' ? -0.6 : 0.8, pitch: 0.22 };
      if (cfg.parts.length) { o.partTint = {}; cfg.parts.forEach(function (p) { o.partTint[p] = 0.5; }); }
      if (env === 'training') { o.style = 'drawing'; o.digitalEdge = TEAL; o.partTint = { brakes: 0.6 }; }
      var s = snap(PRODUCT, o); return (cache[k] = s ? s.url : '');
    }
    function render(env) {
      var cfg = D.knowledge[env], u = cfg.ui, W = stage.clientWidth || 700;
      stage.innerHTML = '';
      var dev = el('div', 'sx-dev is-' + cfg.dev); stage.appendChild(dev);
      if (cfg.dev === 'chat') {
        dev.innerHTML = '<div class="sx-addr"><i></i><i></i><i></i><span>' + esc(FR ? 'Votre assistant' : 'Your assistant') + '</span></div><div class="sx-chatlog"><p class="is-me">' + esc(t(u[0])) + '</p><p class="is-ai">' + esc(t(u[1])) + '<span class="sx-chatimg"></span><small>' + esc(t(D.ui.sources)) + ': ' + esc(t(u[2])) + '</small></p></div>';
        $('.sx-chatimg', dev).style.backgroundImage = 'url(' + shot(env, 460, 220) + ')';
        return;
      }
      var head = cfg.dev === 'browser' ? '<div class="sx-addr"><i></i><i></i><i></i><span>' + esc(t(u[0])) + '</span></div>' : '';
      var w = cfg.dev === 'phone' ? 260 : Math.round(W * 0.8), h = cfg.dev === 'phone' ? 520 : Math.round(w * 0.62);
      dev.innerHTML = head + '<div class="sx-scr"><img alt=""><div class="sx-ui">' + (cfg.dev === 'browser' ? '' : '<b>' + esc(t(u[0])) + '</b>') + '<strong>' + esc(t(u[1])) + '</strong>' + (env === 'apps' ? '<code>' + esc(t(u[2])) + '</code>' : '<p>' + esc(t(u[2])) + '</p>') + '</div></div>';
      $('.sx-scr img', dev).src = shot(env, w, h);
    }
    var caps = $$('[data-sn-cap]', root);
    group($$('[data-sn-env]', root), function (b) {
      var env = b.getAttribute('data-sn-env');
      caps.forEach(function (c) { c.classList.toggle('is-active', c.getAttribute('data-sn-cap') === env); });
      render(env); track('syn_env', { env: env });
    });
    render('workstation');
  }

  /* ---------- 09 Synode Analytics ---------- */
  function Analytics(root) {
    var loop = $('[data-sn-loop]', root), stage = $('[data-sn-viewer="analytics"]', root), items = $$('.sn-loop-item', root);
    var ns = 'http://www.w3.org/2000/svg';
    if (loop) {
      loop.classList.add('sx-on');
      var center = el('span', 'sx-center'); loop.appendChild(center);
      var s = snap(PRODUCT, { w: 300, h: 300, style: 'drawing', digitalEdge: TEAL, grid: false, fit: 0.92 }); if (s) center.style.backgroundImage = 'url(' + s.url + ')';
      var svg = doc.createElementNS(ns, 'svg'); svg.setAttribute('class', 'sx-loopsvg'); svg.setAttribute('viewBox', '0 0 100 100');
      svg.innerHTML = '<circle class="ring" cx="50" cy="50" r="38"/>' + (reduced ? '' : '<circle class="dot" r="1.6"><animateMotion dur="9s" repeatCount="indefinite" path="M50,12 a38,38 0 1,1 -0.01,0"/></circle>');
      loop.insertBefore(svg, loop.firstChild);
      items.forEach(function (it, i) { var ang = -Math.PI / 2 + i / items.length * Math.PI * 2; it.style.left = (50 + Math.cos(ang) * 38) + '%'; it.style.top = (50 + Math.sin(ang) * 38) + '%'; });
    }
    var v = viewer(stage, { fit: 0.84, yaw: 0.75, pitch: 0.24, maxDpr: 1.5 });
    if (v) { v.setModel(P.get(PRODUCT)); v.partTint = D.analytics.heat; v.partTintColor = S.hex('#2ED3B4'); v.kick(); }
    if (stage) stage.appendChild(el('div', 'sx-legend', '<span>' + esc(FR ? 'Temps passé' : 'Time spent') + '</span><i></i>'));
    function ping() { if (!items[0]) return; items[0].classList.add('sx-ping'); setTimeout(function () { items[0].classList.remove('sx-ping'); }, 1800); }
    $$('[data-sn-send]', root).forEach(function (x) {
      btn(x, function () {
        var li = x.closest('.sn-feed-item'); if (li.classList.contains('sx-sent')) return;
        var p = x.getAttribute('data-sn-send'); li.classList.add('sx-sent'); x.textContent = fmt(t(D.analytics.sent), { p: pname(p) }); x.setAttribute('aria-disabled', 'true');
        if (v) { v.select(p, true); setTimeout(function () { v.select(null, true); }, 2200); }
        ping(); track('syn_an_send', { part: p });
      });
    });
  }


  /* ---------- build on Synode: an agent, the API and an embed reading the same product data ---------- */
  function Platform(root) {
    var code = $('[data-sn-code]', root), stage = $('[data-sn-viewer="platform"]', root); if (!code) return;
    var v = stage ? viewer(stage, { fit: 0.84, yaw: 0.62, pitch: 0.26, hover: false, dark: true, grid: false, maxDpr: 1.5 }) : null;
    if (v) { v.setModel(P.get(PRODUCT)); v.xrayIds = D.shell; }
    root.classList.add('sx-js');
    var PD = D.platform, timers = [];
    function line(cls, k, txt) { var p = el('p', 'sx-cl ' + cls); if (k) p.appendChild(el('span', 'sx-ck', esc(k))); p.appendChild(el('span', 'sx-ct', esc(txt))); return p; }
    function focus(part) { if (!v) return; v.select(part, true); v.tXray = 1; v.kick(); }
    function show(k) {
      timers.forEach(clearTimeout); timers = [];
      var d = PD[k]; if (!d) return; code.innerHTML = '';
      if (v) { v.select(null, true); v.tXray = 0; v.kick(); }
      if (d.lines) {
        d.lines.forEach(function (L, i) { timers.push(later(function () { code.appendChild(line('is-' + L[0], t(L[1]), t(L[2]))); if (i === 2) focus(d.part); }, i * 700)); });
      } else {
        var pre = el('div', 'sx-pre');
        d.code.forEach(function (c) { pre.appendChild(el('span', 'sx-pl' + (/^webhook/.test(c) ? ' is-hook' : /^(GET|<)/.test(c) ? ' is-req' : ''), c ? esc(c) : '&nbsp;')); });
        code.appendChild(pre);
        if (d.note) code.appendChild(el('p', 'sx-cnote', esc(t(d.note))));
        timers.push(later(function () { focus(d.part); }, 300));
      }
      track('syn_platform_tab', { tab: k });
    }
    group($$('[data-sn-plat]', root), function (b) { show(b.getAttribute('data-sn-plat')); });
    whenNear(code, function () { show('agent'); }, '-15% 0px');
  }

  /* ---------- 10 industries: pre-rendered product images; procedural products render on the fly ---------- */
  function Industries(root) {
    $$('[data-sn-img],[data-sn-thumb]', root).forEach(function (e) {
      var im = e.getAttribute('data-sn-img');
      if (im) { P.image(im).then(function (u) { e.style.backgroundImage = 'url(' + u + ')'; }, function () { /* card keeps its text */ }); return; }
      var m = e.getAttribute('data-sn-thumb'), night = e.parentNode.classList.contains('is-night'), yaw = parseFloat(e.getAttribute('data-sn-yaw'));
      var w = e.clientWidth || 520, h = e.clientHeight || 300;
      var o = night ? { w: w, h: h, style: 'lines', lineColor: '#5FE0C6', grid: false, fit: 0.9, yaw: isNaN(yaw) ? 0.85 : yaw, pitch: 0.22 } : { w: w, h: h, grid: false, fit: 0.9, yaw: isNaN(yaw) ? 0.75 : yaw, pitch: 0.22 };
      var s = snap(m, o); if (s) e.style.backgroundImage = 'url(' + s.url + ')';
    });
  }

  /* ---------- working-session form → HubSpot Forms API (portal and form from data attributes) ---------- */
  var MEET = 'https://meetings.hubspot.com/eddine-alimat/synode';
  function SessionForm(root) {
    var f = $('[data-sn-form="hubspot"]', root); if (!f || f._sn) return; f._sn = 1;
    var done = $('[data-sn-form-done]', root), btnS = $('[type="submit"]', f), label = btnS ? btnS.value : '';
    var portal = f.getAttribute('data-hs-portal'), formId = f.getAttribute('data-hs-form'), started = false;
    var variant = function () { return doc.documentElement.getAttribute('data-ab') || ''; };
    whenNear(f, function () { track('syn_form_view', { form: 'session' }); }, '0px');
    f.addEventListener('focusin', function () { if (!started) { started = true; track('syn_form_start', { form: 'session' }); } });
    /* Webflow renames inputs on import (name → "field"), so fields are found by their ids first */
    function field(n) { return doc.getElementById('sn-f-' + n) || f.querySelector('[name="' + n + '"]'); }
    function val(n) { var e = field(n); return e ? String(e.value || '').trim() : ''; }
    function msg(t) { var m = $('.sx-ferr', f); if (!m) { m = el('p', 'sx-ferr'); m.setAttribute('role', 'alert'); f.appendChild(m); } m.textContent = t; }
    function post(rows) {
      var m = doc.cookie.match(/(?:^|;\s*)hubspotutk=([^;]+)/), body = { fields: rows.map(function (x) { return { objectTypeId: '0-1', name: x[0], value: x[1] }; }), context: { pageUri: location.href, pageName: doc.title } };
      if (m) body.context.hutk = m[1];
      return fetch('https://api.hsforms.com/submissions/v3/integration/submit/' + encodeURIComponent(portal) + '/' + encodeURIComponent(formId), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    }
    function send(rows) {
      return post(rows).then(function (r) {
        if (r.ok) return true;
        return r.text().then(function (t) {
          /* the HubSpot form may not define every field: drop rejected ones, keep their values in the message, retry once */
          var bad = []; t.replace(/fields\.([a-z0-9_]+)/gi, function (x, k) { if (k !== 'email' && bad.indexOf(k) < 0) bad.push(k); return x; });
          if (r.status === 400 && bad.length) {
            var extra = rows.filter(function (x) { return bad.indexOf(x[0]) >= 0 && x[0] !== 'message'; }).map(function (x) { return x[0] + ': ' + x[1]; });
            rows = rows.filter(function (x) { return bad.indexOf(x[0]) < 0; });
            var mm = rows.filter(function (x) { return x[0] === 'message'; })[0]; if (mm && extra.length) mm[1] += '\n' + extra.join('\n');
            return post(rows).then(function (r2) { if (!r2.ok) throw new Error('hubspot ' + r2.status); return true; });
          }
          throw new Error('hubspot ' + r.status);
        });
      });
    }
    function submit(ev) {
      ev.preventDefault(); ev.stopPropagation(); if (ev.stopImmediatePropagation) ev.stopImmediatePropagation();
      if (f._busy) return;
      var name = val('name'), email = val('email'), company = val('company'), interest = val('interest') || 'Not specified', bad = [];
      ['name', 'email', 'company'].forEach(function (n) { var e = field(n); if (e) e.classList.remove('sx-bad'); });
      if (!name) bad.push('name'); if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) bad.push('email'); if (!company) bad.push('company');
      if (bad.length) { bad.forEach(function (n) { var e = field(n); if (e) { e.classList.add('sx-bad'); e.setAttribute('aria-invalid', 'true'); } }); field(bad[0]).focus(); msg(bad[0] === 'email' ? 'Please enter your work email.' : 'Please fill in the highlighted fields.'); return; }
      f._busy = true; if (btnS) { btnS.disabled = true; btnS.value = 'Sending…'; }
      var parts = name.split(/\s+/), first = parts.shift(), last = parts.join(' ');
      var rows = [['email', email], ['firstname', first], ['lastname', last], ['company', company],
        ['message', 'Homepage working session request.\nFirst workflow: ' + interest + '\nHomepage variant: ' + (variant() || 'n/a')]];
      track('syn_form_submit', { form: 'session', interest: interest });
      send(rows.filter(function (x) { return x[1]; })).then(function () {
        track('syn_form_success', { form: 'session', interest: interest });
        var q = new URLSearchParams({ embed: 'true', firstName: first, lastName: last, email: email });
        f.style.display = 'none';
        done.innerHTML = '<p class="sx-done-h">Thanks, ' + esc(first) + '. Pick a time that suits you.</p><p>We will prepare the session around ' + esc(interest.toLowerCase()) + '.</p>';
        var fr = el('iframe', 'sx-cal'); fr.title = 'Book a time'; fr.loading = 'lazy'; fr.src = MEET + '?' + q.toString(); done.appendChild(fr);
      }, function (er) {
        track('syn_form_error', { form: 'session', reason: String(er && er.message || er) });
        f._busy = false; if (btnS) { btnS.disabled = false; btnS.value = label; }
        msg(''); var m = $('.sx-ferr', f); m.innerHTML = 'We couldn\'t send your request. <a href="' + MEET + '" target="_blank" rel="noopener">Book a time directly</a>.';
      });
    }
    f.addEventListener('submit', submit, true);
  }
  /* ---------- section views (scroll depth by section, for the A/B comparison) ---------- */
  function sectionViews() {
    if (!G.IntersectionObserver) return;
    var seen = {}, io = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (!e.isIntersecting) return; var k = e.target.getAttribute('data-sn'); if (!seen[k]) { seen[k] = 1; track('syn_section_view', { section: k }); } io.unobserve(e.target); });
    }, { threshold: 0.15 });
    $$('[data-sn]').forEach(function (s) { io.observe(s); });
  }

  /* ---------- 12 closing: physical and digital, aligned ---------- */
  function Closing(root) {
    SessionForm(root);
    var stage = $('[data-sn-compare]', root); if (!stage) return;
    var back = el('div', 'sx-back'), front = el('div', 'sx-front'); stage.appendChild(back); stage.appendChild(front);
    var o = { fit: 0.86, yaw: 0.95, pitch: 0.2, interactive: false, maxDpr: 1.5 };
    var vb = viewer(back, Object.assign({ digitalEdge: TEAL }, o)), vf = viewer(front, Object.assign({ grid: false }, o));
    if (!vb || !vf) return;
    vb.setModel(P.get(PRODUCT)); vf.setModel(P.get(PRODUCT)); vb.setStyle('drawing', true);
    var handle = el('div', 'sx-handle'), knob = el('button', 'sx-knob', '&#8596;'); knob.type = 'button'; knob.setAttribute('role', 'slider'); knob.setAttribute('aria-label', t(D.ui.compare)); knob.setAttribute('aria-valuemin', '0'); knob.setAttribute('aria-valuemax', '100');
    handle.appendChild(knob); stage.appendChild(handle);
    var l1 = el('span', 'sx-lab', esc(t(D.ui.physical))), l2 = el('span', 'sx-lab', esc(t(D.ui.digital))); l1.style.left = '16px'; l2.style.right = '16px'; stage.appendChild(l1); stage.appendChild(l2);
    var x = 0.5;
    function set(nx) { x = Math.max(0.04, Math.min(0.96, nx)); front.style.clipPath = 'inset(0 ' + ((1 - x) * 100).toFixed(2) + '% 0 0)'; handle.style.left = (x * 100).toFixed(2) + '%'; knob.setAttribute('aria-valuenow', Math.round(x * 100)); }
    set(0.5);
    var drag = false;
    function at(e) { var r = stage.getBoundingClientRect(); set((e.clientX - r.left) / r.width); }
    stage.addEventListener('pointerdown', function (e) { drag = true; at(e); try { stage.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ } });
    stage.addEventListener('pointermove', function (e) { if (drag) at(e); });
    stage.addEventListener('pointerup', function () { if (drag) track('syn_compare', {}); drag = false; });
    stage.addEventListener('pointercancel', function () { drag = false; });
    knob.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') { set(x - 0.05); e.preventDefault(); } if (e.key === 'ArrowRight') { set(x + 0.05); e.preventDefault(); } });
    if (reduced) return;
    var vis = true, t0 = performance.now(), raf = 0;
    function loop() {
      if (raf) return;
      raf = requestAnimationFrame(function f(now) {
        raf = 0; if (!vis) return;
        var yaw = 0.95 + Math.sin((now - t0) / 6000) * 0.45;
        [vb, vf].forEach(function (v) { v.yaw = v.tYaw = yaw; v.draw(); });
        raf = requestAnimationFrame(f);
      });
    }
    if (G.IntersectionObserver) new IntersectionObserver(function (en) { vis = en[0].isIntersecting; if (vis) loop(); }, { rootMargin: '100px' }).observe(stage);
    loop();
  }

  /* ---------- CTA tracking ---------- */
  doc.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-sn-cta]');
    if (a) track('syn_cta', { cta: a.getAttribute('data-sn-cta') });
  }, true);

  function boot() {
    if (doc.documentElement.classList.contains('ab-a')) return;
    /* normalize Webflow's renamed state classes (is-active-12 → is-active) so the injected state CSS applies */
    $$('[data-sn] [class*="is-active-"]').forEach(function (e) { Array.prototype.slice.call(e.classList).forEach(function (c) { if (/^is-active-\d+$/.test(c)) { e.classList.remove(c); e.classList.add('is-active'); } }); });
    var map = { hero: Hero, better: Better, engineering: Engineering, ai: AI, studio: Studio, flows: Flows, source: Source, platform: Platform, knowledge: Knowledge, analytics: Analytics, industries: Industries, closing: Closing };
    sectionViews();
    $$('[data-sn]').forEach(function (sec) {
      var f = map[sec.getAttribute('data-sn')]; if (!f || sec.getAttribute('data-sn-ready')) return;
      sec.setAttribute('data-sn-ready', '1');
      if (sec.getAttribute('data-sn') === 'hero') f(sec); else whenNear(sec, function () { f(sec); }, '500px');
    });
  }
  /* start once the DOM is ready and the vehicle model has loaded (or failed, which falls back to a procedural product) */
  var started = false;
  function start() { if (started) return; started = true; boot(); }
  function domReady(fn) { if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', fn); else fn(); }
  domReady(function () {
    $$('[data-sn-viewer="hero"]').forEach(function (st) {
      if (doc.documentElement.classList.contains('ab-a')) return;
      P.image(st.getAttribute('data-sn-poster') || 'hero-poster.webp').then(function (u) { if (!st.querySelector('canvas') || st.querySelector('canvas').style.opacity === '0') { st.style.background = 'url(' + u + ') 50% 50%/contain no-repeat'; } }, function () { });
    });
    (P.ready || Promise.resolve()).then(start, start);
    setTimeout(start, 12000);
  });
  G.SYNHOME = { boot: boot, start: start };
})(window);
