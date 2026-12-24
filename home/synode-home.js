/* Synode homepage bundle */
/* Synode 3D: dependency-free WebGL viewer for procedurally modelled industrial products.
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
    glass: { c: [0.5, 0.64, 0.66], m: 0.2, r: 0.1 },
    rubber: { c: [0.15, 0.16, 0.16], m: 0, r: 0.85 },
    white: { c: [0.965, 0.968, 0.96], m: 0, r: 0.5 },
    screen: { c: [0.08, 0.14, 0.15], m: 0.3, r: 0.12 },
    slate: { c: [0.46, 0.55, 0.6], m: 0, r: 0.55 },
    floor: { c: [0.95, 0.957, 0.952], m: 0, r: 0.9 }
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
      p.center = mulS(add(mn, mx), 0.5);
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
    this.auto = opt.auto && !reduced; this.visible = true; this.dirty = true;
    this.style = opt.style || 'shaded';
    this.lineCol = opt.lineColor ? hex(opt.lineColor) : [0.055, 0.1, 0.105];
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
    // faces
    gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK);
    var F = this.P; gl.useProgram(F.p);
    gl.uniformMatrix4fv(F.u.uVP, false, cam.VP); gl.uniform3fv(F.u.uEye, cam.eye);
    gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1, 1);
    if (lines) gl.colorMask(false, false, false, false);
    this.items.forEach(function (it) {
      it.model.parts.forEach(function (p, pi) {
        if (self.hidden[p.id]) return;
        var isSel = sel && (sel === p.id || sel === it.key), isHov = hov && (hov === p.id || hov === it.key);
        var g = ghost && ghost.indexOf(p.id) < 0 && ghost.indexOf(it.key) < 0;
        gl.uniformMatrix4fv(F.u.uM, false, self.partMatrix(it, pi));
        var bufs = it.gpu[pi];
        for (var k in bufs) {
          var m = MAT[k] || MAT.paint, b = bufs[k];
          gl.uniform3fv(F.u.uC, m.c); gl.uniform1f(F.u.uMet, m.m); gl.uniform1f(F.u.uRo, m.r);
          var tint = MINT, ta = 0;
          if (isSel) ta = 0.55; else if (isHov) ta = 0.28; else if (it.tint) ta = it.tint;
          if (g && !isSel) { tint = [0.975, 0.98, 0.978]; ta = 0.72; }
          gl.uniform3fv(F.u.uTint, tint); gl.uniform1f(F.u.uTA, ta);
          gl.uniform1f(F.u.uFlat, (1 - self.shade) * (isSel ? 0.25 : 1)); gl.uniform1f(F.u.uA, 1);
          bind(gl, F.a.aP, b.p); bind(gl, F.a.aN, b.n); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.i); gl.drawElements(gl.TRIANGLES, b.ni, b.it, 0);
        }
      });
    });
    gl.disableVertexAttribArray(F.a.aN);
    gl.colorMask(true, true, true, true);
    gl.disable(gl.POLYGON_OFFSET_FILL);
    // silhouettes
    gl.enable(gl.CULL_FACE); gl.cullFace(gl.FRONT);
    var O = this.PO; gl.useProgram(O.p);
    gl.uniformMatrix4fv(O.u.uVP, false, cam.VP); gl.uniform2fv(O.u.uRes, res); gl.uniform1f(O.u.uW, 1.15 * this.dpr);
    this.items.forEach(function (it) {
      it.model.parts.forEach(function (p, pi) {
        if (self.hidden[p.id]) return;
        var g = ghost && ghost.indexOf(p.id) < 0 && ghost.indexOf(it.key) < 0;
        gl.uniform4fv(O.u.uC, [lc[0], lc[1], lc[2], g ? 0.18 : 0.85]);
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
        var g = ghost && ghost.indexOf(p.id) < 0 && ghost.indexOf(it.key) < 0;
        gl.uniformMatrix4fv(L.u.uM, false, self.partMatrix(it, pi));
        gl.uniform4fv(L.u.uC, isSel ? [0.05, 0.5, 0.43, 0.95] : [lc[0], lc[1], lc[2], g ? ea * 0.3 : ea]);
        var bufs = it.gpu[pi];
        for (var k in bufs) { var b = bufs[k]; if (!b.e) continue; bind(gl, L.a.aP, b.e); gl.drawArrays(gl.LINES, 0, b.ne); }
      });
    });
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
    snapV.dpr = Math.min(G.devicePixelRatio || 1, 2);
    snapV.cw = o.w || 480; snapV.ch = o.h || 320;
    snapV.canvas.width = snapV.cw * snapV.dpr; snapV.canvas.height = snapV.ch * snapV.dpr;
    snapV.setScene(Array.isArray(items) ? items : [{ model: items }]);
    snapV.yaw = snapV.tYaw = o.yaw != null ? o.yaw : 0.72; snapV.pitch = snapV.tPitch = o.pitch != null ? o.pitch : 0.38;
    snapV.zoom = snapV.tZoom = o.zoom || 1; snapV.exT = snapV.exTarget = o.explode || 0;
    snapV.shade = snapV.tShade = o.style === 'drawing' ? 0 : 1;
    snapV.sel = o.select || null;
    snapV.draw();
    var url = snapV.canvas.toDataURL('image/png'), anchors = snapV.anchors();
    host.remove();
    return { url: url, anchors: anchors, w: snapV.cw, h: snapV.ch };
  }

  G.SYN3D = {
    Viewer: Viewer, Model: Model, Geo: Geo, MAT: MAT, M4: M4, X: X,
    box: box, cyl: cyl, lathe: lathe, torus: torus, sphere: sphere, pipe: pipe, cylAB: cylAB, alignY: alignY,
    snapshot: snapshot, reduced: reduced,
    v: { add: add, sub: sub, mulS: mulS, norm: norm, len: len, cross: cross, dot: dot }
  };
})(window);

/* Procedural industrial products for the Synode homepage (original geometry, fictional demo products) */
(function (G) {
  'use strict';
  var S = G.SYN3D, M4 = S.M4, X = S.X, box = S.box, cyl = S.cyl, lathe = S.lathe, torus = S.torus, pipe = S.pipe, cylAB = S.cylAB;
  var T = M4.T, RX = M4.RX, RY = M4.RY, RZ = M4.RZ, PI = Math.PI;
  function put(m, part, mat, o) { m.put(part, mat, o.g, o.m); }
  function finLines(g, x0, x1, y0, y1, z, n, vertical) {
    for (var i = 1; i < n; i++) {
      if (vertical) { var x = x0 + (x1 - x0) * i / n; g.edge([x, y0, z], [x, y1, z]); }
      else { var y = y0 + (y1 - y0) * i / n; g.edge([x0, y, z], [x1, y, z]); }
    }
    return g;
  }

  /* ---------- electric motor (also used alone) ---------- */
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
  function motor() {
    var m = new S.Model('Electric motor');
    m.part('housing', { label: 'Motor housing' });
    motorInto(m, 'housing', 0, 0.2, 0, 0.46, 0.165);
    m.part('shaft', { label: 'Drive shaft' });
    m.put('shaft', 'metal', cyl(0.028, 0.12, 24), X(T(-0.29, 0.2, 0), RZ(-PI / 2)));
    m.put('shaft', 'metal', box(0.07, 0.012, 0.012), T(-0.3, 0.228, 0));
    return m.finish();
  }

  /* ---------- HPU-400 hydraulic power unit (default hero product) ---------- */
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

  /* ---------- UTV-E2 electric utility vehicle ---------- */
  function utv() {
    var m = new S.Model('UTV-E2 electric utility vehicle'), i;
    m.part('chassis', { label: 'Chassis', ex: [0, -0.12, 0] });
    [0.42, -0.42].forEach(function (z) { m.put('chassis', 'frame', box(2.4, 0.1, 0.08), T(0, 0.38, z)); });
    [-1.0, -0.3, 0.4, 1.0].forEach(function (x) { m.put('chassis', 'frame', box(0.08, 0.1, 0.92), T(x, 0.38, 0)); });
    [-0.85, 0.85].forEach(function (x) { m.put('chassis', 'metal', cyl(0.03, 1.18, 16), X(T(x, 0.31, 0), RX(PI / 2))); });
    m.put('chassis', 'dark', box(0.9, 0.04, 1.08), T(0.42, 0.47, 0));
    m.part('wheels', { label: 'Wheels and tires', anchor: [0.85, 0.31, 0.68], ex: [0, -0.04, 0.001] });
    [[-0.85, -0.62], [-0.85, 0.62], [0.85, -0.62], [0.85, 0.62]].forEach(function (w) {
      m.put('wheels', 'rubber', torus(0.21, 0.1, 44, 16), X(T(w[0], 0.31, w[1]), RX(PI / 2)));
      m.put('wheels', 'metal', cyl(0.15, 0.17, 36), X(T(w[0], 0.31, w[1]), RX(PI / 2)));
      m.put('wheels', 'dark', cyl(0.055, 0.18, 6), X(T(w[0], 0.31, w[1]), RX(PI / 2)));
    });
    m.part('battery', { label: 'Battery pack', anchor: [-0.1, 0.3, 0.36], ex: [0, -0.22, 0] });
    var bat = box(1.0, 0.22, 0.7); finLines(bat, -0.5, 0.5, -0.11, 0.11, 0.351, 8, true);
    m.put('battery', 'dark', bat, T(-0.1, 0.27, 0));
    m.part('motor', { label: 'Drive motor', anchor: [-0.85, 0.31, 0.3], ex: [-0.1, -0.1, 0.18] });
    m.put('motor', 'teal', cyl(0.13, 0.26, 36), X(T(-0.85, 0.31, 0.2), RX(PI / 2)));
    m.put('motor', 'teal', box(0.22, 0.22, 0.16), T(-0.85, 0.31, -0.06));
    m.part('body', { label: 'Front body', anchor: [1.1, 0.75, 0.3], ex: [0.25, 0.04, 0] });
    m.put('body', 'deep', box(0.78, 0.3, 1.12), X(T(0.98, 0.64, 0), RZ(-0.1)));
    m.put('body', 'dark', box(0.08, 0.16, 1.14), T(1.39, 0.44, 0));
    [0.4, -0.4].forEach(function (z) { m.put('body', 'glass', cyl(0.055, 0.02, 24), X(T(1.36, 0.69, z), RZ(PI / 2))); });
    m.put('body', 'deep', box(0.1, 0.26, 1.06), T(0.6, 0.86, 0));
    m.part('seat', { label: 'Seat', anchor: [-0.05, 0.85, 0.3], ex: [0, 0.18, 0] });
    m.put('seat', 'deep', box(0.55, 0.26, 1.0), T(-0.05, 0.6, 0));
    m.put('seat', 'rubber', box(0.5, 0.1, 0.95), T(-0.02, 0.78, 0));
    m.put('seat', 'rubber', box(0.1, 0.46, 0.95), X(T(-0.3, 1.04, 0), RZ(0.14)));
    m.part('rops', { label: 'Cab frame', anchor: [0.3, 1.6, 0.5], ex: [0, 0.3, 0] });
    var tp = [[-0.42, 1.86], [0.3, 1.86]];
    [0.5, -0.5].forEach(function (z) {
      put(m, 'rops', 'frame', cylAB([-0.38, 0.74, z], [-0.42, 1.86, z], 0.03, 16));
      put(m, 'rops', 'frame', cylAB([0.6, 0.98, z], [0.3, 1.86, z], 0.03, 16));
      put(m, 'rops', 'frame', cylAB([tp[0][0], tp[0][1], z], [tp[1][0], tp[1][1], z], 0.03, 16));
    });
    put(m, 'rops', 'frame', cylAB([-0.42, 1.86, -0.5], [-0.42, 1.86, 0.5], 0.03, 16));
    put(m, 'rops', 'frame', cylAB([0.3, 1.86, -0.5], [0.3, 1.86, 0.5], 0.03, 16));
    m.put('rops', 'white', box(0.86, 0.03, 1.12), T(-0.06, 1.89, 0));
    m.part('bed', { label: 'Cargo bed', anchor: [-0.95, 0.85, 0.6], ex: [-0.3, 0.06, 0] });
    m.put('bed', 'paint', box(0.95, 0.05, 1.2), T(-0.96, 0.62, 0));
    m.put('bed', 'paint', box(0.04, 0.28, 1.2), T(-1.42, 0.78, 0));
    m.put('bed', 'paint', box(0.04, 0.28, 1.2), T(-0.5, 0.78, 0));
    [0.58, -0.58].forEach(function (z) { m.put('bed', 'paint', box(0.95, 0.28, 0.04), T(-0.96, 0.78, z)); });
    m.part('steer', { label: 'Steering', anchor: [0.36, 1.12, 0.25], ex: [0.05, 0.14, 0] });
    put(m, 'steer', 'dark', cylAB([0.58, 0.9, 0.25], [0.38, 1.1, 0.25], 0.022, 14));
    m.put('steer', 'dark', torus(0.14, 0.015, 40, 8), X(T(0.36, 1.12, 0.25), RZ(0.78)));
    for (i = 0; i < 3; i++) m.put('steer', 'dark', box(0.008, 0.13, 0.012), X(T(0.36, 1.12, 0.25), RZ(0.78), RY(i * 2.1), T(0, 0, 0)));
    return m.finish();
  }

  /* ---------- CC-1200 control cabinet ---------- */
  function cabinet() {
    var m = new S.Model('CC-1200 control cabinet'), i;
    m.part('encl', { label: 'Enclosure', anchor: [-0.39, 0.95, 0.1], ex: [0, 0, -0.08] });
    m.put('encl', 'dark', box(0.8, 0.1, 0.4), T(0, 0.05, 0));
    m.put('encl', 'paint', box(0.8, 1.2, 0.02), T(0, 0.7, -0.19));
    [0.39, -0.39].forEach(function (x) { m.put('encl', 'paint', box(0.02, 1.2, 0.4), T(x, 0.7, 0)); });
    m.put('encl', 'paint', box(0.8, 0.02, 0.4), T(0, 1.29, 0));
    m.put('encl', 'paint', box(0.8, 0.02, 0.4), T(0, 0.11, 0));
    m.put('encl', 'metal', box(0.7, 1.08, 0.01), T(0, 0.7, -0.175));
    [1.02, 0.7, 0.38].forEach(function (y) { m.put('encl', 'metal', box(0.56, 0.035, 0.008), T(0, y, -0.166)); });
    var ha = 1.75, hinge = [0.4, 0.7, 0.2], D = X(T(hinge[0], hinge[1], hinge[2]), RY(ha));
    m.part('door', { label: 'Door and HMI', anchor: [0.62, 0.86, 0.62], ex: [0.12, 0, 0.06] });
    m.put('door', 'paint', box(0.8, 1.2, 0.025), X(D, T(-0.4, 0, 0)));
    m.put('door', 'dark', box(0.26, 0.2, 0.012), X(D, T(-0.4, 0.16, 0.018)));
    m.put('door', 'screen', box(0.22, 0.15, 0.006), X(D, T(-0.4, 0.165, 0.026)));
    m.put('door', 'metal', box(0.03, 0.14, 0.03), X(D, T(-0.74, -0.05, 0.03)));
    m.part('ducts', { label: 'Cable ducts', anchor: [0.31, 0.55, -0.09], ex: [0, 0, 0.12] });
    [1.16, 0.86, 0.54, 0.24].forEach(function (y) { var d = box(0.56, 0.06, 0.08); finLines(d, -0.28, 0.28, -0.03, 0.03, 0.041, 22, true); m.put('ducts', 'white', d, T(0, y, -0.13)); });
    [0.31, -0.31].forEach(function (x) { m.put('ducts', 'white', box(0.06, 0.98, 0.08), T(x, 0.7, -0.13)); });
    m.part('plc', { label: 'PLC', anchor: [-0.16, 1.02, -0.08], ex: [0, 0, 0.18] });
    m.put('plc', 'dark', box(0.1, 0.12, 0.09), T(-0.2, 1.02, -0.125));
    for (i = 0; i < 5; i++) { m.put('plc', 'dark', box(0.028, 0.12, 0.09), T(-0.134 + i * 0.031, 1.02, -0.125)); m.put('plc', 'white', box(0.016, 0.03, 0.002), T(-0.134 + i * 0.031, 1.05, -0.079)); }
    m.part('psu', { label: 'Power supply', anchor: [0.15, 1.02, -0.06], ex: [0, 0, 0.2] });
    m.put('psu', 'metal', box(0.1, 0.12, 0.11), T(0.15, 1.02, -0.115));
    m.part('switch', { label: 'Main switch', anchor: [0.2, 0.7, -0.08], ex: [0, 0, 0.2] });
    m.put('switch', 'dark', box(0.08, 0.1, 0.08), T(0.2, 0.7, -0.13));
    m.put('switch', 'slate', box(0.02, 0.06, 0.03), T(0.2, 0.7, -0.08));
    m.part('cont', { label: 'Contactors', anchor: [-0.11, 0.7, -0.07], ex: [0, 0, 0.16] });
    for (i = 0; i < 4; i++) { m.put('cont', 'paint2', box(0.048, 0.085, 0.1), T(-0.2 + i * 0.058, 0.7, -0.12)); m.put('cont', 'dark', box(0.048, 0.02, 0.06), T(-0.2 + i * 0.058, 0.752, -0.12)); }
    m.part('terms', { label: 'Terminal blocks', anchor: [0, 0.38, -0.09], ex: [0, 0, 0.14] });
    for (i = 0; i < 26; i++) m.put('terms', i % 4 === 3 ? 'slate' : 'paint2', box(0.013, 0.06, 0.055), T(-0.18 + i * 0.0145, 0.38, -0.14));
    return m.finish();
  }

  /* ---------- conveyor ---------- */
  function conveyor() {
    var m = new S.Model('CV-2400 belt conveyor'), i;
    m.part('frame', { label: 'Frame' });
    [[-1.05, -0.27], [-1.05, 0.27], [1.05, -0.27], [1.05, 0.27]].forEach(function (p) { m.put('frame', 'frame', box(0.06, 0.72, 0.06), T(p[0], 0.36, p[1])); });
    [-1.05, 1.05].forEach(function (x) { m.put('frame', 'frame', box(0.05, 0.05, 0.54), T(x, 0.2, 0)); });
    [0.3, -0.3].forEach(function (z) { m.put('frame', 'metal', box(2.4, 0.14, 0.04), T(0, 0.78, z)); });
    m.part('belt', { label: 'Belt' });
    m.put('belt', 'rubber', box(2.3, 0.02, 0.56), T(0, 0.84, 0));
    [-1.17, 1.17].forEach(function (x) { m.put('belt', 'metal', cyl(0.05, 0.58, 24), X(T(x, 0.8, 0), RX(PI / 2))); });
    m.part('drive', { label: 'Drive motor' });
    m.put('drive', 'teal', cyl(0.07, 0.22, 28), X(T(1.12, 0.62, 0.42), RX(PI / 2)));
    m.put('drive', 'teal', box(0.13, 0.13, 0.11), T(1.12, 0.72, 0.36));
    m.part('load', { label: 'Parts', pick: false, balloon: false });
    for (i = 0; i < 3; i++) m.put('load', 'paint2', box(0.26, 0.16, 0.26), T(-0.7 + i * 0.72, 0.93, 0));
    return m.finish();
  }

  /* ---------- factory floor ---------- */
  function floorplate(w, d) {
    var m = new S.Model('Factory floor'), i;
    m.part('slab', { label: 'Floor', pick: false, balloon: false });
    var slab = box(w, 0.04, d);
    for (i = 1; i < 10; i++) { var x = -w / 2 + w * i / 10; slab.edge([x, 0.021, -d / 2], [x, 0.021, d / 2]); }
    m.put('slab', 'floor', slab, T(0, -0.02, 0));
    m.part('cols', { label: 'Structure', pick: false, balloon: false });
    for (i = 0; i < 4; i++) { [-d / 2, d / 2].forEach(function (z) { m.put('cols', 'paint2', box(0.2, 2.6, 0.2), T(-w / 2 + 0.3 + i * (w - 0.6) / 3, 1.3, z)); }); }
    m.put('cols', 'paint2', box(w, 0.12, 0.12), T(0, 2.6, -d / 2));
    return m.finish();
  }

  var cache = {};
  function get(name) {
    if (cache[name]) return cache[name];
    var f = { hpu: function () { return hpu('B'); }, hpuC: function () { return hpu('C'); }, robot: robot, utv: utv, cabinet: cabinet, motor: motor, conveyor: conveyor, floor: function () { return floorplate(9, 6.4); } }[name];
    return (cache[name] = f());
  }
  /* scene presets for the component → factory section */
  function scene(level) {
    var it = [];
    function add(name, x, z, ry, key) { it.push({ model: get(name), m: X(T(x, 0, z), RY(ry || 0)), key: key }); }
    if (level === 'component') add('motor', 0, 0, 0, 'motor');
    else if (level === 'machine') { add('conveyor', 0, 0, 0, 'conv1'); }
    else if (level === 'line') {
      add('conveyor', 0, 0, 0, 'conv1'); add('robot', -0.55, -0.75, 0.1, 'rob1'); add('robot', 0.65, -0.75, -0.2, 'rob2');
      add('hpu', -2.05, -0.6, 0.4, 'hpu1'); add('cabinet', 2.0, -0.7, -0.5, 'cab1');
    } else {
      add('floor', 0, 0, 0, 'floor');
      [-1.9, 0.3, 2.5].forEach(function (z, li) {
        add('conveyor', -0.6, z - 0.2, 0, 'conv' + li); add('robot', -1.15, z - 0.95, 0.1, 'robA' + li); add('robot', 0.05, z - 0.95, -0.2, 'robB' + li);
        add('cabinet', 1.6, z - 0.8, -0.5, 'cab' + li);
      });
      add('hpu', 3.3, -1.2, 1.57, 'hpuF'); add('utv', 3.1, 1.6, 2.2, 'utvF');
    }
    return it;
  }
  G.SYNP = { get: get, scene: scene };
})(window);

