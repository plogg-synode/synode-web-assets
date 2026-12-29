# run.py SPEC.json OUTDIR [GEO_DIR] : export needed models with node, render every image in the spec (WebP, transparent)
import json, os, sys, subprocess
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import rend2
spec = json.load(open(sys.argv[1])); out = sys.argv[2]; geo = sys.argv[3] if len(sys.argv) > 3 else '/tmp/sp-geo'
os.makedirs(out, exist_ok=True); os.makedirs(geo, exist_ok=True)
bundle = os.environ.get('SP_BUNDLE', os.path.join(HERE, '..', 'synode-pages.js')); extra = os.path.join(HERE, 'extra.js')
models = sorted({v['model'] for v in spec.values()})
need = [m for m in models if not os.path.exists(os.path.join(geo, m + '.json'))]
if need: subprocess.run(['node', os.path.join(HERE, 'export.js'), bundle, extra, geo] + need, check=True)
only = set(sys.argv[4].split(',')) if len(sys.argv) > 4 else None
for name, v in spec.items():
    if only and name not in only: continue
    o = {k: val for k, val in v.items() if k != 'model'}
    rend2.render(os.path.join(geo, v['model'] + '.json'), os.path.join(out, name + '.webp'), **o)
    print('rendered', name, os.path.getsize(os.path.join(out, name + '.webp')))
