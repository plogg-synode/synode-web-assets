// node export.js BUNDLE EXTRA OUTDIR name1 name2 ...  -> OUTDIR/<name>.json (parts, geos, materials, bounds)
const fs = require('fs'), path = require('path');
const [bundle, extra, outdir, ...names] = process.argv.slice(2);
const noop = () => {};
const el = () => ({ style: {}, getContext: () => null, appendChild: noop, setAttribute: noop, classList: { add: noop, remove: noop, toggle: noop }, addEventListener: noop });
global.window = global;
global.document = { readyState: 'complete', currentScript: null, cookie: '', title: '', querySelector: () => null, querySelectorAll: () => [], getElementById: () => null,
  addEventListener: noop, createElement: el, documentElement: { getAttribute: () => '', classList: { add: noop } }, body: el() };
global.location = { pathname: '/', href: 'https://example.com/' };
global.matchMedia = () => ({ matches: false, addEventListener: noop });
global.requestAnimationFrame = (f) => setTimeout(f, 16);
if (process.env.SP_VEH_DIR) { const d = process.env.SP_VEH_DIR; global.SYN_VEH_B64 = fs.readdirSync(d).filter(f => /^veh-hi-[0-3]\.txt$/.test(f)).sort().map(f => fs.readFileSync(path.join(d, f), 'utf8').trim()); }
eval(fs.readFileSync(bundle, 'utf8'));
eval(fs.readFileSync(extra, 'utf8'));
const MAT = window.SYN3D.MAT;
function dump(m, name) {
  const out = { name: m.name, mats: {}, parts: [] };
  m.parts.forEach(p => {
    const P = { id: p.id, label: p.label, ex: Array.from(p.ex), anchor: Array.from(p.anchor || p.center), balloon: p.balloon !== false, geos: [] };
    for (const k in p.geos) { const g = p.geos[k]; out.mats[k] = MAT[k]; P.geos.push({ m: k, p: Array.from(g.p, v => +v.toFixed(5)), n: Array.from(g.n, v => +v.toFixed(3)), i: Array.from(g.i), e: Array.from(g.e, v => +v.toFixed(5)) }); }
    out.parts.push(P);
  });
  fs.writeFileSync(path.join(outdir, name + '.json'), JSON.stringify(out));
  console.log('exported', name, m.parts.length);
}
(async () => {
  fs.mkdirSync(outdir, { recursive: true });
  for (const n of names) {
    let m = window.SYNP2 && window.SYNP2.get(n);
    if (!m) m = await window.SYNP.load(n);
    if (!m) { console.error('missing model', n); process.exitCode = 1; continue; }
    dump(m, n);
  }
})();
