#!/usr/bin/env python3
"""Build deploy/runner-gh.html: an artifact page that pushes home7/ to GitHub (plogg-synode/synode-web-assets, main) through
Paperclip's GitHub connection, in batches, and shows the final commit SHA. Run from home7/."""
import json, os, glob
files = [('home7/home7.js', 'src/home7.js'), ('home7/README.md', 'README.md'),
         ('home7/src/sections.py', 'src/sections.py'), ('home7/src/styles.css', 'src/styles.css'),
         ('home7/src/home7.js', 'src/home7.js'), ('home7/src/head-home.tpl.html', 'src/head-home.tpl.html'),
         ('home7/src/qa-func.js', 'src/qa-func.js'),
         ('home7/tools/build7.py', 'tools/build7.py'), ('home7/tools/prep_img.py', 'tools/prep_img.py'),
         ('home7/tools/ghx.py', 'tools/ghx.py'), ('home7/tools/svgpath.py', 'tools/svgpath.py'),
         ('home7/tools/copytext.py', 'tools/copytext.py'), ('home7/tools/make_runner.py', 'tools/make_runner.py')]
files += [('home7/img/' + os.path.basename(p), p) for p in sorted(glob.glob('img/*.webp.txt'))]
small, cur, batches = [], [], []
for repo, local in files:
    cur.append([repo, open(local).read()])
    if sum(len(c) for _, c in cur) > 450000: batches.append(cur); cur = []
if cur: batches.append(cur)
for i in range(3):
    batches.append([[f'home7/video/tour.{i}.txt', open(f'video/tour.{i}.txt').read()]])
print('batches:', [(len(b), sum(len(c) for _, c in b)) for b in batches])
data = json.dumps(batches)
html = '''<!doctype html><html><head><meta charset="utf-8"><title>Synode home7 → GitHub</title>
<style>body{font:14px/1.5 Inter,system-ui,sans-serif;margin:24px;color:#12191a}h1{font-size:18px}li{margin:4px 0}.ok{color:#08725f}.err{color:#b42318}code{background:#f1f3ef;padding:2px 6px;border-radius:4px}</style></head>
<body><h1>Pushing Synode homepage v7 assets to GitHub</h1><ol id="log"></ol><p id="sha"></p>
<script>
var B=__DATA__;
function gh(tool,params){return window.cowork.callMcpTool('mcp__Paperclip__paperclipApiRequest',{method:'POST',path:'/tool-connections/dac85752-c514-4dec-915e-fe541d54408f/test-calls',jsonBody:JSON.stringify({agentId:'52be170d-4f93-4123-a4f7-575e259521fe',toolName:tool,parameters:params})});}
function txt(r){try{if(r.structuredContent)return JSON.stringify(r.structuredContent);return (r.content||[]).map(function(c){return c.text||'';}).join('\\n');}catch(e){return String(r);}}
function li(t,c){var e=document.createElement('li');e.textContent=t;if(c)e.className=c;document.getElementById('log').appendChild(e);return e;}
async function run(){
  var last='';
  for(var i=0;i<B.length;i++){
    var fs=B[i],size=fs.reduce(function(a,f){return a+f[1].length;},0),row=li('Batch '+(i+1)+'/'+B.length+': '+fs.length+' files, '+Math.round(size/1024)+' KB…');
    for(var attempt=1;attempt<=3;attempt++){
      try{
        var r=await gh('push_files',{owner:'plogg-synode',repo:'synode-web-assets',branch:'main',message:'home7: Synode homepage B v7 / C v4 ('+(i+1)+'/'+B.length+')',files:fs.map(function(f){return{path:f[0],content:f[1]};})});
        var t=txt(r);var m=t.match(/"sha"\\s*:\\s*\\\\?"([0-9a-f]{40})/)||t.match(/([0-9a-f]{40})/);
        if(r.isError||/"error"|failed with/i.test(t.slice(0,400))&&!m)throw new Error(t.slice(0,300));
        if(m)last=m[1];row.textContent+=' done'+(m?' · '+m[1].slice(0,10):'');row.className='ok';console.log('batch',i+1,'ok',m&&m[1]);break;
      }catch(e){row.textContent+=' attempt '+attempt+' failed: '+String(e&&e.message||e).slice(0,160);row.className='err';console.error('batch',i+1,e);if(attempt===3)return;}
    }
  }
  document.getElementById('sha').innerHTML='Last commit: <code>'+last+'</code> — all '+B.length+' batches pushed.';
  console.log('FINAL_SHA',last);
}
run();
</script></body></html>'''.replace('__DATA__', data.replace('<', '\\u003c'))
os.makedirs('deploy', exist_ok=True)
open('deploy/runner-gh.html', 'w').write(html)
print('runner bytes', len(html))
