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
