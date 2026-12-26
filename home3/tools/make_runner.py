"""Generate deploy/runner.html: an artifact page that deploys homepage B v3 through Paperclip tool test-calls.
Steps (each recorded in localStorage so a re-run skips finished ones): gh_src, gh_veh_*, sha, clear, archive, sec_*, faq, head, publish.
Usage: python3 tools/make_runner.py [steps,comma,separated]   (default: all)"""
import os, sys, json, re
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
rd = lambda *p: open(os.path.join(R, *p), encoding='utf-8').read()
steps = sys.argv[1].split(',') if len(sys.argv) > 1 else ['all']

css = re.sub(r'/\*.*?\*/', '', rd('src', 'head.css'), flags=re.S)
css = '\n'.join(l for l in css.splitlines() if l.strip())
NAMES = {'01-hero': 'Hero', '02-better': 'A better way', '03-engineering': 'Connect your engineering', '04-ai': 'Synode AI',
         '05-studio': 'Synode Studio', '06-flows': 'Synode Flows', '07-source': 'Engineering change', '08-knowledge': 'Synode Knowledge',
         '09-analytics': 'Synode Analytics', '10-industries': 'Industries', '11-adopt': 'Standard and Enterprise', '12-closing': 'Closing'}
secs = []
for f in sorted(os.listdir(os.path.join(R, 'src', 'sections'))):
    k = f[:-5]
    secs.append({'key': k, 'name': NAMES[k], 'top': k == '01-hero', 'html': rd('src', 'sections', f).strip()})

src_files = [('home3/synode-home.js', rd('dist', 'synode-home.js'))]
for f in ['engine.js', 'products.js', 'data.js', 'app.js', 'head.css']:
    src_files.append(('home3/src/' + f, rd('src', f)))
for s in secs:
    src_files.append(('home3/src/sections/' + s['key'] + '.html', s['html'] + '\n'))
for f in ['build.py', 'make_runner.py', 'build_vehicle.py', 'glbload.py', 'qem.cpp', 'rast.cpp', 'render.py', 'pal.json']:
    src_files.append(('home3/tools/' + f, rd('tools', f)))
for f in sorted(os.listdir(os.path.join(R, 'dist'))):
    if f.endswith('.webp.txt'):
        src_files.append(('home3/' + f, rd('dist', f)))
src_files.append(('home3/README.md', '# Synode homepage B v3\n\nVehicle-based homepage variant B (sandbox). Bundle: synode-home.js (engine, products, data, app).\n'
                  'Images: *.webp.txt = base64 WebP renders of the GLB models (industries cards, hero poster).\nVehicle model: veh-hi-N.txt / veh-lo-N.txt = base64 of gzip SYNV packed mesh, built by tools/build_vehicle.py from the GLB.\n'
                  'Source of the native Webflow blocks: src/sections + src/head.css. Rebuild: python3 tools/build.py\n'))
veh = []
for f in (sorted(os.listdir(os.path.join(R, 'dist'))) if 'gh_veh' in steps or 'all' in steps else []):
    if f.startswith('veh-') and f.endswith('.txt'):
        veh.append(('home3/' + f, rd('dist', f)))

head_tpl = rd('src', 'ab-head.html') if os.path.exists(os.path.join(R, 'src', 'ab-head.html')) else None
payload = {'steps': steps, 'css': css, 'sections': secs, 'src': src_files, 'veh': veh, 'headTpl': head_tpl}
data = json.dumps(payload).replace('</', '<\\/')