/* Demo data for the Synode homepage. All products, part numbers and documents are fictional. [en, fr] pairs. */
(function (G) {
  'use strict';
  var D = {};
  D.ui = {
    selected: ['Selected part', 'Pièce sélectionnée'], product: ['Product', 'Produit'], pn: ['Part number', 'Numéro de pièce'], rev: ['Revision', 'Révision'],
    status: ['Status', 'Statut'], released: ['Released', 'Diffusée'], parts: ['Parts in CAD', 'Pièces CAO'], owner: ['Owner', 'Responsable'], ownerV: ['Engineering', 'Ingénierie'],
    spare: ['Spare part', 'Pièce de rechange'], avail: ['Available', 'Disponible'], none: ['Not a spare part', 'Pas une pièce de rechange'],
    linked: ['Linked knowledge', 'Connaissances liées'], proc: ['maintenance procedures', 'procédures d’entretien'], proc1: ['maintenance procedure', 'procédure d’entretien'],
    trb: ['troubleshooting articles', 'articles de dépannage'], trb1: ['troubleshooting article', 'article de dépannage'], man: ['technical manuals', 'manuels techniques'], man1: ['technical manual', 'manuel technique'],
    rel: ['related components', 'composants liés'], rel1: ['related component', 'composant lié'],
    pickHint: ['Select a part on the model or in the list to see what is attached to it.', 'Sélectionnez une pièce sur le modèle ou dans la liste pour voir ce qui y est rattaché.'],
    open: ['Open procedure', 'Ouvrir la procédure'], steps: ['steps', 'étapes'], step: ['Step', 'Étape'], of: ['of', 'sur'],
    assembled: ['Assembled', 'Assemblé'], exploded: ['Exploded', 'Éclaté'], drawing: ['Drawing style', 'Style dessin'], labels: ['Part labels', 'Étiquettes des pièces'],
    on: ['On', 'Activé'], off: ['Off', 'Désactivé'], copied: ['Link copied', 'Lien copié'], all: ['All parts', 'Toutes les pièces'], filtered: ['For', 'Pour'],
    clear: ['Show all', 'Tout afficher'], askHint: ['Suggested questions', 'Questions suggérées'], sources: ['Sources', 'Sources'], close: ['Close', 'Fermer'],
    explode: ['Explode', 'Vue éclatée'], collapse: ['Assemble', 'Assembler'], noItems: ['Nothing linked to this part yet.', 'Rien n’est encore rattaché à cette pièce.']
  };
  /* parts: [id, name, pn, rev, [procedures, troubleshooting, manuals, related], spare] */
  D.products = {
    hpu: {
      model: 'hpuC', title: ['HPU-400 Hydraulic power unit', 'Groupe hydraulique HPU-400'], config: ['Configuration: 400 bar, 55 kW', 'Configuration : 400 bar, 55 kW'], rev: 'C', cadParts: 214,
      parts: [
        ['tank', ['Reservoir', 'Réservoir'], 'RS-160-07', 'B', [2, 1, 1, 3], false],
        ['motor', ['Electric motor', 'Moteur électrique'], 'EM-5507', 'A', [2, 1, 1, 2], true],
        ['pump', ['Hydraulic pump', 'Pompe hydraulique'], 'HP-2048', 'C', [3, 2, 1, 4], true],
        ['manifold', ['Valve manifold', 'Bloc de distribution'], 'VM-3310', 'B', [2, 3, 1, 3], true],
        ['acc', ['Accumulator', 'Accumulateur'], 'AC-0425', 'A', [1, 0, 0, 1], true],
        ['filter', ['Return filter', 'Filtre de retour'], 'RF-220-10', 'A', [2, 1, 1, 2], true],
        ['cooler', ['Oil cooler', 'Refroidisseur d’huile'], 'OC-1180', 'A', [1, 1, 0, 2], false],
        ['gauge', ['Pressure gauge', 'Manomètre'], 'PG-063', 'A', [1, 1, 0, 1], true]
      ],
      ins: [
        [['Replace the return filter element', 'Remplacer l’élément du filtre de retour'], 9, ['filter'], [['Shut down the unit and release system pressure.', 'Arrêter le groupe et relâcher la pression du système.'], ['Unscrew the filter cap and remove the element.', 'Dévisser le couvercle du filtre et retirer l’élément.'], ['Fit the new RF-220-10 element and torque the cap to 25 N·m.', 'Installer l’élément RF-220-10 neuf et serrer le couvercle à 25 N·m.']]],
        [['Mount the pump to the bell housing', 'Monter la pompe sur la lanterne'], 12, ['pump', 'motor'], [['Align the coupling halves on the motor and pump shafts.', 'Aligner les demi-accouplements sur les arbres du moteur et de la pompe.'], ['Seat the pump flange on the bell housing.', 'Placer la bride de la pompe sur la lanterne.'], ['Torque the four flange bolts to 45 N·m in a cross pattern.', 'Serrer les quatre boulons de bride à 45 N·m en croix.']]],
        [['Check accumulator pre-charge', 'Vérifier la précharge de l’accumulateur'], 6, ['acc'], [['Isolate the accumulator and drain the fluid side.', 'Isoler l’accumulateur et vidanger le côté huile.'], ['Connect the charging kit to the gas valve.', 'Raccorder le kit de charge à la valve de gaz.'], ['Compare the reading with the label: 90 bar.', 'Comparer la lecture avec l’étiquette : 90 bar.']]],
        [['Set the relief valve', 'Régler le limiteur de pression'], 7, ['manifold', 'gauge'], [['Close the outlet ball valve.', 'Fermer la vanne à bille de sortie.'], ['Start the unit and watch the pressure gauge.', 'Démarrer le groupe et surveiller le manomètre.'], ['Turn the relief valve until the gauge reads 400 bar.', 'Tourner le limiteur jusqu’à lire 400 bar.']]],
        [['Clean the oil cooler', 'Nettoyer le refroidisseur d’huile'], 5, ['cooler'], [['Lock out the cooler fan.', 'Consigner le ventilateur du refroidisseur.'], ['Blow compressed air through the fins from the fan side.', 'Souffler de l’air comprimé dans les ailettes côté ventilateur.'], ['Check the fan guard before restarting.', 'Vérifier la grille du ventilateur avant de redémarrer.']]]
      ],
      art: [
        [['Pressure drops under load', 'La pression chute sous charge'], ['manifold', 'pump']],
        [['Pump is noisy at start-up', 'La pompe est bruyante au démarrage'], ['pump', 'tank']],
        [['Oil temperature above 60 °C', 'Température d’huile au-dessus de 60 °C'], ['cooler']],
        [['Gauge needle is unsteady', 'L’aiguille du manomètre oscille'], ['gauge', 'acc']],
        [['Filter clogging indicator is red', 'L’indicateur de colmatage du filtre est rouge'], ['filter']]
      ],
      doc: [
        [['HPU-400 technical manual.pdf', 'Manuel technique HPU-400.pdf'], ['tank', 'pump', 'manifold', 'motor', 'filter']],
        [['EM-5507 motor datasheet.pdf', 'Fiche technique moteur EM-5507.pdf'], ['motor']],
        [['Hydraulic schematic, rev C.pdf', 'Schéma hydraulique, rév. C.pdf'], ['manifold', 'pump', 'acc']],
        [['Spare parts list.xlsx', 'Liste de pièces de rechange.xlsx'], ['filter', 'pump', 'gauge', 'acc']]
      ],
      ask: [
        [['How do I replace the return filter?', 'Comment remplacer le filtre de retour ?'], ['Shut down the unit and release pressure, remove the cap, then fit a new RF-220-10 element and torque the cap to 25 N·m. The full procedure has 9 steps.', 'Arrêtez le groupe et relâchez la pression, retirez le couvercle, puis installez un élément RF-220-10 neuf et serrez le couvercle à 25 N·m. La procédure complète compte 9 étapes.'], ['filter'], ['Instruction: Replace the return filter element, rev C', 'Instruction : Remplacer l’élément du filtre de retour, rév. C']],
        [['What pressure is the relief valve set to?', 'À quelle pression le limiteur est-il réglé ?'], ['400 bar for this configuration. The relief valve sits on the valve manifold. Check it with the pressure gauge after any pump change.', '400 bar pour cette configuration. Le limiteur se trouve sur le bloc de distribution. Vérifiez-le au manomètre après tout changement de pompe.'], ['manifold', 'gauge'], ['HPU-400 technical manual, section 4.2', 'Manuel technique HPU-400, section 4.2']],
        [['Which parts wear out first?', 'Quelles pièces s’usent en premier ?'], ['The return filter element, the pump shaft seal and the hoses. All three are in the spare parts list with replacement intervals.', 'L’élément du filtre de retour, le joint d’arbre de la pompe et les flexibles. Les trois figurent dans la liste de pièces de rechange avec leurs intervalles.'], ['filter', 'pump'], ['Spare parts list.xlsx', 'Liste de pièces de rechange.xlsx']]
      ]
    },
    robot: {
      model: 'robot', title: ['RX-6 Six-axis robot arm', 'Bras robotisé six axes RX-6'], config: ['Configuration: 12 kg payload', 'Configuration : charge utile 12 kg'], rev: 'D', cadParts: 386,
      parts: [
        ['base', ['Base', 'Socle'], 'RX6-100', 'B', [1, 1, 1, 2], false],
        ['turret', ['Turret, axis 1', 'Tourelle, axe 1'], 'RX6-110', 'C', [2, 1, 1, 3], false],
        ['j2', ['Shoulder motor', 'Moteur d’épaule'], 'SM-750', 'B', [2, 2, 1, 2], true],
        ['upper', ['Upper arm, axis 2', 'Bras supérieur, axe 2'], 'RX6-210', 'D', [1, 0, 1, 3], false],
        ['elbow', ['Elbow, axis 3', 'Coude, axe 3'], 'RX6-310', 'B', [2, 1, 1, 2], true],
        ['fore', ['Forearm, axis 4', 'Avant-bras, axe 4'], 'RX6-410', 'C', [1, 1, 1, 2], false],
        ['wrist', ['Wrist, axes 5 and 6', 'Poignet, axes 5 et 6'], 'RX6-560', 'B', [2, 2, 1, 2], true],
        ['grip', ['Gripper', 'Pince'], 'GR-40', 'A', [1, 2, 1, 1], true]
      ],
      ins: [
        [['Lubricate axis 2 and 3 gearboxes', 'Lubrifier les réducteurs des axes 2 et 3'], 8, ['j2', 'elbow'], [['Move the arm to the service position.', 'Placer le bras en position d’entretien.'], ['Remove the grease plugs on both gearboxes.', 'Retirer les bouchons de graisse des deux réducteurs.'], ['Inject 40 g of grease into each port.', 'Injecter 40 g de graisse dans chaque orifice.']]],
        [['Replace the gripper fingers', 'Remplacer les doigts de la pince'], 5, ['grip'], [['Open the gripper fully.', 'Ouvrir complètement la pince.'], ['Remove the two finger screws on each side.', 'Retirer les deux vis de doigt de chaque côté.'], ['Fit the new fingers and test the stroke.', 'Installer les nouveaux doigts et tester la course.']]],
        [['Calibrate the wrist', 'Étalonner le poignet'], 10, ['wrist', 'fore'], [['Mount the calibration pin.', 'Installer la goupille d’étalonnage.'], ['Jog axes 5 and 6 to the zero marks.', 'Amener les axes 5 et 6 aux repères zéro.'], ['Save the offsets in the controller.', 'Enregistrer les décalages dans le contrôleur.']]]
      ],
      art: [[['Axis 3 position error', 'Erreur de position sur l’axe 3'], ['elbow']], [['Gripper does not close fully', 'La pince ne se ferme pas complètement'], ['grip']], [['Shoulder motor overheats', 'Le moteur d’épaule surchauffe'], ['j2']]],
      doc: [[['RX-6 operating manual.pdf', 'Manuel d’utilisation RX-6.pdf'], ['base', 'turret', 'upper', 'fore']], [['GR-40 gripper datasheet.pdf', 'Fiche technique pince GR-40.pdf'], ['grip']], [['Maintenance schedule.xlsx', 'Calendrier d’entretien.xlsx'], ['j2', 'elbow', 'wrist']]],
      ask: [
        [['How often do the gearboxes need grease?', 'À quelle fréquence graisser les réducteurs ?'], ['Every 4,000 operating hours for axes 2 and 3, with 40 g per port.', 'Toutes les 4 000 heures de fonctionnement pour les axes 2 et 3, avec 40 g par orifice.'], ['j2', 'elbow'], ['Maintenance schedule.xlsx', 'Calendrier d’entretien.xlsx']],
        [['Why would the gripper not close?', 'Pourquoi la pince ne se fermerait-elle pas ?'], ['Check air pressure (6 bar) and worn fingers first. Article KB-207 lists the other causes.', 'Vérifiez d’abord la pression d’air (6 bar) et l’usure des doigts. L’article KB-207 liste les autres causes.'], ['grip'], ['Article KB-207', 'Article KB-207']]
      ]
    },
    utv: {
      model: 'utv', title: ['UTV-E2 Electric utility vehicle', 'Véhicule utilitaire électrique UTV-E2'], config: ['Configuration: cargo bed, 48 V', 'Configuration : benne, 48 V'], rev: 'B', cadParts: 1240,
      parts: [
        ['chassis', ['Chassis', 'Châssis'], 'UT-100', 'B', [1, 1, 1, 6], false],
        ['wheels', ['Wheels and tires', 'Roues et pneus'], 'WH-1810', 'A', [2, 1, 0, 2], true],
        ['battery', ['Battery pack', 'Batterie'], 'BP-48-210', 'B', [3, 2, 1, 3], true],
        ['motor', ['Drive motor', 'Moteur de traction'], 'DM-15', 'A', [2, 2, 1, 2], true],
        ['body', ['Front body', 'Carrosserie avant'], 'UT-400', 'B', [1, 0, 0, 2], true],
        ['seat', ['Seat', 'Siège'], 'ST-22', 'A', [1, 0, 0, 1], true],
        ['rops', ['Cab frame', 'Arceau de cabine'], 'RP-300', 'A', [1, 0, 1, 2], false],
        ['bed', ['Cargo bed', 'Benne'], 'CB-950', 'B', [1, 1, 0, 2], false],
        ['steer', ['Steering', 'Direction'], 'SR-08', 'A', [2, 1, 0, 2], true]
      ],
      ins: [
        [['Replace the battery pack', 'Remplacer la batterie'], 14, ['battery', 'seat'], [['Switch off and remove the service key.', 'Couper le contact et retirer la clé de service.'], ['Lift the seat base to reach the pack.', 'Soulever la base du siège pour accéder à la batterie.'], ['Disconnect the main connector before the fasteners.', 'Débrancher le connecteur principal avant les fixations.']]],
        [['Rotate the tires', 'Permuter les pneus'], 6, ['wheels'], [['Raise the vehicle on stands.', 'Lever le véhicule sur chandelles.'], ['Swap front and rear wheels on each side.', 'Permuter les roues avant et arrière de chaque côté.'], ['Torque the wheel nuts to 110 N·m.', 'Serrer les écrous de roue à 110 N·m.']]]
      ],
      art: [[['Reduced range in cold weather', 'Autonomie réduite par temps froid'], ['battery']], [['Steering pulls to one side', 'La direction tire d’un côté'], ['steer', 'wheels']]],
      doc: [[['UTV-E2 owner manual.pdf', 'Manuel du propriétaire UTV-E2.pdf'], ['chassis', 'seat', 'rops', 'bed']], [['BP-48-210 battery safety sheet.pdf', 'Fiche de sécurité batterie BP-48-210.pdf'], ['battery']]],
      ask: [
        [['How do I get to the battery?', 'Comment accéder à la batterie ?'], ['Lift the seat base. The pack sits under it. Disconnect the main connector before removing the four fasteners.', 'Soulevez la base du siège : la batterie est dessous. Débranchez le connecteur principal avant de retirer les quatre fixations.'], ['battery', 'seat'], ['Instruction: Replace the battery pack', 'Instruction : Remplacer la batterie']],
        [['What torque for the wheel nuts?', 'Quel couple pour les écrous de roue ?'], ['110 N·m, tightened in a star pattern.', '110 N·m, serrés en étoile.'], ['wheels'], ['Instruction: Rotate the tires', 'Instruction : Permuter les pneus']]
      ]
    },
    cabinet: {
      model: 'cabinet', title: ['CC-1200 Control cabinet', 'Armoire de commande CC-1200'], config: ['Configuration: 400 V, 24 V DC control', 'Configuration : 400 V, commande 24 V CC'], rev: 'E', cadParts: 168,
      parts: [
        ['encl', ['Enclosure', 'Enveloppe'], 'EN-8012', 'B', [1, 0, 1, 2], false],
        ['door', ['Door and HMI', 'Porte et IHM'], 'HM-07', 'C', [1, 2, 1, 1], true],
        ['ducts', ['Cable ducts', 'Goulottes'], 'CD-60', 'A', [1, 0, 0, 3], true],
        ['plc', ['PLC', 'Automate'], 'PLC-S7X', 'D', [2, 3, 1, 4], true],
        ['psu', ['Power supply', 'Alimentation'], 'PS-24-10', 'B', [1, 2, 1, 2], true],
        ['switch', ['Main switch', 'Interrupteur principal'], 'MS-63', 'A', [1, 1, 1, 1], true],
        ['cont', ['Contactors', 'Contacteurs'], 'KM-25', 'B', [2, 2, 1, 3], true],
        ['terms', ['Terminal blocks', 'Borniers'], 'TB-26', 'A', [1, 1, 1, 4], true]
      ],
      ins: [
        [['Replace a contactor', 'Remplacer un contacteur'], 8, ['cont'], [['Switch off and lock the main switch.', 'Couper et cadenasser l’interrupteur principal.'], ['Label and remove the wires.', 'Repérer et retirer les fils.'], ['Snap the new KM-25 onto the rail.', 'Clipser le nouveau KM-25 sur le rail.']]],
        [['Swap the PLC CPU', 'Remplacer l’UC de l’automate'], 11, ['plc'], [['Back up the program.', 'Sauvegarder le programme.'], ['Remove the CPU from the rail.', 'Retirer l’UC du rail.'], ['Restore the program and test the I/O.', 'Restaurer le programme et tester les E/S.']]]
      ],
      art: [[['HMI shows "PLC not found"', 'L’IHM affiche « automate introuvable »'], ['door', 'plc']], [['24 V supply trips', 'L’alimentation 24 V disjoncte'], ['psu']]],
      doc: [[['CC-1200 wiring diagram.pdf', 'Schéma de câblage CC-1200.pdf'], ['terms', 'cont', 'plc', 'psu']], [['Panel layout.pdf', 'Implantation du panneau.pdf'], ['ducts', 'encl']]],
      ask: [
        [['Where does terminal X2:14 go?', 'Où va la borne X2:14 ?'], ['X2:14 feeds the coil of contactor K3, through the PLC output Q0.3.', 'X2:14 alimente la bobine du contacteur K3, via la sortie Q0.3 de l’automate.'], ['terms', 'cont', 'plc'], ['CC-1200 wiring diagram, sheet 6', 'Schéma de câblage CC-1200, feuille 6']],
        [['Why does the 24 V supply trip?', 'Pourquoi l’alimentation 24 V disjoncte-t-elle ?'], ['Most often a short on an output card. Article KB-310 walks through isolating each circuit.', 'Le plus souvent un court-circuit sur une carte de sortie. L’article KB-310 explique comment isoler chaque circuit.'], ['psu'], ['Article KB-310', 'Article KB-310']]
      ]
    }
  };

  /* bring your own AI */
  D.ai = {
    steps: [['Accessing authorized product data', 'Accès aux données autorisées du produit'], ['Analyzing components and engineering data', 'Analyse des composants et des données d’ingénierie'], ['Finding relevant sources', 'Recherche des sources pertinentes'], ['Drafting proposed changes', 'Préparation des changements proposés'], ['Waiting for your approval', 'En attente de votre approbation'], ['Product updated', 'Produit mis à jour']],
    approve: ['Approve changes', 'Approuver les changements'], reject: ['Discard', 'Rejeter'], approved: ['Approved and published to revision C', 'Approuvé et publié dans la révision C'],
    discarded: ['Discarded. Nothing was changed.', 'Rejeté. Rien n’a été modifié.'], proposed: ['Proposed changes', 'Changements proposés'], via: ['Connected through Synode MCP', 'Connecté via Synode MCP'],
    you: ['You', 'Vous'], same: ['Same product context, different assistant.', 'Même contexte produit, autre assistant.'], other: ['Your model', 'Votre modèle'],
    draft: ['Draft', 'Brouillon'], published: ['Published', 'Publié'], review: ['Needs review', 'À vérifier'], est: ['Illustrative estimate', 'Estimation à titre indicatif'],
    soon: ['Multi-step plans run with Synode Flows, coming soon.', 'Les plans en plusieurs étapes passent par Synode Flows, bientôt disponible.'],
    prompts: {
      guide: { hl: ['filter', 'tank', 'acc', 'cooler'], msg: ['I read the HPU-400 assembly (revision C), its technical manual and 2 service reports. Here is a draft maintenance guide with 5 tasks, each linked to its part.', 'J’ai lu l’assemblage HPU-400 (révision C), son manuel technique et 2 rapports de service. Voici un guide d’entretien en 5 tâches, chacune rattachée à sa pièce.'],
        rows: [['filter', ['Replace filter element every 500 h', 'Remplacer l’élément filtrant toutes les 500 h']], ['tank', ['Check oil level at the sight glass daily', 'Vérifier le niveau d’huile au voyant chaque jour']], ['acc', ['Check pre-charge every 2,000 h', 'Vérifier la précharge toutes les 2 000 h']], ['cooler', ['Clean cooler fins monthly', 'Nettoyer les ailettes chaque mois']], ['pump', ['Inspect hoses every 1,000 h', 'Inspecter les flexibles toutes les 1 000 h']]],
        src: ['Technical manual, section 6. Service report SR-118.', 'Manuel technique, section 6. Rapport de service SR-118.'] },
      gaps: { hl: ['acc', 'cooler', 'gauge'], msg: ['3 of 8 components have no linked documentation: accumulator, oil cooler and pressure gauge. I found supplier datasheets for two of them.', '3 composants sur 8 n’ont aucune documentation liée : l’accumulateur, le refroidisseur d’huile et le manomètre. J’ai trouvé les fiches fournisseur de deux d’entre eux.'],
        rows: [['acc', ['Link AC-0425 supplier datasheet', 'Lier la fiche fournisseur AC-0425']], ['cooler', ['Link OC-1180 installation sheet', 'Lier la notice d’installation OC-1180']], ['gauge', ['Request a datasheet from purchasing', 'Demander une fiche technique aux achats'], 1]],
        src: ['Shared drive: /Suppliers/Datasheets', 'Disque partagé : /Fournisseurs/Fiches'] },
      assembly: { hl: ['frame', 'tank', 'motor', 'pump', 'manifold'], msg: ['Draft ready: 12 steps for the 400 bar, 55 kW configuration. The order follows the assembly tree and torque values come from the drawing notes.', 'Brouillon prêt : 12 étapes pour la configuration 400 bar, 55 kW. L’ordre suit l’arbre d’assemblage et les couples viennent des notes du dessin.'],
        rows: [['tank', ['Steps 1 to 3: reservoir on frame', 'Étapes 1 à 3 : réservoir sur le châssis']], ['motor', ['Steps 4 to 6: motor and bell housing', 'Étapes 4 à 6 : moteur et lanterne']], ['pump', ['Steps 7 to 9: pump, coupling, 45 N·m', 'Étapes 7 à 9 : pompe, accouplement, 45 N·m']], ['manifold', ['Steps 10 to 12: manifold and hoses', 'Étapes 10 à 12 : bloc et flexibles']]],
        src: ['CAD assembly tree, rev C. Drawing HPU-400-A1.', 'Arbre d’assemblage CAO, rév. C. Dessin HPU-400-A1.'] },
      link: { hl: ['motor', 'pump', 'manifold', 'filter', 'cooler', 'gauge'], msg: ['I matched 5 of 6 manuals to their components by part number. One file has two possible matches, so it needs your review.', 'J’ai associé 5 manuels sur 6 à leurs composants grâce au numéro de pièce. Un fichier a deux correspondances possibles et demande votre vérification.'],
        rows: [['motor', ['EM-5507 datasheet.pdf', 'Fiche EM-5507.pdf']], ['pump', ['HP-2048 service manual.pdf', 'Manuel de service HP-2048.pdf']], ['manifold', ['VM-3310 valve datasheet.pdf', 'Fiche distributeur VM-3310.pdf']], ['filter', ['RF-220 filter sheet.pdf', 'Fiche filtre RF-220.pdf']], ['cooler', ['OC-1180 manual.pdf', 'Manuel OC-1180.pdf']], ['gauge', ['Gauge_spec_v2.pdf: 2 possible matches', 'Gauge_spec_v2.pdf : 2 correspondances possibles'], 1]],
        src: ['Uploaded folder: Supplier manuals (6 files)', 'Dossier importé : Manuels fournisseurs (6 fichiers)'] },
      diff: { hl: ['pump'], msg: ['One component changed: hydraulic pump HP-2048, revision B to C. The body is 50 mm longer and has a new case drain port. 12 content items refer to it.', 'Un composant a changé : la pompe hydraulique HP-2048, de la révision B à C. Le corps est plus long de 50 mm et a un nouvel orifice de drain. 12 contenus y font référence.'],
        rows: [['pump', ['3 assembly instructions to update', '3 instructions d’assemblage à mettre à jour']], ['pump', ['2 maintenance procedures to update', '2 procédures d’entretien à mettre à jour']], ['pump', ['1 spare parts catalog entry', '1 entrée du catalogue de pièces']], ['pump', ['4 technical articles, 2 configurations', '4 articles techniques, 2 configurations']]],
        src: ['CAD revisions B and C, compared in Synode', 'Révisions CAO B et C, comparées dans Synode'] },
      prepare: { hl: ['tank', 'motor', 'pump', 'manifold', 'acc', 'filter', 'cooler', 'gauge'], plan: true, msg: ['Here is a plan in 6 tasks. Budget, delivery time and who approves are set before anything runs.', 'Voici un plan en 6 tâches. Le budget, le délai et l’approbateur sont fixés avant toute exécution.'],
        rows: [['tank', ['Analyze engineering data', 'Analyser les données d’ingénierie']], ['motor', ['Identify product configurations', 'Identifier les configurations']], ['pump', ['Generate assembly instructions', 'Générer les instructions d’assemblage']], ['filter', ['Create maintenance documentation', 'Créer la documentation d’entretien']], ['manifold', ['Prepare troubleshooting articles', 'Préparer les articles de dépannage']], ['gauge', ['Publish approved experiences', 'Publier les expériences approuvées']]],
        src: ['Plan settings: approval by engineering lead', 'Paramètres : approbation par le responsable ingénierie'] }
    }
  };

  /* one product, every team */
  D.teams = {
    engineering: { rows: [['Assembly', 'Assemblage', '214 parts', '214 pièces'], ['Configurations', 'Configurations', '6', '6'], ['Revision', 'Révision', 'C, released', 'C, publiée'], ['Last change', 'Dernier changement', 'Hydraulic pump, B to C', 'Pompe hydraulique, B à C']] },
    manufacturing: { title: ['Step 7 of 12', 'Étape 7 sur 12'], text: ['Mount the pump to the bell housing. Torque the four bolts to 45 N·m in a cross pattern.', 'Monter la pompe sur la lanterne. Serrer les quatre boulons à 45 N·m en croix.'], meta: ['Station 3. Estimated 6 min.', 'Poste 3. Environ 6 min.'] },
    training: { title: ['Lesson 2 of 4: the hydraulic circuit', 'Leçon 2 sur 4 : le circuit hydraulique'], quiz: ['Quick check: click the return filter on the model.', 'Vérification rapide : cliquez sur le filtre de retour.'], ok: ['Correct. The return filter cleans oil coming back to the reservoir.', 'Exact. Le filtre de retour nettoie l’huile qui revient au réservoir.'], no: ['Not this one. Try the white housing on the reservoir lid.', 'Pas celle-ci. Essayez le boîtier blanc sur le couvercle du réservoir.'] },
    maintenance: { rows: [['Procedure', 'Procédure', 'Replace the return filter element', 'Remplacer l’élément du filtre de retour'], ['Interval', 'Intervalle', 'Every 500 h', 'Toutes les 500 h'], ['Duration', 'Durée', '18 min', '18 min'], ['Spare part', 'Pièce de rechange', 'RF-220-10', 'RF-220-10']] },
    troubleshooting: { q: ['Pressure drops under load.', 'La pression chute sous charge.'], a: ['Check the relief valve setting on the valve manifold (400 bar), then look for air at the pump inlet.', 'Vérifiez le réglage du limiteur sur le bloc de distribution (400 bar), puis cherchez de l’air à l’aspiration de la pompe.'], src: ['Article KB-112. Technical manual, section 4.2.', 'Article KB-112. Manuel technique, section 4.2.'] },
    inspection: { rows: [['Bolt torque, pump flange', 'Couple, bride de pompe', 'pass'], ['Hose routing at manifold', 'Passage des flexibles au bloc', 'review'], ['Gauge reads 0 at rest', 'Manomètre à 0 au repos', 'pass'], ['Oil level at sight glass', 'Niveau d’huile au voyant', 'pass']], sum: ['14 checks: 13 passed, 1 to review', '14 contrôles : 13 conformes, 1 à vérifier'] },
    sales: { opts: [['cooler', 'Oil cooler', 'Refroidisseur d’huile'], ['acc', 'Accumulator', 'Accumulateur']], share: ['Share this configuration', 'Partager cette configuration'], shared: ['Link ready to send', 'Lien prêt à envoyer'] },
    aftermarket: { items: [['filter', 'Return filter element', 'Élément du filtre de retour', 'RF-220-10'], ['pump', 'Pump seal kit', 'Kit de joints de pompe', 'SK-2048'], ['gauge', 'Pressure gauge', 'Manomètre', 'PG-063']], add: ['Add to quote', 'Ajouter à la soumission'], added: ['Added', 'Ajouté'] }
  };
  D.teamsUi = { pass: ['Passed', 'Conforme'], review: ['To review', 'À vérifier'], incl: ['Included', 'Inclus'], excl: ['Not included', 'Non inclus'] };

  /* scenes */
  D.scenes = {
    names: { motor: ['IE4 electric motor, 55 kW', 'Moteur électrique IE4, 55 kW'], conveyor: ['CV-2400 belt conveyor', 'Convoyeur à bande CV-2400'], robot: ['RX-6 robot arm', 'Bras robotisé RX-6'], hpu: ['HPU-400 power unit', 'Groupe hydraulique HPU-400'], cabinet: ['CC-1200 control cabinet', 'Armoire de commande CC-1200'], utv: ['UTV-E2 utility vehicle', 'Véhicule utilitaire UTV-E2'] },
    stats: { motor: [64, 4, 3], conveyor: [148, 7, 5], robot: [386, 9, 6], hpu: [214, 8, 5], cabinet: [168, 6, 4], utv: [1240, 11, 7] },
    lab: [['Components', 'Composants'], ['Documents', 'Documents'], ['Instructions', 'Instructions']],
    pickHint: ['Click a machine to open its own knowledge.', 'Cliquez sur une machine pour ouvrir ses propres connaissances.'],
    level: { component: ['A single component with its datasheet, manual and spare parts.', 'Un seul composant, avec sa fiche, son manuel et ses pièces.'], machine: ['A machine made of connected components.', 'Une machine faite de composants connectés.'], line: ['A production line: 5 machines, each with its own knowledge.', 'Une ligne de production : 5 machines, chacune avec ses connaissances.'], factory: ['A facility with 3 lines, built from the same connected products.', 'Une usine à 3 lignes, construite avec les mêmes produits connectés.'] },
    inScene: ['in this scene', 'dans cette scène'],
    ans: {
      shared: ['This motor model is used in {n} machines here: the conveyor drives and the power units.', 'Ce modèle de moteur est utilisé dans {n} machines ici : les entraînements de convoyeur et les groupes hydrauliques.'],
      service: ['{n} service procedures across this scene, each opened from its machine.', '{n} procédures d’entretien dans cette scène, chacune accessible depuis sa machine.'],
      impact: ['Replacing it affects {n} machines, {i} instructions and 1 spare parts catalog. Each item would be listed for review.', 'Le remplacer touche {n} machines, {i} instructions et 1 catalogue de pièces. Chaque élément serait listé pour vérification.']
    },
    open: ['Open', 'Ouvrir']
  };
  D.hub = { note: { private: ['Only your workspace can see these products.', 'Seul votre espace de travail voit ces produits.'], partners: ['Shared with the partners and distributors you invite.', 'Partagés avec les partenaires et distributeurs que vous invitez.'], public: ['Anyone can find and explore these products.', 'Tout le monde peut trouver et explorer ces produits.'] }, badge: { private: ['Private', 'Privé'], partners: ['Partners', 'Partenaires'], public: ['Public', 'Public'] } };
  D.how = {
    file: ['HPU-400.step, 38 MB', 'HPU-400.step, 38 Mo'], tree: ['Assembly tree', 'Arbre d’assemblage'], kept: ['214 parts, names and metadata kept', '214 pièces, noms et métadonnées conservés'],
    pins: [['motor', ['Operator manual.pdf', 'Manuel d’utilisation.pdf']], ['pump', ['Assembly steps (12)', 'Étapes d’assemblage (12)']], ['manifold', ['Troubleshooting: low pressure', 'Dépannage : pression basse']], ['tank', ['Note: check sight glass daily', 'Note : vérifier le voyant chaque jour']], ['filter', ['Spare part RF-220-10', 'Pièce RF-220-10']]],
    devices: [['Workstation', 'Poste de travail'], ['Tablet', 'Tablette'], ['Phone', 'Téléphone'], ['Customer portal', 'Portail client'], ['Your website', 'Votre site web'], ['AI assistant', 'Assistant IA']],
    aiq: ['Which filter does the HPU-400 use?', 'Quel filtre utilise le HPU-400 ?'], aia: ['RF-220-10, replaced every 500 h.', 'RF-220-10, à remplacer toutes les 500 h.']
  };
  D.prob = { map: { cad: 'frame', pdf: 'motor', xls: 'tank', erp: 'filter', plm: 'pump', img: 'cooler', vid: 'manifold', exp: 'gauge', svc: 'acc' } };
  D.drop = { ready: ['Create your free account to import {f}', 'Créez votre compte gratuit pour importer {f}'], going: ['Opening your free workspace…', 'Ouverture de votre espace gratuit…'] };
  G.SYND = D;
})(window);

