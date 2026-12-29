#!/usr/bin/env python3
"""Preview pages for B v6 / C v3. Writes _test/v6/<v>-page.html (full page) and viewer files that show one section,
desktop (1440 scaled to the panel) or phone (390). Usage: preview_v6.py [b|c] [d|m] [section-index ...]"""
import os, sys, json, base64, glob
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(R, 'tools'))
import build_v6 as B
IMG = '/tmp/v6/img'
local = {os.path.basename(f)[:-5]: 'data:image/webp;base64,' + base64.b64encode(open(f, 'rb').read()).decode() for f in glob.glob(IMG + '/*.webp')}
JS = open(os.path.join(R, 'src6/home6.js')).read()
CSS = open(os.path.join(R, 'src6/h6.css')).read()
NAV = ('<div style="height:72px;border-bottom:1px solid #DCE3E0;background:#fff;display:flex;align-items:center;padding:0 32px;'
       'font:600 18px Inter,sans-serif;color:#0E1A1B">Synode<span style="margin-left:auto;font:500 14px Inter;color:#4A5F5D">Product&nbsp;&nbsp;&nbsp;Solutions&nbsp;&nbsp;&nbsp;Pricing&nbsp;&nbsp;&nbsp;Resources</span></div>')

def page(v, scroll=None):
    secs = ''.join(B.SECS[v][k] for k in B.ORDER[v])
    sc = '' if scroll is None else ('<script>addEventListener("load",function(){var s=document.querySelectorAll("[data-h6-sec]")[%d];'
                                    'setTimeout(function(){scrollTo(0,s.getBoundingClientRect().top+scrollY)},50)})</script>' % scroll)
    return ('<!doctype html><html data-ab="%s"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            '<style>*,*:before,*:after{box-sizing:border-box}body{margin:0;-webkit-font-smoothing:antialiased}%s</style>'
            '<script>window.H6_LOCAL=%s;window.dataLayer=[];</script></head><body>%s%s<script>%s</script>%s</body></html>') % (
        v, CSS, json.dumps(local), NAV, secs, JS.replace('</script', '<\\/script'), sc)

def viewer(v, mode, idx):
    doc = page(v, idx)
    W = 1440 if mode == 'd' else 390
    H = 2400 if mode == "d" else 1480
    sd = json.dumps(doc).replace('</', '<\\/')
    return ('<!doctype html><html><head><meta charset="utf-8"><style>body{margin:0;background:#fff}#w{position:relative;overflow:hidden}'
            'iframe{border:0;transform-origin:0 0;position:absolute;left:0;top:0}</style></head><body><div id="w"><iframe id="f"></iframe></div>'
            '<script>var W=%d,H=%d,f=document.getElementById("f"),w=document.getElementById("w");f.srcdoc=%s;'
            'function fit(){var s=Math.min(1,innerWidth/W);f.style.width=W+"px";f.style.height=H+"px";f.style.transform="scale("+s+")";'
            'w.style.width=(W*s)+"px";w.style.height=(H*s)+"px";if(W<500)w.style.margin="0 auto"}fit();addEventListener("resize",fit)</script></body></html>') % (W, H, sd)

if __name__ == '__main__':
    out = os.path.join(R, '_test/v6'); os.makedirs(out, exist_ok=True)
    for v in 'bc': open(os.path.join(out, f'{v}-page.html'), 'w').write(page(v))
    if len(sys.argv) > 3:
        v, mode = sys.argv[1], sys.argv[2]
        for i in sys.argv[3:]:
            p = os.path.join(out, f'view-{v}{mode}{i}.html'); open(p, 'w').write(viewer(v, mode, int(i))); print(p)