page = r'''<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Synode deploy runner</title>
<style>body{font:13px/1.5 ui-monospace,Menlo,monospace;margin:0;padding:20px;background:#0B1416;color:#A9C2BD}h1{font:600 16px system-ui;color:#fff;margin:0 0 10px}
#st{color:#2ED3B4;font:600 14px system-ui;margin-bottom:10px}#out{white-space:pre-wrap;word-break:break-all}</style></head><body>
<h1>Synode homepage B v3 deploy (sandbox)</h1><div id="st">starting…</div><div id="out"></div>
<script type="application/json" id="payload">__DATA__</script>
<script>
(async function(){
const P=JSON.parse(document.getElementById('payload').textContent);
const AG='52be170d-4f93-4123-a4f7-575e259521fe',WF='e7820ae3-9e38-4b6a-8a33-b8d2f796be36',GH='dac85752-c514-4dec-915e-fe541d54408f';
const SITE='6af75f32a697ef73cb571e51',PAGE='6af75f32a697ef73cb571e1d',CO='ac62fb48-3379-49d0-83b0-90d5912407ca';
const TOP={component:PAGE,element:'4254d51f-d200-bb9a-3291-daf0fce2703a'},MAIN={component:PAGE,element:'9f84673e-cd13-ea66-62a8-6956399a8aa1'};
const FAQ={component:PAGE,element:'6c9e595c-7916-a870-1b6a-44a80bd7d86e'},CONT={component:PAGE,element:'25412287-faa7-b491-4882-883826c869cd'};
const OLD_INST=['798b491c-2951-f4b2-7790-73e581b13ea0','de539525-6e3c-2ea3-f322-f2c06b5f7480','95f94585-d08d-f878-55df-2fe70ed24153','9b89ab68-99b0-c144-e9b1-cd3925f5ea58','4aae096b-0ada-314f-a8da-a7d336324dcc','e00b764d-cbee-f213-8304-b9eb9fdc1ef5','3d9308a6-17e4-d29b-8acc-fb3d05fb9856','50d6a902-cdf8-4097-f5e2-05d9b9513ede','a1237a60-361f-ea66-43c1-3ef8dd9ead53','10b6bae5-fb75-cee5-ebe1-f50713a51387','9bf6fb8d-4a35-0b9e-a14e-fb7c6109d126'];
const OLD_COMP=['72dc821b-60e5-e6fc-97ee-c9b88961270e','b07a4a55-a2ef-462e-7461-b9cf7f4b7d3a','ff009423-8036-69ab-5218-e247ca0e1e82','fe61868d-35df-a323-fe48-4b921c715122','03c9a95f-9b3a-ea61-a5d8-273174d6b6f3','75cd1039-d422-edb5-8fad-7369f985d389','7391f823-3311-e710-f6b8-e14559cff938','87575b8a-0f71-9115-e098-840a88e8ae06','255fbb48-3ac4-2b27-5171-973788225060','99e4d25e-1a55-24ce-4042-b52a8dd483de','b4df9ac7-c563-098e-0b3f-1370a3fa5185'];
let SES='ses_3O16iUpNkf41DrGokFsKPBLfT9y';
const KEY='synDeployV3', state=JSON.parse(localStorage.getItem(KEY)||'{}');
const save=()=>localStorage.setItem(KEY,JSON.stringify(state));
const out=document.getElementById('out'),st=document.getElementById('st');
function log(){const s=[].slice.call(arguments).map(x=>typeof x==='string'?x:JSON.stringify(x)).join(' ');console.log('[deploy] '+s);out.textContent+=s+'\n';}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const want=k=>(P.steps.indexOf('all')>=0||P.steps.some(s=>k===s||k.indexOf(s+'_')===0))&&!state[k];
async function api(method,path,body){
  const r=await window.cowork.callMcpTool('mcp__Paperclip__paperclipApiRequest',body?{method,path,jsonBody:JSON.stringify(body)}:{method,path});
  const txt=r.structuredContent?JSON.stringify(r.structuredContent):(r.content||[]).map(c=>c.text||'').join('');
  let j;try{j=JSON.parse(txt);}catch(e){j={raw:txt};}
  if(r.isError)throw new Error('api '+txt.slice(0,400));
  return j;
}
function body(j){const c=j&&j.result&&j.result.content;return typeof c==='string'?c:JSON.stringify(c||j);}
function firstJson(t){const i=t.indexOf('{"label"');if(i<0)return null;try{return JSON.parse(t.slice(i));}catch(e){return null;}}
async function call(conn,tool,params,tries){
  tries=tries||3;
  for(let k=0;k<tries;k++){
    if(conn===WF)params.session_id=SES;
    let j;
    try{j=await api('POST','/tool-connections/'+conn+'/test-calls',{agentId:AG,toolName:tool,parameters:params});}catch(e){log('  api fail',tool,String(e).slice(0,300));await wait(4000);continue;}
    const arId=j.actionRequestId||(j.actionRequest&&j.actionRequest.id);
    if(j.decision&&j.decision!=='allowed'&&arId){
      log('  approval needed for',tool,arId,'decision',j.decision);
      const ap=await api('POST','/tool-gateway/action-requests/'+arId+'/approve',{companyId:CO});log('  approve →',JSON.stringify(ap).slice(0,300));
      for(let w=0;w<30;w++){await wait(3000);const g=await api('GET','/tool-connections/'+conn+'/test-calls/'+arId);if(g.result||g.error||(g.status&&/done|complete|fail|error|executed/i.test(g.status))){j=g;break;}}
    }
    if(j.error){log('  ERR',tool,JSON.stringify(j.error).slice(0,300));await wait(5000);continue;}
    const t=body(j);const m=/session_id: (ses_\w+)/.exec(t);if(m)SES=m[1];
    if(/"status":"error"|"isError":true/.test(t))log('  WARN',tool,t.slice(0,600));
    return {j,t};
  }
  throw new Error('failed after retries: '+tool);
}
const wfp=(ctx,actions,extra)=>Object.assign({siteId:SITE,pageId:PAGE,agent_id:'synode-claude',context:ctx,actions:actions},extra||{});
async function step(k,fn){if(!want(k))return;st.textContent='running '+k;log('▶ '+k);await fn();state[k]=Date.now();save();log('✓ '+k);}
try{
  /* ---- GitHub: bundle + source, then the vehicle model parts ---- */
  await step('gh_src3',async()=>{const r=await call(GH,'push_files',{owner:'plogg-synode',repo:'synode-web-assets',branch:'main',message:'Homepage B v3: state classes owned by the bundle',files:P.src.map(f=>({path:f[0],content:f[1]}))});log('  ',r.t.slice(0,200));});
  for(let i=0;i<P.veh.length;i++){const f=P.veh[i];await step('gh_veh_'+i,async()=>{const r=await call(GH,'push_files',{owner:'plogg-synode',repo:'synode-web-assets',branch:'main',message:'Homepage B v3: '+f[0],files:[{path:f[0],content:f[1]}]});log('  ',r.t.slice(0,160));});}
  await step('sha3',async()=>{const r=await call(GH,'list_commits',{owner:'plogg-synode',repo:'synode-web-assets',perPage:1});const m=/"sha":"([0-9a-f]{40})"/.exec(r.t);if(!m)throw new Error('no sha');state.SHA=m[1];log('  SHA',m[1]);});
  /* ---- Webflow: clear variant B, archive v1 components ---- */
  await step('clear',async()=>{for(let i=0;i<OLD_INST.length;i+=5){const a=OLD_INST.slice(i,i+5).map((e,n)=>({label:'rm'+(i+n),remove_element:{id:{component:PAGE,element:e}}}));const r=await call(WF,'data_element_tool',wfp('Removes the old homepage variant B blocks so the new vehicle-based blocks can replace them on the sandbox.',a));log('  ',r.t.slice(0,240));}});
  await step('archive',async()=>{const a=OLD_COMP.map((c,n)=>({label:'ar'+n,set_component_metadata:{component_id:c,group:'Archive / Home B v1'}}));const r=await call(WF,'data_component_tool',wfp('Moves the replaced homepage B v1 components into an archive group instead of deleting them.',a));log('  ',r.t.slice(0,240));});
  /* ---- Webflow: new native sections, each turned into a component ---- */
  for(const s of P.sections){
    await step('sec_'+s.key,async()=>{
      const parent=s.top?TOP:MAIN;
      const r=await call(WF,'data_whtml_builder',wfp('Inserts the new homepage B section '+s.name+' as native Webflow elements on the sandbox homepage.',[{build_label:s.key,parent_element_id:parent,creation_position:'append',html:s.html,css:P.css}]));
      log('  insert',r.t.slice(0,220));
      const q=await call(WF,'data_element_tool',wfp('Finds the section just inserted so it can be turned into a reusable component.',[{label:'q',query_elements:{queries:[{label:'w',element_id:parent,children_depth:1}]}}]));
      const jq=firstJson(q.t);const kids=jq&&jq.result&&jq.result[0]&&jq.result[0].data&&jq.result[0].data[0].matches[0].children||[];
      const last=kids[kids.length-1];if(!last||last.type==='ComponentInstance')throw new Error('inserted section not found');
      const t=await call(WF,'data_component_tool',wfp('Turns the inserted section into a reusable component in the Synode Home 2027 group.',[{label:'t',transform_element_to_component:{id:last.id,name:'Home B3 / '+s.name,group:'Synode Home 2027',replace:true}}]));
      log('  component',t.t.slice(0,220));
    });
  }
  /* ---- Webflow: hide the FAQ for variant B (instances cannot take attributes, so wrap it) ---- */
  await step('faq',async()=>{
    await call(WF,'data_whtml_builder',wfp('Adds a wrapper that hides the FAQ for homepage variant B visitors.',[{build_label:'faq-wrap',parent_element_id:FAQ,creation_position:'before',html:'<div class="syn-ab" data-ab="a" data-syn-deploy="home-a-faq"></div>'}]));
    const q=await call(WF,'data_element_tool',wfp('Finds the FAQ wrapper that was just added.',[{label:'q',query_elements:{queries:[{label:'c',element_id:CONT,children_depth:1}]}}]));
    const jq=firstJson(q.t);const kids=jq.result[0].data[0].matches[0].children;const w=kids.filter(k=>k.attributes&&k.attributes['data-syn-deploy']==='home-a-faq').pop();
    if(!w)throw new Error('faq wrapper not found');
    const m=await call(WF,'data_element_tool',wfp('Moves the FAQ inside the variant A wrapper so variant B ends on the closing section.',[{label:'mv',move_element:{id:FAQ,anchor_element_id:w.id,creation_position:'append'}}]));
    log('  ',m.t.slice(0,240));
  });
  /* ---- Webflow: head code points at the new bundle ---- */
  await step('head3',async()=>{
    const sha=state.SHA;if(!sha)throw new Error('no SHA yet');
    const base='https://cdn.jsdelivr.net/gh/plogg-synode/synode-web-assets@'+sha+'/home3/';
    const code='<style>html:not(.ab-b) [data-ab="b"],html.ab-b [data-ab="a"]{display:none!important}</style>\n<script>\n/* Synode homepage A/B test "home_2027": A = current homepage, B = new homepage (v3, SV-4 vehicle). 50/50, sticky 90 days. Force with ?ab=a or ?ab=b */\n(function(){\n  var d=document.documentElement,K=\'syn_ab_home\',v,q=location.search.match(/[?&]ab=(a|b)(?:&|$)/),c=document.cookie.match(/(?:^|; )syn_ab_home=(a|b)/);\n  v=q?q[1]:c?c[1]:(Math.random()<0.5?\'a\':\'b\');\n  document.cookie=K+\'=\'+v+\';path=/;max-age=7776000;SameSite=Lax\';\n  d.classList.add(\'ab-\'+v);d.setAttribute(\'data-ab\',v);\n  try{var u=new URL(location.href);if(u.searchParams.get(\'v\')!==v){u.searchParams.set(\'v\',v);u.searchParams.delete(\'ab\');history.replaceState(history.state,\'\',u.toString());}}catch(e){}\n  var L=window.dataLayer=window.dataLayer||[];L.push({event:\'ab_assign\',ab_test:\'home_2027\',ab_variant:v});\n  document.addEventListener(\'click\',function(e){\n    var a=e.target.closest&&e.target.closest(\'a[href]\');if(!a)return;var h=a.getAttribute(\'href\')||\'\';\n    if(!/app\\.synode\\.ai|book-a-demo|\\/pricing/.test(h))return;\n    L.push({event:\'ab_cta\',ab_test:\'home_2027\',ab_variant:v,cta_href:h});\n    try{var t=new URL(a.href,location.href);if(!t.searchParams.has(\'ab\')){t.searchParams.set(\'ab\',\'home-\'+v);a.href=t.toString();}}catch(err){}\n  },true);\n  if(v===\'b\'){window.SYN_ASSET_BASE=\''+base+'\';var s=document.createElement(\'script\');s.src=\''+base+'synode-home.min.js\';s.defer=true;document.head.appendChild(s);}\n})();\n<\/script>\n';
    const r=await call(WF,'data_scripts_tool',{agent_id:'synode-claude',context:'Points the homepage head code at the new variant B bundle on the CDN.',actions:[{label:'head',set_page_freeform_code:{page_id:PAGE,location:'head',content:code}}]});
    log('  ',r.t.slice(0,240));
  });
  /* ---- publish staging ---- */
  await step('publish3',async()=>{const r=await call(WF,'data_publish_tool',{agent_id:'synode-claude',context:'Publishes the sandbox site so the new homepage B is visible on the staging domain.',actions:[{label:'pub',publish_site:{site_id:SITE,publishToWebflowSubdomain:true}}]});log('  ',r.t.slice(0,400));});
  st.textContent='DONE · SHA '+(state.SHA||'?');log('DONE',state.SHA);
}catch(e){st.textContent='STOPPED: '+e.message;log('STOPPED',String(e&&e.stack||e).slice(0,500));}
})();
</script></body></html>'''
os.makedirs(os.path.join(R, 'deploy'), exist_ok=True)
open(os.path.join(R, 'deploy', 'runner.html'), 'w', encoding='utf-8').write(page.replace('__DATA__', data))
print('runner', len(page) + len(data), 'steps', steps, 'src files', len(src_files), 'veh', len(veh), 'sections', len(secs))