/* Synode homepage interactions. Enhances native Webflow blocks found by data-syn attributes. */
(function (G) {
  'use strict';
  var D = G.SYND, S = G.SYN3D, P = G.SYNP;
  if (!D || !S || !P) return;
  var doc = document, FR = /^fr/i.test(doc.documentElement.lang || '');
  function t(p) { return Array.isArray(p) ? (FR ? p[1] : p[0]) : p; }
  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  function el(tag, cls, html) { var e = doc.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fmt(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k]; }); }
  var reduced = S.reduced;
  function later(fn, ms) { return setTimeout(fn, reduced ? 0 : ms); }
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
  function fallback(stage) {
    stage.appendChild(el('div', 'sx-fallback', esc(FR ? 'L’aperçu 3D n’est pas disponible sur cet appareil.' : '3D preview is not available on this device.')));
  }
  var L = {
    back: ['Show revision B', 'Revenir à la révision B'], sim: ['Simulate an engineering change', 'Simuler un changement d’ingénierie'],
    relB: ['Revision B, released', 'Révision B, diffusée'], wait: ['Revision C, waiting for approval', 'Révision C, en attente d’approbation'], relC: ['Revision C, released', 'Révision C, diffusée'],
    show: ['Show it again', 'Revoir l’animation'], ins: ['Instruction', 'Instruction'], art: ['Article', 'Article'], docu: ['Document', 'Document']
  };

  /* ---------- injected styles for generated elements and states ---------- */
  var CSS = [
    '.syn3d-canvas{position:absolute;left:0;top:0;display:block;cursor:grab;z-index:1}',
    '.syn3d-canvas:active{cursor:grabbing}',
    '[data-syn] a:focus-visible,[data-syn] [tabindex]:focus-visible{outline:2px solid #0E7F6E;outline-offset:2px}',
    '[data-syn="ai"] a:focus-visible,[data-syn="final"] a:focus-visible{outline-color:#5FE0C6}',
    '.sx-fallback{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:24px;text-align:center;font-size:14px;color:#5F716F}',
    '.sx-ov{position:absolute;inset:0;z-index:2;pointer-events:none}',
    '.sx-ov svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}',
    '.sx-ov line{stroke:#0E1A1B;stroke-opacity:.45;stroke-width:1}',
    '.sx-ov circle.sx-dot{fill:#0E1A1B}',
    '.sx-bal{position:absolute;left:0;top:0;width:22px;height:22px;margin:-11px 0 0 -11px;border:1px solid #0E1A1B;border-radius:50%;background:#fff;color:#0E1A1B;font:600 11px/20px "Inter Tight",sans-serif;text-align:center;pointer-events:auto;cursor:pointer;font-variant-numeric:tabular-nums;transition:background-color .15s,color .15s}',
    '.sx-bal:hover,.sx-bal.is-sel{background:#0E1A1B;color:#fff}',
    '.sx-bal.is-sel{box-shadow:0 0 0 3px rgba(46,211,180,.45)}',
    '.sx-bal.is-dim{opacity:.35}',
    '.sx-list{margin:0;padding:0;list-style:none}',
    '.sx-item{display:grid;grid-template-columns:22px 1fr auto;gap:8px;align-items:center;padding:7px 8px;border-radius:6px;color:#0E1A1B;font-size:13.5px;line-height:1.3;text-decoration:none}',
    '.sx-item.is-plain{grid-template-columns:1fr auto}',
    '.sx-item:hover{background:#F3F5F2}',
    '.sx-item.is-sel{background:#E3F3EF}',
    '.sx-num{display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;border:1px solid #9FB1AE;border-radius:50%;font-size:10.5px;font-weight:600;color:#3F5452;font-variant-numeric:tabular-nums}',
    '.sx-item.is-sel .sx-num{background:#0E1A1B;border-color:#0E1A1B;color:#fff}',
    '.sx-pn{font-size:11.5px;color:#6B7C7A;font-variant-numeric:tabular-nums}',
    '.sx-filter{display:flex;justify-content:space-between;gap:8px;padding:2px 8px 8px;font-size:12px;color:#5F716F}',
    '.sx-filter a{color:#0E7F6E;font-weight:600;text-decoration:none}',
    '.sx-empty{padding:8px;font-size:13px;color:#6B7C7A}',
    '.sx-lab{margin:0 0 4px;font-size:12px;color:#6B7C7A}',
    '.sx-h{margin:0 0 12px;font-size:19px;line-height:1.25;font-weight:600;letter-spacing:-.01em;color:#0E1A1B}',
    '.sx-tb{width:100%;margin:0 0 16px;border-collapse:collapse;font-size:13px}',
    '.sx-tb td{padding:7px 0;border-top:1px solid #E7ECEA;vertical-align:top}',
    '.sx-tb td:first-child{width:46%;color:#6B7C7A}',
    '.sx-tb td:last-child{color:#0E1A1B;font-weight:500;font-variant-numeric:tabular-nums}',
    '.sx-tb tr:last-child td{border-bottom:1px solid #E7ECEA}',
    '.sx-links{margin:0;padding:0;list-style:none}',
    '.sx-links a{display:flex;justify-content:space-between;align-items:baseline;gap:10px;padding:8px 0;border-top:1px solid #E7ECEA;color:#0E1A1B;font-size:13.5px;text-decoration:none}',
    '.sx-links a:hover{color:#0E7F6E}',
    '.sx-links b{font-weight:600;font-variant-numeric:tabular-nums}',
    '.sx-hint{margin:14px 0 0;font-size:13px;line-height:1.5;color:#5F716F}',
    '.sx-steps{margin:8px 0 0;padding:0;list-style:none;counter-reset:s}',
    '.sx-steps li{position:relative;padding:8px 0 8px 30px;border-top:1px solid #E7ECEA;font-size:13.5px;line-height:1.45;color:#0E1A1B}',
    '.sx-steps li:before{counter-increment:s;content:counter(s);position:absolute;left:0;top:8px;width:20px;height:20px;border-radius:50%;background:#EDF1EF;font-size:11px;font-weight:600;line-height:20px;text-align:center;color:#3F5452}',
    '.sx-qs{display:flex;flex-direction:column;gap:6px;padding:0 12px 12px}',
    '.sx-q{display:block;padding:8px 10px;border:1px solid #DCE3E1;border-radius:8px;color:#0E1A1B;font-size:13px;line-height:1.35;text-decoration:none}',
    '.sx-q:hover{background:#F3F5F2}',
    '.sx-ans{margin:0 12px 10px;padding:10px 12px;border-radius:8px;background:#F3F5F2;font-size:13px;line-height:1.5;color:#0E1A1B}',
    '.sx-ans small{display:block;margin-top:6px;color:#5F716F;font-size:11.5px}',
    '.sx-you{margin:0 12px 8px;font-size:12px;color:#5F716F}',
    '.sx-toast{position:absolute;left:50%;top:14px;z-index:8;transform:translateX(-50%);padding:6px 10px;border-radius:6px;background:#0E1A1B;color:#fff;font-size:12px;opacity:0;transition:opacity .2s}',
    '.sx-toast.is-on{opacity:1}',
    /* problem */
    '[data-syn="problem"] .syn-prob-copy{display:grid}',
    '[data-syn="problem"] .syn-prob-state{grid-area:1/1;transition:opacity .5s ease}',
    '[data-syn="problem"] [data-syn-state="connected"]{opacity:0;visibility:hidden}',
    '[data-syn="problem"].sx-on [data-syn-state="connected"]{opacity:1;visibility:visible}',
    '[data-syn="problem"].sx-on [data-syn-state="scattered"]{opacity:0;visibility:hidden}',
    '.sx-prob-img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;transition:opacity .6s}',
    '[data-syn="problem"] .syn-src{transition:transform .9s cubic-bezier(.2,.7,.2,1),border-color .4s,background-color .4s;z-index:3}',
    '[data-syn="problem"].sx-on .syn-src{border-color:#0E7F6E;background:#F2FAF8}',
    '[data-syn="problem"] .sx-ov line{transition:stroke-opacity .5s .4s;stroke-opacity:0}',
    '[data-syn="problem"].sx-on .sx-ov line{stroke-opacity:.5}',
    '[data-syn="problem"] .sx-ov circle{transition:opacity .5s .4s;opacity:0}',
    '[data-syn="problem"].sx-on .sx-ov circle{opacity:1}',
    /* how */
    '[data-syn="how"] .syn-step .syn-step-d{color:#6B7C7A}',
    '[data-syn="how"] .syn-step.is-active .syn-step-d{color:#3F5452}',
    '[data-syn="how"] .syn-step.is-active .syn-step-n{color:#0E1A1B}',
    '.sx-chipf{position:absolute;left:14px;top:14px;z-index:4;padding:6px 10px;border:1px solid #C9D3D1;border-radius:6px;background:#fff;font-size:12.5px;color:#0E1A1B}',
    '.sx-tree{position:absolute;right:14px;top:14px;bottom:14px;z-index:4;width:210px;padding:12px;border:1px solid #DCE3E1;border-radius:8px;background:rgba(255,255,255,.92);font-size:12.5px;overflow:hidden}',
    '.sx-tree p{margin:0 0 8px;font-weight:600;color:#0E1A1B}',
    '.sx-tree li{padding:4px 0 4px 12px;border-left:1px solid #DCE3E1;color:#3F5452;list-style:none;opacity:0;transform:translateX(6px);transition:opacity .3s,transform .3s}',
    '.sx-tree li.is-in{opacity:1;transform:none}',
    '.sx-tree ul{margin:0;padding:0}',
    '.sx-tree small{display:block;margin-top:10px;color:#0E7F6E;font-weight:600}',
    '.sx-pin{position:absolute;left:0;top:0;z-index:4;padding:5px 8px;border:1px solid #0E7F6E;border-radius:6px;background:#fff;color:#0E1A1B;font-size:12px;white-space:nowrap;transform:translate(-50%,-130%);pointer-events:none}',
    '.sx-pin:after{content:"";position:absolute;left:50%;bottom:-6px;width:1px;height:6px;background:#0E7F6E}',
    '.sx-dev{position:absolute;inset:0;z-index:5;display:grid;grid-template-columns:1.6fr 1fr 1fr;grid-template-rows:1fr 1fr;gap:12px;padding:16px;background:#F7F9F8}',
    '.sx-d{position:relative;display:flex;flex-direction:column;border:1px solid #C9D3D1;border-radius:10px;background:#fff;overflow:hidden}',
    '.sx-d.is-wide{grid-row:span 2}',
    '.sx-d span{padding:6px 10px;border-bottom:1px solid #E7ECEA;font-size:11.5px;color:#3F5452}',
    '.sx-d i{flex:1;background-position:center;background-size:contain;background-repeat:no-repeat;margin:6px}',
    '.sx-d.is-phone{border-radius:16px}',
    '.sx-d em{margin:6px 8px;padding:6px 8px;border-radius:8px;background:#F3F5F2;font-style:normal;font-size:11.5px;color:#0E1A1B}',
    '.sx-d em.is-me{align-self:flex-end;background:#0E1A1B;color:#fff}',
    /* ai */
    '.sx-msg{margin:0 0 12px}',
    '.sx-msg b{display:block;margin-bottom:3px;font-size:12px;font-weight:600;color:#7FE3CF}',
    '.sx-msg.is-me b{color:#8FA6A2}',
    '.sx-msg p{margin:0;color:#E6ECEA}',
    '.sx-msg small{display:block;margin-top:6px;color:#8FA6A2;font-size:12px}',
    '.sx-run{margin:0 0 12px;padding:0;list-style:none}',
    '.sx-run li{display:flex;align-items:center;gap:8px;padding:3px 0;font-size:12.5px;color:#6E8783}',
    '.sx-run li:before{content:"";flex:none;width:8px;height:8px;border:1px solid #4A615E;border-radius:50%}',
    '.sx-run li.is-on{color:#E6ECEA}',
    '.sx-run li.is-on:before{border-color:#2ED3B4;animation:sx-pulse 1s infinite}',
    '.sx-run li.is-ok{color:#A9C2BD}',
    '.sx-run li.is-ok:before{background:#2ED3B4;border-color:#2ED3B4}',
    '@keyframes sx-pulse{50%{box-shadow:0 0 0 4px rgba(46,211,180,.25)}}',
    '.sx-app{display:flex;flex-direction:column;height:100%;min-height:inherit}',
    '.sx-app-bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding:10px 14px;border-bottom:1px solid #DCE3E1;font-size:13px}',
    '.sx-app-bar b{font-weight:600}',
    '.sx-chip2{display:inline-block;margin-left:6px;padding:3px 7px;border:1px solid #DCE3E1;border-radius:6px;font-size:11.5px;color:#3F5452}',
    '.sx-chip2.is-mint{border-color:#9EDFD1;background:#E9F8F4;color:#0B6B5D}',
    '.sx-app-stage{position:relative;height:250px;border-bottom:1px solid #DCE3E1;background:#F7F9F8;background-image:linear-gradient(rgba(14,26,27,.045) 1px,transparent 1px),linear-gradient(90deg,rgba(14,26,27,.045) 1px,transparent 1px);background-size:24px 24px}',
    '.sx-app-list{flex:1;padding:12px 14px;overflow:auto}',
    '.sx-row{display:grid;grid-template-columns:1fr auto;gap:10px;align-items:center;padding:9px 0;border-top:1px solid #E7ECEA;font-size:13.5px}',
    '.sx-row span{color:#5F716F;font-size:12px}',
    '.sx-row strong{display:block;font-weight:600;color:#0E1A1B}',
    '.sx-st{padding:3px 7px;border-radius:999px;background:#EEF0EC;color:#4D5F5D;font-size:11.5px;font-weight:600;white-space:nowrap}',
    '.sx-st.is-ok{background:#E3F3EF;color:#0B6B5D}',
    '.sx-st.is-warn{background:#FBF1DD;color:#7A5A12}',
    '.sx-row.is-new{animation:sx-in .45s ease both}',
    '@keyframes sx-in{from{opacity:0;transform:translateY(4px)}}',
    '.sx-app-act{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:12px 14px;border-top:1px solid #DCE3E1}',
    '.sx-app-act p{margin:0;font-size:12.5px;color:#5F716F}',
    '.sx-b{display:inline-flex;align-items:center;padding:8px 12px;border-radius:7px;background:#0E1A1B;color:#fff;font-size:13px;font-weight:600;text-decoration:none;cursor:pointer}',
    '.sx-b.is-ghost{background:#fff;color:#0E1A1B;border:1px solid #C9D3D1}',
    '.sx-b:hover{opacity:.9}',
    '.sx-note{margin:6px 0 0;font-size:12px;color:#5F716F}',
    /* teams */
    '.sx-bar{height:4px;margin:10px 0 12px;border-radius:2px;background:#E7ECEA;overflow:hidden}',
    '.sx-bar i{display:block;height:100%;background:#0E1A1B}',
    '.sx-chat{display:flex;flex-direction:column;gap:8px}',
    '.sx-chat p{margin:0;padding:9px 11px;border-radius:8px;font-size:13.5px;line-height:1.45}',
    '.sx-chat .is-me{align-self:flex-end;max-width:85%;background:#0E1A1B;color:#fff}',
    '.sx-chat .is-ai{background:#F3F5F2;color:#0E1A1B}',
    '.sx-chat small{font-size:12px;color:#5F716F}',
    '.sx-toggle{display:flex;justify-content:space-between;align-items:center;padding:9px 0;border-top:1px solid #E7ECEA;font-size:14px}',
    '.sx-switch{position:relative;width:38px;height:22px;border-radius:11px;background:#C9D3D1;cursor:pointer;transition:background .2s;border:0}',
    '.sx-switch:after{content:"";position:absolute;left:3px;top:3px;width:16px;height:16px;border-radius:50%;background:#fff;transition:transform .2s}',
    '.sx-switch[aria-checked="true"]{background:#0E7F6E}',
    '.sx-switch[aria-checked="true"]:after{transform:translateX(16px)}',
    '.sx-quiz{margin-top:12px;padding:10px 12px;border-radius:8px;background:#F3F5F2;font-size:13.5px}',
    '.sx-quiz.is-ok{background:#E3F3EF;color:#0B6B5D}',
    /* continuity */
    '[data-syn="continuity"] .syn-flow-step{transition:border-color .3s,color .3s}',
    '[data-syn="continuity"] .syn-flow-step.is-on{border-top-color:#2ED3B4;color:#0E1A1B}',
    '[data-syn="continuity"] .syn-flow-step.is-ok{border-top-color:#0E1A1B;color:#0E1A1B}',
    '[data-syn="continuity"] .syn-impact-row{transition:background-color .4s}',
    '[data-syn="continuity"] .syn-impact-row.is-hit{background:#E9F8F4}',
    '.sx-tag3d{position:absolute;z-index:4;padding:4px 8px;border-radius:6px;background:#0E1A1B;color:#fff;font-size:12px;font-weight:600;transform:translate(-50%,-150%);pointer-events:none;white-space:nowrap}',
    /* scenes and hub */
    '.sx-badge{position:absolute;right:28px;top:28px;padding:3px 8px;border-radius:999px;background:#fff;border:1px solid #DCE3E1;font-size:11.5px;font-weight:600;color:#3F5452}',
    '[data-syn="enterprise"] .syn-arch-col.is-core{position:relative;overflow:visible}',
    '[data-syn="enterprise"] .syn-arch-col.is-core:before,[data-syn="enterprise"] .syn-arch-col.is-core:after{content:"";position:absolute;top:50%;width:22px;height:1px;background:#0E1A1B}',
    '[data-syn="enterprise"] .syn-arch-col.is-core:before{left:-25px}',
    '[data-syn="enterprise"] .syn-arch-col.is-core:after{right:-25px}',
    '[data-syn="enterprise"] [data-syn-arch]{position:relative}',
    '@media (max-width:991px){[data-syn="enterprise"] .syn-arch-col.is-core:before,[data-syn="enterprise"] .syn-arch-col.is-core:after{left:50%;top:auto;width:1px;height:14px}[data-syn="enterprise"] .syn-arch-col.is-core:before{top:-16px}[data-syn="enterprise"] .syn-arch-col.is-core:after{bottom:-16px;right:auto}}',
    '[data-syn="final"] .syn-drop.is-drag{border-color:#2ED3B4;background:#132625}',
    '[data-syn="final"] .syn-drop-art{display:block;background-position:center;background-size:contain;background-repeat:no-repeat}',
    '@media (max-width:767px){.sx-tree{display:none}.sx-dev{grid-template-columns:1fr 1fr;grid-template-rows:repeat(3,1fr)}.sx-d.is-wide{grid-row:auto}.sx-bal{width:20px;height:20px;margin:-10px 0 0 -10px;line-height:18px}}',
    '@media (prefers-reduced-motion:reduce){[data-syn] *{transition:none!important;animation:none!important}}'
  ].join('\n');
  var st = el('style'); st.id = 'syn-home-css'; st.textContent = CSS; doc.head.appendChild(st);

  /* ---------- balloons overlay (numbered callouts with leader lines) ---------- */
  function Balloons(stage, viewer, onPick) {
    var ov = el('div', 'sx-ov'), ns = 'http://www.w3.org/2000/svg', svg = doc.createElementNS(ns, 'svg');
    ov.appendChild(svg); stage.appendChild(ov);
    var items = {}, on = true, order = [];
    this.set = function (parts) {
      svg.innerHTML = ''; $$('.sx-bal', ov).forEach(function (b) { b.remove(); }); items = {}; order = [];
      parts.forEach(function (p, i) {
        var b = el('span', 'sx-bal', String(i + 1)); b.setAttribute('aria-hidden', 'true');
        b.addEventListener('click', function () { onPick(p[0]); });
        var ln = doc.createElementNS(ns, 'line'), dot = doc.createElementNS(ns, 'circle'); dot.setAttribute('r', '2.2'); dot.setAttribute('class', 'sx-dot');
        svg.appendChild(ln); svg.appendChild(dot); ov.appendChild(b);
        items[p[0]] = { b: b, ln: ln, dot: dot }; order.push(p[0]);
      });
    };
    this.show = function (v) { on = v; ov.style.display = v ? '' : 'none'; if (v) viewer.kick(); };
    this.mark = function (sel, dim) {
      order.forEach(function (id) { var it = items[id]; it.b.classList.toggle('is-sel', id === sel); it.b.classList.toggle('is-dim', !!(dim && dim.indexOf(id) < 0)); });
    };
    viewer.on('frame', function () {
      if (!on) return;
      var A = viewer.anchors(), W = viewer.cw, H = viewer.ch, cx = W / 2, cy = H / 2, pts = [];
      A.forEach(function (a) {
        if (!items[a.id]) return;
        var dx = a.x - cx, dy = a.y - cy, l = Math.hypot(dx, dy) || 1, off = Math.min(58, W * 0.07 + 14);
        pts.push({ id: a.id, ax: a.x, ay: a.y, x: a.x + dx / l * off, y: a.y + dy / l * off });
      });
      for (var it = 0; it < 6; it++) for (var i = 0; i < pts.length; i++) for (var j = i + 1; j < pts.length; j++) {
        var p = pts[i], q = pts[j], dx2 = q.x - p.x, dy2 = q.y - p.y, d = Math.hypot(dx2, dy2) || 0.01;
        if (d < 32) { var push = (32 - d) / 2, ux = dx2 / d, uy = dy2 / d; p.x -= ux * push; p.y -= uy * push; q.x += ux * push; q.y += uy * push; }
      }
      pts.forEach(function (p) {
        var o = items[p.id]; if (!o) return;
        var x = Math.max(14, Math.min(W - 14, p.x)), y = Math.max(14, Math.min(H - 14, p.y));
        o.b.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
        o.ln.setAttribute('x1', p.ax); o.ln.setAttribute('y1', p.ay); o.ln.setAttribute('x2', x); o.ln.setAttribute('y2', y);
        o.dot.setAttribute('cx', p.ax); o.dot.setAttribute('cy', p.ay);
      });
    });
  }

  /* ---------- hero: the product as its own knowledge environment ---------- */
  function Hero(root) {
    var stage = $('[data-syn-viewer="hero"]', root); if (!stage) return;
    var nav = $('[data-syn-list="nav"]', root), insp = $('[data-syn-list="inspector"]', root), aiBody = $('[data-syn-list="ai"]', root), aiHead = $('[data-syn-act="ai-toggle"]', root);
    var v = new S.Viewer(stage, { auto: true, fit: 1.04 });
    if (v.failed) { fallback(stage); }
    var s = { prod: 'hpu', sel: null, tab: 'components', labels: true, ex: false, drawing: false, ins: null };
    var cam = { hpu: [0.72, 0.36], robot: [0.95, 0.28], utv: [0.82, 0.3], cabinet: [-0.62, 0.22] };
    var balloons = v.failed ? null : new Balloons(stage, v, function (id) { pick(id); });
    var toast = el('div', 'sx-toast'); stage.appendChild(toast);
    function d() { return D.products[s.prod]; }
    function part(id) { var r = null; d().parts.forEach(function (p) { if (p[0] === id) r = p; }); return r; }
    function bind(name, val) { var e = $('[data-syn-bind="' + name + '"]', root); if (e) e.textContent = val; }
    function load(key) {
      s.prod = key; s.sel = null; s.ins = null; s.ex = false;
      var dd = d();
      if (!v.failed) {
        v.opt.yaw = cam[key][0]; v.opt.pitch = cam[key][1];
        v.setModel(P.get(dd.model)); v.yaw = v.tYaw = cam[key][0]; v.pitch = v.tPitch = cam[key][1]; v.tZoom = v.zoom = 1; v.exT = v.exTarget = 0; v.userTouched = false;
        v.setStyle(s.drawing ? 'drawing' : 'shaded', true);
        balloons.set(dd.parts); balloons.show(s.labels);
      }
      bind('title', t(dd.title)); bind('config', t(dd.config)); bind('rev', (FR ? 'Révision ' : 'Revision ') + dd.rev);
      var ex = $('[data-syn-act="explode"]', root); if (ex) ex.textContent = t(D.ui.explode);
      renderNav(); renderInsp(); renderAI(false);
    }
    function pick(id, fromList) {
      s.sel = id && part(id) ? id : null; s.ins = null;
      if (!v.failed) { v.select(s.sel, true); v.setGhost(null); balloons.mark(s.sel); }
      if (s.tab !== 'components' && !fromList && s.tab !== 'views') { /* keep tab, refilter */ }
      renderNav(); renderInsp();
      if (s.sel) track('syn_demo_select', { product: s.prod, part: s.sel });
    }
    function countLabel(n, k) { return n + ' ' + t(D.ui[n === 1 ? k + '1' : k]); }
    function item(html, attrs, sel, plain) {
      return '<li><a href="#" class="sx-item' + (plain ? ' is-plain' : '') + (sel ? ' is-sel' : '') + '" ' + attrs + '>' + html + '</a></li>';
    }
    function renderNav() {
      if (!nav) return;
      var dd = d(), h = '', i;
      var filt = s.sel && s.tab !== 'components' && s.tab !== 'views';
      if (filt) h += '<div class="sx-filter"><span>' + esc(t(D.ui.filtered)) + ' ' + esc(t(part(s.sel)[1])) + '</span><a href="#" data-x="clear">' + esc(t(D.ui.clear)) + '</a></div>';
      h += '<ol class="sx-list">';
      if (s.tab === 'components') {
        dd.parts.forEach(function (p, idx) { h += item('<span class="sx-num">' + (idx + 1) + '</span><span>' + esc(t(p[1])) + '</span><span class="sx-pn">' + p[2] + '</span>', 'data-part="' + p[0] + '"', s.sel === p[0]); });
      } else if (s.tab === 'views') {
        h += item('<span>' + esc(t(s.ex ? D.ui.exploded : D.ui.assembled)) + '</span><span class="sx-pn">' + esc(t(s.ex ? D.ui.collapse : D.ui.explode)) + '</span>', 'data-x="ex"', false, true);
        h += item('<span>' + esc(t(D.ui.drawing)) + '</span><span class="sx-pn">' + esc(t(s.drawing ? D.ui.on : D.ui.off)) + '</span>', 'data-x="draw"', s.drawing, true);
        h += item('<span>' + esc(t(D.ui.labels)) + '</span><span class="sx-pn">' + esc(t(s.labels ? D.ui.on : D.ui.off)) + '</span>', 'data-x="lab"', s.labels, true);
      } else {
        var src = s.tab === 'instructions' ? dd.ins : s.tab === 'articles' ? dd.art : dd.doc, n = 0;
        for (i = 0; i < src.length; i++) {
          var row = src[i], parts = s.tab === 'instructions' ? row[2] : row[1];
          if (filt && parts.indexOf(s.sel) < 0) continue; n++;
          var meta = s.tab === 'instructions' ? row[1] + ' ' + t(D.ui.steps) : '';
          h += item('<span>' + esc(t(row[0])) + '</span><span class="sx-pn">' + esc(meta) + '</span>', 'data-i="' + i + '"', s.ins === i, true);
        }
        if (!n) h += '<li class="sx-empty">' + esc(t(D.ui.noItems)) + '</li>';
      }
      nav.innerHTML = h + '</ol>';
      $$('[data-part]', nav).forEach(function (a) { btn(a, function () { pick(a.getAttribute('data-part') === s.sel ? null : a.getAttribute('data-part'), true); }); });
      $$('[data-i]', nav).forEach(function (a) { btn(a, function () { openItem(+a.getAttribute('data-i')); }); });
      $$('[data-x]', nav).forEach(function (a) {
        btn(a, function () {
          var x = a.getAttribute('data-x');
          if (x === 'clear') { s.sel = null; if (!v.failed) { v.select(null, true); balloons.mark(null); } renderInsp(); }
          if (x === 'ex') toggleExplode();
          if (x === 'draw') { s.drawing = !s.drawing; if (!v.failed) v.setStyle(s.drawing ? 'drawing' : 'shaded'); }
          if (x === 'lab') { s.labels = !s.labels; if (balloons) balloons.show(s.labels); }
          renderNav();
        });
      });
    }
    function openItem(i) {
      var dd = d(), src = s.tab === 'instructions' ? dd.ins : s.tab === 'articles' ? dd.art : dd.doc, row = src[i];
      var parts = s.tab === 'instructions' ? row[2] : row[1];
      s.ins = i;
      if (!v.failed) { v.setGhost(parts); v.select(parts[0], true); balloons.mark(parts[0], parts); }
      var h = '<p class="sx-lab">' + esc(t(s.tab === 'instructions' ? L.ins : s.tab === 'articles' ? L.art : L.docu)) + '</p><h3 class="sx-h">' + esc(t(row[0])) + '</h3>';
      if (s.tab === 'instructions') {
        h += '<table class="sx-tb"><tr><td>' + esc(t(D.ui.steps)).replace(/^./, function (c) { return c.toUpperCase(); }) + '</td><td>' + row[1] + '</td></tr><tr><td>' + esc(t(D.ui.rev)) + '</td><td>' + dd.rev + '</td></tr></table><ol class="sx-steps">';
        row[3].forEach(function (stp) { h += '<li>' + esc(t(stp)) + '</li>'; });
        h += '</ol>';
      } else {
        h += '<ul class="sx-links">' + parts.map(function (p) { return '<li><a href="#" data-part2="' + p + '"><span>' + esc(t(part(p)[1])) + '</span><b>' + part(p)[2] + '</b></a></li>'; }).join('') + '</ul>';
      }
      insp.innerHTML = h;
      $$('[data-part2]', insp).forEach(function (a) { btn(a, function () { s.tab = 'components'; syncTabs(); pick(a.getAttribute('data-part2')); }); });
      renderNav();
    }
    function renderInsp() {
      if (!insp) return;
      var dd = d(), h;
      if (!s.sel) {
        h = '<p class="sx-lab">' + esc(t(D.ui.product)) + '</p><h3 class="sx-h">' + esc(t(dd.title)) + '</h3><table class="sx-tb">' +
          '<tr><td>' + esc(t(D.ui.rev)) + '</td><td>' + dd.rev + '</td></tr><tr><td>' + esc(t(D.ui.parts)) + '</td><td>' + dd.cadParts.toLocaleString(FR ? 'fr-CA' : 'en-US') + '</td></tr>' +
          '<tr><td>' + esc(t(D.ui.status)) + '</td><td>' + esc(t(D.ui.released)) + '</td></tr><tr><td>' + esc(t(D.ui.owner)) + '</td><td>' + esc(t(D.ui.ownerV)) + '</td></tr></table>' +
          '<p class="sx-hint">' + esc(t(D.ui.pickHint)) + '</p>';
      } else {
        var p = part(s.sel), c = p[4];
        h = '<p class="sx-lab">' + esc(t(D.ui.selected)) + '</p><h3 class="sx-h">' + esc(t(p[1])) + '</h3><table class="sx-tb">' +
          '<tr><td>' + esc(t(D.ui.pn)) + '</td><td>' + p[2] + '</td></tr><tr><td>' + esc(t(D.ui.rev)) + '</td><td>' + p[3] + '</td></tr>' +
          '<tr><td>' + esc(t(D.ui.spare)) + '</td><td>' + esc(t(p[5] ? D.ui.avail : D.ui.none)) + '</td></tr></table>' +
          '<p class="sx-lab">' + esc(t(D.ui.linked)) + '</p><ul class="sx-links">' +
          '<li><a href="#" data-go="instructions"><span>' + esc(countLabel(c[0], 'proc')) + '</span><b>' + c[0] + '</b></a></li>' +
          '<li><a href="#" data-go="articles"><span>' + esc(countLabel(c[1], 'trb')) + '</span><b>' + c[1] + '</b></a></li>' +
          '<li><a href="#" data-go="documents"><span>' + esc(countLabel(c[2], 'man')) + '</span><b>' + c[2] + '</b></a></li>' +
          '<li><a href="#" data-go="related"><span>' + esc(countLabel(c[3], 'rel')) + '</span><b>' + c[3] + '</b></a></li></ul>';
      }
      insp.innerHTML = h;
      $$('[data-go]', insp).forEach(function (a) {
        btn(a, function () {
          var g = a.getAttribute('data-go');
          if (g === 'related') {
            var ids = d().parts.map(function (x) { return x[0]; }).filter(function (x) { return x !== s.sel; }), n = part(s.sel)[4][3], rel = [s.sel].concat(ids.slice(0, n));
            if (!v.failed) { v.setGhost(rel); balloons.mark(s.sel, rel); }
            return;
          }
          s.tab = g; syncTabs(); renderNav();
        });
      });
    }
    var tabs = $$('[data-syn-nav]', root);
    var setTab = group(tabs, function (b) { s.tab = b.getAttribute('data-syn-nav'); s.ins = null; if (!v.failed) v.setGhost(null); renderNav(); if (!s.sel) renderInsp(); });
    function syncTabs() { tabs.forEach(function (b) { if (b.getAttribute('data-syn-nav') === s.tab) setTab(b); }); }
    function toggleExplode() {
      s.ex = !s.ex; if (!v.failed) v.easeExplode(s.ex);
      var ex = $('[data-syn-act="explode"]', root); if (ex) ex.textContent = t(s.ex ? D.ui.collapse : D.ui.explode);
      if (s.tab === 'views') renderNav();
    }
    btn($('[data-syn-act="explode"]', root), toggleExplode);
    btn($('[data-syn-act="reset"]', root), function () { if (!v.failed) { v.reset(); v.setGhost(null); } pick(null); });
    btn($('[data-syn-act="zoomin"]', root), function () { if (!v.failed) v.zoomBy(0.85); });
    btn($('[data-syn-act="zoomout"]', root), function () { if (!v.failed) v.zoomBy(1.18); });
    btn($('[data-syn-act="share"]', root), function () {
      var url = location.href.split('#')[0] + '#product';
      try { navigator.clipboard.writeText(url); } catch (e) { /* ignore */ }
      toast.textContent = t(D.ui.copied); toast.classList.add('is-on'); setTimeout(function () { toast.classList.remove('is-on'); }, 1600);
    });
    var setProd = group($$('[data-syn-product]', root), function (b) { load(b.getAttribute('data-syn-product')); track('syn_demo_product', { product: s.prod }); }, 'aria-pressed');
    stage.addEventListener('keydown', function (e) {
      if (v.failed) return;
      var k = e.key, used = true;
      if (k === 'ArrowLeft') v.orbit(0.18, 0); else if (k === 'ArrowRight') v.orbit(-0.18, 0);
      else if (k === 'ArrowUp') v.orbit(0, -0.12); else if (k === 'ArrowDown') v.orbit(0, 0.12);
      else if (k === '+' || k === '=') v.zoomBy(0.88); else if (k === '-') v.zoomBy(1.14);
      else if (k === 'e' || k === 'E') toggleExplode(); else if (k === 'Escape') pick(null); else used = false;
      if (used) e.preventDefault();
    });
    if (!v.failed) v.on('pick', function (r) { pick(r.id === s.sel ? null : r.id); });
    /* assistant */
    function renderAI(open) {
      if (!aiBody) return;
      var dd = d(), h = '<p class="sx-you">' + esc(t(D.ui.askHint)) + '</p><div class="sx-qs">';
      dd.ask.forEach(function (q, i) { h += '<a href="#" class="sx-q" data-q="' + i + '">' + esc(t(q[0])) + '</a>'; });
      aiBody.innerHTML = h + '</div>';
      $$('[data-q]', aiBody).forEach(function (a) { btn(a, function () { answer(+a.getAttribute('data-q')); }); });
      if (open === false) { aiBody.classList.remove('is-open'); if (aiHead) aiHead.setAttribute('aria-expanded', 'false'); }
    }
    function answer(i) {
      var q = d().ask[i], old = $('.sx-ans', aiBody), you = $('.sx-you.is-q', aiBody);
      if (old) old.remove(); if (you) you.remove();
      var y = el('p', 'sx-you is-q', esc(t(q[0]))), a = el('div', 'sx-ans', esc(t(q[1])) + '<small>' + esc(t(D.ui.sources)) + ': ' + esc(t(q[3])) + '</small>');
      aiBody.insertBefore(a, aiBody.firstChild); aiBody.insertBefore(y, aiBody.firstChild);
      if (!v.failed) { v.setGhost(q[2]); v.select(q[2][0], true); balloons.mark(q[2][0], q[2]); }
      s.sel = q[2][0]; renderNav(); renderInsp();
      track('syn_demo_ask', { product: s.prod, q: i });
    }
    btn(aiHead, function () {
      var open = !aiBody.classList.contains('is-open');
      aiBody.classList.toggle('is-open', open); aiHead.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    load('hpu');
  }

  /* ---------- problem → connected ---------- */
  function Problem(root) {
    var stage = $('[data-syn-prob="stage"]', root); if (!stage) return;
    var chips = $$('[data-syn-src]', root), ns = 'http://www.w3.org/2000/svg';
    var img = el('img', 'sx-prob-img'); img.alt = ''; stage.insertBefore(img, stage.firstChild);
    var ov = el('div', 'sx-ov'), svg = doc.createElementNS(ns, 'svg'); ov.appendChild(svg); stage.appendChild(ov);
    var scatter = [[5, 7], [60, 5], [77, 21], [3, 38], [79, 50], [8, 70], [63, 82], [33, 89], [36, 4]], snap = null, on = false;
    function layout() {
      var W = stage.clientWidth, H = stage.clientHeight; if (!W) return;
      if (!snap || snap.w !== W) { snap = S.snapshot(P.get('hpuC'), { w: W, h: H, style: 'drawing', grid: false, fit: 0.98, yaw: 0.72, pitch: 0.34 }); if (snap) img.src = snap.url; }
      var A = {}; if (snap) snap.anchors.forEach(function (a) { A[a.id] = a; });
      A.frame = A.frame || { x: W * 0.5, y: H * 0.75 };
      svg.innerHTML = '';
      var cols = [[], []], ay = {};
      chips.forEach(function (c) { var a = A[D.prob.map[c.getAttribute('data-syn-src')]] || { x: W / 2, y: H / 2 }; ay[c.getAttribute('data-syn-src')] = a.y; cols[a.x < W / 2 ? 0 : 1].push(c); });
      cols.forEach(function (col) { col.sort(function (p, q) { return ay[p.getAttribute('data-syn-src')] - ay[q.getAttribute('data-syn-src')]; }); });
      chips.forEach(function (c, i) {
        var key = D.prob.map[c.getAttribute('data-syn-src')], a = A[key] || { x: W / 2, y: H / 2 }, cw = c.offsetWidth, ch = c.offsetHeight, x, y;
        if (on) {
          var side = a.x < W / 2 ? 0 : 1, col = cols[side], k = col.indexOf(c), n = col.length;
          x = side ? W - cw - 14 : 14; y = (k + 1) / (n + 1) * H - ch / 2;
          var ex = side ? x : x + cw, ey = y + ch / 2;
          var ln = doc.createElementNS(ns, 'line'); ln.setAttribute('x1', a.x); ln.setAttribute('y1', a.y); ln.setAttribute('x2', ex); ln.setAttribute('y2', ey); svg.appendChild(ln);
          var dot = doc.createElementNS(ns, 'circle'); dot.setAttribute('cx', a.x); dot.setAttribute('cy', a.y); dot.setAttribute('r', '2.5'); dot.setAttribute('class', 'sx-dot'); svg.appendChild(dot);
        } else { x = scatter[i][0] / 100 * W; y = scatter[i][1] / 100 * H; x = Math.min(W - cw - 6, x); y = Math.min(H - ch - 6, y); }
        c.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)';
      });
      img.style.opacity = on ? '1' : '0.35';
    }
    function set(v) { on = v; root.classList.toggle('sx-on', v); layout(); }
    set(false);
    if (G.ResizeObserver) new ResizeObserver(function () { layout(); }).observe(stage);
    if (G.IntersectionObserver) {
      var io = new IntersectionObserver(function (en) { if (en[0].intersectionRatio > 0.55) { io.disconnect(); setTimeout(function () { set(true); }, 2800); } }, { threshold: [0, 0.55, 0.8] });
      io.observe(stage);
    } else set(true);
    btn($('[data-syn-act="replay"]', root), function () { set(false); later(function () { set(true); }, 900); });
  }

  /* ---------- how it works ---------- */
  function How(root) {
    var stage = $('[data-syn-viewer="how"]', root); if (!stage) return;
    var v = new S.Viewer(stage, { fit: 0.95, yaw: 0.62, pitch: 0.3 }), model = P.get('hpuC');
    if (v.failed) { fallback(stage); return; }
    v.setModel(model);
    var chip = el('div', 'sx-chipf', esc(t(D.how.file))), tree = el('div', 'sx-tree'), pins = el('div', 'sx-ov'), dev = null, timers = [];
    var names = D.products.hpu.parts.map(function (p) { return t(p[1]); });
    tree.innerHTML = '<p>' + esc(t(D.how.tree)) + '</p><ul>' + names.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul><small>' + esc(t(D.how.kept)) + '</small>';
    stage.appendChild(chip); stage.appendChild(tree); stage.appendChild(pins);
    D.how.pins.forEach(function (p) { var e = el('div', 'sx-pin', esc(t(p[1]))); e.setAttribute('data-p', p[0]); pins.appendChild(e); });
    v.on('frame', function () {
      if (pins.style.display === 'none') return;
      var A = {}; v.anchors().forEach(function (a) { A[a.id] = a; });
      $$('.sx-pin', pins).forEach(function (e) { var a = A[e.getAttribute('data-p')]; if (a) { e.style.left = a.x + 'px'; e.style.top = a.y + 'px'; } });
    });
    function clear() { timers.forEach(clearTimeout); timers = []; }
    function devices() {
      if (dev) return dev;
      dev = el('div', 'sx-dev');
      var shot = S.snapshot(model, { w: 520, h: 360, grid: false, fit: 0.9 }), url = shot ? shot.url : '';
      var lab = D.how.devices;
      dev.innerHTML =
        '<div class="sx-d is-wide"><span>' + esc(t(lab[0])) + '</span><i style="background-image:url(' + url + ')"></i></div>' +
        '<div class="sx-d"><span>' + esc(t(lab[1])) + '</span><i style="background-image:url(' + url + ')"></i></div>' +
        '<div class="sx-d is-phone"><span>' + esc(t(lab[2])) + '</span><i style="background-image:url(' + url + ')"></i></div>' +
        '<div class="sx-d"><span>' + esc(t(lab[3])) + '</span><i style="background-image:url(' + url + ')"></i></div>' +
        '<div class="sx-d"><span>' + esc(t(lab[5])) + '</span><em class="is-me">' + esc(t(D.how.aiq)) + '</em><em>' + esc(t(D.how.aia)) + '</em></div>';
      stage.appendChild(dev); return dev;
    }
    function setStep(k) {
      clear();
      chip.style.display = k === 'import' ? '' : 'none'; tree.style.display = k === 'import' ? '' : 'none';
      pins.style.display = k === 'enrich' ? '' : 'none';
      if (dev) dev.style.display = 'none';
      if (k === 'import') {
        v.setStyle('drawing', true); v.easeExplode(false);
        var lis = $$('li', tree); lis.forEach(function (li) { li.classList.remove('is-in'); });
        lis.forEach(function (li, i) { timers.push(later(function () { li.classList.add('is-in'); }, 250 + i * 140)); });
        timers.push(later(function () { v.setStyle('shaded'); }, 900));
      } else if (k === 'enrich') { v.setStyle('shaded', true); v.kick(); }
      else { devices().style.display = ''; }
    }
    group($$('[data-syn-step]', root), function (b) { setStep(b.getAttribute('data-syn-step')); });
    setStep('import');
  }

  /* ---------- bring your own AI ---------- */
  function AI(root) {
    var log = $('[data-syn-list="chat"]', root), app = $('[data-syn-list="aiapp"]', root); if (!log || !app) return;
    var model = 'Claude', running = null, timers = [], hp = D.products.hpu;
    app.innerHTML = '<div class="sx-app"><div class="sx-app-bar"><div><b>' + esc(t(hp.title)) + '</b><span class="sx-chip2">' + (FR ? 'Révision ' : 'Revision ') + hp.rev + '</span></div><span class="sx-chip2 is-mint" data-x="via">' + esc(t(D.ai.via)) + '</span></div>' +
      '<div class="sx-app-stage"></div><div class="sx-app-list"></div><div class="sx-app-act"></div></div>';
    var stage = $('.sx-app-stage', app), list = $('.sx-app-list', app), act = $('.sx-app-act', app);
    list.innerHTML = '<p class="sx-note">' + esc(FR ? 'Choisissez une demande à gauche. Les changements proposés apparaîtront ici.' : 'Pick a request on the left. Proposed changes appear here.') + '</p>';
    var v = new S.Viewer(stage, { fit: 0.72, yaw: 0.7, pitch: 0.32, hover: false });
    if (v.failed) fallback(stage); else v.setModel(P.get('hpuC'));
    function name(id) { var r = id; hp.parts.forEach(function (p) { if (p[0] === id) r = t(p[1]); }); if (id === 'frame') r = FR ? 'Châssis' : 'Base frame'; return r; }
    function who() { return model === 'other' ? t(D.ai.other) : model; }
    function clear() { timers.forEach(clearTimeout); timers = []; }
    function run(key, text) {
      clear(); running = key;
      var pr = D.ai.prompts[key];
      log.innerHTML = '<div class="sx-msg is-me"><b>' + esc(t(D.ai.you)) + '</b><p>' + esc(text) + '</p></div><ul class="sx-run">' + D.ai.steps.map(function (s) { return '<li>' + esc(t(s)) + '</li>'; }).join('') + '</ul>';
      list.innerHTML = ''; act.innerHTML = '';
      if (!v.failed) { v.setGhost(null); v.select(null, true); }
      var lis = $$('.sx-run li', log);
      [0, 1, 2, 3].forEach(function (i) {
        timers.push(later(function () { lis[i].classList.add('is-on'); if (i > 0) { lis[i - 1].classList.remove('is-on'); lis[i - 1].classList.add('is-ok'); } if (i === 1 && !v.failed) { v.setGhost(pr.hl); } }, 150 + i * 520));
      });
      timers.push(later(function () {
        lis[3].classList.remove('is-on'); lis[3].classList.add('is-ok'); lis[4].classList.add('is-on');
        var m = el('div', 'sx-msg', '<b>' + esc(who()) + '</b><p>' + esc(t(pr.msg)) + '</p><small>' + esc(t(D.ui.sources)) + ': ' + esc(t(pr.src)) + '</small>');
        log.appendChild(m);
        list.innerHTML = '<p class="sx-lab">' + esc(t(D.ai.proposed)) + '</p>' + pr.rows.map(function (r, i) {
          var warn = r[2] === 1;
          return '<div class="sx-row is-new" style="animation-delay:' + (i * 70) + 'ms"><div><strong>' + esc(t(r[1])) + '</strong><span>' + esc(name(r[0])) + '</span></div><span class="sx-st' + (warn ? ' is-warn' : '') + '" data-st="' + (warn ? 'w' : 'd') + '">' + esc(t(warn ? D.ai.review : D.ai.draft)) + '</span></div>';
        }).join('');
        if (pr.plan) list.innerHTML += '<p class="sx-note">' + esc(FR ? 'Environ 140 crédits et 25 minutes.' : 'About 140 credits and 25 minutes.') + ' ' + esc(t(D.ai.est)) + '.</p><p class="sx-note">' + esc(t(D.ai.soon)) + '</p>';
        act.innerHTML = '<a href="#" class="sx-b" data-x="ok">' + esc(t(D.ai.approve)) + '</a><a href="#" class="sx-b is-ghost" data-x="no">' + esc(t(D.ai.reject)) + '</a>';
        if (!v.failed) { v.setGhost(pr.hl); v.select(pr.hl[0], true); }
        btn($('[data-x="ok"]', act), function () { finish(true, lis); });
        btn($('[data-x="no"]', act), function () { finish(false, lis); });
      }, 150 + 4 * 520));
      track('syn_ai_prompt', { prompt: key, model: model });
    }
    function finish(ok, lis) {
      lis[4].classList.remove('is-on'); lis[4].classList.add('is-ok');
      if (ok) { lis[5].classList.add('is-ok'); $$('[data-st="d"]', list).forEach(function (s) { s.className = 'sx-st is-ok'; s.textContent = t(D.ai.published); }); }
      act.innerHTML = '<p>' + esc(t(ok ? D.ai.approved : D.ai.discarded)) + '</p>';
      if (!ok) { list.innerHTML = ''; if (!v.failed) v.setGhost(null); }
      track('syn_ai_finish', { approved: ok });
    }
    var prompts = $$('[data-syn-prompt]', root);
    group(prompts, function (b) { run(b.getAttribute('data-syn-prompt'), b.textContent.trim()); }, 'aria-pressed');
    group($$('[data-syn-model]', root), function (b) {
      model = b.getAttribute('data-syn-model');
      if (running) { var n = el('div', 'sx-msg', '<b>' + esc(who()) + '</b><p>' + esc(t(D.ai.same)) + '</p>'); log.appendChild(n); }
    }, 'aria-pressed');
    whenNear(root, function () { later(function () { if (!running && prompts[0]) run(prompts[0].getAttribute('data-syn-prompt'), prompts[0].textContent.trim()); }, 600); }, '-25% 0px');
  }

  /* ---------- one product, every team ---------- */
  function Teams(root) {
    var stage = $('[data-syn-viewer="teams"]', root); if (!stage) return;
    var v = new S.Viewer(stage, { fit: 1.0, yaw: 0.75, pitch: 0.34 }), T = D.teams, U = D.teamsUi, quiz = false, cur = 'engineering';
    if (v.failed) fallback(stage); else v.setModel(P.get('hpuC'));
    function tb(rows) { return '<table class="sx-tb">' + rows.map(function (r) { return '<tr><td>' + esc(FR ? r[1] : r[0]) + '</td><td>' + esc(FR ? r[3] : r[2]) + '</td></tr>'; }).join('') + '</table>'; }
    var W = {
      engineering: function () { return tb(T.engineering.rows); },
      manufacturing: function () { var m = T.manufacturing; return '<p class="sx-lab">' + esc(t(m.title)) + '</p><div class="sx-bar"><i style="width:33%"></i></div><p class="syn-body" style="margin:0 0 6px">' + esc(t(m.text)) + '</p><p class="sx-note">' + esc(t(m.meta)) + '</p>'; },
      training: function () { var m = T.training; return '<p class="sx-lab">' + esc(t(m.title)) + '</p><div class="sx-quiz" data-q="1">' + esc(t(m.quiz)) + '</div>'; },
      maintenance: function () { return tb(T.maintenance.rows); },
      troubleshooting: function () { var m = T.troubleshooting; return '<div class="sx-chat"><p class="is-me">' + esc(t(m.q)) + '</p><p class="is-ai">' + esc(t(m.a)) + '<br><small>' + esc(t(D.ui.sources)) + ': ' + esc(t(m.src)) + '</small></p></div>'; },
      inspection: function () { var m = T.inspection; return '<p class="sx-lab">' + esc(t(m.sum)) + '</p><ul class="sx-links">' + m.rows.map(function (r) { var ok = r[2] === 'pass'; return '<li><a href="#" tabindex="-1"><span>' + esc(FR ? r[1] : r[0]) + '</span><span class="sx-st ' + (ok ? 'is-ok' : 'is-warn') + '">' + esc(t(ok ? U.pass : U.review)) + '</span></a></li>'; }).join('') + '</ul>'; },
      sales: function () { var m = T.sales; return m.opts.map(function (o) { return '<div class="sx-toggle"><span>' + esc(FR ? o[2] : o[1]) + '</span><button type="button" class="sx-switch" role="switch" aria-checked="true" aria-label="' + esc(FR ? o[2] : o[1]) + '" data-opt="' + o[0] + '"></button></div>'; }).join('') + '<p style="margin:14px 0 0"><a href="#" class="sx-b is-ghost" data-share="1">' + esc(t(m.share)) + '</a></p>'; },
      aftermarket: function () { var m = T.aftermarket; return '<ul class="sx-links">' + m.items.map(function (r) { return '<li><a href="#" data-buy="' + r[0] + '"><span>' + esc(FR ? r[2] : r[1]) + ' <small style="color:#6B7C7A">' + r[3] + '</small></span><b>' + esc(t(m.add)) + '</b></a></li>'; }).join('') + '</ul>'; }
    };
    var VS = {
      engineering: { g: null, s: null, e: 0 }, manufacturing: { g: ['pump', 'motor'], s: 'pump', e: 0 }, training: { g: null, s: null, e: 0, draw: 1 },
      maintenance: { g: ['filter'], s: 'filter', e: 0 }, troubleshooting: { g: ['manifold', 'pump', 'gauge'], s: 'manifold', e: 0 },
      inspection: { g: null, s: 'manifold', e: 0 }, sales: { g: null, s: null, e: 0, yaw: 1.4 }, aftermarket: { g: ['filter', 'pump', 'gauge'], s: null, e: 1 }
    };
    function show(k) {
      cur = k; quiz = k === 'training';
      $$('[data-syn-panel]', root).forEach(function (p) { p.classList.toggle('is-active', p.getAttribute('data-syn-panel') === k); });
      var w = $('[data-syn-widget="' + k + '"]', root);
      if (w && !w.getAttribute('data-done')) { w.innerHTML = W[k](); w.setAttribute('data-done', '1'); wire(k, w); }
      if (v.failed) return;
      var c = VS[k]; v.setGhost(c.g); v.select(c.s, true); v.easeExplode(!!c.e); v.setStyle(c.draw ? 'drawing' : 'shaded');
      if (k !== 'sales') v.hidden = {}; else applyOpts();
      v.tYaw = c.yaw || 0.75; v.tPitch = 0.34; v.kick();
      track('syn_team_tab', { team: k });
    }
    function applyOpts() { var w = $('[data-syn-widget="sales"]', root); v.hidden = {}; $$('[data-opt]', w).forEach(function (b) { if (b.getAttribute('aria-checked') !== 'true') v.hidden[b.getAttribute('data-opt')] = 1; }); v.kick(); }
    function wire(k, w) {
      if (k === 'sales') {
        $$('[data-opt]', w).forEach(function (b) { b.addEventListener('click', function () { b.setAttribute('aria-checked', b.getAttribute('aria-checked') === 'true' ? 'false' : 'true'); applyOpts(); }); });
        btn($('[data-share]', w), function (e, a) { a.textContent = t(T.sales.shared); });
      }
      if (k === 'aftermarket') $$('[data-buy]', w).forEach(function (a) { btn(a, function () { var b = $('b', a); b.textContent = t(T.aftermarket.added); if (!v.failed) { v.select(a.getAttribute('data-buy'), true); } }); });
    }
    if (!v.failed) v.on('pick', function (r) {
      if (quiz) {
        var q = $('[data-syn-widget="training"] [data-q]', root); if (!q) return;
        var ok = r.id === 'filter'; q.textContent = t(ok ? T.training.ok : T.training.no); q.classList.toggle('is-ok', ok); v.select(r.id, true);
      } else if (r.id) v.select(r.id, true);
    });
    group($$('[data-syn-team]', root), function (b) { show(b.getAttribute('data-syn-team')); });
    show('engineering');
  }

  /* ---------- continuity ---------- */
  function Continuity(root) {
    var stage = $('[data-syn-viewer="continuity"]', root); if (!stage) return;
    var v = new S.Viewer(stage, { fit: 1.0, yaw: 0.5, pitch: 0.36 }), isC = false, timers = [];
    var tag = el('div', 'sx-tag3d', 'Rev B'); stage.appendChild(tag);
    if (v.failed) fallback(stage); else { v.setModel(P.get('hpu')); v.select('pump', true); }
    var b = $('[data-syn-act="simulate"]', root), lab = $('[data-syn-bind="contrev"]', root), steps = $$('.syn-flow-step', root), rows = $$('.syn-impact-row', root);
    if (!v.failed) v.on('frame', function () { var a = null; v.anchors().forEach(function (x) { if (x.id === 'pump') a = x; }); if (a) { tag.style.left = a.x + 'px'; tag.style.top = a.y + 'px'; } });
    function reset() {
      timers.forEach(clearTimeout); timers = []; isC = false;
      if (!v.failed) { v.setModel(P.get('hpu'), true); v.select('pump', true); }
      tag.textContent = 'Rev B'; lab.textContent = t(L.relB); b.textContent = t(L.sim);
      steps.forEach(function (s) { s.className = 'syn-flow-step'; }); rows.forEach(function (r) { r.classList.remove('is-hit'); });
    }
    function sim() {
      timers.forEach(clearTimeout); timers = []; isC = true; b.textContent = t(L.back);
      if (!v.failed) { v.setModel(P.get('hpuC'), true); v.select('pump', true); }
      tag.textContent = 'Rev C';
      steps.forEach(function (s, i) {
        timers.push(later(function () {
          if (i > 0) { steps[i - 1].classList.remove('is-on'); steps[i - 1].classList.add('is-ok'); }
          s.classList.add('is-on');
          if (i === 1) rows.forEach(function (r, j) { timers.push(later(function () { r.classList.add('is-hit'); }, j * 120)); });
          if (i === 3) lab.textContent = t(L.wait);
          if (i === steps.length - 1) { timers.push(later(function () { s.classList.remove('is-on'); s.classList.add('is-ok'); lab.textContent = t(L.relC); }, 500)); }
        }, i * 650));
      });
      track('syn_change_sim', {});
    }
    btn(b, function () { if (isC) reset(); else sim(); });
  }

  /* ---------- scenes: component → factory ---------- */
  function Scenes(root) {
    var stage = $('[data-syn-viewer="scenes"]', root); if (!stage) return;
    var v = new S.Viewer(stage, { fit: 0.9, yaw: 0.65, pitch: 0.42, gridStep: 0.5 }), level = 'line', items = [], added = 0, sel = null;
    var card = $('[data-syn-list="scenecard"]', root), ans = $('[data-syn-list="sceneanswer"]', root), N = D.scenes;
    if (v.failed) { fallback(stage); }
    function typeOf(key) { return key.replace(/[0-9]+$/, '').replace(/^(rob|robA|robB)$/, 'robot').replace(/^conv$/, 'conveyor').replace(/^cab$/, 'cabinet').replace(/^(hpu1|hpuF|hpu)$/, 'hpu').replace(/^utvF$/, 'utv').replace(/^x(\w+)$/, '$1'); }
    function kind(it) { var n = it.model.name; return /motor/i.test(n) && !/unit/i.test(n) ? 'motor' : /conveyor/i.test(n) ? 'conveyor' : /robot/i.test(n) ? 'robot' : /power unit/i.test(n) ? 'hpu' : /cabinet/i.test(n) ? 'cabinet' : /vehicle/i.test(n) ? 'utv' : 'floor'; }
    function renderCard() {
      var h;
      if (!sel) { h = '<p class="sx-h" style="font-size:16px;margin-bottom:6px">' + esc(t(N.level[level])) + '</p><p class="sx-hint" style="margin:0">' + esc(t(N.pickHint)) + '</p>'; }
      else {
        var it = items.filter(function (x) { return x.key === sel; })[0], k = kind(it), stt = N.stats[k];
        h = '<p class="sx-lab">' + esc(t(N.inScene)) + '</p><h3 class="sx-h">' + esc(t(N.names[k])) + '</h3><table class="sx-tb">' + N.lab.map(function (l, i) { return '<tr><td>' + esc(t(l)) + '</td><td>' + stt[i].toLocaleString(FR ? 'fr-CA' : 'en-US') + '</td></tr>'; }).join('') + '</table>';
      }
      card.innerHTML = h;
    }
    function load(l, keep) {
      level = l; sel = null; added = 0; items = P.scene(l);
      if (!v.failed) { v.opt.fit = { component: 0.95, machine: 0.78, line: 0.6, factory: 0.66 }[l]; v.setScene(items, keep); v.setGhost(null); }
      renderCard(); if (ans) ans.textContent = '';
      $$('[data-syn-add]', root).forEach(function (a) { a.style.visibility = l === 'component' || l === 'factory' ? 'hidden' : 'visible'; });
    }
    if (!v.failed) v.on('pick', function (r) {
      if (!r.key || kind(items.filter(function (x) { return x.key === r.key; })[0] || { model: { name: '' } }) === 'floor') { sel = null; v.select(null, true); v.setGhost(null); }
      else { sel = r.key === sel ? null : r.key; v.select(sel, true); v.setGhost(sel ? [sel] : null); }
      renderCard();
    });
    group($$('[data-syn-level]', root), function (b) { load(b.getAttribute('data-syn-level'), true); });
    group($$('[data-syn-ask]', root), function (b) {
      var q = b.getAttribute('data-syn-ask'), keys = [], n = 0, ins = 0;
      items.forEach(function (it) { var k = kind(it); if (k === 'conveyor' || k === 'hpu' || k === 'motor') { keys.push(it.key); n++; ins += N.stats[k][2]; } });
      if (q === 'service') { keys = items.filter(function (it) { return kind(it) !== 'floor'; }).map(function (it) { return it.key; }); n = 0; keys.forEach(function (k) { n += N.stats[kind(items.filter(function (x) { return x.key === k; })[0])][2]; }); }
      if (!v.failed) { v.setGhost(keys); v.select(null, true); }
      sel = null; renderCard();
      if (ans) ans.textContent = fmt(t(N.ans[q]), { n: n, i: ins });
    }, 'aria-pressed');
    var slots = { machine: [[0, 1.3], [1.9, 1.3], [-1.9, 1.3]], line: [[-0.6, 1.0], [0.7, 1.0], [2.2, 0.6], [-2.1, 0.7]] };
    $$('[data-syn-add]', root).forEach(function (a) {
      btn(a, function () {
        var sl = (slots[level] || [])[added]; if (!sl) return; added++;
        var name = a.getAttribute('data-syn-add');
        items.push({ model: P.get(name), m: S.X(S.M4.T(sl[0], 0, sl[1]), S.M4.RY(Math.PI + 0.2)), key: 'x' + name + added });
        if (!v.failed) v.setScene(items, true);
        track('syn_scene_add', { product: name });
      });
    });
    load('line');
  }

  /* ---------- hub ---------- */
  function Hub(root) {
    $$('[data-syn-thumb]', root).forEach(function (e) {
      var s = S.snapshot(P.get(e.getAttribute('data-syn-thumb')), { w: 480, h: 360, grid: true, fit: 0.86, yaw: e.getAttribute('data-syn-thumb') === 'cabinet' ? -0.6 : 0.72 });
      if (s) { e.style.backgroundImage = 'url(' + s.url + ')'; e.setAttribute('role', 'img'); e.setAttribute('aria-label', ($('.syn-hub-name', e.parentNode) || {}).textContent || ''); }
    });
    var note = $('[data-syn-bind="visnote"]', root);
    group($$('[data-syn-vis]', root), function (b) {
      var k = b.getAttribute('data-syn-vis');
      if (note) note.textContent = t(D.hub.note[k]);
      $$('.syn-hub-item', root).forEach(function (it) { var bd = $('.sx-badge', it); if (!bd) { bd = el('span', 'sx-badge'); it.appendChild(bd); } bd.textContent = t(D.hub.badge[k]); });
    });
  }

  /* ---------- final CTA with file drop ---------- */
  function Final(root) {
    var art = $('[data-syn-art="final"]', root), drop = $('[data-syn-drop]', root);
    if (art) { var s = S.snapshot(P.get('hpuC'), { w: 600, h: 300, style: 'lines', lineColor: '#C3DAD4', grid: false, fit: 0.78, edgeAlpha: 0.7 }); if (s) art.style.backgroundImage = 'url(' + s.url + ')'; }
    if (!drop) return;
    ['dragenter', 'dragover'].forEach(function (n) { drop.addEventListener(n, function (e) { e.preventDefault(); drop.classList.add('is-drag'); }); });
    drop.addEventListener('dragleave', function () { drop.classList.remove('is-drag'); });
    drop.addEventListener('drop', function (e) {
      e.preventDefault(); drop.classList.remove('is-drag');
      var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0], ttl = $('[data-syn-bind="droptitle"]', root);
      if (ttl) ttl.textContent = f ? fmt(t(D.drop.ready), { f: f.name }) : t(D.drop.going);
      track('syn_cta', { cta: 'signup-drop-file' });
      setTimeout(function () { location.href = drop.href; }, 1100);
    });
  }

  /* ---------- CTA tracking ---------- */
  doc.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-syn-cta]');
    if (a) track('syn_cta', { cta: a.getAttribute('data-syn-cta') });
  }, true);

  function boot() {
    if (doc.documentElement.classList.contains('ab-a')) return;
    var map = { hero: Hero, problem: Problem, how: How, ai: AI, teams: Teams, continuity: Continuity, scenes: Scenes, hub: Hub, final: Final };
    $$('[data-syn]').forEach(function (sec) {
      var f = map[sec.getAttribute('data-syn')]; if (!f || sec.getAttribute('data-syn-ready')) return;
      sec.setAttribute('data-syn-ready', '1');
      if (sec.getAttribute('data-syn') === 'hero') f(sec); else whenNear(sec, function () { f(sec); }, '400px');
    });
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot); else boot();
  G.SYNHOME = { boot: boot };
})(window);
