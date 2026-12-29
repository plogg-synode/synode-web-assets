/* Synode homepage B v7 / C v4. Static page helper: clears the fixed site menu, loads product images, icons, hero callouts,
   the 3D demo video, the demo forms (HubSpot → meeting calendar) and A/B tracking. No 3D runtime. */
(function (G) {
  'use strict';
  var doc = document, root = doc.documentElement;
  var BASE = G.SYN_H7_BASE || 'https://cdn.jsdelivr.net/gh/plogg-synode/synode-web-assets@main/home7/';
  var LOCAL = G.H7_LOCAL || null;
  var MEET = 'https://meetings.hubspot.com/eddine-alimat/synode';
  var VIDEO_PARTS = 3;
  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function variantOf(n) { var s = n && n.closest && n.closest('[data-h7-v]'); return s ? s.getAttribute('data-h7-v') : (root.getAttribute('data-ab') || ''); }
  function track(v, name, extra) {
    var o = { event: (v === 'c' ? 'sc_' : 'syn_') + name, ab_variant: root.getAttribute('data-ab') || v, page_variant: v === 'c' ? 'home_c' : 'home_b' };
    for (var k in extra) o[k] = extra[k];
    (G.dataLayer = G.dataLayer || []).push(o);
  }
  function near(node, fn, margin) {
    if (!G.IntersectionObserver) { fn(); return; }
    var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { io.disconnect(); fn(); } }, { rootMargin: margin || '400px' });
    io.observe(node);
  }

  /* 1. the site menu is position:fixed — publish its real height so the hero starts below it (head CSS uses --syn-nav-h) */
  function navHeight() {
    var n = $('.navbar.dark') || $('.navbar'); if (!n) return;
    var cs = G.getComputedStyle(n), fixed = /fixed|absolute|sticky/.test(cs.position);
    var h = fixed ? Math.round(n.getBoundingClientRect().height) : 0;
    if (h > 0 && h < 400) root.style.setProperty('--syn-nav-h', h + 'px'); else if (!fixed) root.style.setProperty('--syn-nav-h', '0px');
  }
  var lastW = 0;
  function onResize() { if (G.innerWidth !== lastW) { lastW = G.innerWidth; navHeight(); } }

  /* 2. states Webflow classes can't express */
  var st = doc.createElement('style');
  st.textContent = [
    '[data-h7-sec] [data-h7-icon] svg{width:100%;height:100%;display:block}',
    '[data-h7-sec] h1,[data-h7-sec] h2{text-wrap:balance}',
    '[data-h7-sec] .h7-lead,[data-h7-sec] .h7-lead-c,[data-h7-sec] .h7-body,[data-h7-sec] .h7-p{text-wrap:pretty}',
    '[data-h7-pin]:hover .h7-pin-dot,[data-h7-pin]:focus-visible .h7-pin-dot{transform:scale(1.12)}',
    '[data-h7-pin][aria-pressed="true"] .h7-pin-dot{background:#2ed3b4;color:transparent;box-shadow:0 0 0 3px #fff,0 0 0 8px rgba(46,211,180,.28),0 2px 12px rgba(23,55,53,.4)}',
    '[data-h7-pin][aria-pressed="true"] .h7-pin-dot::after{content:"";width:9px;height:9px;border-radius:50%;background:#073b33}',
    '[data-h7-pin][aria-pressed="true"] .h7-pin-label,[data-h7-pin][aria-pressed="true"] .h7-pin-label-l{background:#08725f}',
    '.h7-q-s::-webkit-details-marker{display:none}',
    '.h7-q-s{display:flex;justify-content:space-between;align-items:center;gap:16px}',
    '.h7-q-s::after{content:"+";flex:none;font:400 26px/1 Inter,sans-serif;color:#08725f;transition:transform .2s}',
    '.h7-q[open] .h7-q-s::after{transform:rotate(45deg)}',
    '[data-h7-sec] a:focus-visible,.h7-q-s:focus-visible,.h7-submit:focus-visible{outline:3px solid #067768;outline-offset:4px;border-radius:6px}',
    '.h7-in:focus{outline:none;border-color:#08725f;box-shadow:0 0 0 3px rgba(8,114,95,.15)}',
    '.h7-in::placeholder{color:#a3b0ae;opacity:1}',
    '.h7-film:hover .h7-film-play{background:#2ed3b4}',
    '[data-h7-img]{transition:opacity .4s}',
    '.h7-wait{opacity:0}',
    '.h7x-bad{border-color:#D92D20!important}',
    '.h7x-err{margin:12px 0 0;font:14px/1.5 Inter,sans-serif;color:#B42318}',
    '.h7x-err a{color:#08725f}',
    '.h7x-done-h{margin:0 0 6px;font:700 21px/1.3 "Plus Jakarta Sans",sans-serif;color:#12191a}',
    '.h7x-done-p{margin:0 0 16px}',
    '.h7x-cal{display:block;width:100%;height:640px;border:0;border-radius:10px;background:#fff}',
    '.h7-form input[disabled]{opacity:.6;cursor:wait}',
    '.h7-form .w-form-done,.h7-form .w-form-fail{display:none!important}',
    '.h7x-dlg{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:4vh 4vw;background:rgba(2,19,16,.78);-webkit-backdrop-filter:blur(5px);backdrop-filter:blur(5px)}',
    '.h7x-box{width:min(100%,1000px);background:#12191a;border-radius:16px;overflow:hidden;color:#fff;box-shadow:0 30px 80px rgba(0,0,0,.4)}',
    '.h7x-head,.h7x-foot{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:12px 18px;font:500 15px/1.4 Inter,sans-serif}',
    '.h7x-head strong{font:700 17px/1.3 "Plus Jakarta Sans",sans-serif}',
    '.h7x-x{width:40px;height:40px;border:0;border-radius:50%;background:#293333;color:#fff;font:400 22px/1 Inter,sans-serif;cursor:pointer}',
    '.h7x-vid{position:relative;background:#000;aspect-ratio:1156/720}',
    '.h7x-vid video{width:100%;height:100%;display:block;background:#000}',
    '.h7x-load{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:500 15px Inter,sans-serif;color:#cfd8d6;background:#000 center/cover no-repeat}',
    '.h7x-foot a{display:inline-flex;align-items:center;min-height:44px;padding:0 18px;border-radius:9px;background:#2ed3b4;color:#04231e;font-weight:600;text-decoration:none}',
    'html.h7x-lock{overflow:hidden}',
    '@media (prefers-reduced-motion:reduce){[data-h7-img],.h7-q-s::after,.h7-pin-dot{transition:none!important}}'
  ].join('\n');
  doc.head.appendChild(st);

  /* 3. icons (inline SVG, stroke = currentColor) */
  var P = {
    cube: '<path d="m12 2 9 5v10l-9 5-9-5V7l9-5Zm0 20V12m9-5-9 5-9-5"/>',
    play: '<path d="M7 4.9c0-1.1 1-1.7 2-1.1l11 6.9q1.6 1.1 0 2.2L9 19.8c-1 .6-2 0-2-1.1Z" fill="currentColor" stroke="none"/>',
    layers: '<path d="m3 6 9-4 9 4-9 4-9-4Zm0 6 9 4 9-4M3 18l9 4 9-4"/>',
    wrench: '<path d="M21 5a6 6 0 0 1-7.6 7.8l-7 7a2.5 2.5 0 0 1-3.5-3.6l7-7A6 6 0 0 1 17 2l-4 4 4 3.8L21 5Z"/>',
    screen: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="m10 17-4 5m8-5 4 5M10 7l5 3-5 3z"/>',
    check: '<path d="m4 12 5 5 11-11"/>',
    arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
    approve: '<path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6l-8-3Z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
    power: '<rect x="2" y="7" width="20" height="10" rx="5"/><circle cx="17" cy="12" r="3"/>'
  };
  function icons() {
    $$('[data-h7-icon]').forEach(function (e) {
      if (e._h7) return; e._h7 = 1; var p = P[e.getAttribute('data-h7-icon')]; if (!p) return;
      e.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + p + '</svg>';
    });
  }

  /* 4. images: base64 WebP on jsDelivr, loaded when the section comes near the screen (hero right away) */
  var cache = {};
  function load(name) {
    if (cache[name]) return cache[name];
    if (LOCAL && LOCAL[name]) return (cache[name] = Promise.resolve(LOCAL[name]));
    return (cache[name] = fetch(BASE + 'img/' + name + '.webp.txt').then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(function (t) { return 'data:image/webp;base64,' + t.replace(/\s+/g, ''); }));
  }
  function images() {
    $$('[data-h7-img]').forEach(function (e) {
      if (e._h7i) return; e._h7i = 1; e.classList.add('h7-wait');
      var hero = e.closest('[data-h7-sec="hero"]');
      near(e, function () {
        load(e.getAttribute('data-h7-img')).then(function (u) { e.style.backgroundImage = 'url("' + u + '")'; e.classList.remove('h7-wait'); },
          function () { e.classList.remove('h7-wait'); });
      }, hero ? '0px 0px 3000px 0px' : '600px');
    });
  }

  /* 5. hero callouts (B) */
  function pins() {
    var ps = $$('[data-h7-pin]'); if (!ps.length) return;
    var card = $('[data-h7-part]'), nm = card && $('.h7-part-name', card), ds = card && $('.h7-part-desc', card);
    ps.forEach(function (p) {
      p.addEventListener('click', function (ev) {
        ev.preventDefault();
        ps.forEach(function (o) { o.setAttribute('aria-pressed', String(o === p)); });
        if (nm) nm.textContent = p.getAttribute('data-name'); if (ds) ds.textContent = p.getAttribute('data-desc');
        track(variantOf(p), 'hero_callout', { part: p.getAttribute('data-name') });
      });
    });
  }

  /* 6. 3D demo video: 3 base64 parts on jsDelivr, assembled on first play */
  var videoUrl = null;
  function videoSrc() {
    if (videoUrl) return Promise.resolve(videoUrl);
    if (LOCAL && LOCAL.__video) return Promise.resolve(videoUrl = LOCAL.__video);
    var parts = []; for (var i = 0; i < VIDEO_PARTS; i++) parts.push(fetch(BASE + 'video/tour.' + i + '.txt').then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }));
    return Promise.all(parts).then(function (t) {
      var b = atob(t.join('').replace(/\s+/g, '')), u = new Uint8Array(b.length);
      for (var j = 0; j < b.length; j++) u[j] = b.charCodeAt(j);
      return (videoUrl = URL.createObjectURL(new Blob([u], { type: 'video/mp4' })));
    });
  }
  function openVideo(trigger) {
    var v = variantOf(trigger), last = doc.activeElement;
    var d = doc.createElement('div'); d.className = 'h7x-dlg'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'Synode 3D demo');
    d.innerHTML = '<div class="h7x-box"><div class="h7x-head"><strong>Synode 3D demo</strong><button class="h7x-x" type="button" aria-label="Close">×</button></div>' +
      '<div class="h7x-vid"><div class="h7x-load">Loading the demo…</div></div>' +
      '<div class="h7x-foot"><span>Parts come apart, rotate and fit back together, made in Synode.</span><a href="https://app.synode.ai" data-h7-cta="video_start">Start free</a></div></div>';
    doc.body.appendChild(d); root.classList.add('h7x-lock');
    var box = $('.h7x-vid', d), x = $('.h7x-x', d), vid = null;
    load('coupling').then(function (u) { var l = $('.h7x-load', d); if (l) l.style.backgroundImage = 'linear-gradient(rgba(0,0,0,.45),rgba(0,0,0,.45)),url("' + u + '")'; }, function () {});
    function close() { if (vid) vid.pause(); d.remove(); root.classList.remove('h7x-lock'); doc.removeEventListener('keydown', key); if (last && last.focus) last.focus(); }
    function key(e) { if (e.key === 'Escape') close(); if (e.key === 'Tab') { e.preventDefault(); x.focus(); } }
    x.addEventListener('click', close); d.addEventListener('click', function (e) { if (e.target === d) close(); }); doc.addEventListener('keydown', key); x.focus();
    track(v, 'video_open', { cta: trigger.getAttribute('data-h7-cta') || '' });
    videoSrc().then(function (u) {
      if (!d.isConnected) return;
      vid = doc.createElement('video'); vid.src = u; vid.controls = true; vid.playsInline = true; vid.muted = true; vid.setAttribute('aria-label', 'Silent tour of 3D guides made in Synode');
      box.innerHTML = ''; box.appendChild(vid);
      var p = vid.play(); if (p && p.catch) p.catch(function () {});
      vid.addEventListener('ended', function () { track(v, 'video_complete', {}); });
    }, function () { var l = $('.h7x-load', d); if (l) l.textContent = 'The demo could not load. Please try again later.'; });
  }
  function videos() { $$('[data-h7-video]').forEach(function (t) { if (t._h7v) return; t._h7v = 1; t.addEventListener('click', function (e) { e.preventDefault(); openVideo(t); }); }); }

  /* 7. demo forms → HubSpot Forms API, then the meeting calendar (prefilled) */
  var EX = { name: 'Marie Tremblay', email: 'marie.tremblay@northlinemfg.com', company: 'Northline Manufacturing' };
  var OPTS = ['Assembly instructions', 'Training', 'Service and spare parts', 'Sales presentations', 'Answers for our teams'];
  function setupForm(f) {
    if (!f || f._h7) return; f._h7 = 1; f.noValidate = true;
    var v = f.hasAttribute('data-sc-form') ? 'c' : 'b', p = v === 'c' ? 'sc' : 'sn';
    var card = f.closest('.h7-form-card') || f.parentNode, done = $('[data-sn-form-done],[data-sc-form-done]', card), btnS = $('[type="submit"]', f), label = btnS ? btnS.value : '';
    var portal = f.getAttribute('data-hs-portal'), formId = f.getAttribute('data-hs-form'), started = false, formName = v === 'c' ? 'demo' : 'session';
    function field(n) { return doc.getElementById(p + '-f-' + n) || f.querySelector('[name="' + n + '"]'); }
    function val(n) { var e = field(n); return e ? String(e.value || '').trim() : ''; }
    ['name', 'email', 'company'].forEach(function (n) { var e = field(n); if (e && !e.getAttribute('placeholder')) e.setAttribute('placeholder', EX[n]); });
    var sel = field('interest');
    if (sel && sel.tagName === 'SELECT' && sel.options.length < 3) { sel.innerHTML = '<option value="">Choose one</option>' + OPTS.map(function (o) { return '<option value="' + esc(o) + '">' + esc(o) + '</option>'; }).join(''); }
    near(f, function () { track(v, 'form_view', { form: formName }); }, '0px');
    f.addEventListener('focusin', function () { if (!started) { started = true; track(v, 'form_start', { form: formName }); } });
    function msg(t, html) { var m = $('.h7x-err', f); if (!m) { m = doc.createElement('p'); m.className = 'h7x-err'; m.setAttribute('role', 'alert'); f.appendChild(m); } if (html) m.innerHTML = t; else m.textContent = t; }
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
      ['name', 'email', 'company'].forEach(function (n) { var e = field(n); if (e) { e.classList.remove('h7x-bad'); e.removeAttribute('aria-invalid'); } });
      if (!name) bad.push('name'); if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) bad.push('email'); if (!company) bad.push('company');
      if (bad.length) { bad.forEach(function (n) { var e = field(n); if (e) { e.classList.add('h7x-bad'); e.setAttribute('aria-invalid', 'true'); } }); field(bad[0]).focus(); msg(bad[0] === 'email' ? 'Please enter your work email.' : 'Please fill in the highlighted fields.'); return; }
      f._busy = true; if (btnS) { btnS.disabled = true; btnS.value = 'Sending…'; }
      var parts = name.split(/\s+/), first = parts.shift(), last = parts.join(' ');
      var ab = root.getAttribute('data-ab') || v;
      var rows = [['email', email], ['firstname', first], ['lastname', last], ['company', company],
        ['message', (v === 'c' ? 'Homepage C demo request.' : 'Homepage working session request.') + '\nFirst workflow: ' + interest + '\nHomepage variant: ' + ab]];
      track(v, 'form_submit', { form: formName, interest: interest });
      send(rows.filter(function (x) { return x[1]; })).then(function () {
        track(v, 'form_success', { form: formName, interest: interest });
        var q = new URLSearchParams({ embed: 'true', firstName: first, lastName: last, firstname: first, lastname: last, email: email, company: company });
        f.style.display = 'none'; var head = card.querySelectorAll('.h7-form-title,.h7-form-sub'); for (var i = 0; i < head.length; i++) head[i].style.display = 'none';
        var around = interest === 'Not specified' ? 'your product' : interest.toLowerCase();
        done.innerHTML = '<p class="h7x-done-h">Thanks, ' + esc(first) + '. Pick a time that suits you.</p><p class="h7x-done-p">We’ll prepare it around ' + esc(around) + '.</p>';
        var fr = doc.createElement('iframe'); fr.className = 'h7x-cal'; fr.title = 'Book a time'; fr.loading = 'lazy'; fr.src = MEET + '?' + q.toString(); done.appendChild(fr);
      }, function (er) {
        track(v, 'form_error', { form: formName, reason: String(er && er.message || er) });
        f._busy = false; if (btnS) { btnS.disabled = false; btnS.value = label; }
        msg('We couldn\'t send your request. <a href="' + MEET + '" target="_blank" rel="noopener">Book a time directly</a>.', true);
      });
    }, true);
  }

  /* 8. tracking */
  function sectionViews() {
    if (!G.IntersectionObserver) return;
    var seen = {}, io = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        if (!e.isIntersecting) return; var v = e.target.getAttribute('data-h7-v'), k = e.target.getAttribute('data-h7-sec');
        if (!seen[v + k]) { seen[v + k] = 1; track(v, 'section_view', { section: k }); } io.unobserve(e.target);
      });
    }, { threshold: 0.15 });
    $$('[data-h7-sec]').forEach(function (s) { io.observe(s); });
  }
  doc.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-h7-cta]'); if (!a) return;
    track(variantOf(a), 'cta', { cta: a.getAttribute('data-h7-cta') });
  }, true);

  function boot() {
    navHeight(); lastW = G.innerWidth; G.addEventListener('resize', onResize); G.addEventListener('load', navHeight);
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(navHeight);
    icons(); images(); pins(); videos();
    $$('[data-sn-form="hubspot"],[data-sc-form="hubspot"]').forEach(function (f) { if (f.closest('[data-h7-sec]')) setupForm(f); });
    sectionViews();
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot); else boot();
  G.SYNH7 = { boot: boot, navHeight: navHeight };
})(window);
