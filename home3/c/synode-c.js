/* Synode homepage C bundle (platform story, UT-4 in gold) */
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

/* Synode homepage C: platform story. Demo data (the UT-4, part numbers and documents are fictional). Extends SYND2 (parts, platform samples). */
(function (G) {
  'use strict';
  var D = G.SYND2; if (!D) return;
  var C = {};
  C.paint = { gold: [0.93, 0.66, 0.08], teal: [0.055, 0.498, 0.431], graphite: [0.2, 0.22, 0.22] };
  C.blueprint = '#0A5A50';
  C.shell = ['body', 'hood', 'front', 'cage', 'bed', 'interior'];

  /* hero prompts: each one turns the same model into a different deliverable */
  C.jobs = {
    assembly: {
      prompt: 'Generate assembly instructions for the UT-4.',
      title: 'Assembly instructions', meta: '16 steps, from chassis to roll cage',
      view: { style: 'drawing', explode: 0.85, yaw: 0.78, pitch: 0.3 },
      seq: ['frame', 'engine', 'susp', 'wheels', 'body', 'front', 'cage', 'bed'],
      items: ['Set the CH-100 chassis on the stand', 'Mount the EN-450 engine, 4 bolts', 'Fit the SU-510 suspension arms', 'Install the WT-27 wheels', 'Fit the BD-410 body panels', 'Mount the FB-200 front bumper', 'Bolt the RC-300 roll cage', 'Install the CB-700 cargo box']
    },
    maintenance: {
      prompt: 'Create a 100-hour maintenance guide.',
      title: '100-hour service', meta: '6 tasks, about 45 minutes',
      view: { xray: 1, tint: { engine: 0.55, brakes: 0.55, wheels: 0.35 }, yaw: 0.55, pitch: 0.26 },
      items: ['Replace the AF-12 air filter', 'Check the BR-350 brake pads', 'Set tire pressure to 1.0 bar', 'Inspect the CV boots', 'Torque the wheel nuts to 110 N·m', 'Log the engine hours']
    },
    replace: {
      prompt: 'Show me how to replace the air filter.',
      title: 'Replace the AF-12 air filter', meta: '5 steps, 10 minutes, 1 tool',
      view: { xray: 1, select: 'engine', explode: 0.3, yaw: -0.55, pitch: 0.32, zoom: 0.92 },
      items: ['Tilt the cargo box until the prop rod locks', 'Remove the four engine cover bolts', 'Release the two airbox clips', 'Lift the old element straight out', 'Seat the new AF-12 and close the clips']
    },
    sales: {
      prompt: 'Prepare a sales presentation for dealers.',
      title: 'UT-4 dealer presentation', meta: '8 slides with live 3D',
      view: { auto: true, yaw: 0.95, pitch: 0.18 },
      items: ['The UT-4 at a glance', 'Cargo box CB-700', 'EN-450 engine', 'Roll cage RC-300', 'Paint and options', 'Service plan'],
      swatches: [['gold', 'Gold'], ['teal', 'Teal'], ['graphite', 'Graphite']]
    },
    parts: {
      prompt: 'Identify compatible spare parts for serial 0418.',
      title: 'Compatible spare parts', meta: 'UT-4, revision B, serial 0418',
      view: { tint: { engine: 0.5, brakes: 0.5, wheels: 0.4, bed: 0.4, front: 0.4 }, xray: 0.6, yaw: 0.9, pitch: 0.24 },
      rows: [['AF-12', 'Air filter element', 'engine'], ['BP-350F', 'Front brake pads', 'brakes'], ['WT-27M', '27-inch mud tire', 'wheels'], ['TL-22', 'Tail lamp', 'bed'], ['HL-14', 'LED headlamp', 'front']]
    },
    explain: {
      prompt: 'Explain how this vehicle works.',
      title: 'How the UT-4 works', meta: '4 systems, in plain words',
      view: { xray: 1, tint: { engine: 0.5, susp: 0.45, brakes: 0.45, frame: 0.3 }, yaw: 0.32, pitch: 0.22 },
      labels: ['engine', 'susp', 'brakes', 'frame'],
      items: ['The EN-450 engine sits under the cargo box and drives all four wheels.', 'The SU-510 suspension keeps the wheels on rough ground.', 'BR-350 disc brakes stop each wheel.', 'The CH-100 chassis carries every load.']
    }
  };
  C.draft = 'Draft';
  C.approved = 'Approved';
  C.approve = 'Approve';
  C.open = 'Open in Synode';
  C.approvedNote = 'Approved and published. It stays linked to revision B.';

  /* one product, every team: snapshot of the same model per job */
  C.apps = {
    assembly: { style: 'drawing', explode: 0.75, yaw: 0.78, pitch: 0.3 },
    training: { xray: 1, tint: { interior: 0.55, cage: 0.45 }, yaw: 0.7, pitch: 0.28 },
    maintenance: { xray: 1, tint: { engine: 0.55, brakes: 0.5 }, yaw: 0.5, pitch: 0.26 },
    sales: { yaw: 0.95, pitch: 0.18 },
    parts: { tint: { wheels: 0.5, brakes: 0.5, front: 0.4 }, xray: 0.6, yaw: 0.9, pitch: 0.24 }
  };

  /* knowledge attached to each part (Synode Knowledge demo) */
  C.know = {
    engine: { guides: ['Replace the air filter', 'Change the engine oil'], docs: ['EN-450 service manual, section 6', 'Torque table, engine'], articles: ['Cold start in winter'], trouble: ['Engine loses power under load', 'Hard to start after storage'],
      qs: [['How often do I change the air filter?', 'Every 100 engine hours, or every 50 hours in dusty conditions.', 'Service manual UT-4, section 6.2, revision B'], ['The engine loses power under load. What do I check?', 'Check the AF-12 air filter first. If it is clean, torque the intake clamp to 4 N·m.', 'Article KB-112, revision C']] },
    wheels: { guides: ['Rotate the tires', 'Change a wheel'], docs: ['WT-27 tire and wheel sheet'], articles: ['Choosing tires for mud'], trouble: ['Vibration above 30 km/h'],
      qs: [['What torque for the wheel nuts?', '110 N·m, in a star pattern. Re-check after the first 10 hours.', 'Service manual UT-4, section 4.3, revision B'], ['Which tire fits for mud?', 'The 27-inch mud tire WT-27M fits the standard WT-27 wheels.', 'Parts catalog UT-4, page 12']] },
    brakes: { guides: ['Replace the front brake pads'], docs: ['BR-350 brake system drawing'], articles: ['Bedding in new pads'], trouble: ['Squeal when braking', 'Soft brake pedal'],
      qs: [['When do I replace the brake pads?', 'When the pad material is under 2 mm. Check at every 100-hour service.', 'Service manual UT-4, section 5.1, revision A']] },
    front: { guides: ['Mount the front bumper', 'Fit the winch (FB-210)'], docs: ['FB-200 assembly drawing'], articles: ['Headlamp aim'], trouble: ['Headlamp flickers'],
      qs: [['Which winch fits this bumper?', 'The FB-210 bumper has the winch mount. The FB-200 does not take a winch.', 'Engineering change EC-031, revision C']] },
    cage: { guides: ['Torque the roll cage bolts'], docs: ['RC-300 roll cage drawing'], articles: ['Roof options'], trouble: ['Rattle from the cage at idle'],
      qs: [['What torque for the roll cage bolts?', '65 N·m, then mark each bolt after torquing.', 'Assembly instructions UT-4, step 14']] },
    bed: { guides: ['Tilt and secure the cargo box'], docs: ['CB-700 cargo box drawing'], articles: ['Loading the cargo box'], trouble: ['Box does not latch'],
      qs: [['What is the cargo box rated for?', 'In this demo the CB-700 carries 450 kg, evenly loaded.', 'Operator manual UT-4, section 2']] },
    interior: { guides: ['Operator pre-shift check'], docs: ['IN-600 controls layout'], articles: ['Seat belt and door nets'], trouble: ['Seat belt warning stays on'],
      qs: [['What do I check before each shift?', 'Seat belts, brakes, tire pressure, lights and the roll cage bolts.', 'Operator lesson 2, pre-shift inspection']] }
  };
  C.knowTabs = [['guides', 'Guides'], ['docs', 'Documents'], ['articles', 'Articles'], ['trouble', 'Troubleshooting']];
  C.askHint = 'In this demo, pick one of the suggested questions.';

  /* engineering change preview */
  C.change = { part: 'front', tagB: 'FB-200', tagC: 'FB-210', relB: 'Revision B, released', relC: 'Revision C, preview', btnB: 'Preview revision C', btnC: 'Back to revision B' };

  G.SYNDC = C;
})(window);

