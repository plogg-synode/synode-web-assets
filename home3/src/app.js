/* Synode homepage interactions. Enhances the native Webflow blocks found by data-sn attributes. */
(function (G) {
  'use strict';
  var D = G.SYND2, S = G.SYN3D, P = G.SYNP;
  if (!D || !S || !P) return;
  var doc = document, FR = /^fr/i.test(doc.documentElement.lang || ''), reduced = S.reduced;
  var TEAL = '#0E7F6E', PRODUCT = 'veh', PRODUCT_C = 'vehC';
  function t(p) { return Array.isArray(p) ? (FR ? p[1] : p[0]) : p; }
  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  function el(tag, cls, html) { var e = doc.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fmt(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k]; }); }
  function later(fn, ms) { return setTimeout(fn, reduced ? 0 : ms); }
  function sm(a, b, x) { x = (x - a) / (b - a); x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }
  function pid(id) { return D.alias[id] || id; }
  function pname(id) { var p = D.parts[pid(id)]; return p ? t(p[0]) : id; }
  function btn(e, fn) {
    if (!e) return;
    e.addEventListener('click', function (ev) { ev.preventDefault(); fn(ev, e); });
    e.addEventListener('keydown', function (ev) { if (ev.key === ' ' || ev.key === 'Spacebar') { ev.preventDefault(); fn(ev, e); } });
  }
  function group(list, fn, aria) {
    aria = aria || 'aria-selected';
    function act(b) { list.forEach(function (x) { var on = x === b; x.classList.toggle('is-active', on); x.setAttribute(aria, on ? 'true' : 'false'); if (aria === 'aria-selected') x.setAttribute('tabindex', on ? '0' : '-1'); }); }
    list.forEach(function (b, i) {
      btn(b, function () { act(b); fn(b); });
      b.addEventListener('keydown', function (ev) {
        var k = ev.key, j = -1;
        if (k === 'ArrowRight' || k === 'ArrowDown') j = (i + 1) % list.length;
        if (k === 'ArrowLeft' || k === 'ArrowUp') j = (i - 1 + list.length) % list.length;
        if (j >= 0 && aria === 'aria-selected') { ev.preventDefault(); list[j].focus(); act(list[j]); fn(list[j]); }
      });
    });
    if (aria === 'aria-selected') list.forEach(function (x) { x.setAttribute('tabindex', x.classList.contains('is-active') ? '0' : '-1'); });
    return act;
  }
  function track(name, extra) {
    var o = { event: name, ab_variant: doc.documentElement.getAttribute('data-ab') || '' };
    for (var k in extra) o[k] = extra[k];
    (G.dataLayer = G.dataLayer || []).push(o);
  }
  function whenNear(node, fn, margin) {
    if (!node) return;
    if (!G.IntersectionObserver) { fn(); return; }
    var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { io.disconnect(); fn(); } }, { rootMargin: margin || '300px' });
    io.observe(node);
  }
  function fallback(stage) { stage.appendChild(el('div', 'sx-fallback', esc(t(D.ui.fallback)))); }
  function viewer(stage, o) {
    var v = new S.Viewer(stage, o || {});
    if (v.failed) { fallback(stage); return null; }
    return v;
  }
  function snap(model, o) { return S.snapshot(P.get(model), o); }

  /* ---------- injected styles: generated elements and JS-driven states ---------- */
  var CSSTEXT = [
    '.syn3d-canvas{position:absolute;left:0;top:0;display:block;cursor:grab;z-index:1}',
    '.syn3d-canvas:active{cursor:grabbing}',
    '[data-sn] a:focus-visible,[data-sn] [tabindex]:focus-visible,[data-sn] button:focus-visible{outline:2px solid #0E7F6E;outline-offset:3px}',
    '[data-sn="ai"] a:focus-visible,[data-sn="ai"] button:focus-visible{outline-color:#5FE0C6}',
    '.sx-fallback{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:24px;text-align:center;font-size:14px;color:#5F716F}',
    '.sx-ov{position:absolute;inset:0;z-index:2;pointer-events:none}',
    '.sx-ov svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}',
    '.sx-ov line,.sx-ov path{stroke:#0E1A1B;stroke-opacity:.38;stroke-width:1;fill:none}',
    '.sx-ov circle{fill:#0E7F6E}',
    '.sx-chip{position:absolute;z-index:4;padding:5px 9px;border-radius:999px;background:#0E1A1B;color:#fff;font:600 12px/1.2 "Inter Tight",system-ui,sans-serif;white-space:nowrap;pointer-events:none}',
    '.sx-chip.is-soft{background:#fff;color:#0E1A1B;border:1px solid #DCE3E1}',
    '.sx-tag3d{position:absolute;z-index:4;padding:4px 8px;border-radius:6px;background:#0E1A1B;color:#fff;font:600 12px/1.2 "Inter Tight",system-ui,sans-serif;transform:translate(-50%,-160%);pointer-events:none;white-space:nowrap;transition:background-color .3s}',
    '.sx-tag3d.is-new{background:#0E7F6E}',
    /* hero */
    '[data-sn="hero"].sx-scrub{height:360vh}',
    '[data-sn="hero"].sx-scrub .sn-hero-pin{position:sticky;top:0;height:100vh;height:100svh;min-height:0}',
    '[data-sn="hero"].sx-scrub.sx-tf .sn-hero-pin{position:relative;will-change:transform}',
    '[data-sn="hero"].sx-js .sn-hero-steps{display:block;position:absolute;left:32px;right:32px;top:50%;transform:translateY(-38%);pointer-events:none}',
    '[data-sn="hero"].sx-js .sn-hero-step{position:absolute;left:0;top:0;opacity:0;transform:translateY(16px);transition:opacity .45s ease,transform .45s ease}',
    '[data-sn="hero"].sx-js .sn-hero-step.sx-on{opacity:1;transform:none}',
    '[data-sn="hero"] .sn-hero-intro{transition:opacity .35s ease,transform .35s ease}',
    '[data-sn="hero"] .sn-hero-intro.sx-off{opacity:0;transform:translateY(-14px);visibility:hidden}',
    '[data-sn="hero"].sx-js .sn-hero-pins{display:block;position:absolute;inset:0;z-index:4;pointer-events:none}',
    '[data-sn="hero"].sx-js .sn-pin{position:absolute;left:0;top:0;width:220px;opacity:0;transition:opacity .35s ease;pointer-events:auto;cursor:default}',
    '[data-sn="hero"].sx-js .sn-pin.sx-on{opacity:1}',
    '[data-sn="hero"] .sx-ov line{transition:stroke-opacity .3s}',
    '[data-sn="hero"] .sx-ov circle{transition:opacity .3s}',
    '[data-sn="hero"] .sx-prog{position:absolute;left:32px;bottom:28px;z-index:4;display:flex;gap:6px}',
    '[data-sn="hero"] .sx-prog i{display:block;width:28px;height:2px;border-radius:2px;background:#C9D3D1;transition:background-color .3s}',
    '[data-sn="hero"] .sx-prog i.sx-on{background:#0E1A1B}',
    '[data-sn="hero"] .sx-load{position:absolute;right:32px;top:50%;z-index:2;font-size:13px;color:#6A7C79}',
    '@media (max-width:991px){[data-sn="hero"] .sn-hero-pin{display:flex;flex-direction:column}[data-sn="hero"] .sn-hero-copy{order:-1}[data-sn="hero"].sx-scrub .sn-hero-stage{flex:1 1 auto;height:auto;min-height:0}[data-sn="hero"].sx-js .sn-hero-steps{transform:none;top:120px}[data-sn="hero"].sx-js .sn-pin{width:auto;max-width:46%;padding:6px 9px}[data-sn="hero"].sx-js .sn-pin-k{display:none}[data-sn="hero"] .sx-prog{left:20px}}',
    '@media (max-width:767px){[data-sn="hero"].sx-scrub{height:300vh}[data-sn="hero"].sx-js .sn-hero-steps{left:20px;right:20px;top:104px}[data-sn="hero"].sx-js .sn-pin[data-sn-pin="tail"],[data-sn="hero"].sx-js .sn-pin[data-sn-pin="interior"]{display:none}[data-sn="hero"] .sx-prog{bottom:46px}}',
    /* better */
    '[data-sn="better"].sx-js .sn-scatter{position:absolute;inset:0}',
    '[data-sn="better"].sx-js .sn-scrap{position:absolute;left:0;top:0;transition:box-shadow .2s,border-color .2s;cursor:default}',
    '[data-sn="better"].sx-js .sn-scrap.sx-hl,[data-sn="better"] .sx-calm-tag.sx-hl{border-color:#0E7F6E;box-shadow:0 0 0 3px rgba(46,211,180,.25)}',
    '@keyframes sx-drift{0%,100%{translate:0 0}50%{translate:var(--dx,4px) var(--dy,-6px)}}',
    '[data-sn="better"] .sx-drift{animation:sx-drift 7s ease-in-out infinite}',
    '[data-sn="better"] .sx-tangle path{stroke:#8FA19E;stroke-opacity:.55;stroke-dasharray:3 4;fill:none}',
    '.sx-calm-img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}',
    '.sx-calm-tag{position:absolute;z-index:3;padding:6px 10px;border:1px solid #C9D6D3;border-radius:8px;background:#fff;font:500 13px/1.2 "Inter Tight",system-ui,sans-serif;color:#0E1A1B;white-space:nowrap;transition:box-shadow .2s,border-color .2s}',
    /* engineering */
    '[data-sn="engineering"] .sn-tree-item.sx-on{background:#0E1A1B;color:#fff}',
    '[data-sn="engineering"] .sn-bridge:before{content:"";position:absolute;left:8px;right:8px;top:50%;height:1px;background:#9FB1AE}',
    '@keyframes sx-flow{from{transform:translateX(-40px);opacity:0}20%{opacity:1}80%{opacity:1}to{transform:translateX(40px);opacity:0}}',
    '@keyframes sx-flowv{from{transform:translateY(-26px);opacity:0}20%{opacity:1}80%{opacity:1}to{transform:translateY(26px);opacity:0}}',
    '[data-sn="engineering"] .sx-dot{position:absolute;left:50%;top:50%;width:6px;height:6px;margin:-3px 0 0 -3px;border-radius:50%;background:#0E7F6E;animation:sx-flow 2.4s linear infinite}',
    '@media (max-width:991px){[data-sn="engineering"] .sn-bridge:before{left:50%;right:auto;top:6px;bottom:6px;width:1px;height:auto}[data-sn="engineering"] .sx-dot{animation-name:sx-flowv}}',
    '.sx-props-k{margin:0 0 2px;font-size:12px;color:#6A7C79}',
    '.sx-props-h{margin:0 0 12px;font-size:17px;line-height:1.25;font-weight:600;color:#0E1A1B}',
    '.sx-props dl{margin:0}',
    '.sx-props dl div{display:flex;justify-content:space-between;gap:10px;padding:7px 0;border-top:1px solid #E7ECEA}',
    '.sx-props dt{color:#6A7C79}',
    '.sx-props dd{margin:0;color:#0E1A1B;font-weight:500;text-align:right;font-variant-numeric:tabular-nums}',
    /* ai */
    '[data-sn="ai"] .sn-plan-step{transition:color .3s}',
    '[data-sn="ai"] .sn-plan-step.sx-on{color:#F4F5F2}',
    '[data-sn="ai"] .sn-plan-step.sx-on:before,[data-sn="ai"] .sn-plan-step.sx-ok:before{content:"";display:inline-block;width:7px;height:7px;margin-right:9px;border-radius:50%;background:#2ED3B4;vertical-align:1px}',
    '[data-sn="ai"] .sn-plan-step.sx-on:before{animation:sx-pulse 1s infinite}',
    '[data-sn="ai"] .sn-plan-step.sx-ok{color:#A9C2BD}',
    '@keyframes sx-pulse{50%{box-shadow:0 0 0 4px rgba(46,211,180,.25)}}',
    '[data-sn="ai"].sx-js .sn-tasks li{opacity:0;transform:translateY(6px);transition:opacity .35s,transform .35s}',
    '[data-sn="ai"].sx-js .sn-tasks li.sx-in{opacity:1;transform:none}',
    '[data-sn="ai"] .sn-task[aria-checked="false"]{opacity:.55}',
    '[data-sn="ai"] .sn-task[aria-checked="false"] .sn-task-box{background:transparent}',
    '[data-sn="ai"] .sx-st{display:block;margin-top:6px;font-size:12px;font-weight:600;color:#8FA6A2}',
    '[data-sn="ai"] .sx-st.is-ok{color:#5FE0C6}',
    '[data-sn="ai"] .sx-act{display:flex;gap:10px;margin:2px 0 10px 40px}',
    '[data-sn="ai"] .sx-act a{font-size:12.5px;font-weight:600;color:#F4F5F2;text-decoration:underline;text-underline-offset:3px;cursor:pointer}',
    '[data-sn="ai"] .sx-row{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:14px}',
    '.sx-b{display:inline-flex;align-items:center;padding:9px 14px;border-radius:999px;background:#0E1A1B;color:#fff;font:600 13.5px/1.2 "Inter Tight",system-ui,sans-serif;text-decoration:none;cursor:pointer;border:0}',
    '.sx-b.is-light{background:#F4F5F2;color:#0B1416}',
    '.sx-b.is-ghost{background:transparent;color:#0E1A1B;border:1px solid #9FB1AE}',
    '.sx-b[aria-disabled="true"]{opacity:.45;pointer-events:none}',
    '.sx-msg{margin:10px 0 0;font-size:13px;line-height:1.45;color:#A9C2BD}',
    '[data-sn="ai"] .sn-prompt-text.sx-typing:after{content:"";display:inline-block;width:2px;height:1.05em;margin-left:2px;background:#5FE0C6;vertical-align:-2px;animation:sx-blink 1s steps(1) infinite}',
    '@keyframes sx-blink{50%{opacity:0}}',
    /* studio */
    '.sx-step-k{margin:0 0 6px;font-size:12.5px;font-weight:600;color:#0E7F6E}',
    '.sx-step-h{margin:0 0 6px;font-size:18px;line-height:1.3;font-weight:600;color:#0E1A1B}',
    '.sx-step-p{margin:0;font-size:15px;line-height:1.55;color:#3F5452}',
    '.sx-bar{height:3px;margin:14px 0 16px;border-radius:3px;background:#E7ECEA;overflow:hidden}',
    '.sx-bar i{display:block;height:100%;background:#0E1A1B;transition:width .35s}',
    '.sx-btns{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}',
    '.sx-card{padding:14px;border:1px solid #DCE3E1;border-radius:12px;background:#fff}',
    '.sx-card h4{margin:0 0 6px;font-size:15px;line-height:1.3;color:#0E1A1B}',
    '.sx-card p{margin:0;font-size:14px;line-height:1.5;color:#3F5452}',
    '.sx-links{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}',
    '.sx-links a{padding:4px 9px;border-radius:999px;background:#F4F5F2;color:#0E1A1B;font-size:12.5px;font-weight:500;text-decoration:none;cursor:pointer}',
    '.sx-qa{margin-top:12px}',
    '.sx-q{display:block;width:100%;padding:10px 12px;border:1px solid #DCE3E1;border-radius:10px;background:#fff;color:#0E1A1B;font:500 14px/1.35 "Inter Tight",system-ui,sans-serif;text-align:left;cursor:pointer}',
    '.sx-a{margin:10px 0 0;padding:11px 12px;border-radius:10px;background:#F4F5F2;font-size:14px;line-height:1.5;color:#0E1A1B}',
    '.sx-a small{display:block;margin-top:6px;font-size:12px;color:#5F716F}',
    '.sx-seg-l{margin:14px 0 6px;font-size:13px;font-weight:600;color:#0E1A1B}',
    '.sx-seg{display:inline-flex;padding:3px;border:1px solid #DCE3E1;border-radius:999px;background:#fff}',
    '.sx-seg a{padding:7px 12px;border-radius:999px;color:#3F5452;font-size:13.5px;font-weight:500;text-decoration:none;cursor:pointer}',
    '.sx-seg a[aria-pressed="true"]{background:#0E1A1B;color:#fff}',
    '.sx-tiles{display:grid;gap:8px}',
    '.sx-tiles a{display:block;padding:12px 14px;border:1px solid #DCE3E1;border-radius:12px;color:#0E1A1B;font-size:14.5px;font-weight:500;text-decoration:none;cursor:pointer}',
    '.sx-tiles a:hover,.sx-tiles a[aria-pressed="true"]{border-color:#0E1A1B}',
    '.sx-hint{margin:12px 0 0;font-size:13px;color:#5F716F}',
    '[data-sn="studio"] .sx-chip{left:16px;top:16px}',
    /* flows */
    '[data-sn="flows"] .sn-flow>li{position:relative}',
    '[data-sn="flows"] .sn-flow>li:not(:last-child):after{content:"";position:absolute;top:50%;right:-14px;width:14px;height:1px;background:#9FB1AE}',
    '[data-sn="flows"] .sn-node{height:100%;transition:border-color .25s,box-shadow .25s,background-color .25s}',
    '[data-sn="flows"] .sn-node.sx-run{border-color:#0E7F6E;box-shadow:0 0 0 4px rgba(46,211,180,.22)}',
    '[data-sn="flows"] .sn-node.sx-done{background:#F2FAF8}',
    '[data-sn="flows"] .sn-node.sx-done .sn-node-n:after{content:" \\2713";color:#0E7F6E}',
    '[data-sn="flows"].sx-js:not(.sx-dev-open) .sn-dev{display:none}',
    '@media (max-width:991px){[data-sn="flows"] .sn-flow>li:after{display:none}}',
    /* source */
    '[data-sn="source"] .sn-tl-step{transition:color .3s,border-color .3s}',
    '[data-sn="source"] .sn-tl-step.sx-on{color:#0E1A1B;border-left-color:#2ED3B4}',
    '[data-sn="source"] .sn-tl-step.sx-ok{color:#0E1A1B;border-left-color:#0E1A1B}',
    '[data-sn="source"] .sn-aff-row{transition:background-color .35s}',
    '[data-sn="source"] .sn-aff-row.sx-hit{background:#E9F8F4}',
    /* knowledge */
    '.sx-dev{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:flex;flex-direction:column;background:#0E1A1B;box-shadow:0 30px 60px -36px rgba(14,26,27,.6)}',
    '.sx-dev.is-monitor{width:78%;aspect-ratio:16/10;padding:10px;border-radius:14px}',
    '.sx-dev.is-tablet{width:56%;aspect-ratio:4/3;padding:14px;border-radius:22px}',
    '.sx-dev.is-browser{width:80%;aspect-ratio:16/10;padding:0;border-radius:12px;background:#fff;border:1px solid #DCE3E1}',
    '.sx-dev.is-chat{width:70%;padding:0;border-radius:14px;background:#fff;border:1px solid #DCE3E1}',
    '.sx-dev.is-phone{width:31%;min-width:190px;max-height:92%;aspect-ratio:9/18.5;padding:9px;border-radius:30px}',
    '.sx-scr{position:relative;flex:1;border-radius:6px;background:#F4F5F2;overflow:hidden}',
    '.sx-dev.is-phone .sx-scr{border-radius:22px}',
    '.sx-dev.is-tablet .sx-scr{border-radius:10px}',
    '.sx-scr img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}',
    '.sx-addr{display:flex;align-items:center;gap:6px;padding:9px 12px;border-bottom:1px solid #E7ECEA;font-size:12px;color:#5F716F}',
    '.sx-addr i{width:8px;height:8px;border-radius:50%;background:#DCE3E1}',
    '.sx-addr span{margin-left:8px;padding:3px 10px;border-radius:999px;background:#F4F5F2}',
    '.sx-ui{position:absolute;left:12px;top:12px;max-width:62%;padding:10px 12px;border-radius:10px;background:rgba(255,255,255,.95);border:1px solid #DCE3E1}',
    '.sx-dev.is-phone .sx-ui{left:10px;right:10px;top:auto;bottom:10px;max-width:none}',
    '.sx-ui b{display:block;font-size:11.5px;color:#0E7F6E}',
    '.sx-ui strong{display:block;margin-top:2px;font-size:14px;line-height:1.3;color:#0E1A1B}',
    '.sx-ui p{margin:4px 0 0;font-size:12.5px;line-height:1.45;color:#3F5452}',
    '.sx-ui code{display:block;margin-top:6px;padding:6px 8px;border-radius:6px;background:#0E1A1B;color:#A7F0E0;font:11.5px/1.4 ui-monospace,Menlo,monospace;white-space:normal;word-break:break-all}',
    '.sx-chatlog{display:flex;flex-direction:column;gap:10px;padding:16px}',
    '.sx-chatlog p{margin:0;max-width:85%;padding:10px 12px;border-radius:12px;font-size:13.5px;line-height:1.45}',
    '.sx-chatlog .is-me{align-self:flex-end;background:#0E1A1B;color:#fff}',
    '.sx-chatlog .is-ai{background:#F4F5F2;color:#0E1A1B}',
    '.sx-chatlog small{display:block;margin-top:6px;color:#5F716F;font-size:11.5px}',
    '.sx-chatimg{display:block;height:140px;margin-top:8px;border-radius:10px;background:#fff center/contain no-repeat}',
    '@media (max-width:767px){.sx-dev.is-monitor,.sx-dev.is-browser{width:92%}.sx-dev.is-tablet{width:84%}.sx-dev.is-chat{width:92%}.sx-dev.is-phone{width:48%}.sx-ui{max-width:84%;padding:8px 10px}.sx-ui p{display:none}}',
    /* analytics */
    '[data-sn="analytics"] .sn-loop.sx-on .sn-loop-item{position:absolute;transform:translate(-50%,-50%);padding:7px 12px;border-radius:999px;background:#fff;border:1px solid #DCE3E1;white-space:nowrap;transition:border-color .3s,box-shadow .3s;z-index:2}',
    '[data-sn="analytics"] .sn-loop-item.sx-ping{border-color:#0E7F6E;box-shadow:0 0 0 4px rgba(46,211,180,.25)}',
    '[data-sn="analytics"] .sx-loopsvg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}',
    '[data-sn="analytics"] .sx-loopsvg circle.ring{fill:none;stroke:#C9D3D1;stroke-width:.4}',
    '[data-sn="analytics"] .sx-loopsvg circle.dot{fill:#0E7F6E}',
    '[data-sn="analytics"] .sx-center{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:48%;aspect-ratio:1/1;border-radius:50%;background:#F4F5F2 center/86% no-repeat}',
    '[data-sn="analytics"] .sn-feed-item.sx-sent .sn-feed-act{color:#0E7F6E;text-decoration:none;cursor:default}',
    '[data-sn="analytics"] .sx-legend{position:absolute;left:12px;bottom:12px;z-index:3;display:flex;align-items:center;gap:8px;font-size:12px;color:#3F5452}',
    '[data-sn="analytics"] .sx-legend i{display:block;width:60px;height:6px;border-radius:3px;background:linear-gradient(90deg,#E9F4F1,#2ED3B4)}',
    /* closing */
    '[data-sn="closing"] .sx-front,[data-sn="closing"] .sx-back{position:absolute;inset:0}',
    '[data-sn="closing"] .sx-front{z-index:2}',
    '[data-sn="closing"] .sx-back{z-index:1}',
    '[data-sn="closing"] .sx-handle{position:absolute;top:0;bottom:0;z-index:5;width:2px;margin-left:-1px;background:#0E1A1B;cursor:ew-resize}',
    '[data-sn="closing"] .sx-knob{position:absolute;left:50%;top:50%;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;background:#0E1A1B;color:#fff;display:flex;align-items:center;justify-content:center;font-size:16px;border:0;cursor:ew-resize}',
    '[data-sn="closing"] .sx-lab{position:absolute;top:16px;z-index:5;padding:5px 10px;border-radius:999px;background:rgba(255,255,255,.92);border:1px solid #DCE3E1;font:600 12px/1.2 "Inter Tight",system-ui,sans-serif;color:#0E1A1B}',
    '[data-sn="closing"] .sn-compare{touch-action:pan-y;cursor:ew-resize}',
    /* JS-toggled states (Webflow renames repeated combo classes per block, e.g. is-active-7, so the bundle owns these) */
    '[data-sn] .sn-app-tab.is-active{background-color:#0E1A1B;color:#fff;border-color:#0E1A1B}',
    '[data-sn] .sn-studio-panel{display:none}[data-sn] .sn-studio-panel.is-active{display:block}',
    '[data-sn] .sn-node.is-active{border-color:#0E1A1B}',
    '[data-sn] .sn-env-tab.is-active{color:#0E1A1B;border-bottom-color:#0E1A1B}',
    '[data-sn] .sn-env-cap{display:none}[data-sn] .sn-env-cap.is-active{display:block}',
    /* form */
    '[data-sn] .sn-input.sx-bad{border-color:#E0846B!important}',
    '[data-sn] .sx-ferr{margin:8px 0 0;font-size:13px;color:#F2A58E}',
    '[data-sn] .sn-submit[disabled]{opacity:.6;cursor:wait}',
    '[data-sn] .sx-done-h{margin:0 0 6px;font-size:22px;font-weight:600;color:#F4F5F2}',
    '[data-sn] .sx-cal{display:block;width:100%;height:700px;margin-top:16px;border:0;border-radius:12px;background:#fff}',
    '[data-sn] .sn-form-done a{color:#5FE0C6}',
    /* build on Synode */
    '[data-sn="platform"] .sn-plat-tab.is-active{background-color:#1B3133;color:#F4F5F2}',
    '[data-sn="platform"] .sn-code{min-height:420px}',
    '.sx-cl{display:flex;flex-direction:column;grid-row-gap:3px;margin:0 0 14px;animation:sxCl .35s ease both}',
    '.sx-ck{font-size:11px;letter-spacing:.05em;text-transform:uppercase;color:#6F8784}',
    '.sx-ct{color:#E6ECEA;white-space:normal}',
    '.sx-cl.is-call .sx-ct{color:#7FE3CF}',
    '.sx-cl.is-ret .sx-ct{color:#B9CFCA}',
    '.sx-pre{overflow-x:auto;animation:sxCl .35s ease both}',
    '.sx-pl{display:block;white-space:pre;color:#CFE0DC}',
    '.sx-pl.is-req{color:#7FE3CF}',
    '.sx-pl.is-hook{color:#A7F0E0;margin-top:2px}',
    '.sx-cnote{margin:16px 0 0;font:400 14px/1.5 "Inter Tight",system-ui,sans-serif;color:#A9C2BD}',
    '@keyframes sxCl{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}',
    '@media (prefers-reduced-motion:reduce){[data-sn] *{transition:none!important;animation:none!important}}'
  ].join('\n');
  var st = el('style'); st.id = 'syn-home-v2-css'; st.textContent = CSSTEXT; doc.head.appendChild(st);

  /* ---------- 01 hero: physical product, digital product, then its knowledge ---------- */
  function Hero(root) {
    var pin = $('.sn-hero-pin', root), stage = $('[data-sn-viewer="hero"]', root), intro = $('[data-sn-step="0"]', root);
    var steps = $$('.sn-hero-step', root), pins = $$('.sn-pin', root);
    var wide = G.innerWidth > 991;
    var v = viewer(stage, { fit: wide ? 1.04 : 0.9, shiftX: wide ? -0.14 : 0, yaw: 0.95, pitch: 0.2, digitalEdge: TEAL, hover: false, maxDpr: 1.5 });
    if (!v) return;
    v.canvas.style.opacity = '0'; v.canvas.style.transition = 'opacity .6s ease';
    v.on('frame', function first() { if (v._shown) return; v._shown = true; requestAnimationFrame(function () { v.canvas.style.opacity = '1'; setTimeout(function () { stage.style.backgroundImage = 'none'; }, 700); }); });
    v.setModel(P.get(PRODUCT)); v.xrayIds = D.shell;
    root.classList.add('sx-js');
    var ns = 'http://www.w3.org/2000/svg', ov = el('div', 'sx-ov'), svg = doc.createElementNS(ns, 'svg'); ov.appendChild(svg); pin.appendChild(ov);
    ov.style.zIndex = 3;
    var lines = pins.map(function () { var l = doc.createElementNS(ns, 'line'); svg.appendChild(l); var c = doc.createElementNS(ns, 'circle'); c.setAttribute('r', '2.6'); svg.appendChild(c); return [l, c]; });
    var prog = el('div', 'sx-prog'); [0, 1, 2, 3].forEach(function () { prog.appendChild(el('i')); }); pin.appendChild(prog);
    var progI = $$('i', prog);
    var LEFT = (D.hero && D.hero.left) || {}, shown = pins.map(function () { return 0; });
    function layoutPins() {
      var pr = pin.getBoundingClientRect(), sr = stage.getBoundingClientRect(), ox = sr.left - pr.left, oy = sr.top - pr.top;
      var A = {}; v.anchors().forEach(function (a) { A[a.id] = a; });
      var cols = [[], []];
      pins.forEach(function (p, i) {
        var id = p.getAttribute('data-sn-pin'), a = A[id];
        if (!a || getComputedStyle(p).display === 'none') { lines[i][0].style.strokeOpacity = 0; lines[i][1].style.opacity = 0; return; }
        cols[LEFT[id] ? 0 : 1].push({ p: p, i: i, ax: ox + a.x, ay: oy + a.y, h: p.offsetHeight, w: p.offsetWidth });
      });
      var narrow = sr.width < 560, top = oy + (narrow ? 12 : 70), bottom = oy + sr.height - (narrow ? 12 : 70);
      cols.forEach(function (col, side) {
        col.sort(function (a, b) { return a.ay - b.ay; });
        var y = top;
        col.forEach(function (c) { c.y = Math.max(c.ay - c.h / 2, y); y = c.y + c.h + 14; });
        var over = y - 14 - bottom; if (over > 0) col.forEach(function (c) { c.y -= over; });
        col.forEach(function (c) {
          var x = side ? ox + sr.width - c.w - (narrow ? 8 : 28) : ox + (narrow ? 8 : 28);
          c.p.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(c.y) + 'px)';
          var ex = side ? x : x + c.w, ey = c.y + c.h / 2, L = lines[c.i];
          L[0].setAttribute('x1', c.ax); L[0].setAttribute('y1', c.ay); L[0].setAttribute('x2', ex); L[0].setAttribute('y2', ey);
          L[0].style.strokeOpacity = shown[c.i] ? 0.4 : 0; L[1].setAttribute('cx', c.ax); L[1].setAttribute('cy', c.ay); L[1].style.opacity = shown[c.i] ? 1 : 0;
        });
      });
    }
    v.on('frame', layoutPins);
    function setStep(n) {
      intro.classList.toggle('sx-off', n > 0);
      steps.forEach(function (s, i) { s.classList.toggle('sx-on', i + 1 === n); });
      progI.forEach(function (b, i) { b.classList.toggle('sx-on', i <= n); });
    }
    function setPins(k) {
      var ch = false;
      pins.forEach(function (p, i) { var on = i < k; if (on !== !!shown[i]) { shown[i] = on ? 1 : 0; p.classList.toggle('sx-on', on); ch = true; } });
      if (ch) v.kick();
    }
    pins.forEach(function (p) {
      var id = p.getAttribute('data-sn-pin');
      p.addEventListener('mouseenter', function () { v.select(id, true); });
      p.addEventListener('mouseleave', function () { v.select(null, true); });
    });
    v.on('pick', function (r) { v.select(r.id && pid(r.id) !== v.sel ? pid(r.id) : null, true); });
    if (reduced) { setStep(0); setPins(pins.length); return; }
    function canStick() {
      var clip = G.CSS && G.CSS.supports && G.CSS.supports('overflow', 'clip');
      for (var e = root.parentElement; e && e !== doc.body && e !== doc.documentElement; e = e.parentElement) {
        var cs = getComputedStyle(e);
        if (/hidden|auto|scroll/.test(cs.overflowX + ' ' + cs.overflowY)) { if (clip) e.style.overflow = 'clip'; else return false; }
      }
      return true;
    }
    root.classList.add('sx-scrub');
    if (!canStick()) root.classList.add('sx-tf');
    var last = -1, ticking = false, step = 0;
    function update() {
      ticking = false;
      var r = root.getBoundingClientRect(), vh = G.innerHeight, span = r.height - vh;
      if (span <= 0) return;
      if (root.classList.contains('sx-tf')) { pin.style.transform = 'translateY(' + Math.min(Math.max(-r.top, 0), span) + 'px)'; }
      else if (r.top < -40 && r.bottom > vh + 40 && Math.abs(pin.getBoundingClientRect().top) > 3) { root.classList.add('sx-tf'); pin.style.transform = 'translateY(' + Math.min(Math.max(-r.top, 0), span) + 'px)'; }
      var p = Math.min(Math.max(-r.top / span, 0), 1);
      if (Math.abs(p - last) < 0.0005) return; last = p;
      var n = p < 0.1 ? 0 : p < 0.33 ? 1 : p < 0.58 ? 2 : 3;
      if (n !== step) { step = n; setStep(n); track('syn_hero_step', { step: n }); }
      /* 1: assembly as a CAD drawing, 2: shaded again with the outer shell see-through (engine layer), 3: knowledge pins */
      v.shade = v.tShade = 1 - sm(0.12, 0.26, p) + sm(0.34, 0.44, p);
      v.xray = v.tXray = sm(0.38, 0.5, p) - sm(0.62, 0.72, p);
      v.partTint = v.xray > 0.01 ? { engine: 0.5 * v.xray } : null;
      v.tYaw = 0.95 - 0.55 * sm(0.08, 0.7, p); v.tPitch = 0.2 + 0.12 * sm(0.3, 0.55, p) - 0.04 * sm(0.62, 0.8, p); v.tZoom = 1 + 0.06 * sm(0.55, 0.8, p);
      v.userTouched = true;
      setPins(Math.floor(sm(0.66, 0.9, p) * (pins.length + 0.999)));
      v.kick();
    }
    function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
    G.addEventListener('scroll', onScroll, { passive: true });
    G.addEventListener('resize', onScroll);
    setStep(0); update();
  }

  /* ---------- 02 a better way to build ---------- */
  function Better(root) {
    var stage = $('[data-sn-scatter="stage"]', root), calm = $('[data-sn-calm="stage"]', root); if (!stage || !calm) return;
    var scraps = $$('.sn-scrap', root), ns = 'http://www.w3.org/2000/svg';
    root.classList.add('sx-js');
    var pos = [[4, 6], [52, 2], [22, 30], [62, 34], [8, 62], [44, 66], [70, 74], [30, 86]];
    var tangle = doc.createElementNS(ns, 'svg'); tangle.setAttribute('class', 'sx-tangle'); tangle.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none';
    stage.insertBefore(tangle, stage.firstChild);
    var tags = [];
    var img = el('img', 'sx-calm-img'); img.alt = ''; calm.appendChild(img);
    var ov = el('div', 'sx-ov'), osvg = doc.createElementNS(ns, 'svg'); ov.appendChild(osvg); calm.appendChild(ov);
    scraps.forEach(function (s) {
      var c = el('span', 'sx-calm-tag', esc(s.textContent)); c.setAttribute('data-sn-part', s.getAttribute('data-sn-part')); calm.appendChild(c); tags.push(c);
      function hl(on) { s.classList.toggle('sx-hl', on); c.classList.toggle('sx-hl', on); }
      [s, c].forEach(function (e) { e.addEventListener('mouseenter', function () { hl(true); }); e.addEventListener('mouseleave', function () { hl(false); }); });
    });
    var snapW = 0, anchors = [];
    function layout() {
      var W = stage.clientWidth, H = stage.clientHeight; if (!W) return;
      tangle.innerHTML = '';
      var pts = scraps.map(function (s, i) {
        var x = pos[i][0] / 100 * W, y = pos[i][1] / 100 * H; x = Math.max(0, Math.min(x, W - s.offsetWidth - 4)); y = Math.max(0, Math.min(y, H - s.offsetHeight - 4));
        s.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px) rotate(' + D.better.scrapRot[i] + 'deg)';
        return [x + s.offsetWidth / 2, y + s.offsetHeight / 2];
      });
      [[0, 3], [1, 4], [2, 6], [5, 1], [7, 2], [3, 5], [6, 0], [4, 7]].forEach(function (e) {
        var a = pts[e[0]], b = pts[e[1]], mx = (a[0] + b[0]) / 2 + (e[0] % 2 ? 60 : -60), my = (a[1] + b[1]) / 2 + (e[1] % 2 ? -40 : 40);
        var pth = doc.createElementNS(ns, 'path'); pth.setAttribute('d', 'M' + a[0] + ' ' + a[1] + ' Q' + mx + ' ' + my + ' ' + b[0] + ' ' + b[1]); tangle.appendChild(pth);
      });
      var CW = calm.clientWidth, CH = calm.clientHeight; if (!CW) return;
      if (Math.abs(CW - snapW) > 20) {
        var s = snap(PRODUCT, { w: Math.round(CW * 0.64), h: CH, style: 'drawing', digitalEdge: TEAL, grid: false, fit: 0.92, yaw: 0.75, pitch: 0.2 });
        if (s) { img.src = s.url; img.style.left = Math.round(CW * 0.18) + 'px'; img.style.width = Math.round(CW * 0.64) + 'px'; anchors = s.anchors.map(function (a) { return { id: a.id, x: a.x + CW * 0.18, y: a.y }; }); snapW = CW; }
      }
      var A = {}; anchors.forEach(function (a) { A[a.id] = a; });
      osvg.innerHTML = '';
      var cols = [[], []];
      tags.forEach(function (c) { var a = A[c.getAttribute('data-sn-part')]; if (!a) { c.style.display = 'none'; return; } cols[a.x < CW * 0.5 ? 0 : 1].push({ c: c, a: a }); });
      cols.forEach(function (col, side) {
        col.sort(function (p, q) { return p.a.y - q.a.y; });
        col.forEach(function (o, k) {
          var h = o.c.offsetHeight, w = o.c.offsetWidth, y = (k + 1) / (col.length + 1) * CH - h / 2, x = side ? CW - w : 0;
          o.c.style.left = x + 'px'; o.c.style.top = y + 'px';
          var l = doc.createElementNS(ns, 'line'); l.setAttribute('x1', o.a.x); l.setAttribute('y1', o.a.y); l.setAttribute('x2', side ? x : x + w); l.setAttribute('y2', y + h / 2); osvg.appendChild(l);
          var d = doc.createElementNS(ns, 'circle'); d.setAttribute('cx', o.a.x); d.setAttribute('cy', o.a.y); d.setAttribute('r', '2.4'); osvg.appendChild(d);
        });
      });
    }
    layout();
    if (!reduced) scraps.forEach(function (s, i) { s.style.setProperty('--dx', (i % 2 ? 5 : -5) + 'px'); s.style.setProperty('--dy', (i % 3 ? -6 : 6) + 'px'); s.style.animationDelay = (-i * 0.9) + 's'; s.classList.add('sx-drift'); });
    if (G.ResizeObserver) new ResizeObserver(function () { layout(); }).observe(calm);
  }

  /* ---------- 03 start with your engineering ---------- */
  function Engineering(root) {
    var cadStage = $('[data-sn-cadview]', root), synStage = $('[data-sn-viewer="engineering"]', root), props = $('[data-sn-props]', root), bridge = $('[data-sn-bridge]', root);
    var items = $$('.sn-tree-item', root);
    if (bridge && !reduced) [0, 0.8, 1.6].forEach(function (d) { var dot = el('span', 'sx-dot'); dot.style.animationDelay = d + 's'; bridge.appendChild(dot); });
    var cad = viewer(cadStage, { fit: 0.86, yaw: 0.8, pitch: 0.25, style: 'lines', lineColor: '#3A4A48', grid: false, hover: false });
    var syn = viewer(synStage, { fit: 0.86, yaw: 0.8, pitch: 0.25, maxDpr: 1.5 });
    if (cad) cad.setModel(P.get(PRODUCT));
    if (syn) syn.setModel(P.get(PRODUCT));
    function sel(id) {
      id = pid(id);
      items.forEach(function (i) { i.classList.toggle('sx-on', i.getAttribute('data-sn-part') === id); });
      var inner = D.inner.indexOf(id) >= 0;
      [cad, syn].forEach(function (v) { if (!v) return; v.select(id, true); v.xrayIds = D.shell; v.tXray = inner ? 1 : 0; v.kick(); });
      var p = D.parts[id];
      if (!props) return;
      if (!p) { props.innerHTML = '<p class="sx-hint">' + esc(t(D.ui.pick)) + '</p>'; return; }
      props.innerHTML = '<div class="sx-props"><p class="sx-props-k">' + esc(t(D.ui.fromCad)) + '</p><h3 class="sx-props-h">' + esc(t(p[0])) + '</h3><dl>' +
        '<div><dt>' + esc(t(D.ui.pn)) + '</dt><dd>' + p[1] + '</dd></div><div><dt>' + esc(t(D.ui.rev)) + '</dt><dd>' + p[2] + '</dd></div>' +
        '<div><dt>' + esc(t(D.ui.material)) + '</dt><dd>' + esc(t(p[3])) + '</dd></div><div><dt>' + esc(t(D.ui.linked)) + '</dt><dd>' + p[4] + ' ' + esc(t(D.ui.items)) + '</dd></div></dl></div>';
    }
    items.forEach(function (i) { btn(i, function () { sel(i.getAttribute('data-sn-part')); track('syn_eng_select', { part: i.getAttribute('data-sn-part') }); }); });
    [cad, syn].forEach(function (v) { if (v) v.on('pick', function (r) { if (r.id) sel(r.id); }); });
    sel('engine');
  }

  /* ---------- 04 Synode AI ---------- */
  function AI(root) {
    var box = $('[data-sn-ai]', root), stage = $('[data-sn-viewer="ai"]', root), promptEl = $('[data-sn-prompt]', root), run = $('[data-sn-act="run"]', root);
    var plan = $$('.sn-plan-step', root), lis = $$('.sn-tasks li', root), tasks = $$('.sn-task', root);
    var v = viewer(stage, { fit: 0.8, yaw: 0.85, pitch: 0.24, hover: false, dark: true });
    if (v) v.setModel(P.get(PRODUCT));
    root.classList.add('sx-js');
    var col = tasks.length ? tasks[0].closest('.sn-ai-col') : null, row = el('div', 'sx-row'), msg = el('p', 'sx-msg'), timers = [], phase = 'idle';
    msg.setAttribute('aria-live', 'polite');
    var gen = el('a', 'sx-b is-light', esc(t(D.ai.generate))); gen.href = '#'; gen.setAttribute('role', 'button');
    var appr = el('a', 'sx-b is-light', esc(t(D.ai.approveAll))); appr.href = '#'; appr.setAttribute('role', 'button');
    if (col) { col.appendChild(row); col.appendChild(msg); }
    var full = t(D.ai.typing);
    function clear() { timers.forEach(clearTimeout); timers = []; }
    function T(fn, ms) { timers.push(later(fn, ms)); }
    function key(a) { return a.getAttribute('data-sn-task'); }
    function union(onlyChecked) {
      var u = []; tasks.forEach(function (a) { if (onlyChecked && a.getAttribute('aria-checked') !== 'true') return; D.ai.tasks[key(a)].parts.forEach(function (p) { if (u.indexOf(p) < 0) u.push(p); }); });
      return u;
    }
    function status(a, txt, ok) {
      var s = $('.sx-st', a); if (!s) { s = el('span', 'sx-st'); a.lastElementChild.appendChild(s); }
      s.textContent = txt; s.classList.toggle('is-ok', !!ok);
    }
    function reset() {
      clear(); phase = 'idle'; row.innerHTML = ''; msg.textContent = '';
      plan.forEach(function (p) { p.classList.remove('sx-on', 'sx-ok'); });
      lis.forEach(function (l) { l.classList.remove('sx-in'); var x = $('.sx-act', l); if (x) x.remove(); });
      tasks.forEach(function (a) { a.setAttribute('aria-checked', 'true'); var s = $('.sx-st', a); if (s) s.remove(); });
      if (v) { v.setGhost(null); v.select(null, true); }
    }
    function stepPlan(i) { plan.forEach(function (p, j) { p.classList.toggle('sx-ok', j < i); p.classList.toggle('sx-on', j === i); }); }
    function go() {
      reset(); phase = 'plan'; run.textContent = t(D.ai.again);
      stepPlan(0);
      T(function () { stepPlan(1); if (v) v.setGhost(union(false)); }, 700);
      T(function () { stepPlan(2); lis.forEach(function (l, i) { T(function () { l.classList.add('sx-in'); }, i * 110); }); }, 1500);
      T(function () { phase = 'choose'; row.appendChild(gen); }, 1500 + lis.length * 110 + 200);
      track('syn_ai_run', {});
    }
    function draft() {
      var sel = tasks.filter(function (a) { return a.getAttribute('aria-checked') === 'true'; });
      if (!sel.length) { msg.textContent = t(D.ai.pickFirst); return; }
      phase = 'draft'; row.innerHTML = ''; msg.textContent = ''; stepPlan(3);
      if (v) v.setGhost(union(true));
      tasks.forEach(function (a) { if (a.getAttribute('aria-checked') !== 'true') status(a, t(D.ai.status.skipped)); });
      sel.forEach(function (a, i) {
        status(a, t(D.ai.status.writing));
        T(function () {
          status(a, t(D.ai.tasks[key(a)].out) + '. ' + t(D.ai.status.draft));
          var act = el('div', 'sx-act'), ok = el('a', '', esc(t(D.ai.approve))); ok.href = '#'; ok.setAttribute('role', 'button');
          act.appendChild(ok); a.parentNode.appendChild(act);
          btn(ok, function () { approve(a); });
        }, 700 + i * 550);
      });
      T(function () { phase = 'review'; stepPlan(4); row.appendChild(appr); }, 700 + sel.length * 550 + 100);
      track('syn_ai_draft', { n: sel.length });
    }
    function approve(a) {
      status(a, t(D.ai.tasks[key(a)].out) + '. ' + t(D.ai.status.approved), true);
      var x = $('.sx-act', a.parentNode); if (x) x.remove();
      var left = tasks.filter(function (b) { var s = $('.sx-st', b); return b.getAttribute('aria-checked') === 'true' && !(s && s.classList.contains('is-ok')); });
      if (!left.length) { phase = 'done'; row.innerHTML = ''; plan.forEach(function (p) { p.classList.remove('sx-on'); p.classList.add('sx-ok'); }); msg.textContent = t(D.ai.done); track('syn_ai_approved', {}); }
    }
    btn(gen, draft);
    btn(appr, function () { tasks.forEach(function (a) { if (a.getAttribute('aria-checked') === 'true' && $('.sx-act', a.parentNode)) approve(a); }); });
    tasks.forEach(function (a) {
      btn(a, function () {
        if (phase !== 'choose' && phase !== 'idle') return;
        a.setAttribute('aria-checked', a.getAttribute('aria-checked') === 'true' ? 'false' : 'true');
        if (v) v.setGhost(union(true));
      });
      a.addEventListener('mouseenter', function () { if (v) v.setGhost(D.ai.tasks[key(a)].parts); });
      a.addEventListener('mouseleave', function () { if (v) v.setGhost(phase === 'idle' ? null : union(phase !== 'plan')); });
    });
    btn(run, go);
    function type(done) {
      if (reduced) { promptEl.textContent = full; done(); return; }
      promptEl.textContent = ''; promptEl.classList.add('sx-typing'); var i = 0;
      (function tick() { i++; promptEl.textContent = full.slice(0, i); if (i < full.length) setTimeout(tick, 22); else { promptEl.classList.remove('sx-typing'); done(); } })();
    }
    whenNear(box, function () { type(function () { later(go, 400); }); }, '-20% 0px');
  }

  /* ---------- 05 Synode Studio ---------- */
  function Studio(root) {
    var stage = $('[data-sn-viewer="studio"]', root); if (!stage) return;
    var v = viewer(stage, { fit: 0.84, yaw: 0.8, pitch: 0.24, digitalEdge: TEAL, maxDpr: 1.5 });
    if (v) v.setModel(P.get(PRODUCT));
    var chip = el('div', 'sx-chip is-soft'); stage.appendChild(chip);
    var stepI = 0, app = 'instructions', SD = D.studio;
    function ui(k) { return $('[data-sn-ui="' + k + '"]', root); }
    function a(label, cls) { var x = el('a', 'sx-b ' + (cls || ''), esc(label)); x.href = '#'; x.setAttribute('role', 'button'); return x; }
    function resetView() { if (!v) return; v.hidden = {}; v.tXray = 0; v.setGhost(null); v.select(null, true); v.easeExplode(false); v.setStyle('shaded'); }
    function renderStep() {
      var u = ui('instructions'), s = SD.steps[stepI], n = SD.steps.length;
      u.innerHTML = '<p class="sx-step-k">' + esc(fmt(t(SD.stepOf), { i: stepI + 1, n: n })) + '</p><div class="sx-bar"><i style="width:' + Math.round((stepI + 1) / n * 100) + '%"></i></div><h4 class="sx-step-h">' + esc(t(s[0])) + '</h4><p class="sx-step-p">' + esc(t(s[1])) + '</p><div class="sx-btns"></div>';
      var bx = $('.sx-btns', u), prev = a(t(SD.prev), 'is-ghost'), next = a(stepI === n - 1 ? t(SD.restart) : t(SD.next));
      if (stepI === 0) prev.setAttribute('aria-disabled', 'true');
      bx.appendChild(prev); bx.appendChild(next);
      btn(prev, function () { if (stepI > 0) { stepI--; renderStep(); } });
      btn(next, function () { stepI = stepI === n - 1 ? 0 : stepI + 1; renderStep(); track('syn_studio_step', { step: stepI }); });
      if (v) { v.setGhost(s[2]); v.select(s[2][0], true); v.exTarget = s[3]; v.kick(); }
    }
    var built = {};
    var builders = {
      knowledge: function (u) {
        var ar = SD.article;
        u.innerHTML = '<div class="sx-card"><h4>' + esc(t(ar.t)) + '</h4><p>' + esc(t(ar.p)) + '</p><div class="sx-links">' + ar.parts.map(function (p) { return '<a href="#" role="button" data-p="' + p + '">' + esc(pname(p)) + '</a>'; }).join('') + '</div></div><div class="sx-qa"><button type="button" class="sx-q">' + esc(t(SD.q)) + '</button></div>';
        $$('[data-p]', u).forEach(function (x) { btn(x, function () { if (v) v.select(x.getAttribute('data-p'), true); }); });
        btn($('.sx-q', u), function (e, b) { if ($('.sx-a', u)) return; var ans = el('p', 'sx-a', esc(t(SD.a)) + '<small>' + esc(t(D.ui.sources)) + ': ' + esc(t(SD.src)) + '</small>'); b.parentNode.appendChild(ans); if (v) { v.setGhost([SD.askPart]); v.select(SD.askPart, true); } track('syn_studio_ask', {}); });
      },
      viewer: function (u) {
        var V = SD.viewer, ex = a(t(V.explode), 'is-ghost'), dr = a(t(V.drawing), 'is-ghost'), sh = a(t(V.share));
        var bx = el('div', 'sx-btns'); bx.appendChild(ex); bx.appendChild(dr); bx.appendChild(sh); u.appendChild(bx); u.appendChild(el('p', 'sx-hint', esc(t(V.hint))));
        u._ex = ex; u._dr = dr;
        btn(ex, function () { u._exOn = !u._exOn; ex.textContent = t(u._exOn ? V.assemble : V.explode); if (v) v.easeExplode(u._exOn); });
        btn(dr, function () { u._drOn = !u._drOn; dr.textContent = t(u._drOn ? V.shaded : V.drawing); if (v) v.setStyle(u._drOn ? 'drawing' : 'shaded'); });
        btn(sh, function () { try { navigator.clipboard.writeText(location.href.split('#')[0] + '#synode-studio'); } catch (er) { /* ignore */ } sh.textContent = t(V.copied); setTimeout(function () { sh.textContent = t(V.share); }, 1600); });
      },
      customizer: function (u) {
        SD.cust.forEach(function (c) {
          u.appendChild(el('p', 'sx-seg-l', esc(t(c[1]))));
          var seg = el('div', 'sx-seg'); seg.setAttribute('data-opt', c[0]); u.appendChild(seg);
          c[2].forEach(function (o, i) {
            var x = el('a', '', esc(t(o))); x.href = '#'; x.setAttribute('role', 'button'); x.setAttribute('aria-pressed', i === 0 ? 'true' : 'false'); seg.appendChild(x);
            btn(x, function () { $$('a', seg).forEach(function (y) { y.setAttribute('aria-pressed', y === x ? 'true' : 'false'); }); applyCust(); track('syn_customize', { opt: c[0], v: i }); });
          });
        });
        u.appendChild(el('p', 'sx-hint', esc(t(SD.custNote))));
        var sh = a(t(SD.custShare), 'is-ghost'), bx = el('div', 'sx-btns'); bx.appendChild(sh); u.appendChild(bx);
        btn(sh, function () { sh.textContent = t(SD.viewer.copied); setTimeout(function () { sh.textContent = t(SD.custShare); }, 1600); });
      },
      more: function (u) {
        var tl = el('div', 'sx-tiles'); u.appendChild(tl);
        SD.more.forEach(function (m) {
          var x = el('a', '', esc(t(m[0]))); x.href = '#'; x.setAttribute('role', 'button'); x.setAttribute('aria-pressed', 'false'); tl.appendChild(x);
          btn(x, function () { $$('a', tl).forEach(function (y) { y.setAttribute('aria-pressed', y === x ? 'true' : 'false'); }); if (v) { v.setGhost(m[1]); v.select(m[1][0], true); } });
        });
      }
    };
    function applyCust() {
      if (!v) return;
      $$('[data-sn-ui="customizer"] .sx-seg', root).forEach(function (seg) {
        var second = $$('a', seg)[1].getAttribute('aria-pressed') === 'true';
        v.hidden[seg.getAttribute('data-opt')] = second ? 1 : 0;
      });
      v.kick();
    }
    function show(k) {
      app = k;
      $$('[data-sn-panel]', root).forEach(function (p) { p.classList.toggle('is-active', p.getAttribute('data-sn-panel') === k); });
      var tab = $('[data-sn-app="' + k + '"]', root);
      chip.textContent = (tab ? tab.childNodes[0].textContent.trim() : k) + ', ' + D.product.name;
      resetView();
      if (k === 'instructions') renderStep();
      else if (!built[k] && builders[k]) { builders[k](ui(k)); built[k] = 1; }
      if (k === 'customizer') applyCust();
      if (k === 'viewer') { var u = ui('viewer'); u._exOn = false; u._drOn = false; if (u._ex) u._ex.textContent = t(SD.viewer.explode); if (u._dr) u._dr.textContent = t(SD.viewer.drawing); }
      track('syn_studio_app', { app: k });
    }
    if (v) v.on('pick', function (r) { if (app === 'viewer' || app === 'knowledge') v.select(r.id ? pid(r.id) : null, true); });
    group($$('[data-sn-app]', root), function (b) { show(b.getAttribute('data-sn-app')); });
    show('instructions');
  }

  /* ---------- 06 Synode Flows (coming soon) ---------- */
  function Flows(root) {
    var nodes = $$('.sn-node', root), detail = $('[data-sn-flow-detail]', root), runB = $('[data-sn-act="runflow"]', root), dev = $('[data-sn-act="dev"]', root);
    root.classList.add('sx-js');
    var timers = [], state = 'idle';
    var act = group(nodes, function (b) { detail.textContent = t(D.flows.detail[+b.getAttribute('data-sn-node')]); }, 'aria-pressed');
    function clear() { timers.forEach(clearTimeout); timers = []; }
    function mark(i) { nodes.forEach(function (n, j) { n.classList.toggle('sx-done', j < i); n.classList.toggle('sx-run', j === i); }); if (nodes[i]) { act(nodes[i]); detail.textContent = t(D.flows.detail[i]); } }
    function runTo(from, to, then) { for (var i = from; i <= to; i++) (function (k) { timers.push(later(function () { mark(k); if (k === to && then) then(); }, (k - from) * 900)); })(i); }
    btn(runB, function () {
      if (state === 'running') return;
      if (state === 'waiting') {
        state = 'running'; runB.textContent = t(D.flows.running);
        runTo(4, 4, function () { timers.push(later(function () { nodes.forEach(function (n) { n.classList.remove('sx-run'); n.classList.add('sx-done'); }); detail.textContent = t(D.flows.done); state = 'idle'; runB.textContent = t(D.flows.run); track('syn_flow_done', {}); }, 900)); });
        return;
      }
      clear(); state = 'running'; runB.textContent = t(D.flows.running); nodes.forEach(function (n) { n.classList.remove('sx-done', 'sx-run'); });
      runTo(0, 3, function () { state = 'waiting'; runB.textContent = t(D.flows.approve); detail.textContent = t(D.flows.detail[3]) + ' ' + t(D.flows.waiting) + '.'; });
      track('syn_flow_run', {});
    });
    btn(dev, function () { var open = !root.classList.contains('sx-dev-open'); root.classList.toggle('sx-dev-open', open); dev.setAttribute('aria-expanded', open ? 'true' : 'false'); dev.textContent = t(open ? D.flows.devHide : D.flows.devShow); });
  }

  /* ---------- 07 connected to the source ---------- */
  function Source(root) {
    var stage = $('[data-sn-viewer="source"]', root); if (!stage) return;
    var v = viewer(stage, { fit: 0.82, yaw: 0.75, pitch: 0.22, maxDpr: 1.5 });
    var b = $('[data-sn-act="change"]', root), lab = $('[data-sn-bind="rev"]', root), steps = $$('.sn-tl-step', root), rows = $$('.sn-aff-row', root);
    var tag = el('div', 'sx-tag3d', D.source.tagB); stage.appendChild(tag);
    var isC = false, timers = [], part = D.source.part;
    if (v) {
      v.setModel(P.get(PRODUCT)); v.select(part, true);
      v.on('frame', function () { var a = null; v.anchors().forEach(function (x) { if (x.id === part) a = x; }); if (a) { tag.style.left = a.x + 'px'; tag.style.top = a.y + 'px'; } });
    }
    function reset() {
      timers.forEach(clearTimeout); timers = []; isC = false;
      if (v) { v.setModel(P.get(PRODUCT), true); v.select(part, true); v.setGhost(null); }
      tag.textContent = D.source.tagB; tag.classList.remove('is-new'); lab.textContent = t(D.source.relB); b.textContent = t(D.source.sim);
      steps.forEach(function (s) { s.classList.remove('sx-on', 'sx-ok'); }); rows.forEach(function (r) { r.classList.remove('sx-hit'); });
    }
    function sim() {
      timers.forEach(clearTimeout); timers = []; isC = true; b.textContent = t(D.source.back);
      if (v) { v.setModel(P.get(PRODUCT_C), true); v.select(part, true); v.setGhost([part]); }
      tag.textContent = D.source.tagC; tag.classList.add('is-new');
      steps.forEach(function (s, i) {
        timers.push(later(function () {
          if (i > 0) { steps[i - 1].classList.remove('sx-on'); steps[i - 1].classList.add('sx-ok'); }
          s.classList.add('sx-on');
          if (i === 2) rows.forEach(function (r, j) { timers.push(later(function () { r.classList.add('sx-hit'); }, j * 110)); });
          if (i === 3) { lab.textContent = t(D.source.wait); if (v) v.setGhost(null); }
          if (i === steps.length - 1) timers.push(later(function () { s.classList.remove('sx-on'); s.classList.add('sx-ok'); lab.textContent = t(D.source.relC); }, 600));
        }, i * 700));
      });
      track('syn_change_sim', {});
    }
    btn(b, function () { if (isC) reset(); else sim(); });
  }

  /* ---------- 08 knowledge wherever work happens ---------- */
  function Knowledge(root) {
    var stage = $('[data-sn-envstage]', root); if (!stage) return;
    var cache = {};
    function shot(env, w, h) {
      var k = env + w + 'x' + h; if (cache[k]) return cache[k];
      var cfg = D.knowledge[env], o = { w: w, h: h, grid: false, fit: 0.82, yaw: env === 'portal' ? -0.6 : 0.8, pitch: 0.22 };
      if (cfg.parts.length) { o.partTint = {}; cfg.parts.forEach(function (p) { o.partTint[p] = 0.5; }); }
      if (env === 'training') { o.style = 'drawing'; o.digitalEdge = TEAL; o.partTint = { brakes: 0.6 }; }
      var s = snap(PRODUCT, o); return (cache[k] = s ? s.url : '');
    }
    function render(env) {
      var cfg = D.knowledge[env], u = cfg.ui, W = stage.clientWidth || 700;
      stage.innerHTML = '';
      var dev = el('div', 'sx-dev is-' + cfg.dev); stage.appendChild(dev);
      if (cfg.dev === 'chat') {
        dev.innerHTML = '<div class="sx-addr"><i></i><i></i><i></i><span>' + esc(FR ? 'Votre assistant' : 'Your assistant') + '</span></div><div class="sx-chatlog"><p class="is-me">' + esc(t(u[0])) + '</p><p class="is-ai">' + esc(t(u[1])) + '<span class="sx-chatimg"></span><small>' + esc(t(D.ui.sources)) + ': ' + esc(t(u[2])) + '</small></p></div>';
        $('.sx-chatimg', dev).style.backgroundImage = 'url(' + shot(env, 460, 220) + ')';
        return;
      }
      var head = cfg.dev === 'browser' ? '<div class="sx-addr"><i></i><i></i><i></i><span>' + esc(t(u[0])) + '</span></div>' : '';
      var w = cfg.dev === 'phone' ? 260 : Math.round(W * 0.8), h = cfg.dev === 'phone' ? 520 : Math.round(w * 0.62);
      dev.innerHTML = head + '<div class="sx-scr"><img alt=""><div class="sx-ui">' + (cfg.dev === 'browser' ? '' : '<b>' + esc(t(u[0])) + '</b>') + '<strong>' + esc(t(u[1])) + '</strong>' + (env === 'apps' ? '<code>' + esc(t(u[2])) + '</code>' : '<p>' + esc(t(u[2])) + '</p>') + '</div></div>';
      $('.sx-scr img', dev).src = shot(env, w, h);
    }
    var caps = $$('[data-sn-cap]', root);
    group($$('[data-sn-env]', root), function (b) {
      var env = b.getAttribute('data-sn-env');
      caps.forEach(function (c) { c.classList.toggle('is-active', c.getAttribute('data-sn-cap') === env); });
      render(env); track('syn_env', { env: env });
    });
    render('workstation');
  }

  /* ---------- 09 Synode Analytics ---------- */
  function Analytics(root) {
    var loop = $('[data-sn-loop]', root), stage = $('[data-sn-viewer="analytics"]', root), items = $$('.sn-loop-item', root);
    var ns = 'http://www.w3.org/2000/svg';
    if (loop) {
      loop.classList.add('sx-on');
      var center = el('span', 'sx-center'); loop.appendChild(center);
      var s = snap(PRODUCT, { w: 300, h: 300, style: 'drawing', digitalEdge: TEAL, grid: false, fit: 0.92 }); if (s) center.style.backgroundImage = 'url(' + s.url + ')';
      var svg = doc.createElementNS(ns, 'svg'); svg.setAttribute('class', 'sx-loopsvg'); svg.setAttribute('viewBox', '0 0 100 100');
      svg.innerHTML = '<circle class="ring" cx="50" cy="50" r="38"/>' + (reduced ? '' : '<circle class="dot" r="1.6"><animateMotion dur="9s" repeatCount="indefinite" path="M50,12 a38,38 0 1,1 -0.01,0"/></circle>');
      loop.insertBefore(svg, loop.firstChild);
      items.forEach(function (it, i) { var ang = -Math.PI / 2 + i / items.length * Math.PI * 2; it.style.left = (50 + Math.cos(ang) * 38) + '%'; it.style.top = (50 + Math.sin(ang) * 38) + '%'; });
    }
    var v = viewer(stage, { fit: 0.84, yaw: 0.75, pitch: 0.24, maxDpr: 1.5 });
    if (v) { v.setModel(P.get(PRODUCT)); v.partTint = D.analytics.heat; v.partTintColor = S.hex('#2ED3B4'); v.kick(); }
    if (stage) stage.appendChild(el('div', 'sx-legend', '<span>' + esc(FR ? 'Temps passé' : 'Time spent') + '</span><i></i>'));
    function ping() { if (!items[0]) return; items[0].classList.add('sx-ping'); setTimeout(function () { items[0].classList.remove('sx-ping'); }, 1800); }
    $$('[data-sn-send]', root).forEach(function (x) {
      btn(x, function () {
        var li = x.closest('.sn-feed-item'); if (li.classList.contains('sx-sent')) return;
        var p = x.getAttribute('data-sn-send'); li.classList.add('sx-sent'); x.textContent = fmt(t(D.analytics.sent), { p: pname(p) }); x.setAttribute('aria-disabled', 'true');
        if (v) { v.select(p, true); setTimeout(function () { v.select(null, true); }, 2200); }
        ping(); track('syn_an_send', { part: p });
      });
    });
  }


  /* ---------- build on Synode: an agent, the API and an embed reading the same product data ---------- */
  function Platform(root) {
    var code = $('[data-sn-code]', root), stage = $('[data-sn-viewer="platform"]', root); if (!code) return;
    var v = stage ? viewer(stage, { fit: 0.84, yaw: 0.62, pitch: 0.26, hover: false, dark: true, grid: false, maxDpr: 1.5 }) : null;
    if (v) { v.setModel(P.get(PRODUCT)); v.xrayIds = D.shell; }
    root.classList.add('sx-js');
    var PD = D.platform, timers = [];
    function line(cls, k, txt) { var p = el('p', 'sx-cl ' + cls); if (k) p.appendChild(el('span', 'sx-ck', esc(k))); p.appendChild(el('span', 'sx-ct', esc(txt))); return p; }
    function focus(part) { if (!v) return; v.select(part, true); v.tXray = 1; v.kick(); }
    function show(k) {
      timers.forEach(clearTimeout); timers = [];
      var d = PD[k]; if (!d) return; code.innerHTML = '';
      if (v) { v.select(null, true); v.tXray = 0; v.kick(); }
      if (d.lines) {
        d.lines.forEach(function (L, i) { timers.push(later(function () { code.appendChild(line('is-' + L[0], t(L[1]), t(L[2]))); if (i === 2) focus(d.part); }, i * 700)); });
      } else {
        var pre = el('div', 'sx-pre');
        d.code.forEach(function (c) { pre.appendChild(el('span', 'sx-pl' + (/^webhook/.test(c) ? ' is-hook' : /^(GET|<)/.test(c) ? ' is-req' : ''), c ? esc(c) : '&nbsp;')); });
        code.appendChild(pre);
        if (d.note) code.appendChild(el('p', 'sx-cnote', esc(t(d.note))));
        timers.push(later(function () { focus(d.part); }, 300));
      }
      track('syn_platform_tab', { tab: k });
    }
    group($$('[data-sn-plat]', root), function (b) { show(b.getAttribute('data-sn-plat')); });
    whenNear(code, function () { show('agent'); }, '-15% 0px');
  }

  /* ---------- 10 industries: pre-rendered product images; procedural products render on the fly ---------- */
  function Industries(root) {
    $$('[data-sn-img],[data-sn-thumb]', root).forEach(function (e) {
      var im = e.getAttribute('data-sn-img');
      if (im) { P.image(im).then(function (u) { e.style.backgroundImage = 'url(' + u + ')'; }, function () { /* card keeps its text */ }); return; }
      var m = e.getAttribute('data-sn-thumb'), night = e.parentNode.classList.contains('is-night'), yaw = parseFloat(e.getAttribute('data-sn-yaw'));
      var w = e.clientWidth || 520, h = e.clientHeight || 300;
      var o = night ? { w: w, h: h, style: 'lines', lineColor: '#5FE0C6', grid: false, fit: 0.9, yaw: isNaN(yaw) ? 0.85 : yaw, pitch: 0.22 } : { w: w, h: h, grid: false, fit: 0.9, yaw: isNaN(yaw) ? 0.75 : yaw, pitch: 0.22 };
      var s = snap(m, o); if (s) e.style.backgroundImage = 'url(' + s.url + ')';
    });
  }

  /* ---------- working-session form → HubSpot Forms API (portal and form from data attributes) ---------- */
  var MEET = 'https://meetings.hubspot.com/eddine-alimat/synode';
  function SessionForm(root) {
    var f = $('[data-sn-form="hubspot"]', root); if (!f || f._sn) return; f._sn = 1;
    var done = $('[data-sn-form-done]', root), btnS = $('[type="submit"]', f), label = btnS ? btnS.value : '';
    var portal = f.getAttribute('data-hs-portal'), formId = f.getAttribute('data-hs-form'), started = false;
    var variant = function () { return doc.documentElement.getAttribute('data-ab') || ''; };
    whenNear(f, function () { track('syn_form_view', { form: 'session' }); }, '0px');
    f.addEventListener('focusin', function () { if (!started) { started = true; track('syn_form_start', { form: 'session' }); } });
    /* Webflow renames inputs on import (name → "field"), so fields are found by their ids first */
    function field(n) { return doc.getElementById('sn-f-' + n) || f.querySelector('[name="' + n + '"]'); }
    function val(n) { var e = field(n); return e ? String(e.value || '').trim() : ''; }
    function msg(t) { var m = $('.sx-ferr', f); if (!m) { m = el('p', 'sx-ferr'); m.setAttribute('role', 'alert'); f.appendChild(m); } m.textContent = t; }
    function post(rows) {
      var m = doc.cookie.match(/(?:^|;\s*)hubspotutk=([^;]+)/), body = { fields: rows.map(function (x) { return { objectTypeId: '0-1', name: x[0], value: x[1] }; }), context: { pageUri: location.href, pageName: doc.title } };
      if (m) body.context.hutk = m[1];
      return fetch('https://api.hsforms.com/submissions/v3/integration/submit/' + encodeURIComponent(portal) + '/' + encodeURIComponent(formId), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    }
    function send(rows) {
      return post(rows).then(function (r) {
        if (r.ok) return true;
        return r.text().then(function (t) {
          /* the HubSpot form may not define every field: drop rejected ones, keep their values in the message, retry once */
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
    function submit(ev) {
      ev.preventDefault(); ev.stopPropagation(); if (ev.stopImmediatePropagation) ev.stopImmediatePropagation();
      if (f._busy) return;
      var name = val('name'), email = val('email'), company = val('company'), interest = val('interest') || 'Not specified', bad = [];
      ['name', 'email', 'company'].forEach(function (n) { var e = field(n); if (e) e.classList.remove('sx-bad'); });
      if (!name) bad.push('name'); if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) bad.push('email'); if (!company) bad.push('company');
      if (bad.length) { bad.forEach(function (n) { var e = field(n); if (e) { e.classList.add('sx-bad'); e.setAttribute('aria-invalid', 'true'); } }); field(bad[0]).focus(); msg(bad[0] === 'email' ? 'Please enter your work email.' : 'Please fill in the highlighted fields.'); return; }
      f._busy = true; if (btnS) { btnS.disabled = true; btnS.value = 'Sending…'; }
      var parts = name.split(/\s+/), first = parts.shift(), last = parts.join(' ');
      var rows = [['email', email], ['firstname', first], ['lastname', last], ['company', company],
        ['message', 'Homepage working session request.\nFirst workflow: ' + interest + '\nHomepage variant: ' + (variant() || 'n/a')]];
      track('syn_form_submit', { form: 'session', interest: interest });
      send(rows.filter(function (x) { return x[1]; })).then(function () {
        track('syn_form_success', { form: 'session', interest: interest });
        var q = new URLSearchParams({ embed: 'true', firstName: first, lastName: last, email: email });
        f.style.display = 'none';
        done.innerHTML = '<p class="sx-done-h">Thanks, ' + esc(first) + '. Pick a time that suits you.</p><p>We will prepare the session around ' + esc(interest.toLowerCase()) + '.</p>';
        var fr = el('iframe', 'sx-cal'); fr.title = 'Book a time'; fr.loading = 'lazy'; fr.src = MEET + '?' + q.toString(); done.appendChild(fr);
      }, function (er) {
        track('syn_form_error', { form: 'session', reason: String(er && er.message || er) });
        f._busy = false; if (btnS) { btnS.disabled = false; btnS.value = label; }
        msg(''); var m = $('.sx-ferr', f); m.innerHTML = 'We couldn\'t send your request. <a href="' + MEET + '" target="_blank" rel="noopener">Book a time directly</a>.';
      });
    }
    f.addEventListener('submit', submit, true);
  }
  /* ---------- section views (scroll depth by section, for the A/B comparison) ---------- */
  function sectionViews() {
    if (!G.IntersectionObserver) return;
    var seen = {}, io = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (!e.isIntersecting) return; var k = e.target.getAttribute('data-sn'); if (!seen[k]) { seen[k] = 1; track('syn_section_view', { section: k }); } io.unobserve(e.target); });
    }, { threshold: 0.15 });
    $$('[data-sn]').forEach(function (s) { io.observe(s); });
  }

  /* ---------- 12 closing: physical and digital, aligned ---------- */
  function Closing(root) {
    SessionForm(root);
    var stage = $('[data-sn-compare]', root); if (!stage) return;
    var back = el('div', 'sx-back'), front = el('div', 'sx-front'); stage.appendChild(back); stage.appendChild(front);
    var o = { fit: 0.86, yaw: 0.95, pitch: 0.2, interactive: false, maxDpr: 1.5 };
    var vb = viewer(back, Object.assign({ digitalEdge: TEAL }, o)), vf = viewer(front, Object.assign({ grid: false }, o));
    if (!vb || !vf) return;
    vb.setModel(P.get(PRODUCT)); vf.setModel(P.get(PRODUCT)); vb.setStyle('drawing', true);
    var handle = el('div', 'sx-handle'), knob = el('button', 'sx-knob', '&#8596;'); knob.type = 'button'; knob.setAttribute('role', 'slider'); knob.setAttribute('aria-label', t(D.ui.compare)); knob.setAttribute('aria-valuemin', '0'); knob.setAttribute('aria-valuemax', '100');
    handle.appendChild(knob); stage.appendChild(handle);
    var l1 = el('span', 'sx-lab', esc(t(D.ui.physical))), l2 = el('span', 'sx-lab', esc(t(D.ui.digital))); l1.style.left = '16px'; l2.style.right = '16px'; stage.appendChild(l1); stage.appendChild(l2);
    var x = 0.5;
    function set(nx) { x = Math.max(0.04, Math.min(0.96, nx)); front.style.clipPath = 'inset(0 ' + ((1 - x) * 100).toFixed(2) + '% 0 0)'; handle.style.left = (x * 100).toFixed(2) + '%'; knob.setAttribute('aria-valuenow', Math.round(x * 100)); }
    set(0.5);
    var drag = false;
    function at(e) { var r = stage.getBoundingClientRect(); set((e.clientX - r.left) / r.width); }
    stage.addEventListener('pointerdown', function (e) { drag = true; at(e); try { stage.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ } });
    stage.addEventListener('pointermove', function (e) { if (drag) at(e); });
    stage.addEventListener('pointerup', function () { if (drag) track('syn_compare', {}); drag = false; });
    stage.addEventListener('pointercancel', function () { drag = false; });
    knob.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') { set(x - 0.05); e.preventDefault(); } if (e.key === 'ArrowRight') { set(x + 0.05); e.preventDefault(); } });
    if (reduced) return;
    var vis = true, t0 = performance.now(), raf = 0;
    function loop() {
      if (raf) return;
      raf = requestAnimationFrame(function f(now) {
        raf = 0; if (!vis) return;
        var yaw = 0.95 + Math.sin((now - t0) / 6000) * 0.45;
        [vb, vf].forEach(function (v) { v.yaw = v.tYaw = yaw; v.draw(); });
        raf = requestAnimationFrame(f);
      });
    }
    if (G.IntersectionObserver) new IntersectionObserver(function (en) { vis = en[0].isIntersecting; if (vis) loop(); }, { rootMargin: '100px' }).observe(stage);
    loop();
  }

  /* ---------- CTA tracking ---------- */
  doc.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-sn-cta]');
    if (a) track('syn_cta', { cta: a.getAttribute('data-sn-cta') });
  }, true);

  function boot() {
    if (doc.documentElement.classList.contains('ab-a')) return;
    /* normalize Webflow's renamed state classes (is-active-12 → is-active) so the injected state CSS applies */
    $$('[data-sn] [class*="is-active-"]').forEach(function (e) { Array.prototype.slice.call(e.classList).forEach(function (c) { if (/^is-active-\d+$/.test(c)) { e.classList.remove(c); e.classList.add('is-active'); } }); });
    var map = { hero: Hero, better: Better, engineering: Engineering, ai: AI, studio: Studio, flows: Flows, source: Source, platform: Platform, knowledge: Knowledge, analytics: Analytics, industries: Industries, closing: Closing };
    sectionViews();
    $$('[data-sn]').forEach(function (sec) {
      var f = map[sec.getAttribute('data-sn')]; if (!f || sec.getAttribute('data-sn-ready')) return;
      sec.setAttribute('data-sn-ready', '1');
      if (sec.getAttribute('data-sn') === 'hero') f(sec); else whenNear(sec, function () { f(sec); }, '500px');
    });
  }
  /* start once the DOM is ready and the vehicle model has loaded (or failed, which falls back to a procedural product) */
  var started = false;
  function start() { if (started) return; started = true; boot(); }
  function domReady(fn) { if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', fn); else fn(); }
  domReady(function () {
    $$('[data-sn-viewer="hero"]').forEach(function (st) {
      if (doc.documentElement.classList.contains('ab-a')) return;
      P.image(st.getAttribute('data-sn-poster') || 'hero-poster.webp').then(function (u) { if (!st.querySelector('canvas') || st.querySelector('canvas').style.opacity === '0') { st.style.background = 'url(' + u + ') 50% 50%/contain no-repeat'; } }, function () { });
    });
    (P.ready || Promise.resolve()).then(start, start);
    setTimeout(start, 12000);
  });
  G.SYNHOME = { boot: boot, start: start };
})(window);
