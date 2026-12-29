/* Synode homepage B v6 / C v3. Small and static: loads product images, sends the demo forms to HubSpot, tracks the A/B test. No 3D runtime. */
(function (G) {
  'use strict';
  var doc = document;
  var BASE = G.SYN_H6_BASE || 'https://cdn.jsdelivr.net/gh/plogg-synode/synode-web-assets@main/home6/';
  var LOCAL = G.H6_LOCAL || null;
  var MEET = 'https://meetings.hubspot.com/eddine-alimat/synode';
  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function variantOf(node) { var s = node && node.closest && node.closest('[data-h6-v]'); return s ? s.getAttribute('data-h6-v') : ''; }
  function px(v) { return v === 'c' ? 'sc_' : 'syn_'; }
  function track(v, name, extra) {
    var o = { event: px(v) + name, ab_variant: doc.documentElement.getAttribute('data-ab') || v, page_variant: v === 'c' ? 'home_c' : 'home_b' };
    for (var k in extra) o[k] = extra[k];
    (G.dataLayer = G.dataLayer || []).push(o);
  }
  function near(node, fn, margin) {
    if (!G.IntersectionObserver) { fn(); return; }
    var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { io.disconnect(); fn(); } }, { rootMargin: margin || '400px' });
    io.observe(node);
  }

  /* states the Webflow designer can't express: FAQ marker, form messages, calendar */
  var st = doc.createElement('style');
  st.textContent = [
    '.h6-q-s::-webkit-details-marker{display:none}',
    '.h6-q-s{display:flex;justify-content:space-between;align-items:center;gap:16px}',
    '.h6-q-s::after{content:"+";flex:none;font:400 24px/1 Inter,sans-serif;color:#0E7F6E;transition:transform .2s}',
    '.h6-q[open] .h6-q-s::after{transform:rotate(45deg)}',
    '.h6-q-s:focus-visible,.h6-btn:focus-visible,.h6-link:focus-visible,.h6-sub:focus-visible{outline:2px solid #0E7F6E;outline-offset:3px}',
    '.h6-in:focus-visible{box-shadow:0 0 0 3px rgba(14,127,110,.18)}',
    '.h6-img,.h6-tile-img,.h6-row-img{transition:opacity .35s}',
    '.h6-wait{opacity:0}',
    '.h6x-bad{border-color:#D92D20!important}',
    '.h6x-err{margin:12px 0 0;font-size:14px;line-height:1.5;color:#B42318}',
    '.h6x-err a{color:#0E7F6E}',
    '.h6x-done-h{margin:0 0 6px;font:600 21px/1.3 "Plus Jakarta Sans",sans-serif;color:#0E1A1B}',
    '.h6x-done-p{margin:0 0 16px}',
    '.h6x-cal{display:block;width:100%;height:640px;border:0;border-radius:8px;background:#fff}',
    '.h6-form input[disabled]{opacity:.6;cursor:wait}',
    '@media (prefers-reduced-motion:reduce){.h6-img,.h6-tile-img,.h6-row-img,.h6-q-s::after{transition:none}}'
  ].join('\n');
  doc.head.appendChild(st);

  /* product images: base64 WebP files on jsDelivr, loaded only when their section comes near the screen */
  var cache = {};
  function load(name) {
    if (cache[name]) return cache[name];
    if (LOCAL && LOCAL[name]) return (cache[name] = Promise.resolve(LOCAL[name]));
    return (cache[name] = fetch(BASE + 'img/' + name + '.webp.txt').then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(function (t) { return 'data:image/webp;base64,' + t.replace(/\s+/g, ''); }));
  }
  function images() {
    $$('[data-h6-img]').forEach(function (e) {
      if (e._h6) return; e._h6 = 1; e.classList.add('h6-wait');
      near(e, function () {
        load(e.getAttribute('data-h6-img')).then(function (u) { e.style.backgroundImage = 'url("' + u + '")'; e.classList.remove('h6-wait'); }, function () { e.classList.remove('h6-wait'); });
      }, e.closest('[data-h6-sec="hero"]') ? '0px 0px 2000px 0px' : '500px');
    });
    $$('[data-h6-bg]').forEach(function (e) { if (!e._h6) { e._h6 = 1; near(e, function () { e.style.backgroundImage = 'url("' + e.getAttribute('data-h6-bg') + '")'; }); } });
  }

  /* demo forms → HubSpot Forms API, then the meeting calendar (prefilled) */
  var EX = { name: 'Marie Tremblay', email: 'marie.tremblay@northlinemfg.com', company: 'Northline Manufacturing' };
  function setupForm(f) {
    if (!f || f._h6) return; f._h6 = 1;
    var v = f.hasAttribute('data-sc-form') ? 'c' : 'b', p = v === 'c' ? 'sc' : 'sn';
    var box = f.parentNode, done = $('[data-sn-form-done],[data-sc-form-done]', box), btnS = $('[type="submit"]', f), label = btnS ? btnS.value : '';
    var portal = f.getAttribute('data-hs-portal'), formId = f.getAttribute('data-hs-form'), started = false, formName = v === 'c' ? 'demo' : 'session';
    function field(n) { return doc.getElementById(p + '-f-' + n) || f.querySelector('[name="' + n + '"]'); }
    function val(n) { var e = field(n); return e ? String(e.value || '').trim() : ''; }
    ['name', 'email', 'company'].forEach(function (n) { var e = field(n); if (e && !e.getAttribute('placeholder')) e.setAttribute('placeholder', EX[n]); });
    near(f, function () { track(v, 'form_view', { form: formName }); }, '0px');
    f.addEventListener('focusin', function () { if (!started) { started = true; track(v, 'form_start', { form: formName }); } });
    function msg(t, htmlMsg) { var m = $('.h6x-err', f); if (!m) { m = doc.createElement('p'); m.className = 'h6x-err'; m.setAttribute('role', 'alert'); f.appendChild(m); } if (htmlMsg) m.innerHTML = t; else m.textContent = t; }
    function post(rows) {
      var m = doc.cookie.match(/(?:^|;\s*)hubspotutk=([^;]+)/), body = { fields: rows.map(function (x) { return { objectTypeId: '0-1', name: x[0], value: x[1] }; }), context: { pageUri: location.href, pageName: doc.title } };
      if (m) body.context.hutk = m[1];
      return fetch('https://api.hsforms.com/submissions/v3/integration/submit/' + encodeURIComponent(portal) + '/' + encodeURIComponent(formId), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    }
    function send(rows) {
      return post(rows).then(function (r) {
        if (r.ok) return true;
        return r.text().then(function (t) {
          /* the HubSpot form may not define every field: drop the rejected ones (values move into the message) and retry once */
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
      ['name', 'email', 'company'].forEach(function (n) { var e = field(n); if (e) { e.classList.remove('h6x-bad'); e.removeAttribute('aria-invalid'); } });
      if (!name) bad.push('name'); if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) bad.push('email'); if (!company) bad.push('company');
      if (bad.length) { bad.forEach(function (n) { var e = field(n); if (e) { e.classList.add('h6x-bad'); e.setAttribute('aria-invalid', 'true'); } }); field(bad[0]).focus(); msg(bad[0] === 'email' ? 'Please enter your work email.' : 'Please fill in the highlighted fields.'); return; }
      f._busy = true; if (btnS) { btnS.disabled = true; btnS.value = 'Sending…'; }
      var parts = name.split(/\s+/), first = parts.shift(), last = parts.join(' ');
      var ab = doc.documentElement.getAttribute('data-ab') || v;
      var rows = [['email', email], ['firstname', first], ['lastname', last], ['company', company],
        ['message', (v === 'c' ? 'Homepage C demo request.' : 'Homepage working session request.') + '\nFirst workflow: ' + interest + '\nHomepage variant: ' + ab]];
      track(v, 'form_submit', { form: formName, interest: interest });
      send(rows.filter(function (x) { return x[1]; })).then(function () {
        track(v, 'form_success', { form: formName, interest: interest });
        var q = new URLSearchParams({ embed: 'true', firstName: first, lastName: last, firstname: first, lastname: last, email: email, company: company });
        f.style.display = 'none';
        done.innerHTML = '<p class="h6x-done-h">Thanks, ' + esc(first) + '. Pick a time that suits you.</p><p class="h6x-done-p">We will prepare it around ' + esc(interest.toLowerCase()) + '.</p>';
        var fr = doc.createElement('iframe'); fr.className = 'h6x-cal'; fr.title = 'Book a time'; fr.loading = 'lazy'; fr.src = MEET + '?' + q.toString(); done.appendChild(fr);
      }, function (er) {
        track(v, 'form_error', { form: formName, reason: String(er && er.message || er) });
        f._busy = false; if (btnS) { btnS.disabled = false; btnS.value = label; }
        msg('We couldn\'t send your request. <a href="' + MEET + '" target="_blank" rel="noopener">Book a time directly</a>.', true);
      });
    }, true);
  }

  function sectionViews() {
    if (!G.IntersectionObserver) return;
    var seen = {}, io = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        if (!e.isIntersecting) return; var v = e.target.getAttribute('data-h6-v'), k = e.target.getAttribute('data-h6-sec');
        if (!seen[v + k]) { seen[v + k] = 1; track(v, 'section_view', { section: k }); } io.unobserve(e.target);
      });
    }, { threshold: 0.15 });
    $$('[data-h6-sec]').forEach(function (s) { io.observe(s); });
  }
  doc.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-h6-cta]'); if (!a) return;
    track(variantOf(a), 'cta', { cta: a.getAttribute('data-h6-cta') });
  }, true);

  function boot() {
    images();
    $$('[data-sn-form="hubspot"],[data-sc-form="hubspot"]').forEach(function (f) { if (f.closest('[data-h6-sec]')) setupForm(f); });
    sectionViews();
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot); else boot();
  G.SYNH6 = { boot: boot };
})(window);