/* Synode homepage C interactions. Enhances the native Webflow blocks found by data-sc attributes. */
(function (G) {
  'use strict';
  var D = G.SYND2, C = G.SYNDC, S = G.SYN3D, P = G.SYNP;
  if (!D || !C || !S || !P) return;
  var doc = document, reduced = S.reduced, TEAL = C.blueprint, MODEL = 'veh', MODEL_C = 'vehC';
  function paint(k) { var c = C.paint[k] || C.paint.gold; if (S.MAT.vpaint) { S.MAT.vpaint.c = c.slice(); S.MAT.vpaint.m = 0.15; S.MAT.vpaint.r = 0.32; } }
  paint('gold');
  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  function el(tag, cls, html) { var e = doc.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function later(fn, ms) { return setTimeout(fn, reduced ? 0 : ms); }
  function pname(id) { var p = D.parts[id]; return p ? p[0][0] : id; }
  function btn(e, fn) {
    if (!e) return;
    e.addEventListener('click', function (ev) { ev.preventDefault(); fn(ev, e); });
    e.addEventListener('keydown', function (ev) { if (ev.key === ' ' || ev.key === 'Spacebar') { ev.preventDefault(); fn(ev, e); } });
  }
  function group(list, fn) {
    function act(b) { list.forEach(function (x) { var on = x === b; x.classList.toggle('is-active', on); x.setAttribute('aria-selected', on ? 'true' : 'false'); x.setAttribute('tabindex', on ? '0' : '-1'); }); }
    list.forEach(function (b, i) {
      btn(b, function () { act(b); fn(b); });
      b.addEventListener('keydown', function (ev) {
        var j = ev.key === 'ArrowRight' ? (i + 1) % list.length : ev.key === 'ArrowLeft' ? (i - 1 + list.length) % list.length : -1;
        if (j >= 0) { ev.preventDefault(); list[j].focus(); act(list[j]); fn(list[j]); }
      });
    });
    return act;
  }
  function track(name, extra) { var o = { event: name, page_variant: 'home_c', ab_variant: doc.documentElement.getAttribute('data-ab') || '' }; for (var k in extra) o[k] = extra[k]; (G.dataLayer = G.dataLayer || []).push(o); }
  function whenNear(node, fn, margin) {
    if (!node) return;
    if (!G.IntersectionObserver) { fn(); return; }
    var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { io.disconnect(); fn(); } }, { rootMargin: margin || '300px' });
    io.observe(node);
  }
  function viewer(stage, o) {
    var v = new S.Viewer(stage, o || {});
    if (v.failed) { stage.appendChild(el('div', 'sx-fallback', '3D preview is not available on this device.')); return null; }
    return v;
  }
  /* bring a target yaw next to the current one so the camera never spins the long way */
  function near(cur, t) { var d = ((t - cur) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI; return cur + d; }
  function apply(v, st, keepSel) {
    st = st || {};
    v.setStyle(st.style === 'drawing' ? 'drawing' : 'shaded');
    v.exTarget = st.explode || 0;
    v.xrayIds = C.shell; v.tXray = st.xray || 0;
    v.partTint = st.tint || null; v.partTintColor = S.hex('#2ED3B4');
    if (!keepSel) v.select(st.select || null, true);
    v.auto = !!st.auto && !reduced; if (v.auto) v.userTouched = false;
    if (st.yaw != null) v.tYaw = near(v.yaw, st.yaw);
    if (st.pitch != null) v.tPitch = st.pitch;
    v.tZoom = st.zoom || 1;
    v.kick();
  }
  function snapOpts(st, w, h) {
    st = st || {};
    return { w: w, h: h, grid: false, fit: 0.9, digitalEdge: TEAL, style: st.style || 'shaded', explode: st.explode || 0, xrayIds: C.shell, xray: st.xray || 0,
      partTint: st.tint || null, partTintColor: '#2ED3B4', select: st.select || null, yaw: st.yaw != null ? st.yaw : 0.8, pitch: st.pitch != null ? st.pitch : 0.24 };
  }

  /* ---------- injected styles: generated elements and JS-driven states ---------- */
  var CSSTEXT = [
    '.syn3d-canvas{position:absolute;left:0;top:0;display:block;cursor:grab;z-index:1}',
    '.syn3d-canvas:active{cursor:grabbing}',
    '[data-sc] a:focus-visible,[data-sc] input:focus-visible,[data-sc] select:focus-visible{outline:2px solid #0E7F6E;outline-offset:3px}',
    '.sx-fallback{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:24px;text-align:center;font-size:14px;color:#5F716F}',
    /* hero */
    '[data-sc="hero"] .sc-stage{background-color:#F4F5F2;background-image:linear-gradient(rgba(14,127,110,.07) 1px,transparent 1px),linear-gradient(90deg,rgba(14,127,110,.07) 1px,transparent 1px);background-size:40px 40px;background-position:-1px -1px}',
    '[data-sc="hero"] .sc-chip.is-active{background:#0E1A1B;border-color:#0E1A1B;color:#fff}',
    '[data-sc="hero"] .sc-prompt-text.sx-typing:after{content:"";display:inline-block;width:2px;height:1.05em;margin-left:2px;vertical-align:-2px;background:#0E7F6E;animation:sxBlink 1s steps(2) infinite}',
    '@keyframes sxBlink{50%{opacity:0}}',
    '[data-sc="hero"] .sc-viewer{transition:opacity .6s ease}',
    '.sc-result{opacity:0;transform:translateY(8px);transition:opacity .35s ease,transform .35s ease;pointer-events:none}',
    '.sc-result.sx-show{opacity:1;transform:none;pointer-events:auto}',
    '.sx-card{background:rgba(255,255,255,.97);border:1px solid #E3E8E6;border-radius:18px;padding:18px 18px 16px;box-shadow:0 18px 40px rgba(14,26,27,.10);font-family:"Inter Tight",system-ui,sans-serif;color:#0E1A1B}',
    '.sx-card-top{display:flex;align-items:center;gap:8px;margin-bottom:8px}',
    '.sx-st{padding:3px 9px;border-radius:999px;background:#FFF1CC;color:#6E4B00;font-size:11.5px;font-weight:600}',
    '.sx-st.is-ok{background:#E3F3EF;color:#0B6B5D}',
    '.sx-meta{font-size:12.5px;color:#5F716F}',
    '.sx-card h3{margin:0 0 10px;font-size:18px;line-height:1.25;font-weight:600;letter-spacing:-.01em}',
    '.sx-list{list-style:none;margin:0;padding:0;counter-reset:sx}',
    '.sx-list li{position:relative;display:flex;gap:10px;align-items:flex-start;padding:7px 8px;border-radius:9px;font-size:13.5px;line-height:1.4;color:#3F5452;opacity:0;transform:translateY(4px);transition:opacity .3s ease,transform .3s ease,background-color .25s}',
    '.sx-list li.sx-in{opacity:1;transform:none}',
    '.sx-list li.sx-on{background:#E3F3EF;color:#0E1A1B}',
    '.sx-n{flex:0 0 20px;height:20px;border-radius:999px;background:#ECEFEA;color:#3F5452;font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center}',
    '.sx-list li.sx-on .sx-n{background:#0E7F6E;color:#fff}',
    '.sx-pn{flex:0 0 auto;font:600 12px/1.6 Menlo,Consolas,monospace;color:#0E7F6E}',
    '.sx-fit{margin-left:auto;font-size:11px;font-weight:600;color:#0B6B5D}',
    '.sx-sw{display:flex;gap:8px;margin:12px 0 2px}',
    '.sx-sw a{display:flex;align-items:center;gap:6px;padding:5px 10px 5px 6px;border:1px solid #DCE3E1;border-radius:999px;font-size:12.5px;color:#0E1A1B;text-decoration:none}',
    '.sx-sw a i{width:14px;height:14px;border-radius:999px;display:block}',
    '.sx-sw a[aria-pressed="true"]{border-color:#0E1A1B}',
    '.sx-foot{display:flex;align-items:center;gap:12px;margin-top:12px;padding-top:12px;border-top:1px solid #EEF1F0}',
    '.sx-ok{padding:8px 14px;border-radius:999px;background:#0E1A1B;color:#fff;font-size:13px;font-weight:600;text-decoration:none}',
    '.sx-ok[aria-disabled="true"]{background:#DCE3E1;color:#5F716F;pointer-events:none}',
    '.sx-open{font-size:13px;font-weight:600;color:#0E7F6E;text-decoration:underline;text-underline-offset:3px}',
    '.sx-done{margin:8px 0 0;font-size:12.5px;color:#0B6B5D}',
    '.sx-ov{position:absolute;inset:0;z-index:3;pointer-events:none}',
    '.sx-dot{position:absolute;width:24px;height:24px;margin:-12px 0 0 -12px;border-radius:999px;background:#0E1A1B;color:#fff;font:700 12px/24px "Inter Tight",system-ui,sans-serif;text-align:center;box-shadow:0 0 0 4px rgba(46,211,180,.35);opacity:0;transition:opacity .3s}',
    '.sx-dot.sx-on{opacity:1}',
    /* apps */
    '[data-sc="apps"] .sc-app{transition:background-color .2s ease,transform .2s ease}',
    '[data-sc="apps"] .sc-app:hover{transform:translateY(-3px)}',
    /* logo slider */
    '[data-sc="logos"] .sc-marquee{-webkit-mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent);mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent)}',
    '[data-sc="logos"] .sc-logos.sx-run{flex-wrap:nowrap;justify-content:flex-start;width:max-content;animation:scMarq 38s linear infinite}',
    '[data-sc="logos"] .sc-logos.sx-run:hover{animation-play-state:paused}',
    '[data-sc="logos"] .sc-logos.sx-run .sc-logo{flex:0 0 auto}',
    '@keyframes scMarq{from{transform:translateX(0)}to{transform:translateX(-50%)}}',
    /* engineering demo */
    '[data-sc="eng"] .sc-cadview{background:linear-gradient(180deg,#F8F9F8 0%,#DDE3E1 100%)}',
    '[data-sc="eng"].sx-js .sc-istep{opacity:.42;transition:opacity .3s ease}',
    '[data-sc="eng"].sx-js .sc-istep.sx-on,[data-sc="eng"].sx-js .sc-istep.sx-done{opacity:1}',
    '[data-sc="eng"] .sc-istep{position:relative}',
    '[data-sc="eng"] .sc-istep.sx-on:before,[data-sc="eng"] .sc-istep.sx-done:before{content:"";position:absolute;left:-7px;top:10px;width:12px;height:12px;border-radius:999px;background:#0E7F6E;box-shadow:0 0 0 4px rgba(46,211,180,.25)}',
    '[data-sc="eng"] .sc-istep.sx-done:before{box-shadow:none}',
    '[data-sc="eng"].sx-js .sc-hit{opacity:.35;transform:translateX(6px);transition:opacity .3s ease,transform .3s ease,border-color .3s}',
    '[data-sc="eng"].sx-js .sc-hit.sx-in{opacity:1;transform:none;border-color:#F2C14E}',
    '[data-sc="eng"] .sc-cadtree-i.sx-hot{background:#E3F3EF;color:#0B6B5D;font-weight:600}',
    '[data-sc="eng"].sx-js .sc-approve{opacity:.5;transition:opacity .3s ease}',
    '[data-sc="eng"].sx-js .sc-approve.sx-ready,[data-sc="eng"].sx-js .sc-approve.sx-ok{opacity:1}',
    '[data-sc="eng"] .sc-approve.sx-ready{box-shadow:0 0 0 3px rgba(46,211,180,.35)}',
    '[data-sc="eng"] .sc-approve.sx-ok .sc-approve-btn{background:#2ED3B4;color:#0B1416;pointer-events:none}',
    /* outcomes */
    '[data-sc="roi"] .sc-kpi:nth-child(-n+2){grid-column:span 3}',
    '[data-sc="roi"] .sc-kpi:first-child{background:#0B1416;border-color:#0B1416}',
    '[data-sc="roi"] .sc-kpi:first-child .sc-kpi-v{color:#F4F5F2}',
    '[data-sc="roi"] .sc-kpi:first-child .sc-kpi-k{color:#A9C2BD}',
    '.sx-sl{display:block;margin:0 0 18px}',
    '.sx-sl-top{display:flex;justify-content:space-between;gap:12px;margin-bottom:6px;font-size:14px;color:#3F5452}',
    '.sx-sl-v{font-weight:600;color:#0E1A1B;font-variant-numeric:tabular-nums}',
    '.sx-sl input{width:100%;accent-color:#0E7F6E}',
    '@media (max-width:767px){[data-sc="roi"] .sc-kpi:nth-child(-n+2){grid-column:span 1}}',
    /* knowledge */
    '[data-sc="knowledge"] .sc-kn-part.is-active{background:#1B3133;color:#fff}',
    '.sx-kh{margin:0 0 2px;font-size:18px;font-weight:600;color:#F4F5F2}',
    '.sx-kmeta{margin:0 0 14px;font-size:12.5px;color:#8FA6A2}',
    '.sx-ktabs{display:flex;flex-wrap:wrap;gap:4px;margin-bottom:10px}',
    '.sx-ktabs a{padding:6px 10px;border-radius:8px;color:#A9C2BD;font-size:12.5px;font-weight:600;text-decoration:none}',
    '.sx-ktabs a.is-active{background:#1B3133;color:#fff}',
    '.sx-ktabs b{margin-left:4px;font-weight:600;color:#5FE0C6}',
    '.sx-klist{list-style:none;margin:0 0 16px;padding:0}',
    '.sx-klist li{padding:9px 0;border-top:1px solid #22302F;font-size:13.5px;color:#E6ECEA}',
    '.sx-ask{padding-top:14px;border-top:1px solid #22302F}',
    '.sx-ask p{margin:0 0 8px;font-size:12.5px;font-weight:600;color:#5FE0C6}',
    '.sx-qs{display:flex;flex-direction:column;gap:6px}',
    '.sx-qs a{padding:8px 10px;border:1px solid #2A3B3A;border-radius:10px;font-size:13px;color:#E6ECEA;text-decoration:none}',
    '.sx-qs a:hover{border-color:#5FE0C6}',
    '.sx-ans{margin-top:10px;padding:12px;border-radius:12px;background:#16272A;font-size:13.5px;color:#F4F5F2;animation:sxIn .3s ease both}',
    '.sx-ans small{display:block;margin-top:6px;font-size:11.5px;color:#8FA6A2}',
    '@keyframes sxIn{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}',
    /* engineering */
    '.sx-tag3d{position:absolute;z-index:4;padding:4px 8px;border-radius:6px;background:#0E1A1B;color:#fff;font:600 12px/1.2 "Inter Tight",system-ui,sans-serif;transform:translate(-50%,-160%);pointer-events:none;white-space:nowrap;transition:background-color .3s}',
    '.sx-tag3d.is-new{background:#0E7F6E}',
    /* ecosystem */
    '[data-sc="eco"] .sc-dev.sx-open{display:block;animation:sxIn .3s ease both}',
    '[data-sc="eco"] .sc-dev-tab.is-active{background:#1B3133;color:#fff}',
    '.sx-pl{display:block;white-space:pre}',
    '.sx-pl.is-req{color:#7FE3CF}',
    '.sx-pl.is-hook{color:#A7F0E0}',
    '.sx-cl{display:block;margin:0 0 10px;white-space:normal}',
    '.sx-cl b{display:block;font-size:11px;letter-spacing:.05em;text-transform:uppercase;color:#6F8784;font-weight:600}',
    '.sx-cl.is-call span{color:#7FE3CF}',
    /* form */
    '.sx-ferr{margin:8px 0 0;font-size:13px;color:#F2A58E}',
    '.sc-input.sx-bad{border-color:#F2A58E}',
    '.sc-submit[disabled]{opacity:.6;cursor:wait}',
    '.sx-done-h{margin:0 0 6px;font-size:20px;font-weight:600;color:#F4F5F2}',
    '.sx-cal{display:block;width:100%;height:700px;margin-top:16px;border:0;border-radius:12px;background:#fff}',
    '@media (max-width:991px){.sc-result{opacity:1;transform:none}.sx-card{box-shadow:none}}',
    '@media (prefers-reduced-motion:reduce){[data-sc] *{transition:none!important;animation:none!important}}'
  ].join('\n');
  var st = el('style'); st.id = 'syn-home-c-css'; st.textContent = CSSTEXT; doc.head.appendChild(st);

  /* ---------- 01 hero: one model, six deliverables ---------- */
  var runJob = null;
  function Hero(root) {
    var stage = $('[data-sc-viewer="hero"]', root), out = $('[data-sc-result]', root), promptEl = $('[data-sc-prompt]', root), go = $('[data-sc-act="run"]', root);
    var chips = $$('[data-sc-job]', root);
    var wide = G.innerWidth > 991;
    var v = viewer(stage, { fit: wide ? 1.02 : 0.92, shiftX: wide ? 0.16 : 0, shiftY: wide ? -0.14 : 0, yaw: 0.85, pitch: 0.22, digitalEdge: TEAL, hover: false, maxDpr: 1.5, grid: false });
    if (!v) return;
    v.canvas.style.opacity = '0'; v.canvas.style.transition = 'opacity .6s ease';
    v.on('frame', function () { if (v._shown) return; v._shown = true; requestAnimationFrame(function () { v.canvas.style.opacity = '1'; setTimeout(function () { stage.style.backgroundImage = 'none'; }, 700); }); });
    v.setModel(P.get(MODEL)); v.xrayIds = C.shell;
    root.classList.add('sx-js');
    var ov = el('div', 'sx-ov'); stage.appendChild(ov);
    var dots = [], labels = [];
    var order = ['sales', 'assembly', 'maintenance', 'replace', 'parts', 'explain'], cur = null, timers = [], autoOn = !reduced, autoT = null, visible = true, typing = null;
    function clear() { timers.forEach(clearTimeout); timers = []; if (typing) { clearTimeout(typing); typing = null; } }
    function T(fn, ms) { timers.push(later(fn, ms)); }
    function stopAuto() { autoOn = false; if (autoT) { clearTimeout(autoT); autoT = null; } }
    function queueNext() {
      if (!autoOn) return;
      if (autoT) clearTimeout(autoT);
      autoT = setTimeout(function () { if (!autoOn) return; if (!visible) { queueNext(); return; } run(order[(order.indexOf(cur) + 1) % order.length], false); }, 8000);
    }
    function type(text, done) {
      if (reduced) { promptEl.textContent = text; done(); return; }
      promptEl.classList.add('sx-typing'); promptEl.textContent = ''; var i = 0;
      (function tick() { i++; promptEl.textContent = text.slice(0, i); if (i < text.length) typing = setTimeout(tick, 16); else { typing = null; promptEl.classList.remove('sx-typing'); done(); } })();
    }
    function setDots(ids) {
      dots.forEach(function (d) { d.remove(); }); dots = []; labels = ids || [];
      labels.forEach(function (id, i) { var d = el('span', 'sx-dot', String(i + 1)); ov.appendChild(d); dots.push(d); });
      if (labels.length) T(function () { dots.forEach(function (d) { d.classList.add('sx-on'); }); }, 500);
    }
    v.on('frame', function () {
      if (!labels.length) return;
      var A = {}; v.anchors().forEach(function (a) { A[a.id] = a; });
      labels.forEach(function (id, i) { var a = A[id]; if (a && dots[i]) { dots[i].style.left = a.x + 'px'; dots[i].style.top = a.y + 'px'; } });
    });
    function card(k) {
      var J = C.jobs[k], h = '<div class="sx-card"><div class="sx-card-top"><span class="sx-st">' + C.draft + '</span><span class="sx-meta">' + esc(J.meta) + '</span></div><h3>' + esc(J.title) + '</h3><ol class="sx-list">';
      if (J.rows) J.rows.forEach(function (r) { h += '<li data-p="' + r[2] + '"><span class="sx-pn">' + esc(r[0]) + '</span><span>' + esc(r[1]) + '</span><span class="sx-fit">Fits</span></li>'; });
      else J.items.forEach(function (t, i) { h += '<li data-i="' + i + '"><span class="sx-n">' + (i + 1) + '</span><span>' + esc(t) + '</span></li>'; });
      h += '</ol>';
      if (J.swatches) h += '<div class="sx-sw">' + J.swatches.map(function (s, i) { var c = C.paint[s[0]]; return '<a href="#" role="button" aria-pressed="' + (i === 0 ? 'true' : 'false') + '" data-paint="' + s[0] + '"><i style="background:rgb(' + c.map(function (x) { return Math.round(x * 255); }).join(',') + ')"></i>' + esc(s[1]) + '</a>'; }).join('') + '</div>';
      h += '<div class="sx-foot"><a class="sx-ok" href="#" role="button">' + C.approve + '</a><a class="sx-open" href="https://app.synode.ai" data-sc-cta="open-' + k + '">' + C.open + '</a></div></div>';
      out.innerHTML = h; out.classList.add('sx-show');
      var lis = $$('.sx-list li', out);
      lis.forEach(function (li, i) { T(function () { li.classList.add('sx-in'); }, 80 + i * 90); });
      $$('[data-p]', out).forEach(function (li) {
        li.addEventListener('mouseenter', function () { v.select(li.getAttribute('data-p'), true); li.classList.add('sx-on'); stopAuto(); });
        li.addEventListener('mouseleave', function () { v.select(null, true); li.classList.remove('sx-on'); });
      });
      $$('[data-paint]', out).forEach(function (a) { btn(a, function () { $$('[data-paint]', out).forEach(function (b) { b.setAttribute('aria-pressed', b === a ? 'true' : 'false'); }); paint(a.getAttribute('data-paint')); v.kick(); stopAuto(); track('sc_paint', { paint: a.getAttribute('data-paint') }); }); });
      var ok = $('.sx-ok', out);
      btn(ok, function () { var s = $('.sx-st', out); s.textContent = C.approved; s.classList.add('is-ok'); ok.setAttribute('aria-disabled', 'true'); var n = el('p', 'sx-done', esc(C.approvedNote)); $('.sx-card', out).appendChild(n); stopAuto(); track('sc_approve', { job: k }); });
      if (J.seq) {
        var i = 0;
        (function stepSeq() {
          if (cur !== k) return;
          lis.forEach(function (li, j) { li.classList.toggle('sx-on', j === i); });
          v.select(J.seq[i], true);
          i = (i + 1) % lis.length;
          T(stepSeq, 1000);
        })();
      }
    }
    function run(k, user) {
      var J = C.jobs[k]; if (!J) return;
      clear(); cur = k;
      if (user) stopAuto();
      chips.forEach(function (c) { var on = c.getAttribute('data-sc-job') === k; c.classList.toggle('is-active', on); c.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      out.classList.remove('sx-show'); setDots(null);
      if (k !== 'sales') paint('gold');
      type(J.prompt, function () {
        apply(v, J.view);
        setDots(J.labels);
        T(function () { card(k); }, 420);
        queueNext();
      });
      track('sc_prompt', { job: k, user: !!user });
    }
    runJob = function (k) { run(k, true); };
    chips.forEach(function (c) { btn(c, function () { run(c.getAttribute('data-sc-job'), true); }); });
    btn(go, function () { run(cur || 'assembly', true); });
    stage.addEventListener('pointerdown', stopAuto);
    if (G.IntersectionObserver) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }, { threshold: 0.2 }).observe(stage);
    apply(v, { yaw: 0.85, pitch: 0.2, auto: true });
    later(function () { run('sales', false); }, 1400);
  }

  /* ---------- 03 one product, every team: snapshots of the same model ---------- */
  function Apps(root) {
    $$('[data-sc-snap]', root).forEach(function (e) {
      var k = e.getAttribute('data-sc-snap'), w = e.clientWidth || 260, h = e.clientHeight || 200;
      var s = S.snapshot(P.get(MODEL), snapOpts(C.apps[k], w, h)); if (s) e.style.backgroundImage = 'url(' + s.url + ')';
    });
    $$('[data-sc-run]', root).forEach(function (a) {
      btn(a, function () {
        var k = a.getAttribute('data-sc-run'), hero = $('[data-sc="hero"]');
        if (hero) hero.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
        if (runJob) later(function () { runJob(k); }, 500);
        track('sc_app', { app: a.getAttribute('data-sc-app') });
      });
    });
  }

  /* ---------- 05 Synode Knowledge: the product answers ---------- */
  function Knowledge(root) {
    var stage = $('[data-sc-viewer="knowledge"]', root), panel = $('[data-sc-kpanel]', root), items = $$('[data-sc-part]', root);
    var v = stage ? viewer(stage, { fit: 0.86, yaw: 0.7, pitch: 0.24, dark: true, grid: false, maxDpr: 1.5 }) : null;
    if (v) { v.setModel(P.get(MODEL)); v.xrayIds = C.shell; }
    var tab = 'guides';
    function render(id) {
      var K = C.know[id], p = D.parts[id]; if (!K || !p) return;
      var h = '<p class="sx-kh">' + esc(p[0][0]) + '</p><p class="sx-kmeta">' + p[1] + ', revision ' + p[2] + '</p><div class="sx-ktabs" role="tablist">';
      C.knowTabs.forEach(function (t) { h += '<a href="#" role="tab" data-t="' + t[0] + '" class="' + (t[0] === tab ? 'is-active' : '') + '">' + t[1] + '<b>' + K[t[0]].length + '</b></a>'; });
      h += '</div><ul class="sx-klist">' + K[tab].map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
      h += '<div class="sx-ask"><p>Ask about this part</p><div class="sx-qs">' + K.qs.map(function (q, i) { return '<a href="#" role="button" data-q="' + i + '">' + esc(q[0]) + '</a>'; }).join('') + '</div></div>';
      panel.innerHTML = h;
      $$('[data-t]', panel).forEach(function (a) { btn(a, function () { tab = a.getAttribute('data-t'); render(id); track('sc_kn_tab', { tab: tab }); }); });
      $$('[data-q]', panel).forEach(function (a) {
        btn(a, function () {
          var q = K.qs[+a.getAttribute('data-q')], old = $('.sx-ans', panel); if (old) old.remove();
          var ans = el('div', 'sx-ans', esc(q[1]) + '<small>Source: ' + esc(q[2]) + '</small>'); $('.sx-ask', panel).appendChild(ans);
          track('sc_kn_ask', { part: id });
        });
      });
    }
    function sel(id) {
      items.forEach(function (i) { i.classList.toggle('is-active', i.getAttribute('data-sc-part') === id); });
      if (v) { v.select(id, true); v.tXray = id === 'engine' ? 1 : 0; v.kick(); }
      render(id);
    }
    items.forEach(function (i) { btn(i, function () { tab = 'guides'; sel(i.getAttribute('data-sc-part')); track('sc_kn_part', { part: i.getAttribute('data-sc-part') }); }); });
    if (v) v.on('pick', function (r) { if (r.id && C.know[r.id]) sel(r.id); });
    sel('engine');
  }

  /* ---------- logo slider: duplicate the row once and scroll it in a loop ---------- */
  function Logos(root) {
    var ul = $('[data-sc-marquee]', root); if (!ul || reduced) return;
    $$('.sc-logo', ul).forEach(function (li) { var c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true'); var im = $('img', c); if (im) im.alt = ''; ul.appendChild(c); });
    ul.classList.add('sx-run');
  }

  /* ---------- 06 engineering changes, everything follows ---------- */
  function Eng(root) {
    var stage = $('[data-sc-viewer="eng"]', root); if (!stage) return;
    var v = viewer(stage, { fit: 0.86, yaw: 0.72, pitch: 0.22, maxDpr: 1.5, grid: false, digitalEdge: TEAL });
    var go = $('[data-sc-act="change"]', root), ok = $('[data-sc-act="approve"]', root), rev = $('[data-sc-bind="rev"]', root), apT = $('[data-sc-bind="approve"]', root);
    var part = $('[data-sc-cadpart]', root), steps = $$('.sc-istep', root), hits = $$('.sc-hit', root), box = $('.sc-approve', root);
    var C2 = C.change, timers = [], state = 'idle', touched = false;
    var tag = el('div', 'sx-tag3d', C2.tagB); stage.appendChild(tag);
    root.classList.add('sx-js');
    if (v) {
      v.setModel(P.get(MODEL)); v.select(C2.part, true);
      v.on('frame', function () { var a = null; v.anchors().forEach(function (x) { if (x.id === C2.part) a = x; }); if (a) { tag.style.left = a.x + 'px'; tag.style.top = a.y + 'px'; } });
    }
    function T(fn, ms) { timers.push(later(fn, ms)); }
    function mark(i) { steps.forEach(function (s, j) { s.classList.toggle('sx-done', j < i); s.classList.toggle('sx-on', j === i); }); }
    function reset() {
      timers.forEach(clearTimeout); timers = []; state = 'idle';
      if (v) { v.setModel(P.get(MODEL), true); v.select(C2.part, true); }
      tag.textContent = C2.tagB; tag.classList.remove('is-new');
      part.textContent = 'FB-200 front bumper'; part.classList.remove('sx-hot');
      rev.textContent = C2.relB; go.textContent = 'Replace FB-200 with FB-210';
      steps.forEach(function (s) { s.classList.remove('sx-on', 'sx-done'); });
      hits.forEach(function (h) { h.classList.remove('sx-in'); });
      box.classList.remove('sx-ready', 'sx-ok'); apT.textContent = '12 updates ready for review'; ok.textContent = 'Approve all';
    }
    function approve() {
      if (state !== 'review') return;
      state = 'done'; mark(4); box.classList.remove('sx-ready'); box.classList.add('sx-ok');
      apT.textContent = 'Approved. 12 updates published as revision C.'; ok.textContent = 'Approved';
      rev.textContent = 'Revision C, released';
      T(function () { steps[4].classList.remove('sx-on'); steps[4].classList.add('sx-done'); }, 700);
      track('sc_eng_approve', {});
    }
    function run() {
      reset(); state = 'running'; go.textContent = 'Show revision B again';
      part.textContent = 'FB-210 front bumper, winch-ready'; part.classList.add('sx-hot');
      if (v) { v.setModel(P.get(MODEL_C), true); v.select(C2.part, true); }
      tag.textContent = C2.tagC; tag.classList.add('is-new'); rev.textContent = 'Revision C, saved in SOLIDWORKS';
      mark(0);
      T(function () { mark(1); hits.forEach(function (h, i) { T(function () { h.classList.add('sx-in'); }, i * 260); }); }, 1100);
      T(function () { mark(2); }, 1100 + hits.length * 260 + 500);
      T(function () { mark(3); state = 'review'; box.classList.add('sx-ready'); if (!touched) T(approve, 2600); }, 1100 + hits.length * 260 + 1500);
      track('sc_eng_change', {});
    }
    btn(go, function () { touched = true; if (state === 'idle') run(); else reset(); });
    btn(ok, function () { touched = true; approve(); });
    whenNear(root.querySelector('.sc-flow'), function () { later(function () { if (state === 'idle' && !touched) run(); }, 700); }, '-25% 0px');
  }

  /* ---------- 07 business outcomes: a simple estimate from the visitor's numbers ---------- */
  function Roi(root) {
    var box = $('[data-sc-roi-in]', root); if (!box) return;
    var IN = [['products', 'Products documented per year', 1, 100, 12], ['docs', 'Documents per product', 1, 30, 8], ['hours', 'Hours to create one document today', 2, 60, 12],
      ['changes', 'Engineering changes per year', 0, 400, 60], ['people', 'New people trained per year', 0, 300, 30], ['tickets', 'How-to support requests per month', 0, 1000, 80]];
    var A = { create: 0.5, updH: 6, upd: 0.4, engShare: 0.4, trainH: 16, train: 0.3, self: 0.2 };
    var val = {}, out = {};
    box.innerHTML = '';
    IN.forEach(function (d) {
      val[d[0]] = d[4];
      var row = el('label', 'sx-sl'), top = el('span', 'sx-sl-top'), name = el('span', 'sx-sl-k', esc(d[1])), num = el('b', 'sx-sl-v', String(d[4]));
      var r = el('input'); r.type = 'range'; r.min = d[2]; r.max = d[3]; r.value = d[4]; r.step = 1; r.setAttribute('aria-label', d[1]);
      top.appendChild(name); top.appendChild(num); row.appendChild(top); row.appendChild(r); box.appendChild(row);
      r.addEventListener('input', function () { val[d[0]] = +r.value; num.textContent = r.value; calc(); });
      r.addEventListener('change', function () { track('sc_roi_input', { field: d[0] }); });
    });
    $$('[data-sc-kpi]', root).forEach(function (e) { out[e.getAttribute('data-sc-kpi')] = e; });
    function fmt(n) { return Math.round(n).toLocaleString('en-US'); }
    function calc() {
      var create = val.products * val.docs * val.hours * A.create, upd = val.changes * A.updH * A.upd;
      var R = { create: fmt(create) + ' h', eng: fmt((create + upd) * A.engShare) + ' h', update: fmt(upd) + ' h', train: fmt(val.people * A.trainH * A.train) + ' h', support: fmt(val.tickets * 12 * A.self) };
      for (var k in R) if (out[k]) out[k].textContent = R[k];
    }
    calc();
  }

  /* ---------- 07 ecosystem: developer details on demand ---------- */
  function Eco(root) {
    var tog = $('[data-sc-act="dev"]', root), box = $('[data-sc-dev]', root), code = $('[data-sc-code]', root); if (!tog || !box) return;
    var PD = D.platform;
    function show(k) {
      var d = PD[k]; if (!d) return; code.innerHTML = '';
      if (d.lines) d.lines.forEach(function (L) { var p = el('p', 'sx-cl is-' + L[0]); p.appendChild(el('b', '', esc(Array.isArray(L[1]) ? L[1][0] : L[1]))); p.appendChild(el('span', '', esc(Array.isArray(L[2]) ? L[2][0] : L[2]))); code.appendChild(p); });
      else d.code.forEach(function (c) { code.appendChild(el('span', 'sx-pl' + (/^webhook/.test(c) ? ' is-hook' : /^(GET|<)/.test(c) ? ' is-req' : ''), c ? esc(c) : '&nbsp;')); });
      track('sc_dev_tab', { tab: k });
    }
    btn(tog, function () { var open = !box.classList.contains('sx-open'); box.classList.toggle('sx-open', open); tog.setAttribute('aria-expanded', open ? 'true' : 'false'); tog.textContent = open ? 'Hide developer details' : 'Show what a developer sees'; if (open) show('api'); });
    group($$('[data-sc-dev-tab]', root), function (b) { show(b.getAttribute('data-sc-dev-tab')); });
  }

  /* ---------- 09 final: demo form → HubSpot, then the calendar ---------- */
  var MEET = 'https://meetings.hubspot.com/eddine-alimat/synode';
  function Final(root) {
    var f = $('[data-sc-form="hubspot"]', root); if (!f || f._sc) return; f._sc = 1;
    var done = $('[data-sc-form-done]', root), btnS = $('[type="submit"]', f), label = btnS ? btnS.value : '';
    var portal = f.getAttribute('data-hs-portal'), formId = f.getAttribute('data-hs-form'), started = false;
    whenNear(f, function () { track('sc_form_view', {}); }, '0px');
    f.addEventListener('focusin', function () { if (!started) { started = true; track('sc_form_start', {}); } });
    function field(n) { return doc.getElementById('sc-f-' + n) || f.querySelector('[name="' + n + '"]'); }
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
    f.addEventListener('submit', function (ev) {
      ev.preventDefault(); ev.stopPropagation(); if (ev.stopImmediatePropagation) ev.stopImmediatePropagation();
      if (f._busy) return;
      var name = val('name'), email = val('email'), company = val('company'), interest = val('interest') || 'Not specified', bad = [];
      ['name', 'email', 'company'].forEach(function (n) { var e = field(n); if (e) e.classList.remove('sx-bad'); });
      if (!name) bad.push('name'); if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) bad.push('email'); if (!company) bad.push('company');
      if (bad.length) { bad.forEach(function (n) { var e = field(n); if (e) { e.classList.add('sx-bad'); e.setAttribute('aria-invalid', 'true'); } }); field(bad[0]).focus(); msg(bad[0] === 'email' ? 'Please enter your work email.' : 'Please fill in the highlighted fields.'); return; }
      f._busy = true; if (btnS) { btnS.disabled = true; btnS.value = 'Sending…'; }
      var parts = name.split(/\s+/), first = parts.shift(), last = parts.join(' ');
      var rows = [['email', email], ['firstname', first], ['lastname', last], ['company', company], ['message', 'Homepage C demo request.\nInterest: ' + interest]];
      track('sc_form_submit', { interest: interest });
      send(rows.filter(function (x) { return x[1]; })).then(function () {
        track('sc_form_success', { interest: interest });
        var q = new URLSearchParams({ embed: 'true', firstName: first, lastName: last, email: email });
        f.style.display = 'none';
        done.innerHTML = '<p class="sx-done-h">Thanks, ' + esc(first) + '. Pick a time that suits you.</p><p>We will prepare the demo around ' + esc(interest.toLowerCase()) + '.</p>';
        var fr = el('iframe', 'sx-cal'); fr.title = 'Book a time'; fr.loading = 'lazy'; fr.src = MEET + '?' + q.toString(); done.appendChild(fr);
      }, function (er) {
        track('sc_form_error', { reason: String(er && er.message || er) });
        f._busy = false; if (btnS) { btnS.disabled = false; btnS.value = label; }
        msg(''); var m = $('.sx-ferr', f); m.innerHTML = 'We couldn\'t send your request. <a href="' + MEET + '" target="_blank" rel="noopener">Book a time directly</a>.';
      });
    }, true);
  }

  /* ---------- tracking and boot ---------- */
  doc.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('[data-sc-cta]'); if (a) track('sc_cta', { cta: a.getAttribute('data-sc-cta') }); }, true);
  function sectionViews() {
    if (!G.IntersectionObserver) return;
    var seen = {}, io = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (!e.isIntersecting) return; var k = e.target.getAttribute('data-sc'); if (!seen[k]) { seen[k] = 1; track('sc_section_view', { section: k }); } io.unobserve(e.target); });
    }, { threshold: 0.15 });
    $$('[data-sc]').forEach(function (s) { io.observe(s); });
  }
  function boot() {
    $$('[data-sc] [class*="is-active-"]').forEach(function (e) { Array.prototype.slice.call(e.classList).forEach(function (c) { if (/^is-active-\d+$/.test(c)) { e.classList.remove(c); e.classList.add('is-active'); } }); });
    var map = { hero: Hero, logos: Logos, apps: Apps, knowledge: Knowledge, eng: Eng, roi: Roi, eco: Eco, final: Final };
    sectionViews();
    $$('[data-sc]').forEach(function (sec) {
      var f = map[sec.getAttribute('data-sc')]; if (!f || sec.getAttribute('data-sc-ready')) return;
      sec.setAttribute('data-sc-ready', '1');
      if (sec.getAttribute('data-sc') === 'hero') f(sec); else whenNear(sec, function () { f(sec); }, '500px');
    });
  }
  var started = false;
  function start() { if (started) return; started = true; boot(); }
  function domReady(fn) { if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', fn); else fn(); }
  domReady(function () {
    $$('[data-sc-viewer="hero"]').forEach(function (st) {
      P.image(st.getAttribute('data-sc-poster') || 'c-hero-poster.webp').then(function (u) { var c = st.querySelector('canvas'); if (!c || c.style.opacity === '0') st.style.background = 'url(' + u + ') 50% 50%/contain no-repeat'; }, function () { });
    });
    (P.ready || Promise.resolve()).then(start, start);
    setTimeout(start, 12000);
  });
  G.SYNHOMEC = { boot: boot, start: start, run: function (k) { if (runJob) runJob(k); } };
})(window);
