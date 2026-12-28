/* Synode industry and use case pages bundle. 3D engine shared with homepage B/C; products are fictional. */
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
    if (this.opt.shiftY) { Pm[9] = this.opt.shiftY; }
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


/* Synode industry and use case pages: fictional products, built procedurally (no model downloads),
   plus the UT-4 utility vehicle packed mesh shared with the homepage (loaded only where a page asks for it). */
(function (G) {
  'use strict';
  var S = G.SYN3D, M4 = S.M4, X = S.X, box = S.box, cyl = S.cyl, lathe = S.lathe, torus = S.torus, pipe = S.pipe, cylAB = S.cylAB;
  var T = M4.T, RX = M4.RX, RY = M4.RY, RZ = M4.RZ, PI = Math.PI;
  var BASE = G.SYN_ASSET_BASE || 'https://cdn.jsdelivr.net/gh/plogg-synode/synode-web-assets@7ed2e20e25b58aabda8613f975cceef218fb7860/home3/';
  /* extra materials for these products */
  var MX = {
    oak: { c: [0.80, 0.68, 0.52], m: 0, r: 0.62 },
    oakDark: { c: [0.62, 0.5, 0.36], m: 0, r: 0.6 },
    linen: { c: [0.94, 0.935, 0.915], m: 0, r: 0.8 },
    steel: { c: [0.78, 0.8, 0.8], m: 1, r: 0.25 },
    graphite: { c: [0.23, 0.25, 0.25], m: 0.2, r: 0.45 },
    pcb: { c: [0.06, 0.36, 0.3], m: 0.1, r: 0.4 },
    copper: { c: [0.78, 0.5, 0.32], m: 1, r: 0.3 },
    amber: { c: [0.85, 0.6, 0.2], m: 0, r: 0.4 },
    cell: { c: [0.18, 0.42, 0.62], m: 0.2, r: 0.35 },
    belt: { c: [0.17, 0.19, 0.19], m: 0, r: 0.8 },
    safety: { c: [0.93, 0.74, 0.16], m: 0, r: 0.45 }
  };
  for (var mk in MX) if (!S.MAT[mk]) S.MAT[mk] = MX[mk];
  function put(m, part, mat, o) { m.put(part, mat, o.g, o.m); }
  function tube(m, part, mat, a, b, r, seg, opt) { var c = cylAB(a, b, r, seg || 18, opt); m.put(part, mat, c.g, c.m); }
  var NOE = { caps: false, edges: false };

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



  /* ---------- EB-7 e-bike (cycling, product education) ---------- */
  function ebike(rev) {
    var m = new S.Model('EB-7 e-bike'), i;
    var RA = [-0.53, 0.36, 0], FA = [0.57, 0.36, 0], BB = [0, 0.3, 0], SC = [-0.11, 0.8, 0], HT = [0.4, 0.865, 0], HB = [0.45, 0.67, 0];
    function wheel(part, A) {
      m.put(part, 'rubber', torus(0.334, 0.031, 72, 12), X(T(A[0], A[1], 0), RX(PI / 2)));
      m.put(part, 'metal', torus(0.3, 0.012, 72, 8), X(T(A[0], A[1], 0), RX(PI / 2)));
      m.put(part, 'dark', cyl(0.028, 0.12, 20), X(T(A[0], A[1], 0), RX(PI / 2)));
      for (i = 0; i < 28; i++) {
        var a = i / 28 * 2 * PI, sd = (i % 2 ? 1 : -1) * 0.04;
        tube(m, part, 'metal', [A[0] + Math.cos(a) * 0.026, A[1] + Math.sin(a) * 0.026, sd], [A[0] + Math.cos(a + 0.32) * 0.296, A[1] + Math.sin(a + 0.32) * 0.296, sd * 0.2], 0.0024, 4, NOE);
      }
    }
    m.part('wheelR', { label: 'Rear wheel WH-29R', anchor: [RA[0] - 0.24, 0.6, 0.04], ex: [-0.34, 0, 0] }); wheel('wheelR', RA);
    m.part('wheelF', { label: 'Front wheel WH-29F', anchor: [FA[0] + 0.24, 0.6, 0.04], ex: [0.34, 0, 0] }); wheel('wheelF', FA);
    m.part('frame', { label: 'Frame FR-700', anchor: [0.17, 0.83, 0.03], ex: [0, 0, 0] });
    tube(m, 'frame', 'vpaint', HB, BB, 0.031, 24);
    tube(m, 'frame', 'vpaint', BB, [SC[0] - 0.006, SC[1] + 0.02, 0], 0.022, 20);
    tube(m, 'frame', 'vpaint', [-0.1, 0.775, 0], [0.405, 0.825, 0], 0.019, 20);
    tube(m, 'frame', 'vpaint', [HB[0] + 0.006, HB[1] - 0.03, 0], [HT[0] - 0.003, HT[1] + 0.02, 0], 0.029, 24);
    [0.055, -0.055].forEach(function (z) {
      tube(m, 'frame', 'vpaint', [0.01, 0.3, z * 0.6], [RA[0], 0.36, z * 1.15], 0.013, 14);
      tube(m, 'frame', 'vpaint', [-0.105, 0.765, z * 0.45], [RA[0] + 0.01, 0.375, z * 1.15], 0.011, 14);
      m.put('frame', 'dark', box(0.05, 0.05, 0.008), T(RA[0], RA[1], z * 1.25));
    });
    m.part('fork', { label: 'Suspension fork FK-120', anchor: [0.56, 0.52, 0.09], ex: [0.16, 0.04, 0] });
    m.put('fork', 'dark', box(0.06, 0.035, 0.15), T(HB[0] + 0.005, HB[1] - 0.04, 0));
    [0.058, -0.058].forEach(function (z) {
      tube(m, 'fork', 'metal', [HB[0] + 0.008, HB[1] - 0.05, z], [HB[0] + 0.06, HB[1] - 0.18, z], 0.017, 16);
      tube(m, 'fork', 'dark', [HB[0] + 0.06, HB[1] - 0.18, z], [FA[0], FA[1], z * 1.05], 0.014, 16);
    });
    tube(m, 'fork', 'dark', [HT[0] - 0.003, HT[1] + 0.02, 0], [0.393, 0.93, 0], 0.016, 16);
    var dHB = S.v.norm(S.v.sub(BB, HB)), nrm = [-dHB[1], dHB[0], 0];
    if (nrm[1] < 0) nrm = [-nrm[0], -nrm[1], 0];
    var BL = rev === 'C' ? 0.49 : 0.41, mid = S.v.add(S.v.mulS(S.v.add(HB, BB), 0.5), S.v.mulS(nrm, 0.047));
    m.part('battery', { label: rev === 'C' ? 'Battery BP-625' : 'Battery BP-500', anchor: S.v.add(mid, [0, 0.03, 0.05]), ex: [-0.12, 0.14, 0.32] });
    m.put('battery', 'dark', box(0.066, BL, 0.074), X(T(mid[0], mid[1], mid[2]), S.alignY(dHB)));
    m.put('battery', rev === 'C' ? 'deep' : 'teal', box(0.068, BL * 0.7, 0.01), X(T(mid[0], mid[1], 0.034), S.alignY(dHB)));
    m.put('battery', 'graphite', box(0.07, 0.03, 0.078), X(T(mid[0] + dHB[0] * (BL / 2 + 0.012), mid[1] + dHB[1] * (BL / 2 + 0.012), 0), S.alignY(dHB)));
    m.part('drive', { label: 'Mid-drive motor DU-85', anchor: [-0.02, 0.22, 0.12], ex: [0, -0.08, 0.22] });
    m.put('drive', 'dark', cyl(0.078, 0.12, 36), X(T(BB[0] - 0.005, BB[1], 0), RX(PI / 2)));
    m.put('drive', 'graphite', box(0.17, 0.12, 0.1), T(BB[0] - 0.035, BB[1] + 0.035, 0));
    m.put('drive', 'metal', cyl(0.092, 0.005, 48), X(T(BB[0], BB[1], 0.078), RX(PI / 2)));
    m.put('drive', 'metal', torus(0.092, 0.005, 48, 6), X(T(BB[0], BB[1], 0.078), RX(PI / 2)));
    var ca = 0.95, cr = [Math.cos(ca) * 0.165, Math.sin(ca) * 0.165];
    tube(m, 'drive', 'graphite', [BB[0], BB[1], 0.09], [BB[0] + cr[0], BB[1] + cr[1], 0.1], 0.012, 10);
    tube(m, 'drive', 'graphite', [BB[0], BB[1], -0.09], [BB[0] - cr[0], BB[1] - cr[1], -0.1], 0.012, 10);
    m.put('drive', 'dark', box(0.09, 0.018, 0.06), T(BB[0] + cr[0], BB[1] + cr[1], 0.135));
    m.put('drive', 'dark', box(0.09, 0.018, 0.06), T(BB[0] - cr[0], BB[1] - cr[1], -0.135));
    m.put('drive', 'dark', pipe([[0, 0.392, 0.078], [RA[0], 0.405, 0.078]], 0.0045, 6), M4.I());
    m.put('drive', 'dark', pipe([[0, 0.208, 0.078], [RA[0] + 0.03, 0.29, 0.08]], 0.0045, 6), M4.I());
    m.put('drive', 'metal', cyl(0.046, 0.036, 28), X(T(RA[0], RA[1], 0.072), RX(PI / 2)));
    m.put('drive', 'dark', box(0.035, 0.07, 0.02), T(RA[0] + 0.02, 0.27, 0.095));
    m.part('brakes', { label: 'Hydraulic disc brakes BK-4', anchor: [FA[0] - 0.02, 0.47, -0.1], ex: [0, 0, -0.2] });
    [RA, FA].forEach(function (A, k) {
      m.put('brakes', 'steel', cyl(0.082, 0.003, 40), X(T(A[0], A[1], -0.066), RX(PI / 2)));
      m.put('brakes', 'dark', box(0.055, 0.036, 0.026), T(A[0] + (k ? -0.035 : 0.05), A[1] + 0.07, -0.07));
    });
    m.part('cockpit', { label: 'Cockpit and display CP-20', anchor: [0.47, 1.0, 0.25], ex: [0.08, 0.24, 0] });
    tube(m, 'cockpit', 'dark', [0.391, 0.925, 0], [0.465, 0.958, 0], 0.016, 14);
    tube(m, 'cockpit', 'dark', [0.47, 0.962, -0.35], [0.47, 0.962, 0.35], 0.011, 14);
    [0.3, -0.3].forEach(function (z) {
      tube(m, 'cockpit', 'rubber', [0.47, 0.962, z], [0.47, 0.962, z + (z > 0 ? 0.11 : -0.11)], 0.017, 14);
      m.put('cockpit', 'dark', box(0.09, 0.012, 0.016), X(T(0.51, 0.955, z * 0.9), RY(0)));
    });
    m.put('cockpit', 'screen', box(0.055, 0.012, 0.075), X(T(0.45, 0.985, 0), RZ(-0.4)));
    m.part('saddle', { label: 'Saddle and dropper post SD-10', anchor: [-0.16, 1.02, 0.08], ex: [-0.04, 0.24, 0] });
    tube(m, 'saddle', 'dark', [SC[0] - 0.006, SC[1] + 0.02, 0], [-0.137, 0.955, 0], 0.014, 14);
    m.put('saddle', 'rubber', box(0.24, 0.04, 0.13), T(-0.16, 0.975, 0));
    m.put('saddle', 'rubber', box(0.1, 0.034, 0.06), T(-0.01, 0.97, 0));
    m.part('rack', { label: 'Rear rack RK-25', anchor: [-0.6, 0.8, 0.1], ex: [-0.2, 0.16, 0] });
    [0.085, -0.085].forEach(function (z) {
      tube(m, 'rack', 'dark', [-0.3, 0.745, z], [-0.8, 0.745, z], 0.007, 8);
      tube(m, 'rack', 'dark', [-0.76, 0.745, z], [-0.545, 0.385, z * 0.85], 0.006, 8);
      tube(m, 'rack', 'dark', [-0.32, 0.745, z], [-0.14, 0.7, z * 0.4], 0.006, 8);
    });
    [-0.03, 0.03].forEach(function (z) { tube(m, 'rack', 'dark', [-0.3, 0.745, z], [-0.8, 0.745, z], 0.005, 6); });
    m.part('lights', { label: 'Lights LT-2', anchor: [0.5, 0.8, 0.06], ex: [0.12, 0.08, 0] });
    m.put('lights', 'white', cyl(0.024, 0.05, 20), X(T(0.475, 0.79, 0), RZ(PI / 2)));
    m.put('lights', 'vtail', box(0.02, 0.035, 0.06), T(-0.81, 0.73, 0));
    return m.finish();
  }

  /* ---------- PX-3 portable power station (electronics, marketing) ---------- */
  function powerStation(rev) {
    var m = new S.Model('PX-3 portable power station'), i, j;
    m.part('shell', { label: 'Housing HS-300', anchor: [-0.17, 0.27, 0.1], ex: [0, 0.24, 0] });
    var sh = box(0.38, 0.25, 0.25);
    for (i = 0; i < 9; i++) { var vy = -0.08 + i * 0.02; sh.edge([-0.1905, vy, -0.08], [-0.1905, vy, 0.08]); sh.edge([0.1905, vy, -0.08], [0.1905, vy, 0.08]); }
    m.put('shell', 'paint', sh, T(0, 0.145, 0));
    m.put('shell', 'graphite', box(0.384, 0.02, 0.254), T(0, 0.03, 0));
    m.put('shell', 'graphite', pipe([[-0.12, 0.27, 0], [-0.12, 0.33, 0], [0.12, 0.33, 0], [0.12, 0.27, 0]], 0.013, 12), M4.I());
    [[-0.15, -0.09], [-0.15, 0.09], [0.15, -0.09], [0.15, 0.09]].forEach(function (f) { m.put('shell', 'rubber', cyl(0.018, 0.02, 16), T(f[0], 0.01, f[1])); });
    m.part('panel', { label: 'Front panel and outlets FP-3', anchor: [0.05, 0.2, 0.14], ex: [0, 0, 0.2] });
    m.put('panel', 'graphite', box(0.34, 0.2, 0.008), T(0, 0.15, 0.126));
    m.put('panel', 'screen', box(0.1, 0.055, 0.004), T(-0.085, 0.19, 0.131));
    for (i = 0; i < 2; i++) {
      var ob = box(0.05, 0.055, 0.004); ob.edge([-0.008, 0.012, 0.003], [-0.008, -0.004, 0.003]); ob.edge([0.008, 0.012, 0.003], [0.008, -0.004, 0.003]);
      m.put('panel', 'dark', ob, T(0.04 + i * 0.07, 0.19, 0.131));
    }
    for (i = 0; i < 4; i++) m.put('panel', 'dark', box(0.022, 0.01, 0.004), T(-0.12 + i * 0.035, 0.11, 0.131));
    m.put('panel', 'teal', cyl(0.013, 0.006, 20), X(T(0.13, 0.105, 0.131), RX(PI / 2)));
    m.put('panel', 'teal', box(0.2, 0.004, 0.004), T(-0.02, 0.07, 0.131));
    m.part('cells', { label: 'Battery module BM-12', anchor: [-0.12, 0.12, -0.13], ex: [0, -0.02, -0.12] });
    for (i = 0; i < 5; i++) for (j = 0; j < 2; j++) m.put('cells', 'cell', cyl(0.027, 0.17, 24), X(T(-0.15 + i * 0.06, 0.075 + j * 0.06, -0.02), RX(PI / 2)));
    m.put('cells', 'dark', box(0.31, 0.012, 0.18), T(-0.03, 0.04, -0.02));
    m.part('bms', { label: 'Battery management board BM-200', anchor: [-0.05, 0.235, -0.05], ex: [0, 0.12, 0] });
    m.put('bms', 'pcb', box(0.3, 0.006, 0.16), T(-0.03, 0.2, -0.02));
    for (i = 0; i < 6; i++) m.put('bms', 'dark', box(0.03, 0.008, 0.024), T(-0.14 + i * 0.045, 0.206, -0.05 + (i % 2) * 0.05));
    m.put('bms', 'copper', box(0.05, 0.01, 0.02), T(0.08, 0.207, 0.04));
    m.part('inverter', { label: 'Inverter IV-1800', anchor: [0.17, 0.2, 0.06], ex: [0.2, 0, 0] });
    m.put('inverter', 'pcb', box(0.006, 0.17, 0.2), T(0.155, 0.13, -0.005));
    for (i = 0; i < 8; i++) m.put('inverter', 'metal', box(0.03, 0.12, 0.004), T(0.14, 0.13, -0.08 + i * 0.022));
    for (i = 0; i < 3; i++) m.put('inverter', 'dark', cyl(0.012, 0.034, 16), X(T(0.133, 0.08 + i * 0.045, 0.07), RZ(PI / 2)));
    function fan(x) {
      m.put('fan', 'dark', cyl(0.042, 0.014, 32, { caps: false }), X(T(x, 0.13, -0.118), RX(PI / 2)));
      m.put('fan', 'graphite', cyl(0.014, 0.016, 16), X(T(x, 0.13, -0.118), RX(PI / 2)));
      for (var b = 0; b < 5; b++) m.put('fan', 'graphite', box(0.034, 0.012, 0.002), X(T(x, 0.13, -0.118), RZ(b / 5 * 2 * PI), T(0.024, 0, 0), RX(0.5)));
      m.put('fan', 'dark', torus(0.044, 0.003, 32, 6), X(T(x, 0.13, -0.127), RX(PI / 2)));
    }
    m.part('fan', { label: rev === 'C' ? 'Cooling fans FN-80 (2)' : 'Cooling fan FN-80', anchor: [0.08, 0.2, -0.16], ex: [0, 0, -0.2] });
    fan(0.08); if (rev === 'C') fan(-0.03);
    return m.finish();
  }

  /* ---------- CV-20 conveyor module (manufacturing, training) ---------- */
  function conveyor(rev) {
    var m = new S.Model('CV-20 conveyor module'), i;
    m.part('frame', { label: 'Frame and legs CF-20', anchor: [-0.85, 0.4, 0.36], ex: [0, -0.12, 0] });
    [0.31, -0.31].forEach(function (z) {
      m.put('frame', 'graphite', box(2.0, 0.12, 0.04), T(0, 0.8, z));
      [-0.85, 0.85].forEach(function (x) {
        m.put('frame', 'graphite', box(0.06, 0.74, 0.06), T(x, 0.4, z));
        m.put('frame', 'dark', cyl(0.05, 0.02, 20), T(x, 0.02, z));
        m.put('frame', 'metal', cyl(0.012, 0.05, 10), T(x, 0.045, z));
      });
    });
    [-0.85, 0.85].forEach(function (x) { m.put('frame', 'graphite', box(0.04, 0.04, 0.62), T(x, 0.25, 0)); });
    m.put('frame', 'graphite', box(1.7, 0.04, 0.04), T(0, 0.25, 0.31));
    m.part('belt', { label: 'Belt BT-560', anchor: [0.2, 0.9, 0.3], ex: [0, 0.14, 0] });
    var top = box(1.9, 0.008, 0.56);
    for (i = 1; i < 10; i++) { var bx = -0.95 + i * 0.19; top.edge([bx, 0.0045, -0.28], [bx, 0.0045, 0.28]); }
    m.put('belt', 'belt', top, T(0, 0.868, 0));
    m.put('belt', 'belt', box(1.9, 0.008, 0.56), T(0, 0.732, 0));
    [0.95, -0.95].forEach(function (x) { m.put('belt', 'belt', cyl(0.068, 0.56, 40, { caps: false }), X(T(x, 0.8, 0), RX(PI / 2))); });
    m.part('rollers', { label: 'Pulleys and rollers PR-60', anchor: [-0.4, 0.74, 0.34], ex: [0, 0.05, 0.12] });
    [0.95, -0.95].forEach(function (x) {
      m.put('rollers', 'steel', cyl(0.06, 0.58, 36), X(T(x, 0.8, 0), RX(PI / 2)));
      m.put('rollers', 'metal', cyl(0.016, 0.76, 12), X(T(x, 0.8, 0), RX(PI / 2)));
    });
    for (i = 0; i < 5; i++) m.put('rollers', 'steel', cyl(0.026, 0.6, 20), X(T(-0.64 + i * 0.32, 0.765, 0), RX(PI / 2)));
    var big = rev === 'C';
    m.part('motor', { label: big ? 'Gearmotor MT-11' : 'Gearmotor MT-07', anchor: [0.7, 0.92, -0.42], ex: [0.06, 0, -0.26] });
    m.put('motor', 'graphite', box(0.16, 0.17, 0.13), T(0.95, 0.8, -0.415));
    var ml = big ? 0.34 : 0.26, mr = big ? 0.085 : 0.07, mcx = 0.87 - ml / 2;
    var mb = cyl(mr, ml, 40); for (i = 0; i < 12; i++) { var fa = i / 12 * 2 * PI; mb.edge([Math.cos(fa) * mr, -ml / 2 + 0.03, Math.sin(fa) * mr], [Math.cos(fa) * mr, ml / 2 - 0.05, Math.sin(fa) * mr]); }
    m.put('motor', 'vpaint', mb, X(T(mcx, 0.8, -0.415), RZ(PI / 2)));
    m.put('motor', 'dark', box(0.09, 0.05, 0.08), T(mcx + 0.02, 0.8 + mr + 0.02, -0.415));
    m.put('motor', 'dark', cyl(mr * 0.55, 0.03, 24), X(T(mcx - ml / 2 - 0.015, 0.8, -0.415), RZ(PI / 2)));
    m.part('guard', { label: 'Drive guard DG-20', anchor: [0.98, 0.96, -0.36], ex: [0.04, 0.06, -0.12] });
    m.put('guard', 'safety', box(0.26, 0.24, 0.02), T(0.94, 0.8, -0.342));
    m.part('guides', { label: 'Side guides GR-200', anchor: [-0.3, 0.97, -0.28], ex: [0, 0.16, 0] });
    [0.27, -0.27].forEach(function (z) {
      m.put('guides', 'steel', box(1.85, 0.034, 0.012), T(0, 0.935, z));
      for (i = 0; i < 5; i++) tube(m, 'guides', 'metal', [-0.8 + i * 0.4, 0.86, z * 1.12], [-0.8 + i * 0.4, 0.935, z], 0.007, 8);
    });
    m.part('sensor', { label: 'Photo-eye sensor PE-4', anchor: [0.72, 1.02, 0.32], ex: [0, 0.12, 0.1] });
    m.put('sensor', 'dark', box(0.04, 0.055, 0.04), T(0.72, 0.97, 0.3));
    m.put('sensor', 'amber', cyl(0.009, 0.006, 14), X(T(0.72, 0.975, 0.278), RX(PI / 2)));
    m.put('sensor', 'dark', box(0.04, 0.055, 0.02), T(0.72, 0.97, -0.3));
    m.part('control', { label: 'Control box CB-4', anchor: [-0.85, 0.72, 0.47], ex: [-0.1, 0, 0.22] });
    m.put('control', 'paint', box(0.22, 0.26, 0.11), T(-0.85, 0.56, 0.4));
    m.put('control', 'vtail', cyl(0.022, 0.02, 20), X(T(-0.85, 0.63, 0.46), RX(PI / 2)));
    m.put('control', 'teal', cyl(0.014, 0.014, 16), X(T(-0.9, 0.53, 0.458), RX(PI / 2)));
    m.put('control', 'dark', cyl(0.014, 0.014, 16), X(T(-0.8, 0.53, 0.458), RX(PI / 2)));
    m.part('load', { label: 'Cartons', balloon: false, pick: false, ex: [0, 0.3, 0] });
    m.put('load', 'oak', box(0.3, 0.2, 0.3), T(-0.45, 0.972, 0));
    m.put('load', 'oak', box(0.26, 0.16, 0.34), T(0.25, 0.952, 0.02));
    return m.finish();
  }

  /* ---------- WB-2 wall bed, open (furniture, product collateral) ---------- */
  function wallBed(rev) {
    var m = new S.Model('WB-2 wall bed'), i;
    m.part('cabinet', { label: 'Cabinet WB-2C', anchor: [0.81, 1.6, 0.42], ex: [0, 0, -0.1] });
    [0.8, -0.8].forEach(function (x) { m.put('cabinet', 'oak', box(0.03, 2.08, 0.42), T(x, 1.04, 0.21)); });
    m.put('cabinet', 'oak', box(1.63, 0.03, 0.42), T(0, 2.065, 0.21));
    m.put('cabinet', 'oakDark', box(1.57, 0.08, 0.38), T(0, 0.04, 0.2));
    m.put('cabinet', 'linen', box(1.57, 1.98, 0.012), T(0, 1.06, 0.02));
    m.put('cabinet', 'oak', box(1.7, 0.04, 0.46), T(0, 2.1, 0.22));
    m.part('hardware', { label: 'Cam locks and dowels HW-10', anchor: [-0.78, 1.9, 0.44], ex: [0, 0, 0.18] });
    [0.784, -0.784].forEach(function (x) { [0.25, 1.1, 1.95].forEach(function (y) { m.put('hardware', 'steel', cyl(0.013, 0.006, 14), X(T(x, y, 0.36), RZ(PI / 2))); }); });
    m.part('bed', { label: 'Bed frame and face panel BF-150', anchor: [0.78, 0.46, 1.9], ex: [0, 0, 0.4] });
    m.put('bed', 'linen', box(1.56, 0.026, 2.02), T(0, 0.315, 1.43));
    [0.765, -0.765].forEach(function (x) { m.put('bed', 'oak', box(0.035, 0.14, 2.0), T(x, 0.4, 1.43)); });
    m.put('bed', 'oak', box(1.56, 0.14, 0.035), T(0, 0.4, 0.44));
    m.put('bed', 'oak', box(1.56, 0.14, 0.035), T(0, 0.4, 2.42));
    for (i = 0; i < 7; i++) m.put('bed', 'oakDark', box(1.5, 0.015, 0.06), T(0, 0.462, 0.6 + i * 0.3));
    m.part('mattress', { label: 'Mattress MT-150', anchor: [-0.5, 0.72, 1.9], ex: [0, 0.36, 0] });
    m.put('mattress', 'linen', box(1.48, 0.2, 1.94), T(0, 0.57, 1.43));
    [-0.37, 0.37].forEach(function (x) { m.put('mattress', 'white', box(0.62, 0.1, 0.34), T(x, 0.72, 0.68)); });
    m.part('legs', { label: 'Folding legs FL-30', anchor: [0.7, 0.12, 2.42], ex: [0, -0.14, 0.12] });
    [0.68, -0.68].forEach(function (x) {
      m.put('legs', 'graphite', box(0.05, 0.3, 0.05), T(x, 0.16, 2.34));
      m.put('legs', 'steel', cyl(0.018, 0.06, 14), X(T(x, 0.31, 2.34), RZ(PI / 2)));
    });
    var gs = rev === 'C', r1 = gs ? 0.027 : 0.02;
    m.part('mech', { label: gs ? 'Gas springs GS-800' : 'Gas springs GS-650', anchor: [-0.74, 0.98, 0.32], ex: [0, 0.12, -0.12] });
    [0.765, -0.765].forEach(function (x) {
      m.put('mech', 'steel', box(0.012, 0.26, 0.3), T(x, 0.42, 0.33));
      tube(m, 'mech', gs ? 'deep' : 'dark', [x, 1.12, 0.12], [x, 0.78, 0.3], r1, 16);
      tube(m, 'mech', 'steel', [x, 0.78, 0.3], [x, 0.47, 0.47], r1 * 0.42, 12);
      m.put('mech', 'dark', cyl(0.03, 0.02, 16), X(T(x, 0.42, 0.33), RZ(PI / 2)));
    });
    return m.finish();
  }

  /* ---------- GR-3 gas grill (consumer products) ---------- */
  function grill(rev) {
    var m = new S.Model('GR-3 gas grill'), i;
    m.part('cart', { label: 'Cart frame CT-3', anchor: [0.33, 0.45, 0.25], ex: [0, -0.16, 0] });
    [[0.32, 0.21], [0.32, -0.21], [-0.32, 0.21], [-0.32, -0.21]].forEach(function (p) { m.put('cart', 'graphite', box(0.04, 0.76, 0.04), T(p[0], 0.42, p[1])); });
    m.put('cart', 'graphite', box(0.68, 0.02, 0.46), T(0, 0.13, 0));
    m.put('cart', 'graphite', box(0.68, 0.035, 0.035), T(0, 0.74, 0.21));
    m.put('cart', 'graphite', box(0.68, 0.035, 0.035), T(0, 0.74, -0.21));
    m.part('wheels', { label: 'Wheels WL-2', anchor: [-0.38, 0.1, 0.3], ex: [-0.06, -0.08, 0] });
    [0.25, -0.25].forEach(function (z) {
      m.put('wheels', 'rubber', cyl(0.085, 0.04, 32), X(T(-0.32, 0.085, z), RX(PI / 2)));
      m.put('wheels', 'metal', cyl(0.04, 0.044, 20), X(T(-0.32, 0.085, z), RX(PI / 2)));
    });
    [0.21, -0.21].forEach(function (z) { m.put('wheels', 'rubber', cyl(0.025, 0.04, 14), T(0.32, 0.02, z)); });
    m.part('firebox', { label: 'Firebox FB-3', anchor: [-0.3, 0.92, 0.25], ex: [0, 0, 0] });
    m.put('firebox', 'graphite', box(0.72, 0.2, 0.46), T(0, 0.9, 0));
    m.put('firebox', 'dark', box(0.62, 0.06, 0.38), T(0, 0.775, 0));
    m.part('lid', { label: 'Lid and thermometer LD-3', anchor: [0.05, 1.17, 0.12], ex: [0, 0.32, -0.05] });
    m.put('lid', 'steel', cyl(0.232, 0.72, 48), X(T(0, 1.0, 0), M4.S(1, 0.62, 1), RZ(PI / 2)));
    m.put('lid', 'graphite', pipe([[-0.22, 1.02, 0.235], [-0.22, 1.05, 0.29], [0.22, 1.05, 0.29], [0.22, 1.02, 0.235]], 0.012, 10), M4.I());
    m.put('lid', 'white', cyl(0.024, 0.012, 20), X(T(0, 1.115, 0.11), RX(1.0)));
    var gC = rev === 'C';
    m.part('grates', { label: gC ? 'Cast iron grates GT-110' : 'Cooking grates GT-100', anchor: [0.2, 1.0, 0.2], ex: [0, 0.2, 0.1] });
    if (gC) { for (i = 0; i < 9; i++) m.put('grates', 'deep', box(0.66, 0.014, 0.026), T(0, 0.985, -0.19 + i * 0.0475)); }
    else { for (i = 0; i < 12; i++) m.put('grates', 'dark', cyl(0.0055, 0.66, 8), X(T(0, 0.985, -0.2 + i * 0.0364), RZ(PI / 2))); }
    m.put('grates', 'dark', box(0.66, 0.012, 0.01), T(0, 0.985, 0.21));
    m.put('grates', 'dark', box(0.66, 0.012, 0.01), T(0, 0.985, -0.21));
    m.part('burners', { label: 'Burners BR-3', anchor: [0.24, 0.86, 0.12], ex: [0, 0.1, 0] });
    [-0.2, 0, 0.2].forEach(function (x) { m.put('burners', 'steel', cyl(0.015, 0.4, 16), X(T(x, 0.85, -0.01), RX(PI / 2))); });
    m.part('controls', { label: 'Control panel and knobs CP-3', anchor: [0.27, 0.83, 0.3], ex: [0, -0.02, 0.2] });
    m.put('controls', 'steel', box(0.72, 0.1, 0.03), X(T(0, 0.83, 0.245), RX(-0.32)));
    [-0.2, 0, 0.2].forEach(function (x) { m.put('controls', 'graphite', cyl(0.026, 0.035, 20), X(T(x, 0.83, 0.272), RX(PI / 2 - 0.32))); });
    m.put('controls', 'vtail', cyl(0.011, 0.02, 14), X(T(0.3, 0.83, 0.265), RX(PI / 2 - 0.32)));
    m.part('shelfL', { label: 'Side shelf SS-3L', anchor: [-0.6, 1.0, 0.2], ex: [-0.2, 0, 0] });
    m.put('shelfL', 'graphite', box(0.3, 0.02, 0.44), T(-0.52, 0.98, 0));
    m.put('shelfL', 'metal', box(0.02, 0.18, 0.02), X(T(-0.43, 0.9, 0.18), RZ(-0.6)));
    m.part('shelfR', { label: 'Side shelf SS-3R', anchor: [0.62, 1.0, 0.2], ex: [0.2, 0, 0] });
    m.put('shelfR', 'graphite', box(0.3, 0.02, 0.44), T(0.52, 0.98, 0));
    m.put('shelfR', 'metal', box(0.02, 0.18, 0.02), X(T(0.43, 0.9, 0.18), RZ(0.6)));
    m.part('tray', { label: 'Grease tray GT-1', anchor: [0.18, 0.72, 0.26], ex: [0, -0.04, 0.24] });
    m.put('tray', 'steel', box(0.4, 0.03, 0.42), T(0, 0.725, 0.02));
    m.part('tank', { label: 'Propane tank PT-20', anchor: [0.12, 0.42, 0.16], ex: [0, -0.04, 0.34] });
    var pr = [[0, 0.16], [0.08, 0.165], [0.13, 0.19], [0.15, 0.24], [0.15, 0.42], [0.13, 0.47], [0.08, 0.495], [0, 0.5]];
    m.put('tank', 'white', lathe(pr, 36), T(0.05, 0, 0));
    m.put('tank', 'white', cyl(0.06, 0.06, 24, { caps: false }), T(0.05, 0.525, 0));
    m.put('tank', 'steel', cyl(0.018, 0.04, 14), T(0.05, 0.53, 0));
    return m.finish();
  }


  /* ---------- registry ---------- */
  var BUILD = {
    ebike: function () { return ebike('B'); }, ebikeC: function () { return ebike('C'); },
    power: function () { return powerStation('B'); }, powerC: function () { return powerStation('C'); },
    conveyor: function () { return conveyor('B'); }, conveyorC: function () { return conveyor('C'); },
    wallbed: function () { return wallBed('B'); }, wallbedC: function () { return wallBed('C'); },
    grill: function () { return grill('B'); }, grillC: function () { return grill('C'); },
    exca: function () { return excavator('B'); }, excaC: function () { return excavator('C'); },
    veh: function () { return vehicle('B'); }, vehC: function () { return vehicle('C'); }
  };
  var cache = {}, vehReady = null;
  function needsVeh(name) { return name === 'veh' || name === 'vehC'; }
  function get(name) {
    if (needsVeh(name) && !VEH) return null;
    if (!BUILD[name]) return null;
    return cache[name] || (cache[name] = BUILD[name]());
  }
  /* resolves with the model; the UT-4 mesh is fetched once, on first request */
  function load(name) {
    if (!needsVeh(name)) return Promise.resolve(get(name));
    if (!vehReady) vehReady = loadVehicle().then(function (parts) { VEH = parts; return true; }, function (e) { if (G.console) console.warn('[synode] vehicle model not loaded:', e && e.message); return false; });
    return vehReady.then(function (ok) { return ok ? get(name) : get(name === 'vehC' ? 'excaC' : 'exca'); });
  }
  G.SYNP = { get: get, load: load, names: Object.keys(BUILD) };
})(window);


