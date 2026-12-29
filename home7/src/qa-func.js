/* in-page functional QA for B v7 / C v4 (run in preview panel). Stubs HubSpot + video fetches. */
(function(){
  var V=document.documentElement.getAttribute('data-ab'), P=V==='c'?'sc':'syn', FP=V==='c'?'sc':'sn';
  var out=[], posts=[], hsMode='ok';
  function ok(name,cond,info){out.push([!!cond,name,info||'']);}
  var F0=window.fetch;
  window.fetch=function(u,o){var s=String(u);
    if(/hsforms/.test(s)){posts.push(JSON.parse(o.body));
      if(hsMode==='400once'){hsMode='ok';return Promise.resolve(new Response('{"errors":[{"message":"fields.message is not allowed"}]}',{status:400}));}
      return Promise.resolve(new Response('{}',{status:200}));}
    if(/video\/tour\.\d\.txt/.test(s)){var full=btoa('fake-video-bytes-0123456789ab'),i=+s.match(/tour\.(\d)/)[1],n=full.length/3;return Promise.resolve(new Response(full.slice(i*n,(i+1)*n),{status:200}));}
    return F0.apply(this,arguments);};
  var dl=window.dataLayer=window.dataLayer||[];
  function has(ev,pred){return dl.some(function(o){return o&&o.event===ev&&(!pred||pred(o));});}
  function wait(ms){return new Promise(function(r){setTimeout(r,ms);});}
  function render(){var n=out.filter(function(x){return x[0];}).length;
    var box=document.createElement('div');box.style.cssText='position:fixed;z-index:2147483647;left:8px;top:8px;right:8px;max-height:96vh;overflow:auto;background:#fff;border:3px solid '+(n===out.length?'#0a7':'#d22')+';font:13px/1.45 monospace;padding:10px;color:#111';
    box.innerHTML='<b>QA '+V.toUpperCase()+': '+n+'/'+out.length+' passed</b><br>'+out.map(function(x){return (x[0]?'✅ ':'❌ ')+x[1]+(x[2]?' — '+String(x[2]).replace(/</g,'&lt;'):'');}).join('<br>');
    document.body.appendChild(box);}
  async function run(){
    await wait(600);
    var root=document.documentElement, nav=document.querySelector('.navbar.dark'), hero=document.querySelector('[data-h7-sec="hero"]');
    var nh=parseInt(getComputedStyle(root).getPropertyValue('--syn-nav-h'))||0, navB=nav.getBoundingClientRect().bottom;
    ok('nav height measured',nh>100&&Math.abs(nh-nav.offsetHeight)<=1,nh+'px vs '+nav.offsetHeight);
    var h1=hero.querySelector('h1'), k=hero.querySelector('[class^="h7-kicker"]');
    ok('kicker starts below the menu',k.getBoundingClientRect().top>=navB+24,Math.round(k.getBoundingClientRect().top)+' vs menu bottom '+Math.round(navB));
    ok('H1 fully below the menu',h1.getBoundingClientRect().top>navB,'');
    ok('exactly one H1 in variant',document.querySelectorAll('[data-ab="'+V+'"] h1').length===1);
    var ic=[].slice.call(document.querySelectorAll('[data-h7-icon]'));ok('icons injected ('+ic.length+')',ic.length&&ic.every(function(e){return e.querySelector('svg');}));
    var ids={},dup=[];[].slice.call(document.querySelectorAll('[id]')).forEach(function(e){if(ids[e.id])dup.push(e.id);ids[e.id]=1;});ok('unique ids',!dup.length,dup.join(','));
    // images: scroll through page
    for(var y=0;y<document.body.scrollHeight;y+=700){window.scrollTo(0,y);await wait(60);} await wait(400); window.scrollTo(0,0); await wait(200);
    var im=[].slice.call(document.querySelectorAll('[data-h7-img]'));var bad=im.filter(function(e){return !/url\(/.test(e.style.backgroundImage);}).map(function(e){return e.getAttribute('data-h7-img');});
    ok('all '+im.length+' images loaded',!bad.length,bad.join(','));
    var secs=[].slice.call(document.querySelectorAll('[data-h7-sec]')).map(function(s){return s.getAttribute('data-h7-sec');});
    var miss=secs.filter(function(k){return !has(P+'_section_view',function(o){return o.section===k;});});ok('section_view for '+secs.length+' sections',!miss.length,miss.join(','));
    // pins (B)
    var pins=[].slice.call(document.querySelectorAll('[data-h7-pin]'));
    if(V==='b'){ok('3 hero callouts',pins.length===3);pins[1].click();await wait(50);
      ok('callout toggles',pins[1].getAttribute('aria-pressed')==='true'&&pins[0].getAttribute('aria-pressed')==='false');
      ok('callout card updates',/Service guide/.test(document.querySelector('.h7-part-name').textContent));
      ok('callout tracked',has('syn_hero_callout'));}
    // CTA tracking
    var cta=document.querySelector('[data-h7-cta="hero_start"]');cta.addEventListener('click',function(e){e.preventDefault();},{once:true});cta.click();ok('CTA tracked',has(P+'_cta',function(o){return o.cta==='hero_start';}));
    // video
    var vt=document.querySelector('[data-h7-video]');ok('video trigger present',!!vt);
    if(vt){vt.click();await wait(300);var d=document.querySelector('.h7x-dlg');ok('video dialog opens',!!d);ok('video element created',d&&d.querySelector('video'));ok('video_open tracked',has(P+'_video_open'));
      document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));await wait(50);ok('Escape closes dialog',!document.querySelector('.h7x-dlg'));ok('scroll unlocked',!root.classList.contains('h7x-lock'));}
    // form
    var f=document.querySelector('[data-'+(V==='c'?'sc':'sn')+'-form="hubspot"]');ok('form present',!!f);
    var sel=document.getElementById(FP+'-f-interest');ok('select has 6 options',sel&&sel.options.length===6,sel&&sel.options.length);
    ok('placeholders set',document.getElementById(FP+'-f-email').getAttribute('placeholder').indexOf('@')>0);
    f.querySelector('[type=submit]').click();await wait(80);
    ok('empty submit blocked',posts.length===0&&document.getElementById(FP+'-f-name').getAttribute('aria-invalid')==='true');
    ok('error message shown',/highlighted|email/.test((f.querySelector('.h7x-err')||{}).textContent||''));
    document.getElementById(FP+'-f-name').value='Jean Gaulin Tester';document.getElementById(FP+'-f-email').value='bad';document.getElementById(FP+'-f-company').value='Test Co';
    f.querySelector('[type=submit]').click();await wait(80);ok('bad email blocked',posts.length===0&&/email/.test(f.querySelector('.h7x-err').textContent));
    document.getElementById(FP+'-f-email').value='qa@example.com';sel.value='Training';hsMode='400once';
    f.querySelector('[type=submit]').click();await wait(400);
    ok('HubSpot called (retry after 400)',posts.length===2,posts.length+' posts');
    var last=posts[posts.length-1]||{fields:[]},fv={};last.fields.forEach(function(x){fv[x.name]=x.value;});
    ok('fields sent',fv.email==='qa@example.com'&&fv.firstname==='Jean'&&fv.lastname==='Gaulin Tester'&&fv.company==='Test Co',JSON.stringify(fv));
    ok('rejected field dropped on retry',!('message' in fv));
    var first=posts[0]||{fields:[]};ok('first post had workflow in message',first.fields.some(function(x){return x.name==='message'&&/First workflow: Training/.test(x.value);}));
    ok('form hidden after success',f.style.display==='none');
    var cal=document.querySelector('.h7x-cal');ok('calendar iframe prefilled',cal&&/email=qa%40example\.com/.test(cal.src)&&/firstname=Jean/.test(cal.src));
    ok('form_success tracked',has(P+'_form_success',function(o){return o.interest==='Training';}));
    render();
  }
  if(document.readyState==='complete')run();else window.addEventListener('load',run);
})();
