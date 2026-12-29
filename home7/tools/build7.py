#!/usr/bin/env python3
"""Build Synode homepage B v7 / C v4: Webflow payloads (per-section HTML + CSS for new classes only), previews and QA viewers.
Run from home7/:  python3 -I tools/build7.py"""
import re, json, os, sys, base64
sys.path.insert(0, 'src')
import sections as S

CSS = open('src/styles.css').read()
CSS = re.sub(r'/\*.*?\*/', '', CSS, flags=re.S)

def parse(css):
    rules = []  # (media, selector, body)
    i = 0
    while i < len(css):
        m = re.compile(r'\s*@media([^{]+)\{').match(css, i)
        if m:
            depth, j = 1, m.end()
            while depth:
                if css[j] == '{': depth += 1
                elif css[j] == '}': depth -= 1
                j += 1
            for _, sel, body in parse(css[m.end():j - 1]):
                rules.append(('@media' + m.group(1).strip(), sel, body))
            i = j; continue
        m = re.compile(r'\s*([^{}]+)\{([^}]*)\}').match(css, i)
        if not m: break
        rules.append(('', m.group(1).strip(), m.group(2).strip()))
        i = m.end()
    return rules

RULES = parse(CSS)
def cls_of(sel): return re.match(r'\.([a-z0-9-]+)', sel).group(1)
BYCLS = {}
for med, sel, body in RULES:
    BYCLS.setdefault(cls_of(sel), []).append((med, sel, body))

def css_for(classes):
    out, media = [], {}
    for c in classes:
        for med, sel, body in BYCLS.get(c, []):
            if med: media.setdefault(med, []).append(f'{sel}{{{body}}}')
            else: out.append(f'{sel}{{{body}}}')
    order = ['@media screen and (max-width:991px)', '@media screen and (max-width:767px)', '@media screen and (max-width:479px)']
    for med in order:
        if med in media: out.append(f'{med}{{{"".join(media[med])}}}')
    return '\n'.join(out)

def classes_in(html):
    seen = []
    for m in re.finditer(r'class="([^"]+)"', html):
        for c in m.group(1).split():
            if c not in seen: seen.append(c)
    return seen

B, C = S.page_b(), S.page_c()
# sanity: one class per element, every class has CSS
for name, page in (('B', B), ('C', C)):
    for key, html in page:
        for m in re.finditer(r'class="([^"]+)"', html):
            if len(m.group(1).split()) > 1: raise SystemExit(f'{name}/{key}: multiple classes {m.group(1)}')
        for c in classes_in(html):
            if c not in BYCLS: raise SystemExit(f'{name}/{key}: no CSS for .{c}')
used = set(c for p in (B, C) for _, h in p for c in classes_in(h))
unused = sorted(set(BYCLS) - used)
if unused: print('unused classes:', unused)

# ---- Webflow payloads: insertion order B then C; CSS only for classes not created earlier on that site ----
os.makedirs('deploy/v7', exist_ok=True)
created, manifest = set(), []
for v, page in (('b', B), ('c', C)):
    for n, (key, html) in enumerate(page):
        new = [c for c in classes_in(html) if c not in created]
        created.update(new)
        p = {'variant': v, 'key': key, 'name': f"Home {'B7' if v == 'b' else 'C4'} / {key.capitalize()}", 'html': html, 'css': css_for(new), 'new_classes': new}
        fn = f'deploy/v7/{v}-{n:02d}-{key}.json'
        json.dump(p, open(fn, 'w'), ensure_ascii=False, indent=0)
        manifest.append({'file': fn, 'name': p['name'], 'html_len': len(html), 'css_len': len(p['css'])})
json.dump(manifest, open('deploy/v7/manifest.json', 'w'), indent=1)
print('payloads:', len(manifest), 'max html', max(m['html_len'] for m in manifest), 'max css', max(m['css_len'] for m in manifest))

# ---- head code ----
open('deploy/v7/head-home.tpl.html', 'w').write(open('src/head-home.tpl.html').read())

# ---- previews ----
IMG = {}
for f in os.listdir('img'):
    if f.endswith('.webp'):
        IMG[f[:-5]] = 'data:image/webp;base64,' + base64.b64encode(open('img/' + f, 'rb').read()).decode()