/* Synode industry and use case pages: interactions for the native Webflow blocks (found by data-sp attributes). */
(function (G) {
  'use strict';
  var S = G.SYN3D, P = G.SYNP, doc = document;
  if (!S || !P) return;
  var reduced = S.reduced, EDGE = '#0A5A50', MINTC = '#2ED3B4';
  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  function el(tag, cls, txt) { var e = doc.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var PAGE = (location.pathname.replace(/\/+$/, '').split('/').pop() || 'home');
  function track(name, extra) { var o = { event: name, sp_page: PAGE }; for (var k in extra) o[k] = extra[k]; (G.dataLayer = G.dataLayer || []).push(o); }
  function btn(e, fn) {
    if (!e) return;
    e.addEventListener('click', function (ev) { ev.preventDefault(); fn(ev, e); });
    e.addEventListener('keydown', function (ev) { if (ev.key === ' ' || ev.key === 'Spacebar') { ev.preventDefault(); fn(ev, e); } });
  }
  function whenNear(node, fn, margin) {
    if (!node) return;
    if (!G.IntersectionObserver) { fn(); return; }
    var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { io.disconnect(); fn(); } }, { rootMargin: margin || '300px' });
    io.observe(node);
  }
  function near(cur, t) { var d = ((t - cur) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI; return cur + d; }

  /* ---------- views per product: camera, x-ray shell, tints, explode, labels ---------- */
  var VEHL = { engine: 'Engine EN-450', brakes: 'Brakes BR-350', wheels: 'Wheels WT-27', front: 'Front bumper FB-200', susp: 'Suspension SU-510', frame: 'Chassis CH-100', bed: 'Cargo box CB-700', cage: 'Roll cage RC-300' };
  var PROF = {
    ebike: { shell: [], changed: 'battery', base: { yaw: 0.5, pitch: 0.16 }, cview: { yaw: 0.42, pitch: 0.2 }, jobs: {
      assembly: { style: 'drawing', explode: 0.85, yaw: 0.62, pitch: 0.26, labels: ['wheelF', 'cockpit', 'saddle', 'battery'] },
      service: { explode: 0.4, tint: { battery: 0.6 }, yaw: 0.45, pitch: 0.2, labels: ['battery'] },
      sales: { yaw: 0.55, pitch: 0.12, auto: 1, labels: ['drive', 'battery', 'brakes'] },
      parts: { tint: { brakes: 0.65 }, yaw: -0.55, pitch: 0.18, labels: ['brakes'] },
      explain: { tint: { drive: 0.5, battery: 0.45, cockpit: 0.4 }, yaw: 0.4, pitch: 0.18, labels: ['drive', 'battery', 'cockpit'] },
      care: { tint: { drive: 0.5, brakes: 0.5, wheelR: 0.3, wheelF: 0.3 }, yaw: 0.3, pitch: 0.16, labels: ['drive', 'brakes', 'wheelF'] } } },
    power: { shell: ['shell', 'panel'], changed: 'fan', base: { yaw: 0.55, pitch: 0.32 }, cview: { yaw: 2.55, pitch: 0.3, xray: 0.85 }, jobs: {
      explain: { xray: 1, tint: { cells: 0.35, inverter: 0.35, bms: 0.3, fan: 0.4 }, yaw: 0.6, pitch: 0.36, labels: ['cells', 'bms', 'inverter', 'fan'] },
      service: { xray: 1, tint: { fan: 0.65 }, yaw: 2.6, pitch: 0.3, labels: ['fan'] },
      assembly: { tint: { panel: 0.35 }, yaw: 0.35, pitch: 0.22, labels: ['panel'] },
      sales: { yaw: 0.55, pitch: 0.24, auto: 1 },
      parts: { style: 'drawing', explode: 0.85, yaw: 0.7, pitch: 0.35, labels: ['fan', 'panel', 'shell'] },
      retail: { yaw: -0.65, pitch: 0.22, auto: 1 } } },
    conveyor: { shell: ['guard', 'belt', 'load'], changed: 'motor', base: { yaw: 0.62, pitch: 0.32 }, cview: { yaw: 2.45, pitch: 0.3 }, jobs: {
      assembly: { style: 'drawing', explode: 0.8, yaw: 0.6, pitch: 0.36, labels: ['frame', 'rollers', 'belt', 'guides'] },
      training: { tint: { control: 0.6, sensor: 0.5 }, yaw: 0.45, pitch: 0.28, labels: ['control', 'sensor'] },
      service: { xray: 0.85, tint: { rollers: 0.5, motor: 0.5 }, yaw: 2.45, pitch: 0.32, labels: ['motor', 'rollers'] },
      inspect: { tint: { guard: 0.55, sensor: 0.5 }, yaw: 2.5, pitch: 0.3, labels: ['guard', 'sensor'] },
      explain: { xray: 0.75, tint: { motor: 0.5, rollers: 0.4, guides: 0.35, sensor: 0.45 }, yaw: 2.3, pitch: 0.32, labels: ['motor', 'rollers', 'guides', 'sensor'] },
      sales: { yaw: 0.62, pitch: 0.28, auto: 1 } } },
    wallbed: { shell: ['mattress'], changed: 'mech', base: { yaw: 0.78, pitch: 0.3 }, cview: { yaw: 1.15, pitch: 0.3, xray: 0.7, zoom: 0.82 }, jobs: {
      assembly: { style: 'drawing', explode: 0.9, yaw: 0.82, pitch: 0.3, labels: ['cabinet', 'bed', 'mech', 'legs'] },
      parts: { tint: { hardware: 0.7, mech: 0.5, legs: 0.5 }, yaw: 0.95, pitch: 0.36, labels: ['hardware', 'mech', 'legs'] },
      replace: { xray: 0.8, tint: { mech: 0.65 }, yaw: 1.15, pitch: 0.3, labels: ['mech'] },
      sales: { yaw: 0.72, pitch: 0.24, auto: 1 },
      explain: { tint: { bed: 0.4, legs: 0.45 }, yaw: 1.0, pitch: 0.45, labels: ['bed', 'legs'] },
      specs: { style: 'drawing', yaw: 0.9, pitch: 0.26 },
      translate: { style: 'drawing', explode: 0.9, yaw: 0.75, pitch: 0.3, labels: ['cabinet', 'mech'] } } },
    grill: { shell: ['lid', 'firebox'], changed: 'grates', base: { yaw: 0.5, pitch: 0.3 }, cview: { yaw: 0.5, pitch: 0.55, xray: 0.9 }, jobs: {
      assembly: { style: 'drawing', explode: 0.85, yaw: 0.55, pitch: 0.3, labels: ['cart', 'wheels', 'firebox', 'tank'] },
      replace: { explode: 0.35, tint: { grates: 0.6 }, yaw: 0.5, pitch: 0.55, labels: ['grates'] },
      inspect: { tint: { tank: 0.6, controls: 0.4 }, yaw: 0.4, pitch: 0.25, labels: ['tank', 'controls'] },
      parts: { xray: 0.85, tint: { grates: 0.55, burners: 0.45 }, yaw: 0.5, pitch: 0.5, labels: ['grates', 'burners'] },
      sales: { yaw: 0.5, pitch: 0.26, auto: 1 } } },
    exca: { shell: ['cab', 'glass'], changed: 'bcyl', base: { yaw: 0.9, pitch: 0.24 }, cview: { yaw: 1.0, pitch: 0.2 }, jobs: {
      sales: { yaw: 0.9, pitch: 0.2, auto: 1, labels: ['power', 'counter', 'bucket'] },
      explain: { tint: { cyl: 0.55, bcyl: 0.55, power: 0.4, blade: 0.35 }, yaw: 0.95, pitch: 0.24, labels: ['cyl', 'bcyl', 'power', 'blade'] },
      options: { tint: { bcyl: 0.65, bucket: 0.3 }, yaw: 1.05, pitch: 0.18, labels: ['bcyl', 'bucket'] },
      parts: { tint: { power: 0.55 }, yaw: -0.7, pitch: 0.22, labels: ['power'] },
      training: { style: 'drawing', explode: 0.6, yaw: 0.8, pitch: 0.3, labels: ['boom', 'arm', 'bucket', 'tracks'] } } },
    veh: { shell: ['body', 'hood', 'front', 'cage', 'bed', 'interior'], changed: 'front', names: VEHL, base: { yaw: 0.95, pitch: 0.18 }, cview: { yaw: 0.7, pitch: 0.18 }, jobs: {
      service: { xray: 1, tint: { engine: 0.55, brakes: 0.5 }, yaw: 0.5, pitch: 0.26, labels: ['engine', 'brakes', 'wheels'] },
      training: { xray: 1, tint: { brakes: 0.6, wheels: 0.25 }, yaw: 0.6, pitch: 0.24, labels: ['brakes'] },
      sales: { yaw: 0.95, pitch: 0.18, auto: 1, labels: ['bed', 'front'] },
      parts: { xray: 0.6, tint: { wheels: 0.5, brakes: 0.5, front: 0.4 }, yaw: 0.9, pitch: 0.24, labels: ['front', 'brakes', 'wheels'] },
      explain: { xray: 1, tint: { engine: 0.5, susp: 0.45, brakes: 0.45, frame: 0.3 }, yaw: 0.32, pitch: 0.22, labels: ['engine', 'susp', 'brakes', 'frame'] },
      options: { tint: { front: 0.6, wheels: 0.35, cage: 0.3 }, yaw: 0.75, pitch: 0.2, labels: ['front', 'wheels', 'cage'] },
      ar: { yaw: 1.25, pitch: 0.1, zoom: 0.94 },
      assembly: { style: 'drawing', explode: 0.75, yaw: 0.78, pitch: 0.3 } } }
  };
  function view(model, job) { var pr = PROF[model] || {}; return (pr.jobs && pr.jobs[job]) || pr.base || {}; }
  function partLabel(model, m, id) { var pr = PROF[model]; if (pr && pr.names && pr.names[id]) return pr.names[id]; var p = m && m.map[id]; return p ? p.label : id; }

  function apply(v, model, st) {
    st = st || {};
    var pr = PROF[model] || {};
    v.setStyle(st.style === 'drawing' ? 'drawing' : 'shaded');
    v.exTarget = st.explode || 0;
    v.xrayIds = pr.shell || null; v.tXray = st.xray || 0;
    v.partTint = st.tint || null; v.partTintColor = S.hex(MINTC);
    v.auto = !!st.auto && !reduced; if (v.auto) v.userTouched = false;
    if (st.yaw != null) v.tYaw = near(v.yaw, st.yaw);
    if (st.pitch != null) v.tPitch = st.pitch;
    v.tZoom = st.zoom || 1;
    v.kick();
  }
  function snapOpts(model, st, w, h) {
    st = st || {};
    return { w: w, h: h, grid: false, fit: 0.86, digitalEdge: EDGE, style: st.style || 'shaded', explode: st.explode || 0, xrayIds: (PROF[model] || {}).shell || null, xray: st.xray || 0,
      partTint: st.tint || null, partTintColor: MINTC, yaw: st.yaw != null ? st.yaw : 0.8, pitch: st.pitch != null ? st.pitch : 0.26, zoom: st.zoom || 1 };
  }
  /* still image of a product view, drawn once with the shared offscreen renderer */
  function snapInto(box, model, st, cache, key) {
    if (!box) return;
    if (cache && cache[key]) { put(cache[key]); return; }
    P.load(model).then(function (m) {
      if (!m) return;
      var w = Math.min(960, Math.max(320, box.clientWidth || 640)), h = Math.min(640, Math.max(220, box.clientHeight || 400));
      var s = S.snapshot(m, snapOpts(model, st, w, h));
      if (!s) { box.appendChild(el('div', 'sp-fallback', '3D preview is not available on this device.')); return; }
      if (cache) cache[key] = s.url; put(s.url);
    });
    function put(url) { var old = $('img', box); var im = el('img'); im.alt = ''; im.src = url; box.appendChild(im); if (old) setTimeout(function () { old.remove(); }, 460); }
  }

  /* ---------- hero: prompt chips change the same product ---------- */
  function Hero(root) {
    var model = root.getAttribute('data-sp-model'), host = $('[data-sp-viewer]', root);
    var chips = $$('[data-sp-job]', root), results = $('[data-sp-results]', root), status = $('[data-sp-status]', root);
    var ptext = $('[data-sp-prompt-text]', root), go = $('[data-sp-go]', root);
    if (!host || !chips.length) return;
    if (results) results.classList.add('sx-ready');
    var v = null, m = null, cur = null, timer = null, typing = null, userDid = false, visible = true, bals = [];
    function setResult(job) {
      $$('[data-sp-result]', root).forEach(function (r) {
        var on = r.getAttribute('data-sp-result') === job;
        r.classList.toggle('sx-on', on); r.classList.remove('sx-ok');
        var k = $('.sp-result-k', r); if (k) k.textContent = 'Draft';
        var a = $('[data-sp-approve]', r); if (a) a.textContent = 'Approve';
        var w = $('.sp-result-who', r); if (w) w.textContent = 'Waits for your reviewer';
      });
      if (status) { status.textContent = 'Draft'; status.style.color = ''; }
    }
    function type(text, done) {
      if (typing) clearInterval(typing);
      if (!ptext) { done(); return; }
      if (reduced) { ptext.textContent = text; done(); return; }
      var i = 0; ptext.textContent = ''; ptext.classList.add('sx-typing');
      typing = setInterval(function () {
        i += 2; ptext.textContent = text.slice(0, i);
        if (i >= text.length) { clearInterval(typing); typing = null; ptext.classList.remove('sx-typing'); done(); }
      }, 22);
    }
    function labels(job) {
      bals.forEach(function (b) { b.remove(); }); bals = [];
      var st = view(model, job); if (!st.labels || !v || !m) return;
      st.labels.forEach(function (id) { var b = el('span', 'sp-bal', partLabel(model, m, id)); b.setAttribute('data-id', id); b.style.opacity = '0'; host.appendChild(b); bals.push(b); });
    }
    function placeLabels() {
      if (!bals.length || !v) return;
      var an = v.anchors(), byId = {}; an.forEach(function (a) { byId[a.id] = a; });
      var settle = Math.abs(v.exT - v.exTarget) < 0.02 && Math.abs(v.yaw - v.tYaw) < 0.02;
      bals.forEach(function (b) {
        var a = byId[b.getAttribute('data-id')];
        if (!a || a.x < 0 || a.y < 0 || a.x > host.clientWidth || a.y > host.clientHeight) { b.style.opacity = '0'; return; }
        b.style.left = a.x + 'px'; b.style.top = (a.y - 10) + 'px'; b.style.opacity = settle || v.auto ? '1' : '0';
      });
    }
    function run(job, user) {
      cur = job;
      chips.forEach(function (c) { var on = c.getAttribute('data-sp-job') === job; c.classList.toggle('sx-on', on); c.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      var chip = chips.filter(function (c) { return c.getAttribute('data-sp-job') === job; })[0];
      setResult(null);
      if (v) apply(v, model, view(model, job));
      labels(job);
      type(chip ? chip.getAttribute('data-sp-prompt') || '' : '', function () { if (cur === job) setResult(job); });
      if (user) track('sp_prompt', { job: job, model: model });
    }
    function next() {
      if (userDid || reduced || !visible) return;
      var i = chips.map(function (c) { return c.getAttribute('data-sp-job'); }).indexOf(cur);
      run(chips[(i + 1) % chips.length].getAttribute('data-sp-job'), false);
    }
    function loop() { clearInterval(timer); if (!reduced) timer = setInterval(next, 7000); }
    chips.forEach(function (c) { btn(c, function () { userDid = true; clearInterval(timer); run(c.getAttribute('data-sp-job'), true); }); });
    btn(go, function () { userDid = true; clearInterval(timer); run(cur || chips[0].getAttribute('data-sp-job'), true); });
    $$('[data-sp-approve]', root).forEach(function (a) {
      btn(a, function () {
        var r = a.closest('[data-sp-result]'); if (!r) return;
        userDid = true; clearInterval(timer);
        r.classList.add('sx-ok'); a.textContent = 'Approved';
        var k = $('.sp-result-k', r); if (k) k.textContent = 'Approved';
        var w = $('.sp-result-who', r); if (w) w.textContent = 'Published, linked to revision B';
        if (status) { status.textContent = 'Approved'; status.style.color = '#0B6B5D'; }
        track('sp_approve', { job: r.getAttribute('data-sp-result') });
      });
    });
    if (G.IntersectionObserver) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }, { threshold: 0.2 }).observe(root);
    run(chips[0].getAttribute('data-sp-job'), false);
    var poster = null;
    if (model === 'veh' && G.fetch) {
      fetch((G.SYN_ASSET_BASE || 'https://cdn.jsdelivr.net/gh/plogg-synode/synode-web-assets@7ed2e20e25b58aabda8613f975cceef218fb7860/home3/') + 'hero-poster.webp.txt')
        .then(function (r) { return r.ok ? r.text() : null; }).then(function (t) { if (!t || v) return; poster = el('img'); poster.alt = ''; poster.src = 'data:image/webp;base64,' + t.trim(); poster.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:contain;opacity:.9'; host.appendChild(poster); })['catch'](function () {});
    }
    whenNear(host, function () {
      P.load(model).then(function (mm) {
        if (!mm) return;
        m = mm;
        if (poster) { poster.style.transition = 'opacity .5s'; poster.style.opacity = '0'; setTimeout(function () { if (poster) poster.remove(); }, 600); }
        var over = results && G.getComputedStyle && G.getComputedStyle(results).position === 'absolute';
        v = new S.Viewer(host, { yaw: view(model, cur).yaw, pitch: view(model, cur).pitch, fit: over ? 1.02 : 0.92, shiftX: over ? -0.3 : 0, maxDpr: 1.5, digitalEdge: EDGE, grid: true });
        if (G.matchMedia) { var mq = G.matchMedia('(max-width: 991px)'), onMq = function () { var o = !mq.matches; v.opt.shiftX = o ? -0.3 : 0; v.opt.fit = o ? 1.02 : 0.92; v.kick(); }; if (mq.addEventListener) mq.addEventListener('change', onMq); }
        if (v.failed) { host.appendChild(el('div', 'sp-fallback', '3D preview is not available on this device.')); v = null; return; }
        v.setModel(m); v.xrayIds = (PROF[model] || {}).shell;
        apply(v, model, view(model, cur)); labels(cur);
        v.on('frame', placeLabels);
        v.on('pick', function (e) { if (e.id) { userDid = true; clearInterval(timer); v.select(e.id === v.sel ? null : e.id); track('sp_pick', { part: e.id }); } });
        host.addEventListener('pointerdown', function () { userDid = true; clearInterval(timer); });
        loop();
      });
    }, '200px');
  }

  /* ---------- one model, every team: tabs with still images ---------- */
  function Teams(root) {
    var model = root.getAttribute('data-sp-model'), tabs = $$('[data-sp-tab]', root), panels = $('[data-sp-panels]', root), cache = {};
    if (!tabs.length || !panels) return;
    panels.classList.add('sx-ready');
    function show(job, user) {
      tabs.forEach(function (t) { var on = t.getAttribute('data-sp-tab') === job; t.classList.toggle('sx-on', on); t.setAttribute('aria-selected', on ? 'true' : 'false'); t.setAttribute('tabindex', on ? '0' : '-1'); });
      $$('[data-sp-panel]', root).forEach(function (p) {
        var on = p.getAttribute('data-sp-panel') === job; p.classList.toggle('sx-on', on);
        if (on) { var f = $('[data-sp-snap]', p); if (f && !$('img', f)) snapInto(f, model, view(model, job), cache, job); }
      });
      if (user) track('sp_tab', { tab: job });
    }
    tabs.forEach(function (t, i) {
      btn(t, function () { show(t.getAttribute('data-sp-tab'), true); });
      t.addEventListener('keydown', function (ev) {
        var j = ev.key === 'ArrowDown' || ev.key === 'ArrowRight' ? (i + 1) % tabs.length : ev.key === 'ArrowUp' || ev.key === 'ArrowLeft' ? (i - 1 + tabs.length) % tabs.length : -1;
        if (j >= 0) { ev.preventDefault(); tabs[j].focus(); show(tabs[j].getAttribute('data-sp-tab'), true); }
      });
    });
    tabs.forEach(function (t) { t.classList.remove('sx-on'); });
    var first = tabs[0].getAttribute('data-sp-tab');
    tabs.forEach(function (t) { t.setAttribute('tabindex', t.getAttribute('data-sp-tab') === first ? '0' : '-1'); });
    $$('[data-sp-panel]', root).forEach(function (p) { p.classList.toggle('sx-on', p.getAttribute('data-sp-panel') === first); });
    tabs[0].classList.add('sx-on'); tabs[0].setAttribute('aria-selected', 'true');
    whenNear(root, function () { show(first, false); }, '400px');
  }

  /* ---------- engineering change: revision B vs C ---------- */
  function Change(root) {
    var model = root.getAttribute('data-sp-model'), fig = $('[data-sp-revfig]', root), revs = $$('[data-sp-rev]', root), note = $('[data-sp-revnote]', root);
    var hits = $$('[data-sp-hit]', root), b = root.getAttribute('data-sp-b'), c = root.getAttribute('data-sp-c'), pr = PROF[model] || {}, cache = {}, userDid = false;
    if (!fig || !revs.length) return;
    function set(r, user) {
      revs.forEach(function (x) { var on = x.getAttribute('data-sp-rev') === r; x.classList.toggle('sx-on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      var st = {}, base = pr.cview || pr.base || {}; for (var k in base) st[k] = base[k];
      st.tint = {}; st.tint[pr.changed] = r === 'C' ? 0.7 : 0.18;
      snapInto(fig, r === 'C' ? model + 'C' : model, st, cache, r);
      if (note) note.textContent = r === 'C' ? 'Preview: ' + c : 'Released: ' + b;
      hits.forEach(function (h, i) {
        var s = $('[data-sp-hit-s]', h);
        setTimeout(function () { h.classList.toggle('sx-hot', r === 'C'); if (s) s.textContent = r === 'C' ? 'Needs update' : 'Uses ' + b; }, r === 'C' && !reduced ? 140 * i : 0);
      });
      if (user) track('sp_revision', { rev: r });
    }
    revs.forEach(function (x) { btn(x, function () { userDid = true; set(x.getAttribute('data-sp-rev'), true); }); });
    whenNear(root, function () {
      set('B', false);
      if (!reduced) setTimeout(function () { if (!userDid) set('C', false); }, 2600);
    }, '100px');
  }

  /* ---------- hub cards (the UT-4 uses its pre-rendered poster, so the hub never downloads the vehicle mesh) ---------- */
  var posterP = null;
  function vehPoster() {
    if (!posterP) posterP = G.fetch ? fetch((G.SYN_ASSET_BASE || 'https://cdn.jsdelivr.net/gh/plogg-synode/synode-web-assets@7ed2e20e25b58aabda8613f975cceef218fb7860/home3/') + 'hero-poster.webp.txt')
      .then(function (r) { return r.ok ? r.text() : null; }).then(function (t) { return t ? 'data:image/webp;base64,' + t.trim() : null; }, function () { return null; }) : Promise.resolve(null);
    return posterP;
  }
  function Cards() {
    var cache = {};
    $$('[data-sp-card]').forEach(function (f) {
      var a = f.getAttribute('data-sp-card').split(':');
      whenNear(f, function () {
        if (a[0] === 'veh') { vehPoster().then(function (u) { if (u) { var im = el('img'); im.alt = ''; im.src = u; f.appendChild(im); } else snapInto(f, 'exca', view('exca', 'sales'), cache, 'exca'); }); return; }
        snapInto(f, a[0], view(a[0], a[1]), cache, a.join(':') + f.clientWidth);
      }, '250px');
    });
  }

  /* ---------- working-session form → HubSpot Forms API, then the meeting calendar ---------- */
  var MEET = 'https://meetings.hubspot.com/eddine-alimat/synode';
  function SessionForm(root) {
    var f = $('[data-sp-form="hubspot"]', root); if (!f || f._sp) return; f._sp = 1;
    var done = $('[data-sp-done]', root), sub = $('[type="submit"]', f), label = sub ? sub.value : '';
    var portal = f.getAttribute('data-hs-portal'), formId = f.getAttribute('data-hs-form'), started = false;
    whenNear(f, function () { track('syn_form_view', { form: 'sp_session' }); }, '0px');
    f.addEventListener('focusin', function () { if (!started) { started = true; track('syn_form_start', { form: 'sp_session' }); } });
    function field(n) { return doc.getElementById('sp-f-' + n) || f.querySelector('[name="' + n + '"]'); }
    function val(n) { var e = field(n); return e ? String(e.value || '').trim() : ''; }
    function msg(t) { var m = $('.sx-ferr', f); if (!m) { m = el('p', 'sx-ferr'); m.setAttribute('role', 'alert'); f.appendChild(m); } m.textContent = t; return m; }
    function post(rows) {
      var ck = doc.cookie.match(/(?:^|;\s*)hubspotutk=([^;]+)/), body = { fields: rows.map(function (x) { return { objectTypeId: '0-1', name: x[0], value: x[1] }; }), context: { pageUri: location.href, pageName: doc.title } };
      if (ck) body.context.hutk = ck[1];
      return fetch('https://api.hsforms.com/submissions/v3/integration/submit/' + encodeURIComponent(portal) + '/' + encodeURIComponent(formId), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    }
    function send(rows) {
      return post(rows).then(function (r) {
        if (r.ok) return true;
        return r.text().then(function (t) {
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
      ['name', 'email', 'company'].forEach(function (n) { var e = field(n); if (e) { e.classList.remove('sx-bad'); e.removeAttribute('aria-invalid'); } });
      if (!name) bad.push('name'); if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) bad.push('email'); if (!company) bad.push('company');
      if (bad.length) { bad.forEach(function (n) { var e = field(n); if (e) { e.classList.add('sx-bad'); e.setAttribute('aria-invalid', 'true'); } }); var fe = field(bad[0]); if (fe) fe.focus(); msg(bad[0] === 'email' ? 'Enter your work email.' : 'Fill in the highlighted fields.'); return; }
      f._busy = true; if (sub) { sub.disabled = true; sub.value = 'Sending…'; }
      var parts = name.split(/\s+/), first = parts.shift(), last = parts.join(' ');
      var rows = [['email', email], ['firstname', first], ['lastname', last], ['company', company],
        ['message', 'Working session request from ' + location.pathname + '.\nFirst workflow: ' + interest]];
      track('syn_form_submit', { form: 'sp_session', interest: interest });
      send(rows.filter(function (x) { return x[1]; })).then(function () {
        track('syn_form_success', { form: 'sp_session', interest: interest });
        track('demo_request', { form: 'sp_session' });
        var q = new URLSearchParams({ embed: 'true', firstName: first, lastName: last, email: email });
        var wrap = f.parentNode; (wrap && wrap.classList.contains('sp-form-wrap') ? wrap : f).style.display = 'none';
        done.innerHTML = '<p class="sx-done-h">Thanks, ' + esc(first) + '. Pick a time that suits you.</p><p class="sp-form-p">We will prepare the session around ' + esc(interest.toLowerCase()) + '.</p>';
        var fr = el('iframe', 'sx-cal'); fr.title = 'Book a time'; fr.loading = 'lazy'; fr.src = MEET + '?' + q.toString(); done.appendChild(fr);
      }, function (er) {
        track('syn_form_error', { form: 'sp_session', reason: String(er && er.message || er) });
        f._busy = false; if (sub) { sub.disabled = false; sub.value = label; }
        var m = msg(''); m.innerHTML = 'We couldn’t send your request. <a href="' + MEET + '" target="_blank" rel="noopener">Book a time directly</a>.';
      });
    }
    f.addEventListener('submit', submit, true);
  }

  function sectionViews() {
    if (!G.IntersectionObserver) return;
    var seen = {}, io = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (!e.isIntersecting) return; var k = e.target.getAttribute('data-sp'); if (!seen[k]) { seen[k] = 1; track('syn_section_view', { section: k }); } io.unobserve(e.target); });
    }, { threshold: 0.15 });
    $$('[data-sp]').forEach(function (s) { io.observe(s); });
  }

  function init() {
    $$('[data-sp="hero"]').forEach(Hero);
    $$('[data-sp="teams"]').forEach(Teams);
    $$('[data-sp="change"]').forEach(Change);
    Cards();
    $$('[data-sp="start"]').forEach(SessionForm);
    $$('[data-sp-cta]').forEach(function (a) { a.addEventListener('click', function () { track('syn_cta', { cta: a.getAttribute('data-sp-cta') }); if (/app\.synode\.ai/.test(a.href)) track('start_free_click', { cta: a.getAttribute('data-sp-cta') }); }); });
    sectionViews();
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init); else init();
})(window);

