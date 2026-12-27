"""Build: dist/synode-home.js (bundle), dist/veh-{hi,lo}-N.txt (base64 gzip model parts), dist/preview.html (artifact, model inline)."""
import os,base64,json,re
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S=lambda *p: os.path.join(R,'src',*p)
rd=lambda p: open(p,encoding='utf-8').read()
bundle='/* Synode homepage bundle v5 (UT-4 utility vehicle, EN-450 engine layer) */\n'+'\n'.join(rd(S(f)) for f in ['engine.js','products.js','data.js','app.js'])
open(os.path.join(R,'dist','synode-home.js'),'w',encoding='utf-8').write(bundle)
secs=sorted(f for f in os.listdir(S('sections')) if f.endswith('.html'))
body='\n'.join(rd(S('sections',f)).strip() for f in secs)
# model parts for hosting (<= 420 KB each)
counts={}
for tier in ('hi','lo'):
    b=base64.b64encode(open(os.path.join(R,'assets',f'vehicle-{tier}.bin.gz'),'rb').read()).decode()
    n=-(-len(b)//420000); counts[tier]=n; step=-(-len(b)//n)
    for i in range(n): open(os.path.join(R,'dist',f'veh-{tier}-{i}.txt'),'w').write(b[i*step:(i+1)*step])
imgs=sorted(f for f in os.listdir(os.path.join(R,'assets','img')) if f.endswith('.webp'))
for f in imgs: open(os.path.join(R,'dist',f+'.txt'),'w').write(base64.b64encode(open(os.path.join(R,'assets','img',f),'rb').read()).decode())
xcounts={'images':len(imgs)}
assert f"VEH_FILES = {{ hi: {counts['hi']}, lo: {counts['lo']} }}" in bundle, ('update VEH_FILES in products.js to', counts)
hi=base64.b64encode(open(os.path.join(R,'assets','vehicle-hi.bin.gz'),'rb').read()).decode()
meta=json.dumps({"name":"Synode Webflow Apply V7b","schemaVersion":1,"description":"Synode homepage B preview: v5, UT-4 utility vehicle with engine layer (sandbox).","mcpTools":[],"mcpServerNames":[]},indent=2)
reset='*,*:before,*:after{box-sizing:border-box}a{color:#3898ec}p{margin-top:0;margin-bottom:10px}h1,h2,h3{margin-top:20px;margin-bottom:10px}ul,ol{margin-top:0;margin-bottom:10px;padding-left:40px}img{max-width:100%;vertical-align:middle}\nbody{margin:0;font-family:"Inter Tight",Inter,system-ui,-apple-system,"Segoe UI",sans-serif;-webkit-font-smoothing:antialiased}\n.mock-nav{position:fixed;left:0;right:0;top:0;z-index:50;display:flex;align-items:center;gap:26px;height:72px;padding:0 32px;background:rgba(255,255,255,.92);backdrop-filter:blur(8px);border-bottom:1px solid #eef1f0;font-size:15px;color:#222}\n.mock-nav b{font-size:22px;letter-spacing:-.02em;margin-right:18px}.mock-nav i{font-style:normal;font-size:11px;background:#2ed3b4;color:#04231e;border-radius:99px;padding:2px 7px}\n.mock-nav em{margin-left:auto;font-style:normal}.mock-nav a{background:#111;color:#fff;border-radius:8px;padding:10px 16px}\n.mock-foot{display:flex;gap:28px;padding:48px 32px;background:#0B1416;color:#A9C2BD;font-size:14px}.mock-foot b{color:#fff;margin-right:40px}\n@media (max-width:767px){.mock-nav span,.mock-nav em{display:none}.mock-nav a{margin-left:auto}}'
nav='<div class="mock-nav"><b>synode</b><span>Product</span><span>Solutions</span><span>Enterprise <i>New</i></span><span>Pricing</span><span>Resources</span><span>Demo</span><em>Login</em><a>Get Started</a></div>'
html=('<!doctype html><script type="application/json" id="cowork-artifact-meta">\n'+meta+'\n</script>\n'
 '<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Synode homepage B preview</title>'
 '<style>'+reset+'</style><style>'+rd(S('head.css'))+'</style></head><body>'+nav+
 '<div class="syn-ab" data-ab="b">'+body+'</div><footer class="mock-foot"><b>synode</b><span>Product</span><span>Solutions</span><span>Company</span><span>Resources</span></footer>'
 '<script>window.SYN_VEH_B64="'+hi+'";window.SYN_IMG='+json.dumps({f:'data:image/webp;base64,'+base64.b64encode(open(os.path.join(R,'assets','img',f),'rb').read()).decode() for f in imgs})+';</script><script>\n'+bundle+'\n</script></body></html>')
open(os.path.join(R,'dist','preview.html'),'w',encoding='utf-8').write(html)
print('bundle',len(bundle),'preview',len(html),'parts',counts,xcounts)

# QA variants: hide sections, zoom out, trigger states (artifact screenshots only show the first viewport)
import sys
if len(sys.argv)>1 and sys.argv[1]=='qa':
    show=sys.argv[2].split(','); z=sys.argv[3]
    css='[data-sn]{display:none}'+''.join('[data-sn="%s"]{display:block}'%s for s in show)+'.syn-ab{zoom:%s}.mock-nav,.mock-foot{display:none}'%z
    js=("<script>history.scrollRestoration='manual';scrollTo(0,0);setTimeout(function(){scrollTo(0,0);var b=document.querySelector('[data-sn-act=\"change\"]');if(b)b.click();"
        "var c=document.querySelector('[data-sn-app=\"customizer\"]');if(c&&%s){c.click();setTimeout(function(){var a=document.querySelectorAll('[data-sn-ui=\"customizer\"] .sx-seg a');if(a[1])a[1].click();},300);}"
        "document.querySelectorAll('[data-sn]').forEach(function(s){s.scrollIntoView&&0;});},2500);</script>")%('true' if 'cust' in sys.argv[4:] else 'false')
    q=html.replace('</head>','<style>'+css+'</style></head>').replace('</body>',js+'</body>')
    open(os.path.join(R,'dist','preview-qa.html'),'w',encoding='utf-8').write(q); print('qa written',show,z)