logo = 'data:image/png;base64,' + base64.b64encode(open('assets/synode-logo.png', 'rb').read()).decode()
head = open('src/head-home.tpl.html').read()
head_style = re.search(r'<style>(.*?)</style>', head, re.S).group(1)
# Webflow base emulation (normalize + webflow.css defaults that could leak) + mock of the live navbar (V2: fixed, transparent, teal banner, white pill)
BASE = '''*,*::before,*::after{box-sizing:border-box}html{-webkit-text-size-adjust:100%}body{margin:0;font-family:Arial,sans-serif;font-size:14px;line-height:20px;color:#333;background:#fff}
h1{font-size:38px;line-height:44px;margin:20px 0 10px}h2{font-size:32px;line-height:36px;margin:20px 0 10px}h3{font-size:24px;line-height:30px;margin:20px 0 10px}p{margin:0 0 10px}
label{display:block;margin-bottom:5px;font-weight:bold}.w-input,.w-select{display:block;width:100%;height:38px;padding:8px 12px;margin-bottom:10px;font-size:14px;line-height:1.42857;color:#333;border:1px solid #ccc}
.w-button{display:inline-block;padding:9px 15px;background-color:#3898EC;color:white;border:0;line-height:inherit;text-decoration:none;cursor:pointer;border-radius:0}
.navbar{position:fixed;left:0;right:0;top:0;z-index:999;background:transparent}
.nb-banner{padding:8px;background:#9edbdd;text-align:center;font:500 11px/1.2 Inter,Arial,sans-serif;color:#12191a}
.nb-nav{padding:10px 3%}.nb-pill{max-width:1300px;margin:0 auto;min-height:85px;background:#fff;border-radius:20px;display:flex;align-items:center;justify-content:space-between;padding:0 28px;font:500 15px Inter,Arial,sans-serif;color:#222}
.nb-links{display:flex;gap:28px}.nb-right{display:flex;gap:18px;align-items:center}.nb-get{background:#61a6b2;color:#fff;padding:12px 18px;border-radius:8px}
.nb-logo{width:120px;height:31px;background:url(LOGO) left center/contain no-repeat}
@media (max-width:991px){.nb-nav{height:85px;padding:0 3%;display:flex;align-items:center}.nb-pill{min-height:0;height:68px;border-radius:10px;width:100%;padding:0 16px}.nb-links,.nb-login{display:none}}
.syn-a-stub{padding:60px 0;background:#eee;text-align:center;font:14px Inter,sans-serif;color:#777}'''.replace('LOGO', logo)
NAV = ('<div class="navbar dark div-block-217"><div class="nb-banner">Coming Soon: Synode AI Studio — create interactive product experiences from CAD, '
       'faster than traditional production.</div><div class="nb-nav"><div class="nb-pill"><div class="nb-logo"></div>'
       '<div class="nb-links"><span>Product</span><span>Solutions</span><span>Industries</span><span>Resources</span><span>Pricing</span></div>'
       '<div class="nb-right"><span class="nb-login">Login</span><span class="nb-get">Get Started</span></div></div></div></div>')
JS = open('src/home7.js').read()
os.makedirs('_test', exist_ok=True)

def preview(v, page, fn):
    body = ''.join(h for _, h in page)
    # mimic Webflow: inputs get w-input, submit gets w-button
    body = body.replace('class="h7-in"', 'class="h7-in w-input"').replace('class="h7-submit"', 'class="h7-submit w-button"')
    html = (f'<!doctype html><html lang="en" class="ab-{v}" data-ab="{v}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            f'<title>Preview {v.upper()}</title><style>{BASE}</style><style>{CSS}</style><style>{head_style}</style></head><body>'
            f'<div class="container-354">{NAV}<div data-ab="{v}">{body}</div></div><div class="syn-a-stub">Site footer</div>'
            f'<script>window.H7_LOCAL={json.dumps(IMG)};</script><script>{JS}</script>'
            '<script>(function(){var d=document.documentElement;function nav(){var n=document.querySelector(".navbar.dark");'
            'if(n)d.style.setProperty("--syn-nav-h",Math.round(n.getBoundingClientRect().height)+"px")}nav();addEventListener("resize",nav);'
            'var h=location.hash.slice(1);if(h){setTimeout(function(){var e=document.querySelector(\'[data-h7-sec="\'+h+\'"]\');if(e)window.scrollTo(0,e.offsetTop-(h==="hero"?0:0));},60)}})();</script>'
            '</body></html>')
    open(fn, 'w').write(html)

preview('b', B, '_test/page-b.html')
preview('c', C, '_test/page-c.html')
QA = open('src/qa-func.js').read()
for v in ('b', 'c'):
    t = open(f'_test/page-{v}.html').read().replace('</body></html>', f'<script>{QA}</script></body></html>')
    open(f'_test/qa-{v}.html', 'w').write(t)

# viewers: a 1440px (desktop) or 390px (phone) iframe scaled into the panel, scrolled to a section
def viewer(fn, page, w, sec, h=900):
    html = (f'<!doctype html><html><head><meta charset="utf-8"><style>html,body{{margin:0;background:#888;overflow:hidden}}'
            f'#f{{width:{w}px;height:{h}px;border:0;transform-origin:0 0;background:#fff}}</style></head><body>'
            f'<iframe id="f" src="{page}#{sec}"></iframe><script>function fit(){{var s=Math.min(1,innerWidth/{w});var f=document.getElementById("f");'
            f'f.style.transform="scale("+s+")";f.style.height=Math.round(innerHeight/s)+"px"}}fit();addEventListener("resize",fit);</script></body></html>')
    open(fn, 'w').write(html)
for v, page in (('b', B), ('c', C)):
    for i, (key, _) in enumerate(page):
        viewer(f'_test/v-{v}d{i}.html', f'page-{v}.html', 1440, key)
        viewer(f'_test/v-{v}m{i}.html', f'page-{v}.html', 390, key, 844)
print('previews ok')
