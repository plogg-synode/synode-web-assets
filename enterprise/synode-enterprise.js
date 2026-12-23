/* Synode Enterprise page bundle. Mounts into #synode-enterprise (created if missing) inside a shadow root,
   so the site's own CSS and this page's CSS never touch each other. */
(function () {
  if (window.__SE_MOUNTED) return; window.__SE_MOUNTED = true;
  var CFG = window.SYNODE_ENTERPRISE = window.SYNODE_ENTERPRISE || {};
  var SE_SRC = (document.currentScript && document.currentScript.src) || '';
  if (!CFG.model && SE_SRC) { CFG.__parts = 9; CFG.__base = SE_SRC.replace(/[^\/]*$/, ''); }
  var CSS = ":host{--night: #0b1416;--night-2: #0d181b;--graphite: #111d20;--graphite-2: #17262a;--graphite-3: #1e3034;--line: rgba(164,196,192,.12);--line-2: rgba(164,196,192,.22);--line-3: rgba(164,196,192,.34);--paper: #eef3f1;--sage: #b2c5c1;--ti: #8a9ea1;--blue: #62a7b2;--mint: #2ed3b4;--mint-d: #19a68c;--add: #7fd98c;--mod: #e9b44c;--rem: #ee6a5f;--ink: #12201e;--ink-2: #4a5c5f;--ink-3: #5f7173;--app: #f2f5f4;--app-2: #e7eceb;--app-line: #d6dfdd;--f-sans: \"Inter Tight\",\"Inter\",ui-sans-serif,system-ui,-apple-system,\"Segoe UI\",Roboto,sans-serif;--f-mono: \"JetBrains Mono\",ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;--wrap: 1280px;--gut: clamp(20px,4vw,48px);--nav: 64px;--r-lg: 18px;--r-md: 12px;--r-sm: 8px}*,*::before,*::after{box-sizing: border-box}:host{all: initial;display: block;position: relative;background: var(--night);color: var(--sage);font: 400 16px/1.6 var(--f-sans);-webkit-font-smoothing: antialiased;text-rendering: optimizeLegibility;overflow-x: clip;text-align: left}img,svg,canvas{display: block;max-width: 100%}h1,h2,h3,h4{color: var(--paper);font-weight: 500;margin: 0}p{margin: 0}a{color: inherit}ul,ol{margin: 0;padding: 0;list-style: none}button,input,select,textarea{font: inherit;color: inherit}:focus-visible{outline: 2px solid var(--mint);outline-offset: 3px;border-radius: 4px}.sr{position: absolute !important;width: 1px;height: 1px;overflow: hidden;clip: rect(0 0 0 0);white-space: nowrap}.skip{position: absolute;left: 12px;top: -60px;z-index: 100;background: var(--mint);color: #04231e;padding: 10px 14px;border-radius: 8px;font-weight: 600;text-decoration: none}.skip:focus{top: 12px}.wrap{max-width: var(--wrap);margin: 0 auto;padding: 0 var(--gut)}.muted{color: var(--ti)}.ext{font: 500 10.5px/1 var(--f-mono);letter-spacing: .02em;padding: 3px 5px;border-radius: 4px;background: rgba(98,167,178,.14);color: #9fcdd5;margin-right: 8px}h1{font-size: clamp(40px,4.3vw,64px);line-height: 1.02;letter-spacing: -.038em}h2{font-size: clamp(32px,3.4vw,52px);line-height: 1.05;letter-spacing: -.032em;text-wrap: balance}h3{font-size: 19.2px;line-height: 1.3;letter-spacing: -.012em}.lead{font-size: clamp(16.8px,1.25vw,18.88px);line-height: 1.55;color: var(--sage);max-width: 56ch}.note{font-size: 14px;color: var(--ti);max-width: 80ch;margin: -24px 0 32px;display: flex;gap: 10px;align-items: center;flex-wrap: wrap}.btn{display: inline-flex;align-items: center;justify-content: center;gap: 10px;height: 48px;padding: 0 22px;border-radius: 999px;border: 1px solid transparent;font: 500 15px/1 var(--f-sans);letter-spacing: -.005em;text-decoration: none;cursor: pointer;white-space: nowrap;transition: background-color .2s,border-color .2s,color .2s,opacity .2s}.btn-primary{background: var(--mint);color: #032620}.btn-primary:hover{background: #63e5cb}.btn-ghost{border-color: var(--line-3);color: var(--paper);background: transparent}.btn-ghost:hover{border-color: var(--paper)}.btn-sm{height: 38px;padding: 0 16px;font-size: 14px}.btn-dark{background: #0f3536;color: #fff}.btn-dark:hover{background: #154a4a}.btn-line{background: #fff;border-color: var(--app-line);color: var(--ink)}.btn-line:hover{border-color: #9fb0ae}.btn[disabled]{opacity: .45;cursor: not-allowed}.btn-block{width: 100%}.linkbtn{background: none;border: 0;padding: 0;color: var(--mint);text-decoration: underline;cursor: pointer;font-size: 14px}.tag{display: inline-flex;align-items: center;gap: 6px;font: 500 11.5px/1 var(--f-sans);padding: 5px 8px 5px 7px;border-radius: 6px;border: 1px solid;white-space: nowrap;vertical-align: middle}.tag::before{content: \"\";width: 6px;height: 6px;border-radius: 50%;background: currentColor}.tag-av{color: var(--mint);border-color: rgba(46,211,180,.35)}.tag-beta{color: #9ccfd8;border-color: rgba(98,167,178,.5)}.tag-beta::before{background: transparent;box-shadow: inset 0 0 0 1.5px currentColor}.tag-scope{color: var(--ti);border-color: var(--line-3)}.tag-scope::before{border-radius: 1px;transform: rotate(45deg);width: 5px;height: 5px}.nav{position: fixed;inset: 0 0 auto 0;z-index: 50;height: var(--nav);background: rgba(11,20,22,.72);backdrop-filter: saturate(140%) blur(14px);-webkit-backdrop-filter: saturate(140%) blur(14px);border-bottom: 1px solid transparent;transition: border-color .3s,background-color .3s}.nav.is-scrolled{border-bottom-color: var(--line);background: rgba(11,20,22,.88)}.nav-in{height: 100%;display: flex;align-items: center;justify-content: space-between;gap: 24px}.brand{display: flex;align-items: center;gap: 9px;text-decoration: none}.brand-mark{width: 26px;height: auto}.brand-word{width: 74px;height: auto;margin-top: 2px}.brand-tag{font-size: 13px;color: var(--ti);padding-left: 10px;margin-left: 4px;border-left: 1px solid var(--line-2)}.nav-links{display: flex;gap: 4px}.nav-links a{font-size: 14px;color: var(--sage);text-decoration: none;padding: 8px 12px;border-radius: 8px;transition: color .2s,background-color .2s}.nav-links a:hover,.nav-links a.is-active{color: var(--paper);background: rgba(255,255,255,.05)}.nav-cta{display: flex;align-items: center;gap: 10px}.nav-toggle{display: none;width: 40px;height: 40px;border-radius: 10px;border: 1px solid var(--line-2);background: transparent;cursor: pointer;flex-direction: column;align-items: center;justify-content: center;gap: 5px}.nav-toggle i{display: block;width: 16px;height: 1.5px;background: var(--paper);transition: transform .25s}.nav-toggle[aria-expanded=\"true\"] i:first-of-type{transform: translateY(3.25px) rotate(45deg)}.nav-toggle[aria-expanded=\"true\"] i:last-of-type{transform: translateY(-3.25px) rotate(-45deg)}.mnav{position: absolute;top: var(--nav);left: 0;right: 0;background: var(--night);border-bottom: 1px solid var(--line);padding: 12px var(--gut) 20px;display: grid}.mnav[hidden]{display: none}.mnav a{padding: 12px 0;border-bottom: 1px solid var(--line);text-decoration: none;color: var(--paper)}.sec{padding: clamp(96px,11vw,160px) 0;border-top: 1px solid var(--line);position: relative}.sec-head{display: grid;grid-template-columns: repeat(12,minmax(0,1fr));gap: 24px;align-items: end;margin-bottom: clamp(40px,5vw,72px)}.sec-head h2{grid-column: 1 / 8}.sec-head .lead{grid-column: 8 / 13}.sec-head .lead .tag{margin-left: 4px}.win{background: var(--app);color: var(--ink);border-radius: 14px;overflow: hidden;box-shadow: 0 0 0 1px rgba(255,255,255,.07),0 40px 90px -36px rgba(0,0,0,.8)}.win-bar{height: 38px;display: flex;align-items: center;gap: 7px;padding: 0 14px;background: var(--app-2);border-bottom: 1px solid var(--app-line);font-size: 12.5px;color: var(--ink-2);white-space: nowrap;overflow: hidden}.win-bar>i{width: 9px;height: 9px;border-radius: 50%;background: #c8d1cf;flex: none}.win-bar>span:first-of-type{margin-left: 8px;font-weight: 500;color: var(--ink)}.win-crumb{color: var(--ink-3);overflow: hidden;text-overflow: ellipsis}.win-crumb::before{content: \"/\";margin: 0 8px;color: #b3bfbd}.win-body{display: flex;min-height: 0}.win-side{width: 52px;flex: none;background: linear-gradient(180deg,#10403f,#0a2728);display: flex;flex-direction: column;align-items: center;gap: 12px;padding: 16px 0}.win-side b{width: 22px;height: 22px;border-radius: 6px;background: rgba(255,255,255,.12)}.win-side b.on{background: rgba(46,211,180,.55)}.ai-h4{font-size: 12.5px;font-weight: 600;color: var(--ink-2);margin-bottom: 10px}.ai-h4 .muted{font-weight: 400;color: var(--ink-3)}.sample{margin-left: auto;font-size: 11px;font-weight: 600;color: #8a5a00;background: #fbecc8;padding: 3px 7px;border-radius: 5px}.stage{position: relative;border: 1px solid var(--line);border-radius: var(--r-lg);background: radial-gradient(110% 80% at 50% 38%,#11242a 0%,#0c1719 62%,#0a1315 100%);overflow: hidden}canvas.s3d{position: absolute;inset: 0;width: 100%;height: 100%;cursor: grab;touch-action: pan-y;outline-offset: -3px}canvas.s3d.is-grabbing{cursor: grabbing}.stage-top{position: absolute;left: 14px;right: 14px;top: 14px;display: flex;justify-content: space-between;align-items: center;gap: 12px;pointer-events: none;flex-wrap: wrap}.stage-top>*{pointer-events: auto}.stage-stepname{font-size: 12.5px;color: var(--ti)}.seg{display: inline-flex;gap: 2px;padding: 3px;border-radius: 11px;background: rgba(255,255,255,.035);border: 1px solid var(--line)}.seg button{appearance: none;border: 0;background: transparent;padding: 8px 14px;border-radius: 8px;font: 500 13.5px/1 var(--f-sans);color: var(--ti);cursor: pointer;white-space: nowrap;transition: color .2s,background-color .2s}.seg button:hover{color: var(--paper)}.seg button[aria-checked=\"true\"],.seg button[aria-selected=\"true\"]{background: var(--graphite-3);color: var(--paper);box-shadow: 0 0 0 1px var(--line-2)}.seg-dark{background: rgba(9,17,19,.78);backdrop-filter: blur(8px);-webkit-backdrop-filter: blur(8px)}.ov{position: absolute;left: 14px;bottom: 14px;max-width: min(360px,calc(100% - 28px));transition: opacity .3s,transform .3s}.ov:empty{display: none}.ov-light .card{background: rgba(244,247,246,.97);color: var(--ink);border-radius: 12px;padding: 14px 16px;box-shadow: 0 18px 40px -18px rgba(0,0,0,.7);font-size: 13.5px;line-height: 1.45}.card .ct{color: var(--ink);font-size: 14px;font-weight: 600;margin-bottom: 4px}.card .k{font-size: 11.5px;color: var(--ink-3);margin-bottom: 6px;display: flex;gap: 8px;align-items: center;flex-wrap: wrap}.card .mono,.mono{font-family: var(--f-mono);font-size: .92em}.card .row{display: flex;justify-content: space-between;gap: 12px;padding: 5px 0;border-top: 1px solid #e2e8e6}.card .row:first-of-type{border-top: 0}.chip-s{display: inline-block;font-size: 11px;font-weight: 600;padding: 2px 7px;border-radius: 5px;background: #e5f7f2;color: #0d7a66}.chip-s.warn{background: #fdf0d5;color: #8a5a00}.chip-s.bad{background: #fde4e1;color: #a03a2e}.chip-s.info{background: #e3eef1;color: #2f6873}.card .btns{display: flex;gap: 8px;margin-top: 10px;flex-wrap: wrap}.card .btns .btn{height: 32px;padding: 0 12px;font-size: 13px}.card ul.bom{max-height: 190px;overflow: auto;margin: 6px -4px 0;padding: 0 4px}.card ul.bom li{display: grid;grid-template-columns: 62px 1fr auto;gap: 8px;padding: 4px 0;border-top: 1px solid #e6ece9;font-size: 12.5px;align-items: center}.card ul.bom li.off{color: #7d8b89;text-decoration: line-through}.card ul.bom li .o{font-size: 10.5px;color: var(--ink-3)}.swatches{display: flex;gap: 6px;flex-wrap: wrap;margin-top: 8px}.swatches .sw{display: inline-flex;align-items: center;gap: 6px;font-size: 12px;padding: 4px 8px;border-radius: 6px;background: #fff;border: 1px solid #dbe3e1}.swatches .sw i{width: 10px;height: 10px;border-radius: 3px}.pins{position: absolute;inset: 0;pointer-events: none}.pin{position: absolute;left: 0;top: 0;transform: translate(-50%,-50%);pointer-events: auto;display: flex;align-items: center;gap: 6px;white-space: nowrap;font-size: 12px;color: var(--paper);transition: opacity .3s}.pin .b{width: 22px;height: 22px;border-radius: 50%;display: grid;place-items: center;background: var(--night);border: 1.5px solid var(--mint);color: var(--mint);font: 600 11px/1 var(--f-mono)}.pin .lbl{background: rgba(9,17,19,.85);border: 1px solid var(--line-2);padding: 4px 8px;border-radius: 6px}.pin.p-add .b{border-color: var(--add);color: var(--add)}.pin.p-rem .b{border-color: var(--rem);color: var(--rem)}.pin.p-mod .b{border-color: var(--mod);color: var(--mod)}.pin.p-warn .b{border-color: var(--mod);color: var(--mod)}.pin.is-off{opacity: 0;pointer-events: none}.pin.flip{flex-direction: row-reverse}.seg-light{margin: 6px 0 4px;background: #e8eeec;border-color: #d6dfdd}.seg-light button{color: var(--ink-2);padding: 7px 11px;font-size: 12.5px}.seg-light button:hover{color: var(--ink)}.seg-light button[aria-checked=\"true\"]{background: #fff;color: var(--ink);box-shadow: 0 0 0 1px #d6dfdd}.hero{padding-top: var(--nav);position: relative}.hero-grid{display: grid;grid-template-columns: minmax(0,5fr) minmax(0,7fr);gap: clamp(16px,3vw,40px);align-items: center;min-height: min(820px,calc(100svh - var(--nav) - 150px));padding-top: clamp(24px,4vw,56px)}.hero-copy{position: relative;z-index: 2}.kicker{display: inline-flex;align-items: center;gap: 10px;font-size: 14px;color: var(--sage);margin-bottom: 22px}.kicker::before{content: \"\";width: 8px;height: 8px;border-radius: 50%;background: var(--mint);box-shadow: 0 0 0 4px rgba(46,211,180,.14)}.hero h1{max-width: 14ch}.hero .lead{margin-top: 24px;max-width: 46ch}.cta-row{display: flex;flex-wrap: wrap;gap: 12px;margin-top: 34px}.hero-note{margin-top: 18px;font-size: 14px;color: var(--ti)}.hero-stage{position: relative;height: clamp(460px,48vw,640px)}.hero-stage canvas.s3d{left: 21%;top: 8%;width: 59%;height: 80%;z-index: 1}@keyframes pulse{from{stroke-dashoffset: 610}to{stroke-dashoffset: 0}}.hero-pause{position: absolute;right: 0;bottom: 0;z-index: 3;background: transparent;border: 1px solid var(--line-2);color: var(--ti);font: 500 12px/1 var(--f-sans);padding: 7px 10px;border-radius: 7px;cursor: pointer}.hero-pause:hover{color: var(--paper);border-color: var(--line-3)}.frag-ill{margin-left: auto;font-size: 12px;color: var(--ti);border: 1px solid var(--line-2);border-radius: 6px;padding: 3px 8px}.f-senderr{font-size: 14px;color: #f39a90;background: rgba(238,106,95,.08);border: 1px solid rgba(238,106,95,.35);border-radius: 10px;padding: 10px 12px}.f-senderr[hidden]{display: none}.f-senderr a{color: inherit}.proof{display: grid;grid-template-columns: minmax(0,1fr) minmax(0,1fr) minmax(0,1.15fr);gap: clamp(24px,3vw,48px);padding: 32px 0 clamp(56px,7vw,96px);border-top: 1px solid var(--line);margin-top: 8px}.proof-item{margin: 0;display: grid;grid-template-columns: auto 1fr;gap: 18px;align-items: start}.proof-fig{font-size: 41.6px;line-height: .95;letter-spacing: -.04em;color: var(--paper);font-weight: 500}.proof-item figcaption{font-size: 14px;line-height: 1.5;color: var(--sage)}.proof-item strong{color: var(--paper);font-weight: 500}.frag{border: 1px solid var(--line);border-radius: var(--r-lg);background: linear-gradient(180deg,rgba(255,255,255,.015),transparent);padding: clamp(16px,2.4vw,28px)}.frag-top{display: flex;align-items: center;gap: 18px;flex-wrap: wrap}.frag-cap{font-size: 14px;color: var(--ti)}.frag-canvas{margin: 18px 0 8px}#frag-svg{width: 100%;height: auto;overflow: visible}.fn{transition: transform .9s cubic-bezier(.65,0,.25,1),opacity .6s;transform-box: view-box}.fn rect{fill: #101c1f;stroke: var(--line-2)}.fn text{font-family: var(--f-sans)}.fn .t1{fill: var(--paper);font-size: 15px;font-weight: 500}.fn .t2{fill: var(--ti);font-size: 12px;font-family: var(--f-mono);transition: opacity .5s}.fn .t2b{fill: var(--mint);font-size: 12px;font-family: var(--f-mono);opacity: 0;transition: opacity .5s .35s}.fn .badge{fill: rgba(238,106,95,.14);stroke: rgba(238,106,95,.5)}.fn .badge-t{fill: #f39a90;font-size: 10.5px;font-weight: 600}.fn.hub rect{fill: #0d2b29;stroke: var(--mint)}.fn.hub{opacity: 0}.fn.copy{opacity: 1}.frag.is-syn .fn.hub{opacity: 1}.frag.is-syn .fn.copy{opacity: 0}.frag.is-syn .fn .t2{opacity: 0}.frag.is-syn .fn .t2b{opacity: 1}.frag.is-syn .fn .badge,.frag.is-syn .fn .badge-t{opacity: 0}.fl{fill: none;transition: opacity .6s}.fl-today path{stroke: rgba(238,106,95,.45);stroke-dasharray: 5 5;stroke-width: 1.2}.fl-today path.ok{stroke: rgba(164,196,192,.28);stroke-dasharray: none}.fl-syn{opacity: 0}.fl-syn path{stroke: rgba(46,211,180,.6);stroke-width: 1.4}.fl-syn path.fb{stroke-dasharray: 3 6}.frag.is-syn .fl-today{opacity: 0}.frag.is-syn .fl-syn{opacity: 1;transition-delay: .5s}.fl-label{font-size: 11.5px;fill: #f39a90;font-family: var(--f-sans);transition: opacity .5s}.fl-label.syn{fill: var(--mint);opacity: 0}.frag.is-syn .fl-label{opacity: 0}.frag.is-syn .fl-label.syn{opacity: 1;transition-delay: .7s}.frag-metrics{display: grid;grid-template-columns: repeat(3,minmax(0,1fr));gap: 0;margin: 0;border-top: 1px solid var(--line)}.frag-metrics>div{padding: 18px 20px 6px 0}.frag-metrics>div + div{padding-left: 20px;border-left: 1px solid var(--line)}.frag-metrics dt{font-size: 13px;color: var(--ti)}.frag-metrics dd{margin: 6px 0 0;font-size: 30.4px;color: var(--paper);letter-spacing: -.03em;line-height: 1.1}.frag-metrics dd .txt{font-size: 16.8px;letter-spacing: -.01em}.frag-metrics dd small{display: block;font-size: 13px;color: var(--mint);letter-spacing: 0;margin-top: 4px;min-height: 1em}.frag.is-syn .frag-metrics dd>span{color: var(--mint)}.legend{display: flex;align-items: center;gap: 8px 10px;flex-wrap: wrap;margin-bottom: 28px;font-size: 13px;color: var(--ti)}.lg{display: inline-flex;align-items: center;gap: 8px;margin-right: 18px}.arch-vis svg{width: 100%;height: auto;overflow: visible}@keyframes rise{from{stroke-dashoffset: 206}to{stroke-dashoffset: 0}}.ai{display: grid;grid-template-columns: minmax(0,8fr) minmax(0,4fr);gap: clamp(24px,4vw,56px);align-items: start}.ai-win .win-body{min-height: 440px}.ai-main{flex: 1;padding: 20px;display: grid;gap: 16px;align-content: start;min-width: 0}.ai-req{background: #fff;border: 1px solid var(--app-line);border-radius: 12px;padding: 16px}.ai-label{font-size: 12px;font-weight: 600;color: var(--ink-3);margin-bottom: 6px}.ai-prompt{font-size: 16px;line-height: 1.5;color: var(--ink);min-height: 3em}.ai-prompt.typing::after{content: \"\";display: inline-block;width: 2px;height: 1.1em;background: var(--mint-d);vertical-align: text-bottom;margin-left: 2px;animation: blink 1s steps(1) infinite}@keyframes blink{50%{opacity: 0}}.ai-files{display: flex;flex-wrap: wrap;gap: 8px;margin-top: 14px}.ai-files li{font-size: 12.5px;padding: 6px 9px;border-radius: 7px;background: var(--app);border: 1px solid var(--app-line);color: var(--ink-2)}.ai-files .ext{background: #e1efee;color: #1e6c66}.ai-meta{display: flex;align-items: center;gap: 12px;margin-top: 14px;padding-top: 14px;border-top: 1px solid #e8eeec;flex-wrap: wrap}.ai-model{font-size: 12.5px;color: var(--ink-3);display: flex;align-items: center;gap: 8px}.ai-model select{font-size: 13px;padding: 6px 8px;border-radius: 7px;border: 1px solid var(--app-line);background: #fff;color: var(--ink)}.ai-cost{font-size: 12.5px;color: var(--ink-3);margin-right: auto}.ai-plan,.ai-out{background: #fff;border: 1px solid var(--app-line);border-radius: 12px;padding: 16px;animation: rise-in .45s cubic-bezier(.3,.7,.2,1)}@keyframes rise-in{from{opacity: 0;transform: translateY(8px)}to{opacity: 1;transform: none}}.ai-tasks{display: grid;gap: 2px;margin-bottom: 14px;counter-reset: t}.ai-tasks li{display: grid;grid-template-columns: 20px 1fr auto;gap: 10px;align-items: center;font-size: 13.5px;padding: 7px 0;border-top: 1px solid #eef2f1}.ai-tasks li em{font-style: normal;font-size: 11.5px;color: var(--ink-3);text-align: right}.ai-tasks li.gate{color: #8a5a00}.ai-tasks li.gate em{color: #a5781e}.st{width: 14px;height: 14px;border-radius: 50%;border: 1.5px solid #c3cfcc;position: relative}.gate .st{border-radius: 3px;border-color: #e0b25a}.is-run .st{border-color: var(--mint-d);border-top-color: transparent;animation: spin .8s linear infinite}.is-done .st{background: var(--mint-d);border-color: var(--mint-d)}.is-done .st::after{content: \"\";position: absolute;left: 3.5px;top: 1px;width: 3px;height: 7px;border: solid #fff;border-width: 0 1.5px 1.5px 0;transform: rotate(45deg)}.gate.is-wait .st{background: #fbecc8}@keyframes spin{to{transform: rotate(360deg)}}.ai-results{display: grid;gap: 0}.ai-results li{display: grid;grid-template-columns: 1fr auto auto;gap: 14px;align-items: center;padding: 9px 0;border-top: 1px solid #eef2f1;font-size: 13.5px}.ai-results li span{color: var(--ink-3);font-size: 12.5px}.ai-results em{font-style: normal;font-size: 11px;font-weight: 600;padding: 3px 7px;border-radius: 5px;background: #fdf0d5;color: #8a5a00}.ai-results em.ok{background: #e5f7f2;color: #0d7a66}.ai-flag{margin: 12px 0;font-size: 13px;line-height: 1.5;background: #fff8e8;border: 1px solid #f1dfb0;color: #5d4100;border-radius: 9px;padding: 10px 12px}.ai-actions{display: flex;gap: 8px;flex-wrap: wrap}.flows-tabs{display: flex;gap: 4px;padding: 10px 12px;border-bottom: 1px solid var(--app-line);overflow-x: auto;background: #fbfcfc;scrollbar-width: thin}.flows-tabs button{appearance: none;border: 1px solid transparent;background: transparent;padding: 8px 12px;border-radius: 8px;font: 500 13.5px/1 var(--f-sans);color: var(--ink-2);cursor: pointer;white-space: nowrap}.flows-tabs button:hover{background: var(--app)}.flows-tabs button[aria-selected=\"true\"]{background: #fff;border-color: var(--app-line);color: var(--ink);box-shadow: 0 1px 2px rgba(0,0,0,.05)}.flows-tool{display: flex;align-items: center;gap: 16px;padding: 14px 20px 0}.flows-title{font-size: 15px;font-weight: 600;color: var(--ink);margin-right: auto}.flows-status{font-size: 13px;color: var(--ink-3)}.flows-status.wait{color: #8a5a00;font-weight: 500}.flows-status.done{color: #0d7a66;font-weight: 500}.fcanvas-wrap{position: relative;margin: 8px 12px 0;border-radius: 12px;background-color: #f7f9f8;background-image: radial-gradient(#d6dfdd 1px,transparent 1px);background-size: 18px 18px;border: 1px solid #e3e9e7}.fcanvas{position: relative;z-index: 1;display: grid;grid-auto-flow: column;grid-auto-columns: minmax(0,1fr);gap: 30px;align-items: center;padding: 30px 22px;min-height: 300px}.fcol{display: flex;flex-direction: column;gap: 16px;justify-content: center}.fwires{position: absolute;inset: 0;width: 100%;height: 100%;pointer-events: none;z-index: 0;overflow: visible}.fwires path{fill: none;stroke: #b9c7c4;stroke-width: 1.4;transition: stroke .3s,opacity .3s}.fwires path.on{stroke: var(--mint-d);stroke-width: 1.8}.fwires path.skip{opacity: .3;stroke-dasharray: 4 4}.fwires text{font: 600 10.5px var(--f-sans);fill: var(--ink-3)}.fwires circle{fill: var(--mint-d)}.fnode{position: relative;background: #fff;border: 1px solid var(--app-line);border-radius: 10px;padding: 10px 11px 10px 12px;box-shadow: 0 1px 2px rgba(16,40,40,.05);transition: border-color .25s,box-shadow .25s,opacity .3s;min-width: 0}.fnode .ty{display: flex;align-items: center;gap: 6px;font-size: 10.5px;font-weight: 600;color: var(--ink-3);margin-bottom: 4px}.fnode .ty i{width: 16px;height: 16px;border-radius: 4px;display: grid;place-items: center;font-style: normal;font-size: 9.5px;color: #fff;background: #6f8b8f;flex: none}.fnode[data-t=\"trigger\"] .ty i{background: #2f6873}.fnode[data-t=\"ai\"] .ty i{background: var(--mint-d)}.fnode[data-t=\"rule\"] .ty i,.fnode[data-t=\"cond\"] .ty i{background: #8a6fc0}.fnode[data-t=\"human\"] .ty i{background: #c58a1b}.fnode[data-t=\"publish\"] .ty i{background: #0f3536}.fnode[data-t=\"feedback\"] .ty i{background: #4f8fa0}.fnode b{display: block;font-size: 13px;font-weight: 600;color: var(--ink);line-height: 1.3}.fnode span.sub{display: block;font-size: 11.5px;color: var(--ink-3);margin-top: 3px;line-height: 1.35}.fnode .dot{position: absolute;right: 9px;top: 10px;width: 8px;height: 8px;border-radius: 50%;background: #d3dcda}.fnode.is-run{border-color: var(--mint-d);box-shadow: 0 0 0 3px rgba(25,166,140,.15)}.fnode.is-run .dot{background: var(--mint-d);animation: blink .8s steps(1) infinite}.fnode.is-done .dot{background: var(--mint-d)}.fnode.is-skip{opacity: .38;border-style: dashed}.fnode.is-wait{border-color: #e0b25a;box-shadow: 0 0 0 3px rgba(224,178,90,.2)}.fnode.is-wait .dot{background: #e0b25a}.fnode .approve{margin-top: 8px;height: 28px;padding: 0 10px;font-size: 12px;border-radius: 7px;border: 0;background: #0f3536;color: #fff;cursor: pointer}.flows-foot{display: grid;grid-template-columns: minmax(0,1fr) minmax(0,1fr);gap: 0;margin-top: 12px;border-top: 1px solid var(--app-line)}.flows-log{padding: 18px 20px;border-right: 1px solid var(--app-line);min-width: 0}.log{font: 12px/1.7 var(--f-mono);color: var(--ink-2);height: 176px;overflow: auto}.log li{display: grid;grid-template-columns: 64px 74px 1fr;gap: 8px}.log li.log-empty{display: block;font-family: var(--f-sans);color: var(--ink-3);font-size: 13px}.log .lt{color: var(--ink-3)}.log .lk{color: #2f6873}.log .lk.ai{color: var(--mint-d)}.log .lk.hu{color: #a5781e}.flows-outcome{padding: 18px 20px}.flows-outcome .ct{font-size: 16px;font-weight: 600;color: var(--ink);margin-bottom: 8px;letter-spacing: -.01em}.flows-outcome p{font-size: 14px;color: var(--ink-2);line-height: 1.55}.flows-outcome p + p{margin-top: 10px}.flows-outcome .rep{font-size: 13px;color: var(--ink-3)}.flows-outcome .rep b{color: var(--ink-2);font-weight: 600}.story{display: grid;grid-template-columns: minmax(0,4.6fr) minmax(0,7.4fr);gap: clamp(24px,4vw,64px);align-items: start}.story-step{min-height: 74vh;display: flex;flex-direction: column;justify-content: center;padding: 24px 0;opacity: .38;transition: opacity .4s;cursor: pointer}.story-step:first-child{min-height: 58vh;justify-content: flex-start;padding-top: 8vh}.story-step:last-child{min-height: 64vh}.story-step.is-on{opacity: 1}.story-step .num{font: 500 12px var(--f-mono);color: var(--mint);border: 1px solid rgba(46,211,180,.4);width: 28px;height: 28px;border-radius: 50%;display: grid;place-items: center;margin-bottom: 18px}.story-step h3{font-size: clamp(22.4px,2vw,28.8px);letter-spacing: -.025em;margin-bottom: 12px}.story-step p{font-size: 16px;max-width: 42ch}.story-stage{position: sticky;top: calc(var(--nav) + 20px);height: min(720px,calc(100vh - var(--nav) - 40px))}.story-stage .ov{max-width: min(380px,calc(100% - 28px))}.ov.ov-inline{position: static;max-width: 420px;margin-top: 20px}.apps{display: grid;grid-template-columns: minmax(0,3.2fr) minmax(0,8.8fr);gap: clamp(20px,3vw,40px);align-items: start}.apps-list{display: grid;gap: 2px}.apps-list button{appearance: none;border: 0;background: transparent;text-align: left;padding: 10px 12px;border-radius: 10px;cursor: pointer;display: flex;justify-content: space-between;gap: 10px;align-items: baseline;transition: background-color .2s}.apps-list button b{font-weight: 500;color: var(--sage);font-size: 15px}.apps-list button span{font-size: 12.5px;color: var(--ti);text-align: right}.apps-list button:hover b{color: var(--paper)}.apps-list button[aria-selected=\"true\"]{background: var(--graphite-2);box-shadow: inset 0 0 0 1px var(--line-2)}.apps-list button[aria-selected=\"true\"] b{color: var(--paper)}.apps-list button[aria-selected=\"true\"] span{color: var(--mint)}.apps-stage{height: clamp(440px,46vw,620px)}.apps-stage .ov{left: auto;right: 14px;top: 14px;bottom: auto;width: 300px}.apps-value{margin-top: 16px;font-size: 15px;color: var(--sage);display: flex;gap: 12px;align-items: baseline;flex-wrap: wrap}.apps-value b{color: var(--paper);font-weight: 500}.fb{display: grid;grid-template-columns: minmax(0,4.2fr) minmax(0,7.8fr);gap: clamp(24px,4vw,56px);align-items: center}.loop svg{width: 100%;max-width: 420px;margin: 0 auto;overflow: visible}.loop-cap{text-align: center;margin-top: 12px;color: var(--sage);font-size: 15px;min-height: 3em;max-width: 36ch;margin-inline: auto}.ln circle.ring-dot{fill: var(--night);stroke: var(--line-3);stroke-width: 1.5;transition: stroke .4s,fill .4s}.ln text{fill: var(--ti);font: 500 13.5px var(--f-sans);transition: fill .4s}.ln.is-on circle.ring-dot{stroke: var(--mint);fill: #0d2b29}.ln.is-on text{fill: var(--paper)}.ln.is-done circle.ring-dot{stroke: rgba(46,211,180,.6)}.ring-base{fill: none;stroke: var(--line-2);stroke-width: 1.5}.ring-prog{fill: none;stroke: var(--mint);stroke-width: 2.5;stroke-linecap: round;transition: stroke-dashoffset .8s cubic-bezier(.4,0,.2,1)}.ring-center{fill: var(--paper);font: 500 15px var(--f-sans)}.ring-center2{fill: var(--ti);font: 400 12.5px var(--f-sans)}.fb-body{padding: 18px 20px 20px;display: grid;grid-template-columns: minmax(0,1fr);gap: 16px}.kpis{display: grid;grid-template-columns: repeat(4,minmax(0,1fr));gap: 10px;margin: 0}.kpis div{background: #fff;border: 1px solid var(--app-line);border-radius: 10px;padding: 10px 12px}.kpis dt{font-size: 11.5px;color: var(--ink-3)}.kpis dd{margin: 4px 0 0;font-size: 19px;font-weight: 600;color: var(--ink);letter-spacing: -.02em}.fb-chart{background: #fff;border: 1px solid var(--app-line);border-radius: 10px;padding: 14px 14px 6px}#fb-chart{width: 100%;height: auto;overflow: visible}.bar{fill: #c9d8d6;transition: height .8s cubic-bezier(.4,0,.2,1),y .8s cubic-bezier(.4,0,.2,1),fill .3s;cursor: pointer}.bar:hover{fill: #9fb9b6}.bar.hot{fill: var(--mod)}.bar.fixed{fill: var(--mint-d)}.bar-l{font: 10px var(--f-mono);fill: var(--ink-3)}.std-l{stroke: #6f8b8f;stroke-dasharray: 4 4;stroke-width: 1}.fb-detail{min-height: 160px;display: grid;grid-template-columns: minmax(0,1.05fr) minmax(0,1fr);gap: 14px}.fb-detail .mini{position: relative;border-radius: 10px;overflow: hidden;background: radial-gradient(100% 90% at 50% 40%,#142a2f,#0b1517);min-height: 170px}.fb-detail .txt{font-size: 13.5px;line-height: 1.5;color: var(--ink-2)}.fb-detail .txt .ct{font-size: 14.5px;color: var(--ink);margin-bottom: 6px;font-weight: 600}.fb-detail .txt ul.cm li{padding: 7px 0;border-top: 1px solid #e6ece9;font-size: 13px}.fb-detail .txt ul.cm li span{display: block;font-size: 11.5px;color: var(--ink-3)}.fb-detail .big{font-size: 28px;font-weight: 600;color: #0d7a66;letter-spacing: -.03em}.fb-steps{display: flex;align-items: center;gap: 12px;flex-wrap: wrap}.fb-dots{display: flex;gap: 6px;margin-right: auto}.fb-dots li{width: 26px;height: 4px;border-radius: 2px;background: #d6dfdd;transition: background-color .3s}.fb-dots li.on{background: var(--mint-d)}.sys{width: 100%;border-collapse: collapse;min-width: 680px;font-size: 14.5px}.sys th,.sys td{text-align: left;padding: 14px 16px 14px 0;border-top: 1px solid var(--line);vertical-align: top}.sys thead th{color: var(--ti);font-weight: 500;font-size: 13px;border-top: 0}.sys tbody th{color: var(--paper);font-weight: 500}.sys td{color: var(--sage)}.calc{display: grid;grid-template-columns: minmax(0,7fr) minmax(0,5fr);gap: clamp(24px,4vw,64px);align-items: start}.calc-in{display: grid;gap: 0}.field-r{display: grid;grid-template-columns: 1fr 86px;grid-template-areas: \"l o\" \"r r\";gap: 8px 16px;padding: 16px 0;border-top: 1px solid var(--line);align-items: center}.field-r label{grid-area: l;font-size: 15px;color: var(--paper)}.field-r label small{color: var(--ti);font-size: 13px}.field-r output{grid-area: o;text-align: right;font: 500 16px var(--f-mono);color: var(--mint)}.field-r input[type=range]{grid-area: r;width: 100%;accent-color: var(--mint);height: 28px;cursor: pointer;background: transparent}.calc-out{position: sticky;top: calc(var(--nav) + 24px);border: 1px solid var(--line-2);border-radius: var(--r-lg);padding: 26px;background: var(--graphite);display: grid;gap: 18px}.res-k{font-size: 13px;color: var(--ti)}.res-v{font-size: 32px;color: var(--paper);letter-spacing: -.03em;line-height: 1.15;margin-top: 4px;font-variant-numeric: tabular-nums}.res-main .res-v{font-size: clamp(35.2px,3.4vw,48px);color: var(--mint)}.res-sub{font-size: 13.5px;color: var(--sage);margin-top: 4px}.calc-math{border-top: 1px solid var(--line);padding-top: 14px;font-size: 13.5px;color: var(--ti)}.calc-math summary{cursor: pointer;color: var(--sage)}.calc-math p{margin-top: 10px;line-height: 1.55}.calc-math p b{color: var(--paper);font-weight: 500;font-family: var(--f-mono);font-size: .95em}.path{position: relative}.faq-grid{display: grid;grid-template-columns: minmax(0,4.5fr) minmax(0,7.5fr);gap: clamp(24px,4vw,64px);align-items: start}.faq-head{position: sticky;top: calc(var(--nav) + 32px)}.faq-head .lead{margin-top: 18px}.faq details{border-top: 1px solid var(--line)}.faq details:last-child{border-bottom: 1px solid var(--line)}.faq summary{list-style: none;cursor: pointer;padding: 20px 40px 20px 0;position: relative;color: var(--paper);font-size: 16.8px;font-weight: 500;letter-spacing: -.01em}.faq summary::-webkit-details-marker{display: none}.faq summary::after{content: \"\";position: absolute;right: 6px;top: 50%;width: 10px;height: 10px;border-right: 1.5px solid var(--ti);border-bottom: 1.5px solid var(--ti);transform: translateY(-70%) rotate(45deg);transition: transform .25s}.faq details[open] summary::after{transform: translateY(-30%) rotate(225deg)}.faq details p{padding: 0 40px 22px 0;font-size: 15.5px;line-height: 1.6;max-width: 68ch}.sec-demo{background: linear-gradient(180deg,var(--night) 0%,#0c1c1e 100%)}.demo-grid{display: grid;grid-template-columns: minmax(0,5.5fr) minmax(0,6.5fr);gap: clamp(32px,5vw,80px);align-items: start}.demo-copy .lead{margin-top: 22px}.checks{margin-top: 30px;display: grid;gap: 0}.checks li{position: relative;padding: 12px 0 12px 30px;border-top: 1px solid var(--line);font-size: 15.5px;color: var(--paper)}.checks li::before{content: \"\";position: absolute;left: 4px;top: 18px;width: 10px;height: 6px;border: solid var(--mint);border-width: 0 0 1.5px 1.5px;transform: rotate(-45deg)}.demo-who,.demo-next{margin-top: 18px;font-size: 14.5px}.demo-who b,.demo-next b{color: var(--paper);font-weight: 500}.form{background: var(--graphite);border: 1px solid var(--line-2);border-radius: var(--r-lg);padding: clamp(20px,3vw,32px);display: grid;gap: 16px;position: relative}.f-row{display: grid;grid-template-columns: 1fr 1fr;gap: 16px}.f label{display: block;font-size: 13.5px;color: var(--paper);margin-bottom: 7px}.f .opt{color: var(--ti);font-size: 12px;margin-left: 4px}.f input,.f select,.f textarea{width: 100%;background: #0b1517;border: 1px solid var(--line-3);border-radius: 10px;padding: 12px 13px;font-size: 15px;color: var(--paper);transition: border-color .2s,box-shadow .2s}.f select{appearance: none;background-image: linear-gradient(45deg,transparent 50%,var(--ti) 50%),linear-gradient(135deg,var(--ti) 50%,transparent 50%);background-position: calc(100% - 18px) 50%,calc(100% - 13px) 50%;background-size: 5px 5px;background-repeat: no-repeat;padding-right: 36px}.f textarea{resize: vertical;min-height: 88px}.f input::placeholder,.f textarea::placeholder{color: #5f7275}.f input:focus,.f select:focus,.f textarea:focus{outline: none;border-color: var(--mint);box-shadow: 0 0 0 3px rgba(46,211,180,.18)}.f.has-err input,.f.has-err select{border-color: var(--rem)}.f-err{font-size: 12.5px;color: #f39a90;margin-top: 6px;min-height: 0}.f-err:empty{display: none}.f-calc{display: flex;justify-content: space-between;gap: 12px;align-items: center;font-size: 13.5px;background: rgba(46,211,180,.07);border: 1px solid rgba(46,211,180,.3);padding: 10px 12px;border-radius: 10px}.f-calc[hidden]{display: none}.f-calc b{color: var(--paper);font-weight: 500}.f-fine{font-size: 12.5px;color: var(--ti)}.f-ok{position: absolute;inset: 0;background: var(--graphite);border-radius: var(--r-lg);display: grid;align-content: center;padding: 36px;gap: 10px}.f-ok[hidden]{display: none}.f-ok h3{font-size: 25.6px;letter-spacing: -.02em}.f-ok p{font-size: 15.5px;max-width: 44ch}.foot{border-top: 1px solid var(--line);padding: 56px 0 28px;font-size: 14px}.foot-in{display: grid;grid-template-columns: minmax(0,4fr) minmax(0,8fr);gap: 32px}.foot-brand{display: grid;grid-template-columns: auto auto 1fr;align-items: center;gap: 9px;align-content: start}.foot-brand p{grid-column: 1 / -1;color: var(--ti);margin-top: 12px;max-width: 32ch}.foot-nav{display: grid;grid-template-columns: repeat(4,minmax(0,1fr));gap: 24px}.foot-nav p{color: var(--paper);font-weight: 500;margin-bottom: 10px}.foot-nav a{display: block;color: var(--ti);text-decoration: none;padding: 4px 0}.foot-nav a:hover{color: var(--paper)}.foot-legal{display: flex;justify-content: space-between;gap: 16px;margin-top: 48px;padding-top: 20px;border-top: 1px solid var(--line);color: var(--ti);font-size: 13px;flex-wrap: wrap}.foot-legal a{color: var(--ti);margin-left: 18px;text-decoration: none}.foot-legal a:hover{color: var(--paper)}@media (max-width: 1180px){.nav-links a{padding: 8px 9px}.hero-grid{grid-template-columns: minmax(0,1fr);min-height: 0}.hero h1{max-width: 18ch}.hero-stage{height: clamp(440px,62vw,600px)}.proof{grid-template-columns: minmax(0,1fr) minmax(0,1fr)}}@media (max-width: 1020px){.nav-links{display: none}.nav-toggle{display: inline-flex}.sec-head h2,.sec-head .lead{grid-column: 1 / -1}.arch,.ai,.fb,.chg,.dev,.calc,.demo-grid,.faq-grid{grid-template-columns: minmax(0,1fr)}.arch-vis{max-width: 560px;margin: 0 auto;width: 100%}.faq-head,.calc-out{position: static}.apps{grid-template-columns: minmax(0,1fr)}.apps-list{display: flex;overflow-x: auto;gap: 6px;padding-bottom: 2px;scrollbar-width: none;-webkit-mask-image: linear-gradient(90deg,#000 85%,transparent);mask-image: linear-gradient(90deg,#000 85%,transparent)}.apps-list::-webkit-scrollbar{display: none}.apps-list button{flex: none;flex-direction: column;gap: 2px;border: 1px solid var(--line)}.apps-list button span{text-align: left}.story{grid-template-columns: minmax(0,1fr)}.story-stage{order: -1;top: calc(var(--nav) + 8px);height: 50vh;min-height: 320px;z-index: 3}.story-step,.story-step:first-child,.story-step:last-child{min-height: 46vh;padding: 28px 0;justify-content: flex-start}.story-stage .ov{max-width: min(300px,calc(100% - 28px))}.foot-in{grid-template-columns: minmax(0,1fr)}}@media (max-width: 760px){:host{font-size: 15.5px}.brand-tag{display: none}.nav-cta .btn{padding: 0 13px}.hero-stage{height: 460px}.hero-stage canvas.s3d{left: 4%;top: 2%;width: 92%;height: 72%}.hero-pause{bottom: auto;top: 0}.proof{grid-template-columns: minmax(0,1fr)}.proof-fig{font-size: 35.2px}.frag-metrics{grid-template-columns: minmax(0,1fr)}.frag-canvas{overflow-x: auto;margin-inline: -4px;padding-bottom: 6px;scrollbar-width: thin;scrollbar-color: rgba(164,196,192,.3) transparent}#frag-svg{min-width: 860px}.frag-metrics>div + div{padding-left: 0;border-left: 0;border-top: 1px solid var(--line)}.ai-win .win-side{display: none}.ai-main{padding: 14px}.ai-tasks li{grid-template-columns: 20px 1fr}.ai-tasks li em{grid-column: 2;text-align: left}.fcanvas{grid-auto-flow: row;grid-auto-columns: auto;gap: 22px;padding: 22px 14px}.fcol{flex-direction: row;flex-wrap: wrap;justify-content: center;gap: 10px}.fcol .fnode{flex: 1 1 118px;max-width: 260px}.flows-tabs{scrollbar-width: none;-webkit-mask-image: linear-gradient(90deg,#000 85%,transparent);mask-image: linear-gradient(90deg,#000 85%,transparent)}.flows-tabs::-webkit-scrollbar{display: none}.flows-foot{grid-template-columns: minmax(0,1fr)}.flows-log{border-right: 0;border-bottom: 1px solid var(--app-line)}.log li{grid-template-columns: 58px 1fr}.log li .lk{display: none}.flows-tool{flex-wrap: wrap}.apps-stage{height: auto;padding: 330px 10px 10px}.apps-stage canvas.s3d,.apps-stage .pins{height: 330px;bottom: auto}.apps-stage .ov{position: static;width: auto;max-width: none}.apps-stage .ov .card{padding: 12px 13px}.kpis{grid-template-columns: repeat(2,minmax(0,1fr))}.fb-detail{grid-template-columns: minmax(0,1fr)}.fb-body{padding: 14px}.fb-dots li{width: 14px}.f-row{grid-template-columns: minmax(0,1fr)}.foot-nav{grid-template-columns: repeat(2,minmax(0,1fr))}.story-stage{height: 46vh}.stage-top .stage-stepname{display: none}.seg button{padding: 8px 10px;font-size: 13px}}@media (prefers-reduced-motion: reduce){*,*::before,*::after{animation-duration: .001ms !important;animation-iteration-count: 1 !important;transition-duration: .001ms !important;transition-delay: 0s !important}}.tag-soon{color: #e3c77a;border-color: rgba(227,199,122,.45)}.tag-soon::before{background: transparent;border: 1.5px dashed currentColor;width: 7px;height: 7px}.chip-s.soon{background: #fbf1d6;color: #7a5a06}.soon-chip{margin-left: auto;font-size: 11px;font-weight: 600;color: #7a5a06;background: #fbf1d6;padding: 3px 7px;border-radius: 5px}.sec-soon{background: linear-gradient(180deg,rgba(227,199,122,.035),rgba(227,199,122,0) 420px)}.soon-cta{display: flex;justify-content: space-between;align-items: center;gap: 20px;flex-wrap: wrap;margin-top: 36px;padding-top: 28px;border-top: 1px solid var(--line)}.soon-cta p{color: var(--paper);font-size: 16.8px}.stage-load{position: absolute;inset: 0;display: flex;flex-direction: column;align-items: center;justify-content: center;gap: 12px;color: var(--ti);font-size: 13px;pointer-events: none;transition: opacity .5s;z-index: 1}.stage-load.is-done{opacity: 0}.load-ring{width: 28px;height: 28px;border-radius: 50%;border: 2px solid rgba(46,211,180,.2);border-top-color: var(--mint);animation: spin 1s linear infinite}.stage-fallback{position: absolute;inset: 0;display: grid;place-items: center;padding: 24px;text-align: center;color: var(--ti);font-size: 14px}.no3d canvas.s3d,.no3d .pins,.no3d .chg-legend{display: none}.hero-ill{position: absolute;left: 0;top: 2%;font-size: 12px;color: var(--ti);z-index: 2}.proof-src{font-size: 12px;color: var(--ti);margin: -40px 0 56px}.hero-stage .stage-load,.hero-stage .stage-fallback{inset: auto;left: 21%;top: 8%;width: 59%;height: 80%}.win :focus-visible,.card :focus-visible,.form :focus-visible,.ov :focus-visible{outline-color: #0f7a68}.form :focus-visible{outline-color: var(--mint)}.res-note{font-size: 12.5px;color: var(--ti);margin-top: 8px;line-height: 1.45}.f-hp{position: absolute;left: -9999px;width: 1px;height: 1px;overflow: hidden}.textlink{color: var(--paper);text-decoration: underline;text-decoration-color: var(--line-3);text-underline-offset: 5px;font-size: 15px;display: inline-flex;align-items: center;min-height: 48px;padding: 0 6px;transition: text-decoration-color .2s}.textlink:hover{text-decoration-color: var(--mint)}.gc{grid-column: 1 / -1;display: inline-flex;align-items: center;gap: 10px;font-size: 14px;color: var(--sage);margin-bottom: -8px}.gc-dot{width: 22px;height: 22px;border-radius: 50%;border: 1.5px solid var(--mint);position: relative}.gc-dot::after{content: \"\";position: absolute;inset: 5px;border-radius: 50%;background: var(--mint);opacity: .85}#how .gc-dot::after{inset: 3px;opacity: .45}#what .gc-dot::after{inset: 1px;opacity: .2}.gc-soon{margin-bottom: -4px}.hero h1{max-width: 15ch}.hero-stage canvas.s3d{left: 0;top: 0;width: 100%;height: calc(100% - 64px)}.hero-stage .stage-load,.hero-stage .stage-fallback{left: 0;top: 0;width: 100%;height: calc(100% - 64px)}.hero-views{position: absolute;left: 0;right: 0;bottom: 0;display: flex;justify-content: center;align-items: center;gap: 4px;flex-wrap: wrap;z-index: 2}.hv-label{font-size: 13px;color: var(--ti);margin-right: 8px}.hero-views button{appearance: none;border: 1px solid transparent;background: transparent;color: var(--sage);font: 500 13.5px/1 var(--f-sans);padding: 10px 12px;min-height: 40px;border-radius: 999px;cursor: pointer;transition: color .2s,border-color .2s,background-color .2s}.hero-views button:hover{color: var(--paper);border-color: var(--line-2)}.hero-views button[aria-pressed=\"true\"]{color: var(--paper);border-color: rgba(46,211,180,.6);background: rgba(46,211,180,.08)}.hero-ill{top: 0;left: auto;right: 0}.hero-pause{top: 30px;bottom: auto;right: 0;padding: 6px 9px;font-size: 11.5px}.logos{display: flex;align-items: center;justify-content: space-between;gap: 18px 40px;flex-wrap: wrap;padding: 28px 0 clamp(48px,6vw,80px);border-top: 1px solid var(--line);margin-top: 16px}.logos p{font-size: 13px;color: var(--ti)}.logos ul{display: flex;flex-wrap: wrap;align-items: center;gap: 18px 36px}.logos img{width: auto;opacity: .55}.frag{border: 0;background: none;padding: 0}.frag-ill{margin: 10px 0 0;font-size: 12px;color: var(--ti);text-align: right;border: 0;padding: 0}.how-steps{display: grid;grid-template-columns: repeat(3,minmax(0,1fr));gap: 0;margin-bottom: clamp(40px,5vw,64px);border-top: 1px solid var(--line)}.how-steps li{padding: 24px 32px 0 0}.how-steps li + li{padding-left: 32px;border-left: 1px solid var(--line)}.how-steps .num{font: 500 12px var(--f-mono);color: var(--mint)}.how-steps h3{margin: 10px 0 8px;font-size: 22px}.how-steps p{font-size: 15.5px;max-width: 34ch}.ai-win{max-width: 980px;margin: 0 auto}.ai-note{max-width: 980px;margin: 14px auto 0;font-size: 13px;color: var(--ti)}.vs{max-width: 980px;margin: clamp(72px,9vw,112px) auto 0}.vs-h{font-size: clamp(22px,2.2vw,30px);letter-spacing: -.02em;font-weight: 400;margin-bottom: 20px}.vs-table{width: 100%;border-collapse: collapse;font-size: 15px}.vs-table th,.vs-table td{text-align: left;vertical-align: top;padding: 14px 18px 14px 0;border-top: 1px solid var(--line);line-height: 1.45}.vs-table thead th{border-top: 0;font-size: 13px;font-weight: 500;color: var(--ti)}.vs-table tbody th{color: var(--paper);font-weight: 500;width: 22%}.vs-table td{color: var(--ti);width: 39%}.vs-table .is-syn{color: var(--paper)}.vs-table thead .is-syn{color: var(--mint)}.sec-proof{padding: clamp(72px,8vw,120px) 0}.proof-h{font-size: clamp(28px,3vw,40px);margin-bottom: 36px}.proof{grid-template-columns: repeat(2,minmax(0,1fr));border-top: 0;padding: 0;margin: 0;gap: clamp(32px,6vw,96px)}.proof-item{grid-template-columns: minmax(0,1fr);gap: 12px}.proof-fig{font-size: clamp(56px,7vw,96px);line-height: .9;letter-spacing: -.045em;color: var(--mint);font-weight: 400}.proof-item figcaption{font-size: 16px;max-width: 44ch}.proof-src{margin: 32px 0 0}.legend{margin-bottom: 32px}.legend .lg{color: var(--ti)}.it-grid{display: grid;grid-template-columns: minmax(0,7fr) minmax(0,5fr);gap: clamp(32px,5vw,72px);align-items: start}.it-col h3{font-size: 17px;margin-bottom: 14px}.it-col .sys{min-width: 0;font-size: 14.5px}.sys td:last-child{white-space: nowrap}.facts{margin: 0 0 20px;display: grid;gap: 0}.facts div{padding: 14px 0;border-top: 1px solid var(--line)}.facts dt{font-size: 13px;color: var(--ti)}.facts dd{margin: 4px 0 0;font-size: 15px;color: var(--paper);line-height: 1.5}.calc-more{border-top: 1px solid var(--line);padding-top: 14px;font-size: 14px;color: var(--sage)}.calc-more summary{cursor: pointer;padding: 4px 0 10px}.calc-more .field-r{border-top: 0;padding-top: 4px}.sec-soon{background: none}.soon-cta{margin-top: 18px;border: 0;padding: 0;display: block}.path{margin: 28px 0 0;display: grid;gap: 0;counter-reset: p}.path li{counter-increment: p;display: grid;grid-template-columns: 34px minmax(0,1fr);column-gap: 8px;padding: 13px 0;border-top: 1px solid var(--line)}.path li::before{content: counter(p);grid-row: span 2;font: 500 12px/1.9 var(--f-mono);color: var(--mint)}.path b{color: var(--paper);font-weight: 500;font-size: 15.5px}.path span{font-size: 14px;color: var(--ti)}@media (max-width: 1020px){.it-grid{grid-template-columns: minmax(0,1fr)}}@media (max-width: 760px){.how-steps{grid-template-columns: minmax(0,1fr)}.how-steps li,.how-steps li + li{padding: 18px 0;border-left: 0;border-top: 1px solid var(--line)}.how-steps li:first-child{border-top: 0}.proof{grid-template-columns: minmax(0,1fr)}.hero-stage{height: 420px}.hero-stage canvas.s3d,.hero-stage .stage-load,.hero-stage .stage-fallback{height: calc(100% - 84px);left: 0;width: 100%;top: 0}.hero-views{justify-content: flex-start;flex-wrap: nowrap;overflow-x: auto;scrollbar-width: none;-webkit-mask-image: linear-gradient(90deg,#000 82%,transparent);mask-image: linear-gradient(90deg,#000 82%,transparent);bottom: 22px}.hero-views::-webkit-scrollbar{display: none}.hero-views button{flex: none;border-color: var(--line-2)}.hv-label{flex: none}.hero-ill{top: auto;bottom: 0;left: 0;right: auto}.hero-pause{top: 0}.vs-table{font-size: 14px}.vs-table tbody th{width: 28%}.sys thead{display: none}.sys tbody tr{display: grid;grid-template-columns: minmax(0,1fr) auto;column-gap: 12px;padding: 13px 0;border-top: 1px solid var(--line)}.sys tbody th,.sys tbody td{border: 0;padding: 0}.sys tbody td:nth-child(2){grid-column: 1 / -1;grid-row: 2;margin-top: 4px;font-size: 13.5px;color: var(--ti)}.sys tbody td:last-child{grid-column: 2;grid-row: 1}.logos{justify-content: flex-start}}", HTML = "<a class=\"skip\" href=\"#main\">Skip to content<\/a> <header class=\"nav\" id=\"nav\"> <div class=\"wrap nav-in\"> <a class=\"brand\" href=\"https://www.synode.ai/\" aria-label=\"Synode home\"> <img class=\"brand-mark\" src=\"data:image/png;base64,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\" alt=\"\" width=\"26\" height=\"24\"> <img class=\"brand-word\" src=\"data:image/png;base64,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\" alt=\"Synode\" width=\"78\" height=\"24\"> <span class=\"brand-tag\">Enterprise<\/span> <\/a> <nav class=\"nav-links\" aria-label=\"Page sections\"> <a href=\"#why\">Why<\/a> <a href=\"#how\">How it works<\/a> <a href=\"#what\">Use cases<\/a> <a href=\"#it\">IT and security<\/a> <a href=\"#value\">Value<\/a> <\/nav> <div class=\"nav-cta\"> <a class=\"btn btn-sm btn-primary\" href=\"#demo\">Book a demo<\/a> <button class=\"nav-toggle\" type=\"button\" aria-expanded=\"false\" aria-controls=\"mnav\"><span class=\"sr\">Open menu<\/span><i><\/i><i><\/i><\/button> <\/div> <\/div> <div class=\"mnav\" id=\"mnav\" hidden> <a href=\"#why\">Why<\/a><a href=\"#how\">How it works<\/a><a href=\"#what\">Use cases<\/a><a href=\"#configure\">Configured products<\/a> <a href=\"#feedback\">After you publish<\/a><a href=\"#it\">IT and security<\/a><a href=\"#value\">Value estimate<\/a><a href=\"#flows\">Coming soon<\/a><a href=\"#faq\">FAQ<\/a> <\/div> <\/header> <main id=\"main\"> <section class=\"hero\" id=\"top\" aria-labelledby=\"hero-h\"> <div class=\"wrap hero-grid\"> <div class=\"hero-copy\"> <p class=\"kicker\">Synode Enterprise<\/p> <h1 id=\"hero-h\">Your product was engineered once. No team should have to rebuild it.<\/h1> <p class=\"lead\">Synode turns the CAD and BOMs you already have into work instructions, parts catalogs, training and service guides. AI drafts them and your engineers approve them.<\/p> <div class=\"cta-row\"> <a class=\"btn btn-primary\" href=\"#demo\">Book an enterprise demo<\/a> <a class=\"textlink\" href=\"#how\">See how it works<\/a> <\/div> <\/div> <div class=\"hero-stage\" id=\"hero-stage\"> <canvas class=\"s3d\" id=\"hero-canvas\" tabindex=\"0\" role=\"img\" aria-label=\"Interactive 3D model of an example 4x4 vehicle. Drag or use the arrow keys to rotate.\"><\/canvas> <div class=\"stage-load\" id=\"hero-load\" aria-hidden=\"true\"><span class=\"load-ring\"><\/span><span class=\"load-t\">Loading the 3D model<\/span><\/div> <div class=\"hero-views\" role=\"group\" aria-label=\"Show the same vehicle as\"> <span class=\"hv-label\" aria-hidden=\"true\">Shown as<\/span> <button type=\"button\" data-out=\"instr\" aria-pressed=\"false\">Instructions<\/button> <button type=\"button\" data-out=\"catalog\" aria-pressed=\"false\">Parts catalog<\/button> <button type=\"button\" data-out=\"service\" aria-pressed=\"false\">Service<\/button> <button type=\"button\" data-out=\"config\" aria-pressed=\"false\">Configurator<\/button> <button type=\"button\" data-out=\"training\" aria-pressed=\"false\">Training<\/button> <button type=\"button\" data-out=\"review\" aria-pressed=\"false\">Review<\/button> <\/div> <p class=\"hero-ill\">Example vehicle, shown for illustration<\/p> <button class=\"hero-pause\" type=\"button\" id=\"hero-pause\" aria-pressed=\"false\">Pause<\/button> <\/div> <\/div> <div class=\"wrap\"> <div class=\"logos\"> <p>Manufacturers and partners working with Synode<\/p> <ul> <li><img src=\"data:image/png;base64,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\" alt=\"Motrec\" height=\"28\"><\/li> <li><img src=\"data:image/png;base64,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\" alt=\"Mitsubishi Electric\" height=\"24\"><\/li> <li><img src=\"data:image/png;base64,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\" alt=\"Aeron\" height=\"15\"><\/li> <li><img src=\"data:image/png;base64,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\" alt=\"Bush Furniture\" height=\"28\"><\/li> <\/ul> <\/div> <\/div> <\/section> <section class=\"sec\" id=\"why\" aria-labelledby=\"why-h\"> <div class=\"wrap\"> <header class=\"sec-head\"> <p class=\"gc\"><span class=\"gc-dot\"><\/span>Why<\/p> <h2 id=\"why-h\">Most teams redo what engineering already did.<\/h2> <p class=\"lead\">Every department needs the product in its own form, so the same assembly gets screenshotted, redrawn and retyped. Each engineering change starts the cycle again. We think the knowledge in your CAD should reach every team without being rebuilt.<\/p> <\/header> <div class=\"frag\" id=\"frag\"> <div class=\"frag-top\"> <div class=\"seg\" role=\"radiogroup\" aria-label=\"Compare the two ways of working\"> <button type=\"button\" role=\"radio\" aria-checked=\"true\" data-mode=\"today\">Today<\/button> <button type=\"button\" role=\"radio\" aria-checked=\"false\" data-mode=\"syn\">With Synode<\/button> <\/div> <p class=\"frag-cap\" id=\"frag-cap\" aria-live=\"polite\">Each team keeps its own copy of the product. Revisions drift apart.<\/p> <\/div> <div class=\"frag-canvas\"> <svg id=\"frag-svg\" viewBox=\"0 0 1200 480\" role=\"img\" aria-labelledby=\"frag-t\"><title id=\"frag-t\">Diagram: engineering data copied by hand into screenshots, slides, PDFs and spreadsheets, compared with one Synode model feeding every application.<\/title><\/svg> <\/div> <dl class=\"frag-metrics\"> <div><dt>Copies of the product structure<\/dt><dd><span data-a=\"7\" data-b=\"1\">7<\/span><\/dd><\/div> <div><dt>Tools used to build product content<\/dt><dd><span data-a=\"5\" data-b=\"1\">5<\/span><\/dd><\/div> <div><dt>What comes back from the floor<\/dt><dd><span class=\"txt\" data-a=\"Emails, when someone remembers\" data-b=\"Usage and comments, per step\">Emails, when someone remembers<\/span><\/dd><\/div> <\/dl> <p class=\"frag-ill\">Illustration<\/p> <\/div> <\/div> <\/section> <section class=\"sec\" id=\"how\" aria-labelledby=\"how-h\"> <div class=\"wrap\"> <header class=\"sec-head\"> <p class=\"gc\"><span class=\"gc-dot\"><\/span>How<\/p> <h2 id=\"how-h\">It starts from the CAD and BOM you already have.<\/h2> <p class=\"lead\">Synode keeps your product as structured data: parts, hierarchy, metadata and options. AI drafts from that model, and your engineers decide what ships.<\/p> <\/header> <ol class=\"how-steps\"> <li><span class=\"num\">1<\/span><h3>Connect<\/h3><p>Bring in the assembly and BOM from CAD or as STEP. Structure, part numbers and metadata come with it.<\/p><\/li> <li><span class=\"num\">2<\/span><h3>Draft<\/h3><p>Ask in plain English. Synode's AI drafts instructions, catalogs, training and translations from the model.<\/p><\/li> <li><span class=\"num\">3<\/span><h3>Approve<\/h3><p>Your engineers review, adjust in the Synode studio and publish. Nothing ships without a named reviewer.<\/p><\/li> <\/ol> <div class=\"win ai-win\" id=\"ai-win\"> <div class=\"win-bar\"><i><\/i><i><\/i><i><\/i><span>Demo workspace<\/span><span class=\"win-crumb\">Ask Synode<\/span><\/div> <div class=\"win-body\"> <aside class=\"win-side\" aria-hidden=\"true\"><b><\/b><b class=\"on\"><\/b><b><\/b><b><\/b><b><\/b><\/aside> <div class=\"ai-main\"> <div class=\"ai-req\"> <p class=\"ai-label\">Request<\/p> <p class=\"ai-prompt\" id=\"ai-prompt\">Prepare the Trail build of VEH-200 for manufacturing, operator training and aftermarket support. Translate the instructions into French and Spanish.<\/p> <ul class=\"ai-files\" aria-label=\"Attached inputs\"> <li><span class=\"ext\">STEP<\/span>VEH-200, 27 components<\/li> <li><span class=\"ext\">XLSX<\/span>BOM, 150%<\/li> <li><span class=\"ext\">ERP<\/span>Order SO-48213<\/li> <\/ul> <div class=\"ai-meta\"> <span class=\"ai-model\">Runs on Google Cloud Vertex AI<\/span> <span class=\"ai-cost\" id=\"ai-cost\">Estimated usage: 46 AI credits<\/span> <button class=\"btn btn-sm btn-dark\" type=\"button\" id=\"ai-go\">Draft a plan<\/button> <\/div> <\/div> <div class=\"ai-plan\" id=\"ai-plan\" hidden> <p class=\"ai-h4\">Plan: 6 tasks and 2 review points<\/p> <ol class=\"ai-tasks\" id=\"ai-tasks\"> <li data-k=\"1\"><span class=\"st\"><\/span>Read the assembly structure and metadata<em>Structure<\/em><\/li> <li data-k=\"2\"><span class=\"st\"><\/span>Resolve the Trail configuration, 19 BOM lines<em>Configuration rules<\/em><\/li> <li data-k=\"3\"><span class=\"st\"><\/span>Propose pre-assemblies and an assembly sequence<em>Sequence<\/em><\/li> <li data-k=\"4\"><span class=\"st\"><\/span>Draft 41 work instruction steps with 3D sequences<em>Instruction writer<\/em><\/li> <li class=\"gate\" data-k=\"5\"><span class=\"st\"><\/span>Engineering review before publishing<em>Manufacturing engineering<\/em><\/li> <li data-k=\"6\"><span class=\"st\"><\/span>Build the operator training module and parts catalog<em>Training and catalog<\/em><\/li> <li data-k=\"7\"><span class=\"st\"><\/span>Translate into French and Spanish<em>Translation<\/em><\/li> <li class=\"gate\" data-k=\"8\"><span class=\"st\"><\/span>Training lead review<em>Operations training<\/em><\/li> <\/ol> <button class=\"btn btn-sm btn-dark\" type=\"button\" id=\"ai-run\">Run plan<\/button> <\/div> <div class=\"ai-out\" id=\"ai-out\" hidden> <p class=\"ai-h4\">Drafts ready for review<\/p> <ul class=\"ai-results\"> <li><b>Work instructions<\/b><span>41 steps, 3D<\/span><em class=\"draft\">Draft<\/em><\/li> <li><b>Operator training<\/b><span>6 lessons<\/span><em class=\"draft\">Draft<\/em><\/li> <li><b>Parts catalog<\/b><span>19 items<\/span><em class=\"draft\">Draft<\/em><\/li> <li><b>French and Spanish<\/b><span>2 languages<\/span><em class=\"draft\">Draft<\/em><\/li> <\/ul> <p class=\"ai-flag\" id=\"ai-flag\"><b>3 steps need a person.<\/b> Torque values for steps 14, 22 and 31 aren't in the CAD properties or the station rules, so they're marked for the reviewer.<\/p> <div class=\"ai-actions\"> <button class=\"btn btn-sm btn-line\" type=\"button\" id=\"ai-review\">Mark reviewed<\/button> <button class=\"btn btn-sm btn-dark\" type=\"button\" id=\"ai-approve\" disabled>Approve and publish<\/button> <\/div> <\/div> <p class=\"sr\" aria-live=\"polite\" id=\"ai-status\"><\/p> <\/div> <\/div> <\/div> <p class=\"ai-note\">AI features are off unless enabled for your workspace. Your CAD and content are not used to train AI models.<\/p> <div class=\"vs\"> <h3 class=\"vs-h\">Why not a general AI assistant?<\/h3> <table class=\"vs-table\"> <caption class=\"sr\">General AI assistant compared with Synode<\/caption> <thead><tr><th scope=\"col\"><span class=\"sr\">Question<\/span><\/th><th scope=\"col\">General AI assistant<\/th><th scope=\"col\" class=\"is-syn\">Synode<\/th><\/tr><\/thead> <tbody> <tr><th scope=\"row\">Starts from<\/th><td>Whatever you paste into the conversation<\/td><td class=\"is-syn\">Your CAD model, BOM and configuration rules<\/td><\/tr> <tr><th scope=\"row\">Who approves<\/th><td>No approval step tied to the product<\/td><td class=\"is-syn\">A named reviewer, before anything is published<\/td><\/tr> <tr><th scope=\"row\">After publishing<\/th><td>No view of how the content is used<\/td><td class=\"is-syn\">Usage and feedback come back to engineering<\/td><\/tr> <tr><th scope=\"row\">The next product<\/th><td>Another prompt and another copy to maintain<\/td><td class=\"is-syn\">Another application on the same model<\/td><\/tr> <\/tbody> <\/table> <\/div> <\/div> <\/section> <section class=\"sec\" id=\"what\" aria-labelledby=\"apps-h\"> <div class=\"wrap\"> <header class=\"sec-head\"> <p class=\"gc\"><span class=\"gc-dot\"><\/span>What<\/p> <h2 id=\"apps-h\">One product, in the form each team needs.<\/h2> <p class=\"lead\">The same vehicle data becomes a design review, a work instruction, an inspection, a training module, a configurator, a parts catalog and a service guide. Pick a team.<\/p> <\/header> <div class=\"apps\"> <div class=\"apps-list\" role=\"tablist\" aria-label=\"Teams\" aria-orientation=\"vertical\" id=\"apps-list\"> <button role=\"tab\" aria-selected=\"true\" tabindex=\"0\" data-app=\"eng\" aria-controls=\"apps-panel\"><b>Engineering<\/b><span>Design review<\/span><\/button> <button role=\"tab\" aria-selected=\"false\" tabindex=\"-1\" data-app=\"mfg\" aria-controls=\"apps-panel\"><b>Manufacturing<\/b><span>Work instructions<\/span><\/button> <button role=\"tab\" aria-selected=\"false\" tabindex=\"-1\" data-app=\"qa\" aria-controls=\"apps-panel\"><b>Quality<\/b><span>Inspection<\/span><\/button> <button role=\"tab\" aria-selected=\"false\" tabindex=\"-1\" data-app=\"trn\" aria-controls=\"apps-panel\"><b>Training<\/b><span>Interactive learning<\/span><\/button> <button role=\"tab\" aria-selected=\"false\" tabindex=\"-1\" data-app=\"sales\" aria-controls=\"apps-panel\"><b>Sales<\/b><span>Configurator<\/span><\/button> <button role=\"tab\" aria-selected=\"false\" tabindex=\"-1\" data-app=\"parts\" aria-controls=\"apps-panel\"><b>Aftermarket<\/b><span>Parts catalog<\/span><\/button> <button role=\"tab\" aria-selected=\"false\" tabindex=\"-1\" data-app=\"svc\" aria-controls=\"apps-panel\"><b>Field service<\/b><span>Service guide<\/span><\/button> <\/div> <div class=\"apps-main\" id=\"apps-panel\" role=\"tabpanel\" aria-label=\"Team application\"> <div class=\"stage apps-stage\"> <canvas class=\"s3d\" id=\"apps-canvas\" tabindex=\"0\" role=\"img\" aria-label=\"3D view of the example vehicle shown as the selected team's application. Drag or use the arrow keys to rotate.\"><\/canvas> <div class=\"pins\" id=\"apps-pins\"><\/div> <div class=\"ov ov-light\" id=\"apps-ov\"><\/div> <\/div> <p class=\"apps-value\" id=\"apps-value\"><\/p> <\/div> <\/div> <\/div> <\/section> <section class=\"sec sec-story\" id=\"configure\" aria-labelledby=\"cfg-h\"> <div class=\"wrap\"> <header class=\"sec-head\"> <h2 id=\"cfg-h\">From a 150% BOM to the right instructions for every unit.<\/h2> <p class=\"lead\">Configured products are where documentation breaks first. Follow one vehicle with an optional hard top, doors and side steps, from the full engineering assembly to the steps each assembler sees.<\/p> <\/header> <p class=\"note\">Configuration handling is in beta with select manufacturers. The vehicle is an example model and contains no customer data.<\/p> <div class=\"story\"> <ol class=\"story-steps\" id=\"story-steps\"> <li class=\"story-step\" data-step=\"1\"><span class=\"num\">1<\/span><h3>Connect the full assembly<\/h3><p>Every variant and option arrives in one assembly, with hierarchy, part numbers and metadata.<\/p><\/li> <li class=\"story-step\" data-step=\"2\"><span class=\"num\">2<\/span><h3>Resolve the configuration<\/h3><p>A production order and your rules decide which parts this unit gets. Start from a 150% BOM, or from the 100% BOM your ERP already resolves.<\/p><\/li> <li class=\"story-step\" data-step=\"3\"><span class=\"num\">3<\/span><h3>Draft the instructions<\/h3><p>Synode groups parts into pre-assemblies and stations, then AI drafts each step with 3D sequences and the values in your CAD properties.<\/p><\/li> <li class=\"story-step\" data-step=\"4\"><span class=\"num\">4<\/span><h3>Approve and deploy<\/h3><p>Engineering reviews, corrects and approves. Only approved versions reach the station tablets.<\/p><\/li> <\/ol> <div class=\"story-stage stage\" id=\"story-stage\"> <canvas class=\"s3d\" id=\"cfg-canvas\" tabindex=\"0\" role=\"img\" aria-label=\"3D view of the example vehicle for the selected configuration. Drag or use the arrow keys to rotate.\"><\/canvas> <div class=\"stage-top\"> <div class=\"seg seg-dark\" role=\"radiogroup\" aria-label=\"Configuration\" id=\"cfg-seg\"> <button type=\"button\" role=\"radio\" aria-checked=\"true\" data-cfg=\"std\">Hard top<\/button> <button type=\"button\" role=\"radio\" aria-checked=\"false\" data-cfg=\"open\">Open top<\/button> <button type=\"button\" role=\"radio\" aria-checked=\"false\" data-cfg=\"trail\">Trail<\/button> <\/div> <p class=\"stage-stepname\" id=\"cfg-stepname\" aria-live=\"polite\">Step 1 of 4<\/p> <\/div> <div class=\"ov ov-light\" id=\"cfg-ov\"><\/div> <\/div> <\/div> <\/div> <\/section> <section class=\"sec\" id=\"feedback\" aria-labelledby=\"fb-h\"> <div class=\"wrap\"> <header class=\"sec-head\"> <h2 id=\"fb-h\">See what happens after you publish.<\/h2> <p class=\"lead\">A PDF can't tell you which step people struggle with. Synode applications report where people slow down, what they revisit and what they flag, so engineering can fix the cause.<\/p> <\/header> <p class=\"note\">Views, completion and drop-off are available today. Step timing and operator comments are in beta.<\/p> <div class=\"fb\"> <div class=\"loop\" id=\"loop\"> <svg viewBox=\"-66 0 532 400\" id=\"loop-svg\" role=\"img\" aria-labelledby=\"loop-t\"><title id=\"loop-t\">Closed loop: engineering, applications, execution, feedback, improvement.<\/title><\/svg> <p class=\"loop-cap\" id=\"loop-cap\" aria-live=\"polite\"><\/p> <\/div> <div class=\"win fb-win\"> <div class=\"win-bar\"><i><\/i><i><\/i><i><\/i><span>Analytics<\/span><span class=\"win-crumb\">VEH-200 assembly, Plant 1, last 30 days<\/span><span class=\"sample\">Sample data<\/span><\/div> <div class=\"fb-body\"> <dl class=\"kpis\"> <div><dt>Units built<\/dt><dd>186<\/dd><\/div> <div><dt>Guide completion<\/dt><dd>97.4%<\/dd><\/div> <div><dt>Median build time<\/dt><dd>6 h 40 min<\/dd><\/div> <div><dt>Open comments<\/dt><dd id=\"kpi-comments\">11<\/dd><\/div> <\/dl> <div class=\"fb-chart\"> <p class=\"ai-h4\">Median time per step, steps 1 to 20 <span class=\"muted\">(minutes, dashed line = standard)<\/span><\/p> <svg id=\"fb-chart\" viewBox=\"0 0 640 210\" role=\"group\" aria-labelledby=\"fb-chart-t\"><title id=\"fb-chart-t\">Bar chart of median minutes per assembly step. Step 14 takes far longer than its standard time.<\/title><\/svg> <\/div> <div class=\"fb-detail\" id=\"fb-detail\"><\/div> <div class=\"fb-steps\"> <button class=\"btn btn-sm btn-line\" type=\"button\" id=\"fb-prev\" disabled>Back<\/button> <ol class=\"fb-dots\" id=\"fb-dots\" aria-hidden=\"true\"><\/ol> <button class=\"btn btn-sm btn-dark\" type=\"button\" id=\"fb-next\">Investigate step 14<\/button> <\/div> <\/div> <\/div> <\/div> <\/div> <\/section> <section class=\"sec sec-proof\" id=\"proof\" aria-labelledby=\"proof-h\"> <div class=\"wrap\"> <h2 id=\"proof-h\" class=\"proof-h\">Already in use at BRP and Motrec.<\/h2> <div class=\"proof\"> <figure class=\"proof-item\"> <p class=\"proof-fig\">US$45K<\/p> <figcaption>saved per technical operator per year at <strong>BRP<\/strong>, where Can-Am Origin dealer training is now created 10× faster than with their previous 3D animation software.<\/figcaption> <\/figure> <figure class=\"proof-item\"> <p class=\"proof-fig\">6,000+<\/p> <figcaption>possible configurations in <strong>Motrec<\/strong>'s vehicle lineup. Engineering defines the options once, and assemblers get the pre-assembly steps for each vehicle.<\/figcaption> <\/figure> <\/div> <p class=\"proof-src\">BRP figures measured with BRP. Configuration count from Motrec's published product range.<\/p> <\/div> <\/section> <section class=\"sec\" id=\"it\" aria-labelledby=\"it-h\"> <div class=\"wrap\"> <header class=\"sec-head\"> <h2 id=\"it-h\">It fits your systems and your IT rules.<\/h2> <p class=\"lead\">Synode works alongside your CAD, PDM, ERP and learning systems instead of replacing them. Here is what's available today and what we can state for your IT team.<\/p> <\/header> <div class=\"legend\" aria-label=\"Availability labels\"> <span class=\"lg\"><span class=\"tag tag-av\">Available<\/span>in the product today<\/span> <span class=\"lg\"><span class=\"tag tag-beta\">Beta<\/span>with select manufacturers<\/span> <span class=\"lg\"><span class=\"tag tag-soon\">Coming soon<\/span>in development<\/span> <span class=\"lg\"><span class=\"tag tag-scope\">Custom project<\/span>scoped with your team<\/span> <\/div> <div class=\"it-grid\"> <div class=\"it-col\"> <h3>Your systems<\/h3> <table class=\"sys\"> <caption class=\"sr\">Systems Synode connects to, how and with what availability<\/caption> <thead><tr><th scope=\"col\">System<\/th><th scope=\"col\">How it connects<\/th><th scope=\"col\">Availability<\/th><\/tr><\/thead> <tbody> <tr><th scope=\"row\">CAD files<\/th><td>STEP from any CAD system, plus GLB, GLTF, OBJ, FBX, converted locally<\/td><td><span class=\"tag tag-av\">Available<\/span><\/td><\/tr> <tr><th scope=\"row\">CAD applications<\/th><td>Export plugins for SOLIDWORKS, Inventor, Fusion, Siemens NX, Solid Edge<\/td><td><span class=\"tag tag-beta\">Beta<\/span><\/td><\/tr> <tr><th scope=\"row\">PDM, PLM and ERP<\/th><td>Connectors and API for BOMs, part data and orders<\/td><td><span class=\"tag tag-beta\">Beta<\/span><\/td><\/tr> <tr><th scope=\"row\">Learning and identity<\/th><td>LMS connection and single sign-on<\/td><td><span class=\"tag tag-av\">Available<\/span><\/td><\/tr> <tr><th scope=\"row\">Your applications<\/th><td>API, webhooks and embeds<\/td><td><span class=\"tag tag-av\">Available<\/span><\/td><\/tr> <tr><th scope=\"row\">E-commerce<\/th><td>Shopify app<\/td><td><span class=\"tag tag-beta\">Beta<\/span><\/td><\/tr> <tr><th scope=\"row\">Shop floor<\/th><td>MES, sensors, cameras and vision systems<\/td><td><span class=\"tag tag-scope\">Custom project<\/span><\/td><\/tr> <tr><th scope=\"row\">Revision sync<\/th><td>Automatic updates when a revision is released<\/td><td><span class=\"tag tag-soon\">Coming soon<\/span><\/td><\/tr> <\/tbody> <\/table> <\/div> <div class=\"it-col\"> <h3>Your IT rules<\/h3> <dl class=\"facts\"> <div><dt>Your data<\/dt><dd>Your CAD files, product data and published content remain yours and are not used to train AI models.<\/dd><\/div> <div><dt>Access<\/dt><dd>Single sign-on, private workspaces by company domain or invitation and roles per workspace.<\/dd><\/div> <div><dt>AI<\/dt><dd>Off unless enabled for your workspace. Runs on Anthropic models through Google Cloud Vertex AI, in Synode's own cloud project. A named person approves every draft.<\/dd><\/div> <div><dt>Hosting<\/dt><dd>Cloud platform on Google Cloud. The desktop app converts CAD on your own workstations.<\/dd><\/div> <div><dt>Private infrastructure<\/dt><dd>Need on-premises or private hosting? Tell us your requirements and we'll tell you what's possible.<\/dd><\/div> <\/dl> <a class=\"textlink\" href=\"#demo\" data-interest=\"IT and security review\">Send your security questionnaire with your demo request<\/a> <\/div> <\/div> <\/div> <\/section> <section class=\"sec\" id=\"value\" aria-labelledby=\"val-h\"> <div class=\"wrap\"> <header class=\"sec-head\"> <h2 id=\"val-h\">Where would it pay off first?<\/h2> <p class=\"lead\">Use your own numbers. The formula is on the page and the assumptions are yours to bring to the demo.<\/p> <\/header> <form class=\"calc\" id=\"calc\" aria-label=\"Automation value estimate\"> <div class=\"calc-in\"> <div class=\"field-r\"><label for=\"c-new\">Products or variants documented per year<\/label><input type=\"range\" id=\"c-new\" min=\"0\" max=\"400\" step=\"5\" value=\"40\"><output for=\"c-new\"><\/output><\/div> <div class=\"field-r\"><label for=\"c-proc\">Procedures per product <small>(instructions, service, training)<\/small><\/label><input type=\"range\" id=\"c-proc\" min=\"1\" max=\"12\" step=\"1\" value=\"4\"><output for=\"c-proc\"><\/output><\/div> <div class=\"field-r\"><label for=\"c-hcreate\">Hours to create one procedure<\/label><input type=\"range\" id=\"c-hcreate\" min=\"1\" max=\"80\" step=\"1\" value=\"12\"><output for=\"c-hcreate\"><\/output><\/div> <div class=\"field-r\"><label for=\"c-rate\">Loaded cost per hour <small>(USD)<\/small><\/label><input type=\"range\" id=\"c-rate\" min=\"30\" max=\"200\" step=\"5\" value=\"85\"><output for=\"c-rate\"><\/output><\/div> <div class=\"field-r\"><label for=\"c-auto\">Share of that work you expect to automate<\/label><input type=\"range\" id=\"c-auto\" min=\"5\" max=\"80\" step=\"5\" value=\"35\"><output for=\"c-auto\"><\/output><\/div> <details class=\"calc-more\"><summary>Compare with a yearly cost<\/summary> <div class=\"field-r\"><label for=\"c-cost\">Annual cost <small>(USD: license, services, review time)<\/small><\/label><input type=\"range\" id=\"c-cost\" min=\"0\" max=\"500000\" step=\"5000\" value=\"0\"><output for=\"c-cost\"><\/output><\/div> <\/details> <\/div> <div class=\"calc-out\"> <div class=\"res\"><p class=\"res-k\">Hours spent creating procedures today<\/p><p class=\"res-v\" id=\"r-today\">0<\/p><\/div> <div class=\"res res-main\"><p class=\"res-k\">Hours you could get back each year<\/p><p class=\"res-v\" id=\"r-hours\">0<\/p><p class=\"res-sub\" id=\"r-fte\"><\/p><\/div> <div class=\"res res-main\"><p class=\"res-k\">Gross labor value<\/p><p class=\"res-v\" id=\"r-value\">0<\/p><p class=\"res-sub\" id=\"r-net\"><\/p><\/div> <p class=\"sr\" aria-live=\"polite\" id=\"r-live\"><\/p> <details class=\"calc-math\"><summary>How it's calculated<\/summary> <p id=\"r-math\"><\/p> <p>Estimate only, not a quote or a guaranteed result. It counts the creation of new procedures only, not updates after engineering changes. One full-time equivalent is 1,800 working hours.<\/p> <\/details> <button class=\"btn btn-primary\" type=\"button\" id=\"calc-send\">Add these numbers to my demo request<\/button> <\/div> <\/form> <\/div> <\/section> <section class=\"sec sec-soon\" id=\"flows\" aria-labelledby=\"flows-h\"> <div class=\"wrap\"> <header class=\"sec-head\"> <p class=\"gc gc-soon\"><span class=\"tag tag-soon\">Coming soon<\/span><\/p> <h2 id=\"flows-h\">Next: workflows that keep up with your products on their own.<\/h2> <p class=\"lead\">Synode Flows is in development. It will chain triggers, AI agents, business rules and approvals, so a new product, an order or a revision updates everything that depends on it. A person still signs off before anything is published.<\/p> <\/header> <div class=\"win flows-win\"> <div class=\"win-bar\"><i><\/i><i><\/i><i><\/i><span>Demo workspace<\/span><span class=\"win-crumb\">Flows<\/span><span class=\"soon-chip\">Coming soon<\/span><\/div> <div class=\"flows-tabs\" role=\"tablist\" aria-label=\"Example workflows\" id=\"flows-tabs\"><\/div> <div class=\"flows-tool\"> <p class=\"flows-title\" id=\"flows-title\"><\/p> <p class=\"flows-status\" id=\"flows-status\" aria-live=\"polite\">Ready<\/p> <button class=\"btn btn-sm btn-dark\" type=\"button\" id=\"flows-run\">Run preview<\/button> <\/div> <div class=\"fcanvas-wrap\"> <div class=\"fcanvas\" id=\"fcanvas\"><\/div> <svg class=\"fwires\" id=\"fwires\" aria-hidden=\"true\"><\/svg> <\/div> <div class=\"flows-foot\"> <div class=\"flows-log\"> <p class=\"ai-h4\">Run log<\/p> <ol class=\"log\" id=\"flows-log\"><li class=\"log-empty\">Run the preview to see each step execute.<\/li><\/ol> <\/div> <div class=\"flows-outcome\" id=\"flows-outcome\"><\/div> <\/div> <\/div> <p class=\"soon-cta\"><a class=\"textlink\" href=\"#demo\" data-interest=\"Synode Flows (coming soon)\">Tell us which workflow you'd want Flows to run first<\/a><\/p> <\/div> <\/section> <section class=\"sec\" id=\"faq\" aria-labelledby=\"faq-h\"> <div class=\"wrap faq-grid\"> <header class=\"faq-head\"> <h2 id=\"faq-h\">Questions enterprise teams ask us.<\/h2> <p class=\"lead\">Something else on your list? Bring it to the demo.<\/p> <\/header> <div class=\"faq\" id=\"faq-list\"> <details><summary>Can Synode work with our existing CAD, PDM, PLM and ERP systems?<\/summary><p>Yes. Synode sits alongside them rather than replacing them. It imports STEP from any CAD system and common 3D formats today, and the desktop app converts CAD locally. CAD export plugins and connections to PDM, PLM and ERP are in beta with select manufacturers. Other systems connect through the API.<\/p><\/details> <details><summary>How does Synode handle configurations and variants?<\/summary><p>Engineering defines the options once. A production order and your configuration rules resolve the 150% assembly into the parts for that unit, or Synode reads the 100% BOM your ERP already resolves. Instructions are then loaded or drafted for that exact build. Configuration handling is in beta with select manufacturers.<\/p><\/details> <details><summary>What happens when our engineering data changes?<\/summary><p>Today, your team imports the new revision and updates the affected guides in the Synode studio, with AI help where it's enabled. Synode Flows, now in development, will compare revisions automatically, list the affected outputs and draft the updates for review. Nothing is republished without approval.<\/p><\/details> <details><summary>Can our engineers validate AI-generated content?<\/summary><p>Yes. AI output is a draft until a reviewer approves it, and Synode marks information your data doesn't contain so the reviewer can add it. Core 3D authoring and publishing work without AI, and AI features stay off unless enabled for your workspace.<\/p><\/details> <details><summary>How does Synode protect proprietary engineering data?<\/summary><p>Workspaces are private, with access by company domain or invitation and single sign-on. Your CAD and content are not used to train AI models. AI runs on Anthropic models through Google Cloud Vertex AI in Synode's own cloud project. We'll go through your security questionnaire with your IT team.<\/p><\/details> <details><summary>What deployment options are available?<\/summary><p>Synode's platform runs in the cloud on Google Cloud, and the desktop app processes CAD locally on your workstations. If you need private infrastructure or an on-premises deployment, tell us your requirements and we'll tell you what's possible.<\/p><\/details> <details><summary>How is Synode Enterprise licensed?<\/summary><p>Enterprise licenses are scoped to your organization: editing seats, viewer access, project volume, AI usage and integrations. We put a proposal together after the working session, once the first workflow is clear.<\/p><\/details> <details><summary>Can we evaluate Synode with our own engineering data?<\/summary><p>Yes. You don't need to send anything to book a demo. If you'd like to see your own product, we'll agree on a secure way to share a model. A STEP file is usually enough to start.<\/p><\/details> <\/div> <\/div> <\/section> <section class=\"sec sec-demo\" id=\"demo\" aria-labelledby=\"demo-h\"> <div class=\"wrap demo-grid\"> <div class=\"demo-copy\"> <h2 id=\"demo-h\">Let's try it on one of your products.<\/h2> <p class=\"lead\">Bring a product, a configuration problem or a process you'd like to automate. We'll show how Synode would work on it and what a pilot could look like.<\/p> <ol class=\"path\"> <li><b>Working session<\/b><span>One of your products, your systems, your questions<\/span><\/li> <li><b>Pilot<\/b><span>One workflow on one product line<\/span><\/li> <li><b>Rollout<\/b><span>More products, teams and plants on the same model<\/span><\/li> <\/ol> <p class=\"demo-who\"><b>Who should join:<\/b> engineering, manufacturing or aftermarket leads, plus IT if integration is on the table.<\/p> <\/div> <form class=\"form\" id=\"demo-form\" novalidate aria-labelledby=\"demo-h\"> <div class=\"f-row\"> <div class=\"f\"><label for=\"f-name\">Full name<\/label><input id=\"f-name\" name=\"name\" autocomplete=\"name\" required><p class=\"f-err\" id=\"e-name\"><\/p><\/div> <div class=\"f\"><label for=\"f-email\">Work email<\/label><input id=\"f-email\" name=\"email\" type=\"email\" autocomplete=\"email\" required><p class=\"f-err\" id=\"e-email\"><\/p><\/div> <\/div> <div class=\"f-row\"> <div class=\"f\"><label for=\"f-company\">Company<\/label><input id=\"f-company\" name=\"company\" autocomplete=\"organization\" required><p class=\"f-err\" id=\"e-company\"><\/p><\/div> <div class=\"f\"><label for=\"f-role\">Role <span class=\"opt\">optional<\/span><\/label><input id=\"f-role\" name=\"role\" autocomplete=\"organization-title\"><\/div> <\/div> <div class=\"f\"> <label for=\"f-interest\">Main area of interest<\/label> <select id=\"f-interest\" name=\"interest\" required> <option value=\"\">Choose one<\/option> <option>Work instructions for configured products<\/option> <option>Parts catalogs and aftermarket<\/option> <option>Service and maintenance<\/option> <option>Training and onboarding<\/option> <option>Quality and inspection<\/option> <option>Engineering change management<\/option> <option>Synode Flows (coming soon)<\/option> <option>Integration or a custom application<\/option> <option>IT and security review<\/option> <\/select> <p class=\"f-err\" id=\"e-interest\"><\/p> <\/div> <div class=\"f\"> <label for=\"f-desc\">The workflow you'd like to look at <span class=\"opt\">optional<\/span><\/label> <textarea id=\"f-desc\" name=\"workflow\" rows=\"3\" placeholder=\"For example: 40 configurations per week, instructions rebuilt by hand in PowerPoint.\"><\/textarea> <\/div> <div class=\"f-calc\" id=\"f-calc\" hidden><p><b>Your estimate is attached:<\/b> <span id=\"f-calc-t\"><\/span><\/p><button type=\"button\" class=\"linkbtn\" id=\"f-calc-x\">Remove<\/button><input type=\"hidden\" name=\"estimate\" id=\"f-calc-v\"><\/div> <div class=\"f-hp\" aria-hidden=\"true\"><label for=\"f-website\">Website<\/label><input id=\"f-website\" name=\"website\" tabindex=\"-1\" autocomplete=\"off\"><\/div> <button class=\"btn btn-primary btn-block\" type=\"submit\" id=\"f-submit\">Book my enterprise demo<\/button> <p class=\"f-senderr\" id=\"f-send-err\" hidden tabindex=\"-1\">We couldn't send your request. Please try again, or <a href=\"https://meetings.hubspot.com/eddine-alimat/synode\" target=\"_blank\" rel=\"noopener\">book a time directly<\/a>.<\/p> <p class=\"f-fine\">No files needed to book. We use these details only to prepare and schedule your session. See our <a href=\"https://www.synode.ai/privacy-policy\">privacy policy<\/a>.<\/p> <div class=\"f-ok\" id=\"f-ok\" hidden tabindex=\"-1\"> <h3>Request received.<\/h3> <p>Thanks, <span id=\"f-ok-name\"><\/span>. We'll reply by email to schedule your session and ask a few questions about the workflow so we can prepare.<\/p> <\/div> <\/form> <\/div> <\/section> <\/main> <footer class=\"foot\"> <div class=\"wrap foot-in\"> <div class=\"foot-brand\"> <img src=\"data:image/png;base64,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\" alt=\"\" width=\"26\" height=\"24\"><img src=\"data:image/png;base64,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\" alt=\"Synode\" width=\"78\" height=\"24\"> <p>Synode turns engineering data into applications and workflows for manufacturers.<\/p> <\/div> <nav class=\"foot-nav\" aria-label=\"Footer\"> <div><p>Product<\/p><a href=\"https://www.synode.ai/builder-app\">Builder<\/a><a href=\"https://www.synode.ai/visualizer-app\">Visualizer<\/a><a href=\"https://app.synode.ai/en/apps\">Desktop app<\/a><\/div> <div><p>Solutions<\/p><a href=\"https://www.synode.ai/use-cases\">Use cases<\/a><a href=\"https://www.synode.ai/industries/manufacturing\">Manufacturing<\/a><a href=\"https://www.synode.ai/industries/automotive\">Automotive<\/a><\/div> <div><p>Resources<\/p><a href=\"https://www.synode.ai/case-studies\">Case studies<\/a><a href=\"https://help.synode.ai/\">Help center<\/a><a href=\"https://www.synode.ai/blog\">Blog<\/a><\/div> <div><p>Company<\/p><a href=\"https://www.synode.ai/contact-us\">Contact<\/a><a href=\"#demo\">Book a demo<\/a><a href=\"https://app.synode.ai\">Log in<\/a><\/div> <\/nav> <\/div> <div class=\"wrap foot-legal\"><p>© 2026 Synode Inc. All rights reserved.<\/p><p><a href=\"https://www.synode.ai/privacy-policy\">Privacy<\/a><a href=\"https://www.synode.ai/terms-and-conditions\">Terms<\/a><\/p><\/div> <\/footer>", DOC_CSS = "html{scroll-behavior:smooth;scroll-padding-top:76px}\nhtml,body{overflow-x:clip!important;overflow-y:visible!important}\nbody{margin:0!important;background:#0b1416!important}\nbody>[class*=\"page-wrapper\"]{display:none!important}\n#synode-enterprise{display:block;min-height:100vh}\n@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}}", LD = "{\"@context\": \"https://schema.org\", \"@graph\": [{\"@type\": \"Organization\", \"@id\": \"https://www.synode.ai/#org\", \"name\": \"Synode Inc.\", \"url\": \"https://www.synode.ai/\"}, {\"@type\": \"SoftwareApplication\", \"name\": \"Synode Enterprise\", \"applicationCategory\": \"BusinessApplication\", \"operatingSystem\": \"Web\", \"publisher\": {\"@id\": \"https://www.synode.ai/#org\"}, \"description\": \"Turns CAD, BOM and product data into 3D work instructions, training, parts catalogs and service guides for manufacturers.\"}, {\"@type\": \"FAQPage\", \"mainEntity\": [{\"@type\": \"Question\", \"name\": \"Can Synode work with our existing CAD, PDM, PLM and ERP systems?\", \"acceptedAnswer\": {\"@type\": \"Answer\", \"text\": \"Yes. Synode sits alongside them rather than replacing them. It imports STEP from any CAD system and common 3D formats today, and the desktop app converts CAD locally. CAD export plugins and connections to PDM, PLM and ERP are in beta with select manufacturers. Other systems connect through the API.\"}}, {\"@type\": \"Question\", \"name\": \"How does Synode handle configurations and variants?\", \"acceptedAnswer\": {\"@type\": \"Answer\", \"text\": \"Engineering defines the options once. A production order and your configuration rules resolve the 150% assembly into the parts for that unit, or Synode reads the 100% BOM your ERP already resolves. Instructions are then loaded or drafted for that exact build. Configuration handling is in beta with select manufacturers.\"}}, {\"@type\": \"Question\", \"name\": \"What happens when our engineering data changes?\", \"acceptedAnswer\": {\"@type\": \"Answer\", \"text\": \"Today, your team imports the new revision and updates the affected guides in the Synode studio, with AI help where it's enabled. Synode Flows, now in development, will compare revisions automatically, list the affected outputs and draft the updates for review. Nothing is republished without approval.\"}}, {\"@type\": \"Question\", \"name\": \"Can our engineers validate AI-generated content?\", \"acceptedAnswer\": {\"@type\": \"Answer\", \"text\": \"Yes. AI output is a draft until a reviewer approves it, and Synode marks information your data doesn't contain so the reviewer can add it. Core 3D authoring and publishing work without AI, and AI features stay off unless enabled for your workspace.\"}}, {\"@type\": \"Question\", \"name\": \"How does Synode protect proprietary engineering data?\", \"acceptedAnswer\": {\"@type\": \"Answer\", \"text\": \"Workspaces are private, with access by company domain or invitation and single sign-on. Your CAD and content are not used to train AI models. AI runs on Anthropic models through Google Cloud Vertex AI in Synode's own cloud project. We'll go through your security questionnaire with your IT team.\"}}, {\"@type\": \"Question\", \"name\": \"What deployment options are available?\", \"acceptedAnswer\": {\"@type\": \"Answer\", \"text\": \"Synode's platform runs in the cloud on Google Cloud, and the desktop app processes CAD locally on your workstations. If you need private infrastructure or an on-premises deployment, tell us your requirements and we'll tell you what's possible.\"}}, {\"@type\": \"Question\", \"name\": \"How is Synode Enterprise licensed?\", \"acceptedAnswer\": {\"@type\": \"Answer\", \"text\": \"Enterprise licenses are scoped to your organization: editing seats, viewer access, project volume, AI usage and integrations. We put a proposal together after the working session, once the first workflow is clear.\"}}, {\"@type\": \"Question\", \"name\": \"Can we evaluate Synode with our own engineering data?\", \"acceptedAnswer\": {\"@type\": \"Answer\", \"text\": \"Yes. You don't need to send anything to book a demo. If you'd like to see your own product, we'll agree on a secure way to share a model. A STEP file is usually enough to start.\"}}]}]}", FONTS = "https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap";
  function mount() {
    var d = document;
    if (!d.querySelector('link[data-se-fonts]')) { var l = d.createElement('link'); l.rel = 'stylesheet'; l.href = FONTS; l.setAttribute('data-se-fonts', ''); d.head.appendChild(l); }
    var st = d.createElement('style'); st.setAttribute('data-se', ''); st.textContent = DOC_CSS; d.head.appendChild(st);
    if (!d.querySelector('script[data-se-ld]')) { var j = d.createElement('script'); j.type = 'application/ld+json'; j.setAttribute('data-se-ld', ''); j.text = LD; d.head.appendChild(j); }
    var host = d.getElementById('synode-enterprise');
    if (!host) { host = d.createElement('div'); host.id = 'synode-enterprise'; }
    if (host.parentNode !== d.body) d.body.insertBefore(host, d.body.firstChild);
    ['model', 'hsPortal', 'hsForm', 'hsRegion', 'hsInterestField'].forEach(function (k) { if (host.dataset[k] && !CFG[k]) CFG[k] = host.dataset[k]; });
    var root = host.shadowRoot || host.attachShadow({ mode: 'open' });
    root.innerHTML = '<style>' + CSS + '</style>' + HTML;
    window.__SE_ROOT = root;
/* S3D v2: one shared WebGL context renders every 3D view on the page and copies each frame into
   the view's own 2D canvas. Physically based shading with a procedural studio environment,
   clear-coat paint, glass, soft contact shadows and CAD-style feature edges. */
(function (global) {
  'use strict';
  var RM = global.matchMedia ? global.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

  /* ---------- math ---------- */
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function norm(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function persp(fovy, asp, n, f) {
    var t = 1 / Math.tan(fovy / 2), nf = 1 / (n - f);
    return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) * nf, -1, 0, 0, 2 * f * n * nf, 0]);
  }
  function ortho(l, r, b, t, n, f) {
    return new Float32Array([2 / (r - l), 0, 0, 0, 0, 2 / (t - b), 0, 0, 0, 0, -2 / (f - n), 0, -(r + l) / (r - l), -(t + b) / (t - b), -(f + n) / (f - n), 1]);
  }
  function lookAt(e, c, u) {
    var z = norm(sub(e, c)), x = norm(cross(u, z)), y = cross(z, x);
    return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]);
  }
  function mul(a, b) {
    var o = new Float32Array(16);
    for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) { var s = 0; for (var k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; }
    return o;
  }
  function hex(h) {
    if (Array.isArray(h)) return h.slice();
    h = h.replace('#', '');
    return [parseInt(h.substr(0, 2), 16) / 255, parseInt(h.substr(2, 2), 16) / 255, parseInt(h.substr(4, 2), 16) / 255];
  }
  function lin(c) { return c.map(function (v) { return Math.pow(v, 2.2); }); }
  /* inverse-transpose of the upper 3x3 of a column-major 3x4 */
  function normalMat(m) {
    var a = m[0], b = m[3], c = m[6], d = m[1], e = m[4], f = m[7], g = m[2], h = m[5], i = m[8];
    var A = e * i - f * h, B = -(d * i - f * g), C = d * h - e * g, det = a * A + b * B + c * C || 1;
    var D = -(b * i - c * h), E = a * i - c * g, F = -(a * h - b * g), G = b * f - c * e, H = -(a * f - c * d), I = a * e - b * d;
    return new Float32Array([A / det, B / det, C / det, D / det, E / det, F / det, G / det, H / det, I / det]);
  }

  /* ---------- shaders ---------- */
  var VS = [
    'attribute vec4 aP;attribute vec3 aN;attribute vec2 aUV;',
    'uniform vec3 uPMin;uniform vec3 uPSc;uniform vec2 uUMin;uniform vec2 uUSc;',
    'uniform mat4 uVP;uniform mat4 uM;uniform mat3 uNM;',
    'varying vec3 vW;varying vec3 vN;varying vec2 vUV;',
    'void main(){vec3 p=uPMin+(aP.xyz*0.5+0.5)*uPSc;vec4 w=uM*vec4(p,1.0);vW=w.xyz;vN=uNM*aN;',
    'vUV=uUMin+(aUV*0.5+0.5)*uUSc;gl_Position=uVP*w;}'
  ].join('\n');
  var ENV = [
    'vec3 env(vec3 d,float r){',
    ' float y=d.y;float w=0.015+r*r*0.9;float k=1.0-0.55*r;',
    ' vec3 c=mix(vec3(0.010,0.013,0.014),vec3(0.035,0.05,0.055),smoothstep(-0.25,0.02,y));',
    ' c+=vec3(0.16,0.2,0.21)*exp(-abs(y-0.02)*(26.0-22.0*r))*k;',
    ' c=mix(c,vec3(0.07,0.09,0.1),smoothstep(0.05,0.9,y));',
    ' if(y>0.0){vec2 q=d.xz/max(y,0.05);',
    '  c+=vec3(3.2,3.3,3.3)*k*smoothstep(1.15+w*4.0,1.15-w*4.0,abs(q.x))*smoothstep(0.42+w*3.0,0.42-w*3.0,abs(q.y));}',
    ' if(d.z>0.05){vec2 q=d.xy/d.z;',
    '  c+=vec3(1.5,1.6,1.6)*k*smoothstep(2.2+w*3.0,2.2-w*3.0,abs(q.x))*smoothstep(0.1-w*2.0,0.1+w*2.0,q.y)*smoothstep(0.62+w*2.0,0.62-w*2.0,q.y);}',
    ' if(d.z<-0.05){vec2 q=d.xy/(-d.z);',
    '  c+=vec3(0.9,1.0,1.0)*k*smoothstep(2.2+w*3.0,2.2-w*3.0,abs(q.x))*smoothstep(0.05-w*2.0,0.05+w*2.0,q.y)*smoothstep(0.5+w*2.0,0.5-w*2.0,q.y);}',
    ' if(d.x>0.05){vec2 q=d.zy/d.x;c+=vec3(0.6,0.75,0.78)*k*smoothstep(0.3+w*2.0,0.3-w*2.0,abs(q.x))*smoothstep(-0.05-w,-0.05+w,q.y)*smoothstep(0.9+w,0.9-w,q.y);}',
    ' return c;}'
  ].join('\n');
  var FS = [
    'precision highp float;',
    'varying vec3 vW;varying vec3 vN;varying vec2 vUV;',
    'uniform vec4 uBase;uniform float uMet;uniform float uRough;uniform sampler2D uTex;uniform sampler2D uMR;uniform float uHasTex;uniform float uHasMR;',
    'uniform float uPaint;uniform float uGlass;uniform vec3 uEye;uniform vec3 uTint;uniform float uTA;uniform float uEm;uniform float uAlpha;uniform float uWire;uniform float uExp;',
    ENV,
    'vec2 envBRDF(float NoV,float r){vec4 c0=vec4(-1.0,-0.0275,-0.572,0.022);vec4 c1=vec4(1.0,0.0425,1.04,-0.04);vec4 r4=r*c0+c1;',
    ' float a=min(r4.x*r4.x,exp2(-9.28*NoV))*r4.x+r4.y;return vec2(-1.04,1.04)*a+r4.zw;}',
    'vec3 aces(vec3 x){return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.0,1.0);}',
    'void main(){',
    ' vec3 n=normalize(vN);vec3 v=normalize(uEye-vW);if(dot(n,v)<0.0)n=-n;',
    ' vec4 base=uBase;if(uHasTex>0.5){vec4 t=texture2D(uTex,vUV);base*=vec4(pow(t.rgb,vec3(2.2)),t.a);}',
    ' float met=uMet;float rough=uRough;if(uHasMR>0.5){vec4 m=texture2D(uMR,vUV);rough*=m.g;met*=m.b;}',
    ' rough=clamp(rough,0.04,1.0);',
    ' base.rgb=mix(base.rgb,uTint,uTA);met=mix(met,0.15,uTA);rough=mix(rough,0.45,uTA);',
    ' float NoV=clamp(dot(n,v),0.001,1.0);vec3 R=reflect(-v,n);',
    ' vec3 F0=mix(vec3(0.04),base.rgb,met);vec2 ab=envBRDF(NoV,rough);',
    ' vec3 spec=env(R,rough)*(F0*ab.x+ab.y);',
    ' vec3 irr=vec3(0.035,0.045,0.05)+vec3(0.42,0.45,0.46)*smoothstep(-0.7,1.0,n.y)+vec3(0.12,0.15,0.16)*(1.0-abs(n.y));',
    ' vec3 L=normalize(vec3(0.35,1.0,0.45));float NoL=max(dot(n,L),0.0);vec3 H=normalize(L+v);float NoH=max(dot(n,H),0.0);',
    ' float a2=rough*rough*rough*rough;float dd=NoH*NoH*(a2-1.0)+1.0;float D=a2/(3.14159*dd*dd);',
    ' vec3 Fk=F0+(1.0-F0)*pow(1.0-max(dot(H,v),0.0),5.0);',
    ' vec3 col=base.rgb*(1.0-met)*(irr+vec3(0.55)*NoL)+spec+D*Fk*NoL*0.18;',
    ' float fr=pow(1.0-NoV,5.0);',
    ' if(uPaint>0.0){float cc=(0.04+0.96*fr)*uPaint;col=col*(1.0-cc)+env(R,0.035)*cc;}',
    ' float alpha=base.a*uAlpha;',
    ' if(uGlass>0.0){float g=0.04+0.96*fr;col=base.rgb*0.15+env(R,0.02)*g;alpha=mix(max(base.a,0.18),1.0,g)*uAlpha;}',
    ' col+=uTint*uEm*1.6;',
    ' col=mix(col,vec3(0.02,0.07,0.08)+vec3(0.1,0.25,0.27)*pow(1.0-NoV,2.0),uWire);',
    ' col=aces(col*uExp);col=pow(col,vec3(1.0/2.2));',
    ' gl_FragColor=vec4(col*alpha,alpha);}'
  ].join('\n');
  var VS_LINE = 'attribute vec4 aP;uniform vec3 uPMin;uniform vec3 uPSc;uniform mat4 uVP;uniform mat4 uM;' +
    'void main(){vec3 p=uPMin+(aP.xyz*0.5+0.5)*uPSc;gl_Position=uVP*(uM*vec4(p,1.0));}';
  var FS_LINE = 'precision mediump float;uniform vec4 uC;void main(){gl_FragColor=vec4(uC.rgb*uC.a,uC.a);}';
  var VS_SH = 'attribute vec4 aP;uniform vec3 uPMin;uniform vec3 uPSc;uniform mat4 uVP;uniform mat4 uM;varying float vY;' +
    'void main(){vec3 p=uPMin+(aP.xyz*0.5+0.5)*uPSc;vec4 w=uM*vec4(p,1.0);vY=w.y;gl_Position=uVP*w;}';
  var FS_SH = 'precision mediump float;varying float vY;void main(){float h=clamp(vY/2.2,0.0,1.0);gl_FragColor=vec4(h,h,h,1.0);}';
  var VS_G = 'attribute vec2 aG;uniform mat4 uVP;uniform float uR;varying vec2 vG;void main(){vG=aG*uR;gl_Position=uVP*vec4(vG.x,0.0,vG.y,1.0);}';
  var FS_G = [
    'precision mediump float;varying vec2 vG;uniform sampler2D uSh;uniform float uShA;uniform float uGrid;uniform float uFR;uniform float uSR;',
    'float h(vec2 o){vec2 t=(vG+o)/(2.0*uSR)+0.5;if(t.x<0.0||t.y<0.0||t.x>1.0||t.y>1.0)return 1.0;return texture2D(uSh,t).r;}',
    'void main(){float s=0.0;float c=0.0;',
    ' for(int i=0;i<12;i++){float a=float(i)*0.5236;vec2 d=vec2(cos(a),sin(a));',
    '  float h1=h(d*0.09);float h2=h(d*0.28);float h3=h(d*0.62);',
    '  c+=1.0-smoothstep(0.0,0.06,h1);s+=(1.0-smoothstep(0.0,0.55,h2))*0.6+(1.0-smoothstep(0.0,0.8,h3))*0.4;}',
    ' float occ=clamp(c/12.0*0.55+s/12.0*0.55,0.0,1.0)*uShA;',
    ' float g=0.0;if(uGrid>0.0){vec2 f=abs(fract(vG/0.5-0.5)-0.5)/fwidth(vG/0.5);g=(1.0-min(min(f.x,f.y),1.0))*uGrid*0.16;}',
    ' float fade=1.0-smoothstep(uFR*0.35,uFR,length(vG));',
    ' vec3 gc=vec3(0.38,0.65,0.7);float a=max(occ*0.78,g*fade);',
    ' gl_FragColor=vec4(gc*g*fade,a*fade+occ*0.0);}'
  ].join('\n');

  /* ---------- shared renderer ---------- */
  var R = null;
  function Renderer() {
    var c = document.createElement('canvas'); c.width = 4; c.height = 4;
    var gl = null, opts = { antialias: true, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: false };
    try { gl = c.getContext('webgl', opts) || c.getContext('experimental-webgl', opts); } catch (e) { gl = null; }
    if (!gl) throw new Error('no-webgl');
    this.c = c; this.gl = gl;
    this.setup();
    var self = this;
    c.addEventListener('webglcontextlost', function (e) { e.preventDefault(); self.lost = true; });
    c.addEventListener('webglcontextrestored', function () {
      try {
        self.setup(); self.lost = false;
        if (self.model) self.upload(self.model);
        Viewer.all.forEach(function (v) { v.sh = null; v.shDirty = true; v.running = false; v.kick(); });
      } catch (err) { /* stays frozen */ }
    });
  }
  Renderer.prototype.setup = function () {
    var gl = this.gl;
    this.u32 = !!gl.getExtension('OES_element_index_uint');
    this.deriv = !!gl.getExtension('OES_standard_derivatives');
    var hp = gl.getShaderPrecisionFormat && gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT);
    var fs = (hp && hp.precision > 0) ? FS : FS.replace('precision highp float;', 'precision mediump float;');
    this.pf = this.prog(VS, fs);
    this.pl = this.prog(VS_LINE, FS_LINE);
    this.ps = this.prog(VS_SH, FS_SH);
    this.pg = this.prog(VS_G, (this.deriv ? '#extension GL_OES_standard_derivatives : enable\n' : '') + (this.deriv ? FS_G : FS_G.replace(/if\(uGrid>0.0\)\{[^}]*\}/, '')));
    this.quad = this.buf(new Float32Array([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1]));
    this.white = this.tex1([255, 255, 255, 255]);
  };
  Renderer.prototype.prog = function (vs, fs) {
    var gl = this.gl;
    function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }
    var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (var i = 0; i < n; i++) { var info = gl.getActiveUniform(p, i); u[info.name] = gl.getUniformLocation(p, info.name); }
    var a = {}, m = gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES);
    for (var k = 0; k < m; k++) { var ai = gl.getActiveAttrib(p, k); a[ai.name] = gl.getAttribLocation(p, ai.name); }
    return { p: p, u: u, a: a };
  };
  Renderer.prototype.buf = function (data, target) {
    var gl = this.gl, b = gl.createBuffer(); target = target || gl.ARRAY_BUFFER;
    gl.bindBuffer(target, b); gl.bufferData(target, data, gl.STATIC_DRAW); return b;
  };
  Renderer.prototype.tex1 = function (rgba) {
    var gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(rgba)); return t;
  };
  Renderer.prototype.upload = function (model) {
    var gl = this.gl, self = this, bin = model.bin, man = model.man;
    model.gpu = man.meshes.map(function (m) {
      var big = m.u32 && !self.u32;
      var o = {
        vb: self.buf(new Uint8Array(bin.buffer, bin.byteOffset + m.vo, m.v * 16)),
        ib: null, eb: null, it: m.u32 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, n: m.i, en: m.e, skip: big
      };
      if (!big) {
        var IT = m.u32 ? Uint32Array : Uint16Array, isz = m.u32 ? 4 : 2;
        o.ib = self.buf(new IT(bin.buffer.slice(bin.byteOffset + m.io, bin.byteOffset + m.io + m.i * isz)), gl.ELEMENT_ARRAY_BUFFER);
        if (m.e) o.eb = self.buf(new IT(bin.buffer.slice(bin.byteOffset + m.eo, bin.byteOffset + m.eo + m.e * isz)), gl.ELEMENT_ARRAY_BUFFER);
      }
      return o;
    });
    model.tex = man.textures.map(function () { return null; });
    man.textures.forEach(function (t, i) {
      var blob = new Blob([new Uint8Array(bin.buffer, bin.byteOffset + t.o, t.n)], { type: t.mime });
      var img = new Image(), url = URL.createObjectURL(blob);
      img.onload = function () {
        var tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        var pot = (img.width & (img.width - 1)) === 0 && (img.height & (img.height - 1)) === 0;
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, pot ? gl.REPEAT : gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, pot ? gl.REPEAT : gl.CLAMP_TO_EDGE);
        if (pot) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); }
        else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        model.tex[i] = tx; URL.revokeObjectURL(url); Viewer.all.forEach(function (v) { v.kick(); });
      };
      img.src = url;
    });
    this.model = model;
  };
  Renderer.prototype.size = function (w, h) {
    var c = this.c;
    if (c.width < w || c.height < h) { c.width = Math.max(c.width, w); c.height = Math.max(c.height, h); }
  };
  Renderer.prototype.shadowTarget = function () {
    var gl = this.gl, S = 256, t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, S, S, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    var fb = gl.createFramebuffer(), rb = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, S, S);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { t: t, fb: fb, S: S };
  };

  /* ---------- model loading ---------- */
  function b64ToBytes(s) {
    var bin = atob(s.replace(/\s+/g, '')), n = bin.length, out = new Uint8Array(n);
    for (var i = 0; i < n; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  function gunzip(bytes) {
    if (!(bytes[0] === 0x1f && bytes[1] === 0x8b)) return Promise.resolve(bytes);
    if (typeof DecompressionStream === 'undefined') return Promise.reject(new Error('gzip-unsupported'));
    var ds = new DecompressionStream('gzip');
    var stream = new Blob([bytes]).stream().pipeThrough(ds);
    return new Response(stream).arrayBuffer().then(function (ab) { return new Uint8Array(ab); });
  }
  function parse(bytes) {
    var dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength), ml = dv.getUint32(0, true);
    var man = JSON.parse(new TextDecoder().decode(bytes.subarray(4, 4 + ml)));
    var body = bytes.subarray(4 + ml);
    var aligned = new Uint8Array(body.length); aligned.set(body);
    return { man: man, bin: aligned };
  }
  /* src: { b64 } | { url } | { urls: [...] }  (text files hold base64, binary files raw; gzip optional) */
  function loadModel(src, onProgress) {
    function fromText(t) { return b64ToBytes(t); }
    var p;
    if (src.b64) p = Promise.resolve(fromText(src.b64));
    else {
      var urls = src.urls || [src.url], done = 0;
      p = Promise.all(urls.map(function (u) {
        return fetch(u, { mode: 'cors', credentials: 'omit' }).then(function (r) {
          if (!r.ok) throw new Error('http-' + r.status);
          return r.arrayBuffer();
        }).then(function (ab) { done++; if (onProgress) onProgress(done / urls.length); return new Uint8Array(ab); });
      })).then(function (parts) {
        var total = parts.reduce(function (s, a) { return s + a.length; }, 0), out = new Uint8Array(total), o = 0;
        parts.forEach(function (a) { out.set(a, o); o += a.length; });
        var head = String.fromCharCode(out[0], out[1], out[2], out[3]);
        if (/^[A-Za-z0-9+/]{4}$/.test(head) && !(out[0] === 0x1f && out[1] === 0x8b)) return fromText(new TextDecoder().decode(out));
        return out;
      });
    }
    return p.then(gunzip).then(parse).then(prepare);
  }
  function prepare(model) {
    var man = model.man, parts = {}, order = [];
    man.parts.forEach(function (p) { parts[p.id] = { id: p.id, name: p.name, draws: [], mn: [1e9, 1e9, 1e9], mx: [-1e9, -1e9, -1e9], ex: [0, 0, 0] }; order.push(p.id); });
    man.draws.forEach(function (d) {
      var m = man.meshes[d.mesh], M = d.m, P = parts[d.part];
      d.M = new Float32Array([M[0], M[1], M[2], 0, M[3], M[4], M[5], 0, M[6], M[7], M[8], 0, M[9], M[10], M[11], 1]);
      d.N = normalMat(M);
      for (var c = 0; c < 8; c++) {
        var lp = [m.pmin[0] + ((c & 1) ? m.psc[0] : 0), m.pmin[1] + ((c & 2) ? m.psc[1] : 0), m.pmin[2] + ((c & 4) ? m.psc[2] : 0)];
        var w = [M[0] * lp[0] + M[3] * lp[1] + M[6] * lp[2] + M[9], M[1] * lp[0] + M[4] * lp[1] + M[7] * lp[2] + M[10], M[2] * lp[0] + M[5] * lp[1] + M[8] * lp[2] + M[11]];
        for (var k = 0; k < 3; k++) { P.mn[k] = Math.min(P.mn[k], w[k]); P.mx[k] = Math.max(P.mx[k], w[k]); }
      }
      P.draws.push(d);
    });
    order.forEach(function (id) { var P = parts[id]; P.center = [(P.mn[0] + P.mx[0]) / 2, (P.mn[1] + P.mx[1]) / 2, (P.mn[2] + P.mx[2]) / 2]; });
    model.parts = parts; model.order = order;
    model.mats = man.materials.map(function (m) {
      return { c: lin(m.c.slice(0, 3)).concat([m.c[3]]), met: m.met, rough: m.rough, t: m.t, mr: m.mr, blend: m.blend || m.trans > 0, glass: m.trans > 0 ? 1 : 0, paint: 0 };
    });
    return model;
  }

  /* ---------- animated values ---------- */
  function A(v) { return { v: v, t: v }; }
  function A3(v) { return { v: v.slice(), t: v.slice() }; }

  /* ---------- view ---------- */
  function Viewer(canvas, opts) {
    this.c = canvas; this.o = opts || {}; var o = this.o;
    this.ctx = canvas.getContext('2d');
    this.cam = { th: o.theta != null ? o.theta : 0.6, ph: o.phi != null ? o.phi : 0.2, r: o.dist || 9, tgt: (o.target || [0, 0.9, 0]).slice() };
    this.camT = { th: this.cam.th, ph: this.cam.ph, r: this.cam.r, tgt: this.cam.tgt.slice() };
    this.explode = A(0); this.wire = A(0); this.grid = A(o.grid ? 1 : 0); this.shadow = A(1); this.exposure = A(o.exposure || 1.05);
    var coarse = global.matchMedia && global.matchMedia('(pointer: coarse)').matches;
    this.sway = coarse ? 0 : (o.sway || 0); this.spin = o.spin || 0; this.swayBase = this.camT.th; this.acc = 1;
    this.userUntil = 0; this.visible = false; this.running = false; this.onFrame = null; this.t = 0; this.frameFns = [];
    this.st = {}; this.paint = null; this.matOv = {};
    this.shDirty = true;
    this._loop = this.loop.bind(this);
    Viewer.all.push(this);
    if (R && R.model) this.attach(R.model);
    this.bindInput(); this.observe();
  }
  Viewer.all = [];
  Viewer.prototype.attach = function (model) {
    var self = this;
    this.model = model;
    model.order.forEach(function (id) {
      if (self.st[id]) return;
      self.st[id] = { alpha: A(1), ta: A(0), tint: A3([0.18, 0.83, 0.71]), em: A(0), ex: A(1), show: A(1), lift: A(0) };
    });
    if (this.pending) { this.pending.forEach(function (f) { f(); }); this.pending = null; }
    this.kick();
  };
  Viewer.prototype.whenReady = function (f) { if (this.model) f(); else (this.pending = this.pending || []).push(f); };
  Viewer.prototype.ids = function (ids) {
    var m = this.model; if (!m) return [];
    if (ids === '*') return m.order;
    return (Array.isArray(ids) ? ids : [ids]).filter(function (i) { return m.parts[i]; });
  };
  Viewer.prototype.set = function (ids, props) {
    var self = this;
    this.ids(ids).forEach(function (id) {
      var s = self.st[id];
      if (props.alpha != null) s.alpha.t = props.alpha;
      if (props.ta != null) s.ta.t = props.ta;
      if (props.tint) s.tint.t = lin(hex(props.tint));
      if (props.em != null) s.em.t = props.em;
      if (props.ex != null) s.ex.t = props.ex;
      if (props.show != null) s.show.t = props.show ? 1 : 0;
      if (props.lift != null) s.lift.t = props.lift;
    });
    this.shDirty = true; this.kick(); return this;
  };
  Viewer.prototype.reset = function () { return this.set('*', { alpha: 1, ta: 0, em: 0, ex: 1, lift: 0 }); };
  Viewer.prototype.setExplode = function (v) { this.explode.t = v; this.shDirty = true; this.kick(); return this; };
  Viewer.prototype.setWire = function (v) { this.wire.t = v; this.kick(); return this; };
  Viewer.prototype.setGrid = function (v) { this.grid.t = v; this.kick(); return this; };
  Viewer.prototype.setPaint = function (col) {
    if (!this.model) return this;
    var base = this.model.mats[this.model.paintMat].c;
    this.paintT = col ? lin(hex(col)) : base.slice(0, 3);
    if (!this.paint) this.paint = base.slice(0, 3);
    this.kick(); return this;
  };
  Viewer.prototype.view = function (o) {
    if (o.theta != null) { this.camT.th = o.theta; this.swayBase = o.theta; }
    if (o.phi != null) this.camT.ph = o.phi;
    if (o.dist != null) this.camT.r = o.dist;
    if (o.target) this.camT.tgt = o.target.slice();
    this.kick(); return this;
  };
  Viewer.prototype.offset = function (id) {
    var P = this.model.parts[id], s = this.st[id], e = this.explode.v * s.ex.v;
    return [P.ex[0] * e, P.ex[1] * e + s.lift.v, P.ex[2] * e];
  };
  Viewer.prototype.partPos = function (id, dy) {
    if (!this.model || !this.model.parts[id]) return null;
    var P = this.model.parts[id], o = this.offset(id);
    return [P.center[0] + o[0], P.center[1] + o[1] + (dy || 0), P.center[2] + o[2]];
  };
  Viewer.prototype.shown = function (id) { return this.st[id] && this.st[id].show.t > 0.5; };
  Viewer.prototype.project = function (w) {
    if (!this.VP) return null;
    var m = this.VP, x = w[0], y = w[1], z = w[2], cw = m[3] * x + m[7] * y + m[11] * z + m[15];
    if (cw <= 0) return null;
    var nx = (m[0] * x + m[4] * y + m[8] * z + m[12]) / cw, ny = (m[1] * x + m[5] * y + m[9] * z + m[13]) / cw;
    return { x: (nx * 0.5 + 0.5) * this.c.clientWidth, y: (0.5 - ny * 0.5) * this.c.clientHeight };
  };
  Viewer.prototype.bindInput = function () {
    var c = this.c, self = this, drag = null;
    if (this.o.interactive === false) return;
    c.addEventListener('pointerdown', function (e) {
      drag = { x: e.clientX, y: e.clientY, id: e.pointerId, moved: false }; self.userUntil = performance.now() + 8000;
    });
    c.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moved) {
        if (Math.abs(dx) < 4 && Math.abs(dy) < 4) return;
        if (e.pointerType === 'touch' && Math.abs(dy) > Math.abs(dx)) { drag = null; return; } // let the page scroll
        drag.moved = true; try { c.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ } c.classList.add('is-grabbing');
      }
      drag.x = e.clientX; drag.y = e.clientY;
      self.camT.th += dx * 0.008; self.swayBase = self.camT.th;
      self.camT.ph = clamp(self.camT.ph + dy * 0.005, 0.02, 1.2); self.userUntil = performance.now() + 8000; self.kick();
    });
    function up() { drag = null; c.classList.remove('is-grabbing'); }
    c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up); c.addEventListener('lostpointercapture', up);
    c.addEventListener('keydown', function (e) {
      var k = e.key;
      if (k === 'ArrowLeft') self.camT.th -= 0.26;
      else if (k === 'ArrowRight') self.camT.th += 0.26;
      else if (k === 'ArrowUp') self.camT.ph = clamp(self.camT.ph + 0.12, 0.02, 1.2);
      else if (k === 'ArrowDown') self.camT.ph = clamp(self.camT.ph - 0.12, 0.02, 1.2);
      else return;
      e.preventDefault(); self.swayBase = self.camT.th; self.userUntil = performance.now() + 8000; self.kick();
    });
  };
  Viewer.prototype.observe = function () {
    var self = this;
    if ('IntersectionObserver' in global) {
      new IntersectionObserver(function (es) { es.forEach(function (e) { self.visible = e.isIntersecting; if (self.visible) self.kick(); }); }, { rootMargin: '150px' }).observe(this.c);
    } else this.visible = true;
    if ('ResizeObserver' in global) new ResizeObserver(function () { self.resize(); self.kick(); }).observe(this.c);
    this.resize();
  };
  Viewer.prototype.resize = function () {
    var cw = Math.max(1, this.c.clientWidth), ch = Math.max(1, this.c.clientHeight);
    var dpr = Math.min(global.devicePixelRatio || 1, this.o.maxDpr || 2);
    if (cw * ch * dpr * dpr > 3.2e6) dpr = Math.max(1, Math.sqrt(3.2e6 / (cw * ch)));
    var w = Math.round(cw * dpr), h = Math.round(ch * dpr);
    if (this.c.width !== w || this.c.height !== h) { this.c.width = w; this.c.height = h; }
  };
  Viewer.prototype.kick = function () {
    if (!this.running && this.visible && this.model) { this.running = true; this.last = performance.now(); global.requestAnimationFrame(this._loop); }
  };
  Viewer.prototype.autoActive = function () { return (this.sway || this.spin) && !RM.matches && performance.now() > this.userUntil; };
  Viewer.prototype.step = function (dt) {
    var k = RM.matches ? 1 : 1 - Math.exp(-dt * 6), moving = false, self = this;
    function s1(a) { var d = a.t - a.v; if (Math.abs(d) < 1e-3) { a.v = a.t; return; } a.v += d * k; moving = true; }
    function s3(a, t) { for (var i = 0; i < 3; i++) { var d = a.t[i] - a.v[i]; if (Math.abs(d) < 1e-3) a.v[i] = a.t[i]; else { a.v[i] += d * k; moving = true; } } }
    this.t += dt;
    if (this.autoActive()) {
      if (this.spin) { this.camT.th += this.spin * dt; this.swayBase = this.camT.th; }
      else this.camT.th = this.swayBase + Math.sin(this.t * 0.2) * this.sway;
    }
    var cam = this.cam, ct = this.camT, kc = RM.matches ? 1 : 1 - Math.exp(-dt * 3.5);
    ['th', 'ph', 'r'].forEach(function (key) { var d = ct[key] - cam[key]; if (Math.abs(d) > 1e-4) { cam[key] += d * kc; moving = true; } else cam[key] = ct[key]; });
    for (var i = 0; i < 3; i++) { var d = ct.tgt[i] - cam.tgt[i]; if (Math.abs(d) > 1e-4) { cam.tgt[i] += d * kc; moving = true; } else cam.tgt[i] = ct.tgt[i]; }
    var mv0 = moving; moving = false;
    s1(this.explode); this.model.order.forEach(function (id) { var s = self.st[id]; s1(s.ex); s1(s.show); s1(s.lift); });
    if (moving) this.shDirty = true;
    moving = moving || mv0;
    s1(this.wire); s1(this.grid); s1(this.shadow); s1(this.exposure);
    this.model.order.forEach(function (id) { var s = self.st[id]; s1(s.alpha); s1(s.ta); s3(s.tint); s1(s.em); });
    if (this.paintT && this.paint) { var p = { v: this.paint, t: this.paintT }; s3(p); }
    return moving;
  };
  Viewer.prototype.loop = function (now) {
    var dt = Math.min(0.05, (now - this.last) / 1000); this.last = now;
    if (!R || R.lost) { this.running = false; return; }
    var moving = this.step(dt);
    this.acc += dt;
    if (moving || this.acc >= 0.033) {   /* idle sway renders at ~30 fps */
      this.acc = 0;
      this.render();
      this.frameFns.forEach(function (f) { f(); });
      if (this.onFrame) this.onFrame(this);
    }
    if (this.visible && (moving || this.autoActive())) global.requestAnimationFrame(this._loop);
    else this.running = false;
  };
  Viewer.prototype.camera = function (W, H) {
    var cam = this.cam, asp = W / H, fit = this.o.fit || 1.4;
    var r = cam.r * Math.max(1, Math.pow(fit / asp, 0.9)), cp = Math.cos(cam.ph);
    var eye = [cam.tgt[0] + r * cp * Math.cos(cam.th), cam.tgt[1] + r * Math.sin(cam.ph), cam.tgt[2] + r * cp * Math.sin(cam.th)];
    this.VP = mul(persp(this.o.fov || 0.42, asp, 0.1, 80), lookAt(eye, cam.tgt, [0, 1, 0])); this.eye = eye;
  };
  Viewer.prototype.modelMat = function (d, off) {
    var M = d.M, o = new Float32Array(M); o[12] += off[0]; o[13] += off[1]; o[14] += off[2]; return o;
  };
  Viewer.prototype.drawShadow = function (gl) {
    if (!this.sh) this.sh = R.shadowTarget();
    var S = this.sh.S, self = this, m = this.model, P = R.ps;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.sh.fb); gl.viewport(0, 0, S, S);
    gl.clearColor(1, 1, 1, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LESS);
    var SR = this.shR = 4.5;
    // camera under the floor looking up: keeps the lowest surface per texel
    var VP = mul(ortho(-SR, SR, -SR, SR, 0.01, 10), lookAt([0, -1, 0], [0, 1, 0], [0, 0, 1]));
    // remap so texture u follows world x and v follows world z
    gl.useProgram(P.p); gl.uniformMatrix4fv(P.u.uVP, false, VP);
    gl.enableVertexAttribArray(P.a.aP);
    m.order.forEach(function (id) {
      var s = self.st[id]; if (s.show.v < 0.5 || s.alpha.v < 0.3) return;
      var off = self.offset(id);
      m.parts[id].draws.forEach(function (d) {
        var g = m.gpu[d.mesh], me = m.man.meshes[d.mesh], mat = m.mats[me.mat]; if (g.skip || mat.glass) return;
        gl.uniformMatrix4fv(P.u.uM, false, self.modelMat(d, off));
        gl.uniform3fv(P.u.uPMin, me.pmin); gl.uniform3fv(P.u.uPSc, me.psc);
        gl.bindBuffer(gl.ARRAY_BUFFER, g.vb); gl.vertexAttribPointer(P.a.aP, 4, gl.SHORT, true, 16, 0);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.ib); gl.drawElements(gl.TRIANGLES, g.n, g.it, 0);
      });
    });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    this.shDirty = false; this.shVP = VP;
  };
  Viewer.prototype.render = function () {
    var gl = R.gl, m = this.model, W = this.c.width, H = this.c.height, self = this;
    if (W < 2 || H < 2) return;
    if (this.shDirty) this.drawShadow(gl);
    R.size(W, H);
    gl.viewport(0, 0, W, H);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    this.camera(W, H);
    var VP = this.VP, eye = this.eye;
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    /* ground: shadow + grid */
    var G = R.pg, GR = 9;
    gl.disable(gl.DEPTH_TEST); gl.depthMask(false);
    gl.useProgram(G.p); gl.uniformMatrix4fv(G.u.uVP, false, VP); gl.uniform1f(G.u.uR, GR); gl.uniform1f(G.u.uFR, GR);
    gl.uniform1f(G.u.uShA, this.shadow.v); gl.uniform1f(G.u.uGrid, this.grid.v); gl.uniform1f(G.u.uSR, this.shR || 4.5);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.sh.t); gl.uniform1i(G.u.uSh, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, R.quad); gl.enableVertexAttribArray(G.a.aG); gl.vertexAttribPointer(G.a.aG, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    gl.disableVertexAttribArray(G.a.aG);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true);
    /* sort parts */
    var wire = this.wire.v, opaque = [], trans = [];
    m.order.forEach(function (id) {
      var s = self.st[id], a = s.alpha.v * s.show.v;
      if (s.show.v < 0.01 || a < 0.005) return;
      var off = self.offset(id), c = m.parts[id].center, p = [c[0] + off[0], c[1] + off[1], c[2] + off[2]];
      var it = { id: id, s: s, a: a, off: off, d: Math.hypot(p[0] - eye[0], p[1] - eye[1], p[2] - eye[2]) };
      if (a > 0.985 && wire < 0.02) opaque.push(it); else trans.push(it);
    });
    trans.sort(function (x, y) { return y.d - x.d; });
    var F = R.pf;
    gl.useProgram(F.p);
    gl.uniformMatrix4fv(F.u.uVP, false, VP); gl.uniform3fv(F.u.uEye, eye); gl.uniform1f(F.u.uWire, wire * 0.9);
    gl.uniform1f(F.u.uExp, this.exposure.v);
    gl.uniform1i(F.u.uTex, 0); gl.uniform1i(F.u.uMR, 1);
    gl.enableVertexAttribArray(F.a.aP); gl.enableVertexAttribArray(F.a.aN); gl.enableVertexAttribArray(F.a.aUV);
    var paint = this.paint, paintMat = m.paintMat;
    function faces(it, blendPass) {
      var s = it.s;
      gl.uniform3fv(F.u.uTint, s.tint.v); gl.uniform1f(F.u.uTA, s.ta.v); gl.uniform1f(F.u.uEm, s.em.v);
      m.parts[it.id].draws.forEach(function (d) {
        var g = m.gpu[d.mesh], me = m.man.meshes[d.mesh], mat = m.mats[me.mat];
        if (g.skip) return;
        var isBlend = mat.blend || it.a < 0.985 || wire > 0.02;
        if (isBlend !== blendPass) return;
        var c = mat.c;
        if (paint && me.mat === paintMat) c = [paint[0], paint[1], paint[2], 1];
        gl.uniform4f(F.u.uBase, c[0], c[1], c[2], c[3]);
        gl.uniform1f(F.u.uMet, mat.met); gl.uniform1f(F.u.uRough, mat.rough);
        gl.uniform1f(F.u.uPaint, me.mat === paintMat ? 1 : (mat.coat || 0)); gl.uniform1f(F.u.uGlass, mat.glass);
        gl.uniform1f(F.u.uAlpha, it.a * (1 - wire * 0.75));
        var tx = mat.t != null ? m.tex[mat.t] : null, mr = mat.mr != null ? m.tex[mat.mr] : null;
        gl.uniform1f(F.u.uHasTex, tx ? 1 : 0); gl.uniform1f(F.u.uHasMR, mr ? 1 : 0);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tx || R.white);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, mr || R.white);
        gl.uniformMatrix4fv(F.u.uM, false, self.modelMat(d, it.off)); gl.uniformMatrix3fv(F.u.uNM, false, d.N);
        gl.uniform3fv(F.u.uPMin, me.pmin); gl.uniform3fv(F.u.uPSc, me.psc); gl.uniform2fv(F.u.uUMin, me.umin); gl.uniform2fv(F.u.uUSc, me.usc);
        gl.bindBuffer(gl.ARRAY_BUFFER, g.vb);
        gl.vertexAttribPointer(F.a.aP, 4, gl.SHORT, true, 16, 0);
        gl.vertexAttribPointer(F.a.aN, 3, gl.BYTE, true, 16, 8);
        gl.vertexAttribPointer(F.a.aUV, 2, gl.SHORT, true, 16, 12);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.ib); gl.drawElements(gl.TRIANGLES, g.n, g.it, 0);
      });
    }
    gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1, 1);
    opaque.forEach(function (it) { faces(it, false); });
    gl.depthMask(false);
    opaque.concat(trans).sort(function (x, y) { return y.d - x.d; }).forEach(function (it) { faces(it, true); });
    gl.depthMask(true);
    gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.disableVertexAttribArray(F.a.aN); gl.disableVertexAttribArray(F.a.aUV);
    /* feature edges: wire mode, ghosted or tinted parts */
    var L = R.pl, drew = false;
    m.order.forEach(function (id) {
      var s = self.st[id], a = s.alpha.v * s.show.v;
      var amt = Math.max(wire, s.alpha.v < 0.9 ? 0.55 : 0, s.ta.v > 0.05 ? s.ta.v * 0.6 : 0) * s.show.v;
      if (amt < 0.02) return;
      if (!drew) { gl.useProgram(L.p); gl.uniformMatrix4fv(L.u.uVP, false, VP); gl.enableVertexAttribArray(L.a.aP); gl.depthMask(false); drew = true; }
      var off = self.offset(id), t = s.tint.v, w = wire;
      var col = s.ta.v > 0.05 ? [Math.pow(t[0], 0.45), Math.pow(t[1], 0.45), Math.pow(t[2], 0.45)] : [0.45, 0.74, 0.8];
      gl.uniform4f(L.u.uC, col[0], col[1], col[2], clamp(amt * (0.35 + 0.4 * Math.max(a, w)), 0, 0.85));
      m.parts[id].draws.forEach(function (d) {
        var g = m.gpu[d.mesh], me = m.man.meshes[d.mesh]; if (g.skip || !g.eb) return;
        gl.uniformMatrix4fv(L.u.uM, false, self.modelMat(d, off));
        gl.uniform3fv(L.u.uPMin, me.pmin); gl.uniform3fv(L.u.uPSc, me.psc);
        gl.bindBuffer(gl.ARRAY_BUFFER, g.vb); gl.vertexAttribPointer(L.a.aP, 4, gl.SHORT, true, 16, 0);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.eb); gl.drawElements(gl.LINES, g.en, g.it, 0);
      });
    });
    if (drew) gl.depthMask(true);
    /* copy to this view's canvas */
    var ctx = this.ctx;
    ctx.globalCompositeOperation = 'copy';
    ctx.drawImage(R.c, 0, R.c.height - H, W, H, 0, 0, W, H);
    ctx.globalCompositeOperation = 'source-over';
  };

  /* ---------- public ---------- */
  var S3D = {
    Viewer: Viewer,
    reducedMotion: RM,
    supported: function () {
      if (R) return true;
      try { R = new Renderer(); return true; } catch (e) { R = null; return false; }
    },
    load: function (src, onProgress) {
      if (!S3D.supported()) return Promise.reject(new Error('no-webgl'));
      return loadModel(src, onProgress).then(function (model) {
        if (S3D.decorate) S3D.decorate(model);
        R.upload(model);
        Viewer.all.forEach(function (v) { v.attach(model); });
        return model;
      });
    },
    model: function () { return R && R.model; },
    hex: hex
  };
  global.S3D = S3D;
})(window);

/* Example vehicle used across the page: product data and how the 3D model is presented.
   World: metres, +x = front, +y = up, -z = vehicle left (driver side). */
(function (global) {
  'use strict';
  var EXPLODE = {
    'RF-300': [0, 1.35, 0], 'WN-290': [0.1, 1.05, 0], 'DR-200': [0, 0.7, 0], 'MR-270': [0.25, 0.85, 0],
    'HD-230': [0.35, 0.85, 0], 'FF-210': [0.45, 0.3, 0], 'FR-220': [-0.45, 0.3, 0], 'GR-240': [0.75, 0.25, 0], 'LT-250': [0.95, 0.35, 0],
    'BF-400': [1.05, 0, 0], 'BF-405': [0.8, -0.05, 0], 'BF-406': [0.62, -0.05, 0], 'BR-410': [-0.95, -0.05, 0],
    'TG-800': [-1.15, 0.2, 0], 'LT-260': [-0.75, 0.25, 0], 'IN-500': [0, 0.45, 0], 'ST-510': [-0.1, 0.95, 0], 'SW-520': [0.3, 0.85, 0],
    'CH-100': [0, 0, 0], 'SU-600': [0, -0.32, 0], 'SK-280': [0, -0.22, 0],
    'WH-700-FL': [0.35, -0.05, -0.95], 'WH-700-FR': [0.35, -0.05, 0.95], 'WH-700-RL': [-0.35, -0.05, -0.95], 'WH-700-RR': [-0.35, -0.05, 0.95],
    'BK-610-FL': [0.25, -0.05, -0.55], 'BK-610-FR': [0.25, -0.05, 0.55], 'BK-610-RL': [-0.25, -0.05, -0.55]
  };
  var BOM = [
    ['CH-100', 'Body and frame', 1], ['SU-600', 'Suspension and axles', 1], ['BK-610', 'Brake assembly', 4], ['IN-500', 'Dashboard and interior trim', 1],
    ['ST-510', 'Seat set', 1], ['SW-520', 'Steering wheel', 1], ['WN-290', 'Glass set', 1], ['HD-230', 'Hood', 1], ['FF-210', 'Front fender and flare', 2],
    ['FR-220', 'Rear fender and flare', 2], ['GR-240', 'Grille', 1], ['LT-250', 'Headlamp', 2], ['LT-260', 'Tail lamp', 2], ['MR-270', 'Mirror', 2],
    ['BF-400', 'Front bumper', 1], ['BF-406', 'Bumper spacer plate', 2], ['BR-410', 'Rear bumper', 1], ['TG-800', 'Tailgate and spare wheel', 1],
    ['WH-700', 'Wheel and tire', 4],
    ['RF-300', 'Hard top', 1, 'Roof'], ['DR-200', 'Door set', 1, 'Doors'], ['SK-280', 'Side steps', 1, 'Steps']
  ];
  var CONFIGS = {
    std: { label: 'Hard top', code: 'VEH-200-HT', opts: ['RF-300', 'DR-200', 'SK-280'], steps: 52 },
    open: { label: 'Open top', code: 'VEH-200-OT', opts: ['DR-200', 'SK-280'], steps: 47 },
    trail: { label: 'Trail', code: 'VEH-200-TR', opts: [], steps: 41 }
  };
  var OPTION_IDS = ['RF-300', 'DR-200', 'SK-280'];
  var GROUPS = [
    { id: 'PA-1', name: 'Running gear', station: 'Station 1', col: '#62a7b2', parts: ['SU-600', 'BK-610-FL', 'BK-610-FR', 'BK-610-RL'] },
    { id: 'PA-2', name: 'Body and interior', station: 'Station 2', col: '#8fbf9c', parts: ['CH-100', 'IN-500', 'ST-510', 'SW-520', 'WN-290'] },
    { id: 'PA-3', name: 'Front end', station: 'Station 3', col: '#c9a66b', parts: ['HD-230', 'FF-210', 'GR-240', 'LT-250', 'BF-400', 'BF-405', 'BF-406', 'MR-270'] },
    { id: 'PA-4', name: 'Rear and closures', station: 'Station 3', col: '#b2a4dc', parts: ['FR-220', 'BR-410', 'LT-260', 'TG-800', 'DR-200'] },
    { id: 'PA-5', name: 'Wheels', station: 'Station 4', col: '#d39a8e', parts: ['WH-700-FL', 'WH-700-FR', 'WH-700-RL', 'WH-700-RR'] },
    { id: 'PA-6', name: 'Options', station: 'Station 4', col: '#e3d27a', parts: ['RF-300', 'SK-280'] }
  ];
  /* assembly order, used to ghost parts that come later than the current step */
  var SEQ = [['SU-600', 'BK-610-FL', 'BK-610-FR', 'BK-610-RL'], ['CH-100'], ['IN-500'], ['ST-510', 'SW-520'], ['WN-290'],
    ['HD-230', 'FF-210', 'FR-220', 'GR-240', 'LT-250'], ['BF-400', 'BF-405', 'BF-406'], ['BR-410', 'LT-260', 'TG-800'], ['DR-200', 'MR-270'],
    ['WH-700-FL', 'WH-700-FR', 'WH-700-RL', 'WH-700-RR'], ['RF-300', 'SK-280']];
  var WHEELS = ['WH-700-FL', 'WH-700-FR', 'WH-700-RL', 'WH-700-RR'];
  var PAINTS = [['Red', '#7c1010'], ['Graphite', '#2b3134'], ['Sand', '#a8916a'], ['White', '#d9dcdb']];

  S3D.decorate = function (model) {
    var mats = model.mats;
    model.paintMat = 14;                                   // body paint
    mats[2].met = 0; mats[2].rough = 0.86; mats[2].c = [0.018, 0.018, 0.02, 1]; // tire rubber
    mats[1].rough = 0.35;                                  // wheel hardware
    mats[4].coat = 0.25;                                   // black trim keeps a soft sheen
    Object.keys(EXPLODE).forEach(function (id) { if (model.parts[id]) model.parts[id].ex = EXPLODE[id]; });
  };

  global.VEH = { BOM: BOM, CONFIGS: CONFIGS, OPTION_IDS: OPTION_IDS, GROUPS: GROUPS, SEQ: SEQ, WHEELS: WHEELS, PAINTS: PAINTS,
    code: 'VEH-200', dims: { length: '4,410 mm', width: '2,020 mm' } };
})(window);

/* Synode Enterprise page: interactions. Runs inside the page's shadow root (window.__SE_ROOT). */
(function () {
  'use strict';
  const ROOT = window.__SE_ROOT || document;
  const CFG = window.SYNODE_ENTERPRISE || {};
  const $ = (s, r) => (r || ROOT).querySelector(s);
  const $$ = (s, r) => Array.from((r || ROOT).querySelectorAll(s));
  const byId = (id) => ROOT.getElementById(id);
  const active = () => ROOT.activeElement || document.activeElement;
  const RM = S3D.reducedMotion;
  const M = VEH;
  const NS = 'http://www.w3.org/2000/svg';
  const sleep = (ms) => new Promise((r) => setTimeout(r, RM.matches ? Math.min(ms, 60) : ms));
  function svg(tag, attrs, parent) { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  function observer(cb, opts) {
    try { return new IntersectionObserver(cb, Object.assign({ root: document }, opts)); } catch (e) { return new IntersectionObserver(cb, opts); }
  }
  function once(node, cb, margin) {
    if (!node) return;
    if (!('IntersectionObserver' in window)) { cb(); return; }
    const io = observer((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); cb(); } }, { rootMargin: margin || '0px' });
    io.observe(node);
  }
  function watch(node, cb) {
    if (!('IntersectionObserver' in window)) { cb(true); return; }
    observer((es) => es.forEach((e) => cb(e.isIntersecting))).observe(node);
  }
  const fmt = (n) => Math.round(n).toLocaleString('en-US');

  /* ---------- in-page links (anchors don't cross the shadow boundary on their own) ---------- */
  function scrollToId(id, smooth) {
    const t = id && byId(id); if (!t) return false;
    t.scrollIntoView({ behavior: smooth && !RM.matches ? 'smooth' : 'auto', block: 'start' });
    return t;
  }
  ROOT.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href').slice(1), t = scrollToId(id, true);
    if (!t) return;
    e.preventDefault();
    try { history.replaceState(null, '', '#' + id); } catch (er) { /* sandboxed */ }
    if (id === 'main') { t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); }
  });
  function initialHash() { if (location.hash.length > 1) scrollToId(decodeURIComponent(location.hash.slice(1)), false); }
  if (location.hash.length > 1) { if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => setTimeout(initialHash, 80)); else setTimeout(initialHash, 300); }
  window.addEventListener('hashchange', () => scrollToId(decodeURIComponent(location.hash.slice(1)), true));

  /* ---------- 3D bootstrapping ---------- */
  const DIM = '#26383c', MINT = '#2ed3b4', BLUE = '#62a7b2', ADD = '#7fd98c', MOD = '#e9b44c', REM = '#ee6a5f';
  const has3D = S3D.supported();
  const stages = $$('canvas.s3d');
  function setLoading(on) {
    stages.forEach((c) => {
      const st = c.parentNode; let l = st.querySelector('.stage-load');
      if (on && !l) { l = document.createElement('div'); l.className = 'stage-load'; l.setAttribute('aria-hidden', 'true'); l.innerHTML = '<span class="load-ring"></span><span class="load-t">Loading the 3D model</span>'; st.appendChild(l); }
      if (l) l.classList.toggle('is-done', !on);
    });
  }
  function no3D(why) {
    setTimeout(() => {
      ROOT.querySelector('main').classList.add('no3d');
      const msg = why === 'gl' ? 'This 3D view needs WebGL, which this browser has turned off. The rest of the page works without it.'
        : 'The 3D view couldn\'t load. The rest of the page works without it.';
      $$('canvas.s3d').forEach((c) => {
        if (c.parentNode.querySelector('.stage-fallback')) return;
        const p = document.createElement('p'); p.className = 'stage-fallback'; p.textContent = msg;
        c.parentNode.appendChild(p);
      });
      setLoading(false);
    }, 0);
  }
  function loadScript(u) {
    return new Promise((res, rej) => {
      const s = document.createElement('script'); s.src = u; s.async = true; s.onload = res;
      s.onerror = () => fetch(u, { mode: 'cors' }).then((r) => { if (!r.ok) throw new Error('http-' + r.status); return r.text(); })
        .then((t) => { const s2 = document.createElement('script'); s2.text = t; document.head.appendChild(s2); res(); }).catch(rej);
      document.head.appendChild(s);
    });
  }
  function modelSource() {
    if (window.__SE_MODEL_B64) return Promise.resolve({ b64: window.__SE_MODEL_B64 });
    let u = CFG.model;
    if (!u && CFG.__base && CFG.__parts) { u = []; for (let i = 1; i <= CFG.__parts; i++) u.push(CFG.__base + 'synode-vehicle-' + i + '.js'); }
    if (!u) return Promise.reject(new Error('no model URL configured'));
    if (Array.isArray(u)) {
      return Promise.all(u.map(loadScript)).then(() => {
        const mp = window.__SE_MP || [];
        if (mp.length !== u.length || u.some((x, i) => typeof mp[i] !== 'string')) throw new Error('model parts incomplete');
        window.__SE_MP = null;
        return { b64: mp.join('') };
      });
    }
    if (/\.(js|txt)(\?|#|$)/i.test(u)) return loadScript(u).then(() => { if (!window.__SE_MODEL_B64) throw new Error('model script did not define the model'); return { b64: window.__SE_MODEL_B64 }; });
    return Promise.resolve({ url: u });
  }
  if (has3D) {
    setLoading(true);
    modelSource().then((src) => S3D.load(src)).then(() => { window.__SE_MODEL_B64 = null; setLoading(false); }).catch((err) => { console.warn('Synode 3D:', err); no3D('load'); });
  } else no3D('gl');

  function makeViewer(canvas, opts) { return new S3D.Viewer(canvas, opts); }
  function lazyViewer(canvas, opts, setup) {
    if (!has3D) return;
    once(canvas, () => { const v = makeViewer(canvas, opts); v.whenReady(() => setup(v)); }, '600px');
  }
  function applyConfig(v, cfg, rev) {
    const c = M.CONFIGS[cfg];
    M.OPTION_IDS.forEach((id) => v.set(id, { show: c.opts.indexOf(id) >= 0 }));
    const b = rev === 'B';
    v.set('BF-405', { show: b }); v.set('BF-406', { show: !b });
  }
  function clean(v) { v.set('*', { alpha: 1, ta: 0, em: 0, ex: 1, lift: 0 }); v.setExplode(0); v.setWire(0); v.setPaint(null); }
  function focus(v, ids, opts) {
    opts = opts || {};
    v.set('*', { ex: 0 });
    v.set(ids, { ex: 1, tint: opts.tint || MINT, ta: opts.ta == null ? 0.85 : opts.ta, em: opts.em == null ? 0.22 : opts.em });
    v.setExplode(opts.explode == null ? 0.5 : opts.explode);
  }
  /* parts installed after the current step are ghosted */
  function stepView(v, ids, explode) {
    const gi = M.SEQ.findIndex((g) => g.indexOf(ids[0]) >= 0);
    M.SEQ.forEach((g, i) => { if (i > gi) v.set(g, { alpha: 0.08 }); });
    v.set(M.SEQ[gi].filter((id) => ids.indexOf(id) < 0), { alpha: 0.08 });
    focus(v, ids, { explode: explode == null ? 0.4 : explode });
  }
  /* shift the orbit target sideways (screen space) so a card can sit beside the vehicle */
  function sideTarget(th, k, y) { return [Math.sin(th) * k, y, -Math.cos(th) * k]; }
  function Pins(container, v) {
    this.c = container; this.v = v; this.items = [];
    v.frameFns.push(() => this.update());
  }
  Pins.prototype.set = function (list) {
    this.c.innerHTML = '';
    this.items = (list || []).map((p) => {
      const e = document.createElement('div');
      e.className = 'pin ' + (p.cls || '');
      e.innerHTML = '<span class="b">' + p.b + '</span>' + (p.t ? '<span class="lbl">' + p.t + '</span>' : '');
      this.c.appendChild(e);
      return { p, e };
    });
    this.v.kick(); this.update();
  };
  Pins.prototype.update = function () {
    const v = this.v, W = this.c.clientWidth;
    this.items.forEach((it) => {
      const base = v.partPos(it.p.id), o = it.p.off || [0, 0, 0];
      const s = base && v.project([base[0] + o[0], base[1] + o[1], base[2] + o[2]]);
      it.e.classList.toggle('is-off', !s || !v.shown(it.p.id));
      if (!s) return;
      if (it.w == null) it.w = it.e.offsetWidth;
      const flip = s.x > W * 0.6 || s.x + it.w - 11 > W - 6;
      it.e.classList.toggle('flip', flip);
      it.e.style.transform = 'translate(' + s.x.toFixed(1) + 'px,' + s.y.toFixed(1) + 'px) translate(' + (flip ? 'calc(-100% + 11px)' : '-11px') + ',-50%)';
    });
  };

  /* ---------- nav ---------- */
  (function nav() {
    const navEl = byId('nav'), tgl = $('.nav-toggle'), mnav = byId('mnav');
    const onScroll = () => navEl.classList.toggle('is-scrolled', window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
    tgl.addEventListener('click', () => {
      const open = tgl.getAttribute('aria-expanded') !== 'true';
      tgl.setAttribute('aria-expanded', String(open)); mnav.hidden = !open;
      tgl.querySelector('.sr').textContent = open ? 'Close menu' : 'Open menu';
    });
    const closeMenu = () => { tgl.setAttribute('aria-expanded', 'false'); mnav.hidden = true; tgl.querySelector('.sr').textContent = 'Open menu'; };
    $$('a', mnav).forEach((a) => a.addEventListener('click', closeMenu));
    ROOT.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !mnav.hidden) { closeMenu(); tgl.focus(); } });
    const map = { why: 'why', how: 'how', what: 'what', configure: 'what', feedback: 'what', proof: 'what', it: 'it', value: 'value' };
    const links = {};
    $$('.nav-links a').forEach((a) => { links[a.getAttribute('href').slice(1)] = a; });
    if ('IntersectionObserver' in window) {
      const io = observer((es) => {
        es.forEach((e) => {
          if (!e.isIntersecting) return;
          const key = map[e.target.id];
          Object.values(links).forEach((l) => { l.classList.remove('is-active'); l.removeAttribute('aria-current'); });
          if (key && links[key]) { links[key].classList.add('is-active'); links[key].setAttribute('aria-current', 'true'); }
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      $$('main > section').forEach((s) => io.observe(s));
    }
    ROOT.addEventListener('click', (e) => {
      const a = e.target.closest && e.target.closest('[data-interest]');
      if (!a || !a.dataset.interest) return;
      const sel = byId('f-interest');
      Array.from(sel.options).forEach((o) => { if (o.text === a.dataset.interest) sel.value = o.value || o.text; });
    });
  })();

  /* ---------- hero: one vehicle, shown in the form each team needs ---------- */
  (function hero() {
    const stage = byId('hero-stage'), canvas = byId('hero-canvas'), outs = $$('.hero-views button');
    let v = null, idx = -1, userUntil = 0, visible = true, paused = false;
    const CAM = { theta: 0.62, phi: 0.12, dist: matchMedia('(max-width: 760px)').matches ? 10.4 : 9.3, target: [0.05, 0.9, 0] };
    const STATES = {
      instr() { stepView(v, ['WH-700-FL', 'WH-700-FR'], 0.75); v.view({ theta: 0.75 }); },
      catalog() { v.setExplode(0.6); v.view({ dist: 12 }); },
      service() { v.set('*', { alpha: 0.2, ex: 0 }); v.set('WH-700-FR', { alpha: 0.55, ex: 1 }); v.set('BK-610-FR', { alpha: 1, tint: MINT, ta: 0.85, em: 0.3 }); v.setExplode(0.9); v.view({ theta: 0.9 }); },
      config() { applyConfig(v, 'trail', 'A'); v.setPaint('#a8916a'); },
      training() { v.set('*', { alpha: 0.13 }); v.set(['SU-600', 'BK-610-FL', 'BK-610-FR', 'BK-610-RL'], { alpha: 1, tint: MINT, ta: 0.8, em: 0.22 }); },
      review() { v.setWire(1); }
    };
    function show(key) {
      outs.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.out === key)));
      const row = outs[0].parentElement, on = outs.find((b) => b.dataset.out === key);
      if (on && row.scrollWidth > row.clientWidth + 2) row.scrollTo({ left: Math.max(0, on.offsetLeft - 72), behavior: RM.matches ? 'auto' : 'smooth' });
      if (!v || !v.model) return;
      clean(v); applyConfig(v, 'std', 'A');
      v.view({ theta: v.camT.th, dist: CAM.dist, target: CAM.target });
      STATES[key]();
    }
    function cycle() {
      if (RM.matches || paused || !visible || performance.now() < userUntil) return;
      idx = (idx + 1) % outs.length; show(outs[idx].dataset.out);
    }
    outs.forEach((b, i) => b.addEventListener('click', () => {
      if (b.getAttribute('aria-pressed') === 'true') { b.setAttribute('aria-pressed', 'false'); idx = -1; if (v) { clean(v); applyConfig(v, 'std', 'A'); v.view(CAM); } }
      else { idx = i; show(b.dataset.out); }
      userUntil = performance.now() + 15000;
    }));
    canvas.addEventListener('pointerdown', () => { userUntil = performance.now() + 15000; });
    watch(stage, (vis) => { visible = vis; });
    const pauseBtn = byId('hero-pause');
    pauseBtn.addEventListener('click', () => {
      paused = !paused; pauseBtn.setAttribute('aria-pressed', String(paused));
      pauseBtn.textContent = paused ? 'Play' : 'Pause';
      if (v) { v.sway = paused ? 0 : 0.3; v.kick(); }
    });
    if (has3D) {
      v = makeViewer(canvas, Object.assign({ sway: 0.3, fit: 1.0 }, CAM));
      v.whenReady(() => {
        clean(v); applyConfig(v, 'std', 'A');
        const pressed = outs.find((b) => b.getAttribute('aria-pressed') === 'true');
        if (pressed) show(pressed.dataset.out);
        setTimeout(() => { cycle(); setInterval(cycle, 4200); }, RM.matches ? 0 : 3000);
      });
    }
  })();

  /* ---------- problem: fragmented vs connected ---------- */
  (function problem() {
    const root = byId('frag'), s = byId('frag-svg');
    const W = 210, H = 64;
    const N = [
      { id: 'cad', t: 'CAD assembly', a: 'VEH-200 rev B', b: 'VEH-200', A: [24, 208], B: [24, 208] },
      { id: 'shots', t: 'Screenshots', a: 'captured at rev A', copy: 1, A: [318, 36], B: [336, 208] },
      { id: 'ppt', t: 'Slide decks', a: 'training_v7.pptx', copy: 1, A: [318, 150], B: [336, 208] },
      { id: 'pdf', t: 'PDF manual', a: 'manual_final2.pdf', copy: 1, A: [318, 264], B: [336, 208] },
      { id: 'xls', t: 'BOM spreadsheet', a: 'bom_export_old.xlsx', copy: 1, A: [318, 378], B: [336, 208] },
      { id: 'hub', t: 'Synode foundation', a: '', b: 'one model', hub: 1, A: [336, 208], B: [336, 208] },
      { id: 'wi', t: 'Work instructions', a: 'rev A, edited by hand', b: 'built from the model', A: [626, 36], B: [650, 36] },
      { id: 'cat', t: 'Parts catalog', a: 'rev A', b: 'built from the model', A: [626, 150], B: [650, 150] },
      { id: 'svc', t: 'Service guide', a: '2024 edition', b: 'built from the model', A: [626, 264], B: [650, 264] },
      { id: 'trn', t: 'Training module', a: 'rev A', b: 'built from the model', A: [626, 378], B: [650, 378] },
      { id: 'field', t: 'Shop floor and field', a: 'feedback by email', b: 'usage and comments', A: [966, 208], B: [966, 208] }
    ];
    const byN = {}; N.forEach((n) => { byN[n.id] = n; });
    const gT = svg('g', { class: 'fl fl-today' }, s), gS = svg('g', { class: 'fl fl-syn' }, s);
    const R = (n, L) => [n[L][0] + W, n[L][1] + H / 2], Lp = (n, L) => [n[L][0], n[L][1] + H / 2];
    function curve(a, b) { const mx = (a[0] + b[0]) / 2; return 'M' + a[0] + ',' + a[1] + ' C' + mx + ',' + a[1] + ' ' + mx + ',' + b[1] + ' ' + b[0] + ',' + b[1]; }
    [['cad', 'shots'], ['cad', 'ppt'], ['cad', 'pdf'], ['cad', 'xls'], ['shots', 'wi'], ['shots', 'cat'], ['ppt', 'trn'], ['pdf', 'svc'], ['pdf', 'wi'], ['xls', 'cat']].forEach((e) => svg('path', { d: curve(R(byN[e[0]], 'A'), Lp(byN[e[1]], 'A')) }, gT));
    ['wi', 'cat', 'svc', 'trn'].forEach((k) => svg('path', { d: curve(R(byN[k], 'A'), Lp(byN.field, 'A')), class: 'ok' }, gT));
    const f = byN.field, c = byN.cad;
    svg('path', { d: 'M' + (f.A[0] + W / 2) + ',' + (f.A[1] + H) + ' C' + (f.A[0] + W / 2) + ',470 ' + (c.A[0] + W / 2) + ',470 ' + (c.A[0] + W / 2) + ',' + (c.A[1] + H), class: 'ok', style: 'stroke-dasharray:2 6' }, gT);
    svg('path', { d: curve(R(c, 'B'), Lp(byN.hub, 'B')) }, gS);
    ['wi', 'cat', 'svc', 'trn'].forEach((k) => { svg('path', { d: curve(R(byN.hub, 'B'), Lp(byN[k], 'B')) }, gS); svg('path', { d: curve(R(byN[k], 'B'), Lp(f, 'B')) }, gS); });
    svg('path', { d: 'M' + (f.B[0] + W / 2) + ',' + (f.B[1] + H) + ' C' + (f.B[0] + W / 2) + ',470 ' + (byN.hub.B[0] + W / 2) + ',470 ' + (byN.hub.B[0] + W / 2) + ',' + (byN.hub.B[1] + H), class: 'fb' }, gS);
    const lab = (x, y, t, cls) => { const e = svg('text', { x, y, class: 'fl-label' + (cls ? ' ' + cls : '') }, s); e.textContent = t; return e; };
    lab(232, 120, 'copied by hand'); lab(540, 466, 'feedback, when someone remembers');
    lab(548, 196, 'every output reads one model', 'syn'); lab(560, 466, 'usage and comments return to engineering', 'syn');
    N.forEach((n) => {
      const g = svg('g', { class: 'fn' + (n.copy ? ' copy' : '') + (n.hub ? ' hub' : '') }, s);
      g.style.transform = 'translate(' + n.A[0] + 'px,' + n.A[1] + 'px)';
      svg('rect', { width: W, height: H, rx: 10 }, g);
      const t1 = svg('text', { x: 16, y: 27, class: 't1' }, g); t1.textContent = n.t;
      const t2 = svg('text', { x: 16, y: 47, class: 't2' }, g); t2.textContent = n.a;
      if (n.b) { const t3 = svg('text', { x: 16, y: 47, class: 't2b' }, g); t3.textContent = n.b; }
      if (n.copy || ['wi', 'cat', 'svc', 'trn'].indexOf(n.id) >= 0) {
        svg('rect', { x: W - 56, y: 10, width: 44, height: 17, rx: 5, class: 'badge' }, g);
        const bt = svg('text', { x: W - 34, y: 22, 'text-anchor': 'middle', class: 'badge-t' }, g); bt.textContent = 'manual';
      }
      n.g = g;
    });
    const cap = byId('frag-cap'), btns = $$('.seg button', root);
    const CAPS = { today: 'Each team keeps its own copy of the product. Revisions drift apart.', syn: 'One model feeds every output, and usage comes back to engineering.' };
    let touched = false;
    function set(mode) {
      const syn = mode === 'syn';
      root.classList.toggle('is-syn', syn);
      btns.forEach((b) => b.setAttribute('aria-checked', String(b.dataset.mode === mode)));
      N.forEach((n) => { const p = syn ? n.B : n.A; n.g.style.transform = 'translate(' + p[0] + 'px,' + p[1] + 'px)'; });
      $$('.frag-metrics [data-a]').forEach((e) => { e.textContent = syn ? e.dataset.b : e.dataset.a; });
      cap.textContent = CAPS[mode];
    }
    btns.forEach((b) => b.addEventListener('click', () => { touched = true; set(b.dataset.mode); }));
    once(root, () => { if (!RM.matches) setTimeout(() => { if (!touched) set('syn'); }, 2200); }, '-30% 0px');
  })();

  /* ---------- tabs helper (roving tabindex) ---------- */
  function tabs(list, onSelect, vertical) {
    const btns = $$('[role="tab"]', list);
    const ownPanels = new Set(btns.map((x) => x.getAttribute('aria-controls'))).size === btns.length;
    function select(b, focusIt) {
      btns.forEach((x) => { const on = x === b; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; const p = ownPanels && byId(x.getAttribute('aria-controls')); if (p) p.hidden = !on; });
      if (focusIt) b.focus();
      if (onSelect) onSelect(b);
    }
    btns.forEach((b) => b.addEventListener('click', () => select(b)));
    list.addEventListener('keydown', (e) => {
      const keys = vertical ? ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'] : ['ArrowLeft', 'ArrowRight'];
      if (keys.indexOf(e.key) < 0 && e.key !== 'Home' && e.key !== 'End') return;
      e.preventDefault();
      const i = btns.indexOf(active()); let n;
      if (e.key === 'Home') n = 0; else if (e.key === 'End') n = btns.length - 1;
      else n = (i + ((e.key === 'ArrowDown' || e.key === 'ArrowRight') ? 1 : -1) + btns.length) % btns.length;
      select(btns[n], true);
    });
    return { select, btns };
  }

  /* ---------- radio groups: arrow keys move and select ---------- */
  ROOT.addEventListener('keydown', (e) => {
    const r = e.target.closest && e.target.closest('[role="radio"]');
    if (!r || ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].indexOf(e.key) < 0) return;
    const g = r.closest('[role="radiogroup"]'); if (!g) return;
    const all = $$('[role="radio"]', g), i = all.indexOf(r);
    const n = all[(i + ((e.key === 'ArrowRight' || e.key === 'ArrowDown') ? 1 : -1) + all.length) % all.length];
    e.preventDefault(); n.click();
    const again = n.dataset.bom ? $('[data-bom="' + n.dataset.bom + '"]') : n;
    (again || n).focus();
  });
  function rovingRadios() { $$('[role="radiogroup"]').forEach((g) => $$('[role="radio"]', g).forEach((b) => { b.tabIndex = b.getAttribute('aria-checked') === 'true' ? 0 : -1; })); }
  let rrQueued = false;
  new MutationObserver(() => { if (rrQueued) return; rrQueued = true; requestAnimationFrame(() => { rrQueued = false; rovingRadios(); }); }).observe(ROOT, { subtree: true, attributes: true, attributeFilter: ['aria-checked'], childList: true });
  rovingRadios();


  /* ---------- AI composer ---------- */
  (function ai() {
    const prompt = byId('ai-prompt'), full = prompt.textContent.trim();
    const go = byId('ai-go'), plan = byId('ai-plan'), run = byId('ai-run'), out = byId('ai-out'), review = byId('ai-review'), approve = byId('ai-approve');
    const status = byId('ai-status');
    let typed = false;
    function showPlan(moveFocus) {
      plan.hidden = false; go.disabled = true; go.textContent = 'Plan drafted';
      status.textContent = 'Plan drafted: 6 tasks and 2 review points.';
      if (moveFocus) run.focus();
    }
    once(byId('ai-win'), async () => {
      if (RM.matches) return;
      prompt.textContent = ''; prompt.classList.add('typing');
      for (let i = 0; i <= full.length && !typed; i += 2) { prompt.textContent = full.slice(0, i); await sleep(18); }
      prompt.textContent = full; prompt.classList.remove('typing');
      await sleep(700);
      if (!typed) { typed = true; showPlan(false); }
    }, '-20% 0px');
    go.addEventListener('click', () => { typed = true; prompt.textContent = full; prompt.classList.remove('typing'); showPlan(true); });
    run.addEventListener('click', async () => {
      run.disabled = true; run.textContent = 'Running';
      for (const li of $$('#ai-tasks li')) {
        if (li.classList.contains('gate')) { li.classList.add('is-wait'); continue; }
        li.classList.add('is-run'); await sleep(420); li.classList.remove('is-run'); li.classList.add('is-done');
      }
      run.textContent = 'Drafts ready';
      out.hidden = false; status.textContent = 'Drafts ready for review. 3 steps need a person.';
      review.focus();
    });
    review.addEventListener('click', () => {
      $$('#ai-tasks li.gate').forEach((li) => { li.classList.remove('is-wait'); li.classList.add('is-done'); });
      $$('.ai-results em').forEach((e) => { e.textContent = 'Reviewed'; });
      review.disabled = true; approve.disabled = false;
      byId('ai-flag').innerHTML = '<b>Torque values added by the reviewer.</b> Steps 14, 22 and 31 now carry the values from the assembly specification.';
      status.textContent = 'Marked as reviewed.'; approve.focus();
    });
    approve.addEventListener('click', () => {
      $$('.ai-results em').forEach((e) => { e.textContent = 'Published'; e.classList.add('ok'); });
      approve.disabled = true; approve.textContent = 'Published';
      status.textContent = 'Published to the station tablets and the training workspace.';
    });
  })();

  /* ---------- configured product story ---------- */
  (function story() {
    const steps = $$('#story-steps .story-step'), ov = byId('cfg-ov'), nameEl = byId('cfg-stepname'), seg = byId('cfg-seg');
    const mqSmall = window.matchMedia('(max-width: 1020px)');
    let v = null, step = 1, cfg = 'std', bom = '150', approved = false;
    const segBtns = $$('button', seg);
    function bomList() {
      const c = M.CONFIGS[cfg];
      return M.BOM.map((r) => {
        const opt = !!r[3], inCfg = !opt || c.opts.indexOf(r[0]) >= 0;
        if (bom === '100' && !inCfg) return '';
        return '<li class="' + (inCfg ? '' : 'off') + '"><span class="mono">' + r[0] + '</span><span>' + r[1] + (opt ? ' <span class="o">' + r[3] + '</span>' : '') + '</span><span>' + r[2] + '</span></li>';
      }).join('');
    }
    function lines() { const c = M.CONFIGS[cfg]; return M.BOM.filter((r) => !r[3] || c.opts.indexOf(r[0]) >= 0).length; }
    const CARDS = {
      1: () => '<div class="card"><p class="k"><span class="mono">VEH-200_150.STEP</span><span class="chip-s info">150% assembly</span></p><p class="ct">Every variant in one assembly</p><div class="row"><span>BOM lines</span><b>' + M.BOM.length + '</b></div><div class="row"><span>Components, every option included</span><b>27</b></div><div class="row"><span>Option groups</span><b>Roof, doors, steps</b></div><p class="k" style="margin-top:8px">Ghosted parts are options. Step 2 resolves them.</p></div>',
      2: () => '<div class="card"><p class="k"><span class="mono">' + M.CONFIGS[cfg].code + '</span><span class="chip-s">' + lines() + ' lines in this build</span></p><p class="ct">Bill of materials for this unit</p><div class="seg seg-light" role="radiogroup" aria-label="BOM source"><button type="button" role="radio" aria-checked="' + (bom === '150') + '" data-bom="150">From 150% BOM</button><button type="button" role="radio" aria-checked="' + (bom === '100') + '" data-bom="100">From 100% BOM</button></div><ul class="bom">' + bomList() + '</ul>' + (bom === '100' ? '<p class="k" style="margin-top:8px">Read from ERP order SO-48213.</p>' : '<p class="k" style="margin-top:8px">Options outside this configuration are struck through.</p>') + '</div>',
      3: () => '<div class="card"><p class="k">Step 14 of ' + M.CONFIGS[cfg].steps + ', Station 3<span class="chip-s info">Drafted by AI</span></p><p class="ct">Fit the front bumper to the frame</p><div class="row"><span>Parts</span><span class="mono">BF-400, BF-406 (2)</span></div><div class="row"><span>Sequence</span><span>Spacer plates, bumper, 6 bolts</span></div><div class="row"><span>Torque</span><span class="chip-s warn">Not in CAD properties</span></div><p class="k" style="margin-top:8px">Values the CAD doesn\'t hold are marked for the reviewer.</p></div>',
      4: () => '<div class="card"><p class="k">Engineering review<span class="chip-s ' + (approved ? '' : 'warn') + '">' + (approved ? 'Approved' : 'Awaiting approval') + '</span></p><p class="ct"><span class="mono">' + M.CONFIGS[cfg].code + '</span> work instructions</p><div class="row"><span>Steps</span><b>' + M.CONFIGS[cfg].steps + '</b></div><div class="row"><span>Reviewer edits</span><b>3</b></div><div class="row"><span>Publishes to</span><span>Station tablets 1 to 4</span></div><div class="btns">' + (approved ? '<span class="k" style="margin:0">Published. Stations now see this version.</span>' : '<button class="btn btn-line" type="button" data-act="changes">Request changes</button><button class="btn btn-dark" type="button" data-act="approve">Approve</button>') + '</div></div>'
    };
    /* small screens: every step carries its own card, so step heights never change while scrolling */
    const inl = steps.map((st) => { const d = document.createElement('div'); d.className = 'ov ov-light ov-inline'; st.appendChild(d); return d; });
    function render() {
      const small = mqSmall.matches;
      if (small) { inl.forEach((d, i) => { const cur = step; step = i + 1; d.innerHTML = CARDS[i + 1](); step = cur; }); ov.innerHTML = ''; }
      else { inl.forEach((d) => { d.innerHTML = ''; }); ov.innerHTML = CARDS[step](); }
      nameEl.textContent = 'Step ' + step + ' of 4';
      seg.style.visibility = step === 1 ? 'hidden' : 'visible';
      if (!v) return;
      clean(v);
      const wide = !mqSmall.matches;
      v.view({ dist: 11.5, target: wide ? sideTarget(0.62, -0.55, 0.95) : [0, 0.95, 0] });
      if (step === 1) {
        applyConfig(v, 'std', 'A');
        M.OPTION_IDS.forEach((id) => v.set(id, { show: 1, alpha: 0.3, tint: BLUE, ta: 0.9, em: 0.1 }));
      } else {
        applyConfig(v, cfg, 'A');
        if (step === 2) v.set(M.CONFIGS[cfg].opts, { tint: MINT, ta: 0.7, em: 0.18 });
        if (step === 3) { stepView(v, ['BF-400', 'BF-406'], 0.3); v.view({ dist: 13, target: wide ? sideTarget(0.62, -0.15, 0.95) : [0.4, 0.95, 0] }); }
        if (step === 4) v.set('*', { tint: approved ? MINT : DIM, ta: approved ? 0.25 : 0 });
      }
    }
    if (mqSmall.addEventListener) mqSmall.addEventListener('change', render);
    const onCard = (e) => {
      const b = e.target.closest('button'); if (!b) return;
      const box = b.closest('.ov');
      if (b.dataset.bom) { bom = b.dataset.bom; render(); const f2 = $('[data-bom="' + bom + '"]', box); if (f2) f2.focus(); }
      if (b.dataset.act === 'approve') { approved = true; render(); }
      if (b.dataset.act === 'changes') { b.textContent = 'Comment sent to the author'; b.disabled = true; }
    };
    ov.addEventListener('click', onCard); inl.forEach((d) => d.addEventListener('click', onCard));
    segBtns.forEach((b) => b.addEventListener('click', () => {
      cfg = b.dataset.cfg; approved = false;
      segBtns.forEach((x) => x.setAttribute('aria-checked', String(x === b)));
      render();
    }));
    let started = false;
    function setStep(n) { if (n === step && started) return; started = true; step = n; steps.forEach((s) => s.classList.toggle('is-on', +s.dataset.step === n)); render(); }
    steps.forEach((st) => st.addEventListener('click', (e) => { if (e.target.closest('.ov')) return; setStep(+st.dataset.step); st.scrollIntoView({ behavior: RM.matches ? 'auto' : 'smooth', block: 'center' }); }));
    if ('IntersectionObserver' in window) {
      const io = observer((es) => es.forEach((e) => { if (e.isIntersecting) setStep(+e.target.dataset.step); }), { rootMargin: mqSmall.matches ? '-62% 0px -30% 0px' : '-45% 0px -45% 0px' });
      steps.forEach((s) => io.observe(s));
    }
    steps[0].classList.add('is-on');
    render();
    lazyViewer(byId('cfg-canvas'), { theta: 0.62, phi: 0.16, dist: 11.5, target: [0, 0.95, 0], fit: 1.15 }, (vv) => { v = vv; render(); });
  })();

  /* ---------- departments ---------- */
  (function apps() {
    const ov = byId('apps-ov'), val = byId('apps-value');
    let v = null, pins = null, mode = 'eng', mfgI = 0, cfgState = { roof: 'RF-300', doors: true, steps: true, color: '#7c1010' };
    const MFG = [
      { n: 14, st: 'Station 3', t: 'Fit the front bumper to the frame', ids: ['BF-400', 'BF-406'], d: 'BF-400, BF-406 (2), six M12 bolts' },
      { n: 31, st: 'Station 4', t: 'Mount the front wheels', ids: ['WH-700-FL', 'WH-700-FR'], d: 'WH-700 (2), wheel nuts in a star pattern' },
      { n: 47, st: 'Station 4', t: 'Fit the hard top', ids: ['RF-300'], d: 'RF-300, eight latches, seal check' }
    ];
    const PARTS = [['1', 'CH-100', 'Body and frame', 1], ['2', 'HD-230', 'Hood', 1], ['3', 'BF-400', 'Front bumper', 1], ['4', 'WH-700-FL', 'Wheel and tire', 4], ['5', 'DR-200', 'Door set', 1], ['6', 'RF-300', 'Hard top', 1], ['7', 'ST-510', 'Seat set', 1], ['8', 'TG-800', 'Tailgate and spare', 1]];
    const PIN_OFF = { 'CH-100': [-0.3, 0.1, 0.9], 'DR-200': [0, 0.1, 0.92], 'WH-700-FL': [0, 0, -0.1], 'ST-510': [0, 0.3, 0], 'RF-300': [0, 0.45, 0] };
    const APPS = {
      eng: { v: ['Engineering', 'Review the design with people who don\'t run CAD.'],
        run() { v.setWire(1); pins.set([{ id: 'HD-230', off: [0, 0.12, 0], b: '1', t: 'Raise hood clearance 10 mm' }, { id: 'SK-280', off: [0, 0, 0.88], b: '2', t: 'Check step height' }]); },
        card: () => '<div class="card"><p class="k">Design review<span class="chip-s info">2 open comments</span></p><p class="ct">VEH-200 rev A, in the browser</p><div class="row"><span>Overall length</span><span class="mono">' + M.dims.length + '</span></div><div class="row"><span>Width over flares</span><span class="mono">' + M.dims.width + '</span></div><div class="row"><span>Reviewers</span><span>Engineering, manufacturing, service</span></div><p class="k" style="margin-top:8px">No CAD license needed to take part.</p></div>' },
      mfg: { v: ['Manufacturing', 'Standardize assembly across stations, shifts and plants.'],
        run() { stepView(v, MFG[mfgI].ids, 0.55); pins.set([]); },
        card: () => { const s = MFG[mfgI]; return '<div class="card"><p class="k">Step ' + s.n + ' of 52, ' + s.st + '</p><p class="ct">' + s.t + '</p><div class="row"><span>Parts and values</span><span class="mono" style="text-align:right">' + s.d + '</span></div><div class="btns"><button class="btn btn-line" type="button" data-mfg="-1"' + (mfgI === 0 ? ' disabled' : '') + '>Previous step</button><button class="btn btn-dark" type="button" data-mfg="1"' + (mfgI === MFG.length - 1 ? ' disabled' : '') + '>Next step</button></div></div>'; } },
      qa: { v: ['Quality', 'Run the same inspection on every unit and record the result.'],
        run() { v.set('*', { tint: DIM, ta: 0.5 }); v.set(['WH-700-FR', 'BF-400', 'DR-200'], { tint: MINT, ta: 0.7, em: 0.15 }); v.set('LT-250', { tint: MOD, ta: 0.9, em: 0.4 }); pins.set([{ id: 'WH-700-FR', b: '1', off: [0, 0, 0.12] }, { id: 'BF-400', b: '2', off: [0.15, 0, 0.5] }, { id: 'LT-250', b: '3', cls: 'p-warn', off: [0.05, 0, 0.62] }, { id: 'DR-200', b: '4', off: [0, 0, 0.92] }]); },
        card: () => '<div class="card"><p class="k">Final inspection, unit 186<span class="chip-s warn">Custom project</span></p><p class="ct">4 checks for this build</p><div class="row"><span>1 Wheel nuts torqued</span><span class="chip-s">Pass</span></div><div class="row"><span>2 Bumper bolts torqued</span><span class="chip-s">Pass</span></div><div class="row"><span>3 Headlamp aim</span><span class="chip-s warn">Deviation</span></div><div class="row"><span>4 Door gaps</span><span class="chip-s">Pass</span></div><p class="k" style="margin-top:8px">The deviation goes to quality review with the part highlighted.</p></div>' },
      trn: { v: ['Training', 'Get new people productive faster, on the real product.'],
        run() { v.set('*', { alpha: 0.13 }); v.set(['SU-600', 'BK-610-FL', 'BK-610-FR', 'BK-610-RL'], { alpha: 1, tint: MINT, ta: 0.75, em: 0.2 }); pins.set([]); },
        card: () => '<div class="card"><p class="k">Module 2 of 5<span class="chip-s info">Lesson 3 of 6</span></p><p class="ct">Suspension and brakes</p><div style="height:6px;border-radius:3px;background:#e1e8e6;margin:8px 0 10px"><div style="width:50%;height:100%;border-radius:3px;background:#19a68c"></div></div><p style="margin-bottom:8px">Before removing a brake caliper, what has to support the vehicle?</p><div class="btns" style="margin-top:0"><button class="btn btn-line" type="button" data-q="1">Axle stands under the frame</button><button class="btn btn-line" type="button" data-q="0">The jack on its own</button></div><p class="k qa-fb" style="margin-top:8px" aria-live="polite"></p></div>' },
      sales: { v: ['Sales', 'Explain complex options without a spreadsheet.'],
        run() { applySales(); pins.set([]); },
        card: () => '<div class="card"><p class="k">Configurator<span class="chip-s info">Beta</span></p><p class="ct">Build your VEH-200</p>' +
          optRow('Roof', 'roof', [['RF-300', 'Hard top'], ['', 'Open']]) + optRow('Doors', 'doors', [[true, 'On'], [false, 'Off']]) + optRow('Side steps', 'steps', [[true, 'Yes'], [false, 'No']]) +
          '<div class="swatches" role="group" aria-label="Paint">' + M.PAINTS.map((c) => '<button type="button" class="sw" data-col="' + c[1] + '" aria-pressed="' + (cfgState.color === c[1]) + '"><i style="background:' + c[1] + '"></i>' + c[0] + '</button>').join('') + '</div></div>' },
      mkt: { v: ['Marketing', 'Reuse engineering assets instead of commissioning new renders.'],
        run() { v.setGrid(0); v.spin = 0.2; v.userUntil = 0; v.kick(); pins.set([]); },
        card: () => '<div class="card"><p class="k">Showcase</p><p class="ct">Share the vehicle anywhere</p><div class="row"><span>Web page or e-commerce embed</span><span class="chip-s">Ready</span></div><div class="row"><span>Link and QR code</span><span class="chip-s">Ready</span></div><div class="row"><span>Augmented reality on phones</span><span class="chip-s">Ready</span></div><p class="k" style="margin-top:8px">Built from the engineering model, with no separate render files.</p></div>' },
      parts: { v: ['Aftermarket', 'Help dealers and customers find the right part number.'],
        run() { v.setExplode(0.75); pins.set(PARTS.map((p) => ({ id: p[1], b: p[0], off: PIN_OFF[p[1]] }))); },
        card: () => '<div class="card"><p class="k">Parts catalog, VEH-200<span class="chip-s info">Beta</span></p><p class="ct">Select a part</p><ul class="bom" style="max-height:220px">' + PARTS.map((p) => '<li><span class="mono">' + p[0] + '</span><button type="button" class="linkbtn" style="color:#12201e;text-decoration:none;text-align:left" data-part="' + p[1] + '">' + p[1].replace(/-FL$/, '') + ' ' + p[2] + '</button><span>' + p[3] + '</span></li>').join('') + '</ul></div>' },
      svc: { v: ['Field service', 'Give technicians the procedure for the unit in front of them.'],
        run() { v.set('*', { alpha: 0.22, ex: 0 }); v.set('WH-700-FR', { alpha: 0.45, ex: 1 }); v.set('BK-610-FR', { alpha: 1, tint: MINT, ta: 0.85, em: 0.3 }); v.setExplode(0.55); v.view({ theta: 0.95, phi: 0.16, dist: 7.2, target: window.matchMedia('(min-width: 761px)').matches ? [1.75, 0.75, 0.35] : [1.3, 0.6, 0.8] }); pins.set([{ id: 'BK-610-FR', b: '3', off: [0, 0.15, 0.12], t: 'Caliper bolts, 2' }]); },
        card: () => '<div class="card"><p class="k">Service procedure<span class="chip-s info">Rev A</span></p><p class="ct">Front brake service, 6 steps</p><div class="row"><span>1 Support the vehicle</span><span class="chip-s">Done</span></div><div class="row"><span>2 Remove the front wheel</span><span class="chip-s">Done</span></div><div class="row"><span>3 Remove the caliper</span><span class="chip-s info">Now</span></div><div class="row"><span>4 to 6 Pads, refit, test</span><span class="k" style="margin:0">Next</span></div></div>' },
      sup: { v: ['Technical support', 'Answer from approved procedures, not from memory.'],
        run() { v.set('*', { tint: DIM, ta: 0.5 }); v.set(['LT-250', 'GR-240'], { tint: MINT, ta: 0.85, em: 0.3 }); pins.set([{ id: 'LT-250', b: 'C4', off: [0.05, 0, -0.62], t: 'Headlamp connector' }]); },
        card: () => '<div class="card"><p class="k">Troubleshooting assistant<span class="chip-s warn">Custom project</span></p><p style="background:#e8eeec;border-radius:9px;padding:8px 10px;margin:4px 0 8px">Left headlamp not working after a bumper replacement on unit 186.</p><p style="background:#e5f7f2;border-radius:9px;padding:8px 10px">Check that the headlamp connector behind the grille was reconnected when the bumper was refitted. The front bumper procedure covers it in step 3.</p><p class="k" style="margin-top:8px">Source: approved service procedure, rev A</p></div>' }
    };
    function optRow(label, key, opts) {
      return '<div class="row" style="align-items:center"><span>' + label + '</span><span style="display:flex;gap:4px;flex-wrap:wrap;justify-content:flex-end">' + opts.map((o) => { const on = String(cfgState[key]) === String(o[0]); return '<button type="button" class="sw" data-opt="' + key + '" data-val="' + o[0] + '" aria-pressed="' + on + '"' + (on ? ' style="border-color:#19a68c;background:#e5f7f2"' : '') + '>' + o[1] + '</button>'; }).join('') + '</span></div>';
    }
    function applySales() {
      v.set('RF-300', { show: !!cfgState.roof }); v.set('DR-200', { show: cfgState.doors }); v.set('SK-280', { show: cfgState.steps });
      v.setPaint(cfgState.color);
    }
    function show(k) {
      mode = k;
      ov.innerHTML = APPS[k].card();
      val.innerHTML = '<b>' + APPS[k].v[0] + '</b>' + APPS[k].v[1];
      if (!v) return;
      clean(v); v.setGrid(1); v.spin = 0; applyConfig(v, 'std', 'A');
      const wide = window.matchMedia('(min-width: 761px)').matches;
      v.view({ dist: wide ? (k === 'parts' ? 14.5 : 12.5) : (k === 'parts' ? 11.5 : 9.5), target: wide ? sideTarget(0.62, 1.25, k === 'parts' ? 1.25 : 1.0) : [0, 1.0, 0] });
      APPS[k].run();
    }
    ov.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.mfg) { mfgI = Math.max(0, Math.min(MFG.length - 1, mfgI + +b.dataset.mfg)); show('mfg'); const nb = $('[data-mfg="' + b.dataset.mfg + '"]', ov); (nb && !nb.disabled ? nb : $('[data-mfg]:not([disabled])', ov)).focus(); }
      if (b.dataset.q != null) { $('.qa-fb', ov).textContent = b.dataset.q === '1' ? 'Correct. The vehicle sits on axle stands under the frame before the caliper comes off.' : 'Not quite. A jack alone is never enough. Use axle stands under the frame.'; }
      if (b.dataset.opt) { const k = b.dataset.opt; cfgState[k] = k === 'roof' ? b.dataset.val : b.dataset.val === 'true'; if (v) applySales(); ov.innerHTML = APPS.sales.card(); $('[data-opt="' + k + '"][aria-pressed="true"]', ov).focus(); }
      if (b.dataset.col) { cfgState.color = b.dataset.col; if (v) applySales(); ov.innerHTML = APPS.sales.card(); $('[data-col="' + b.dataset.col + '"]', ov).focus(); }
      if (b.dataset.part && v) { v.set('*', { tint: DIM, ta: 0 }); v.set(b.dataset.part, { tint: MINT, ta: 0.85, em: 0.25 }); }
    });
    tabs(byId('apps-list'), (b) => show(b.dataset.app), true);
    show(mode);
    lazyViewer(byId('apps-canvas'), { theta: 0.62, phi: 0.2, dist: 12.5, target: [0, 1, 0], fit: 1.25 }, (vv) => { v = vv; pins = new Pins(byId('apps-pins'), v); show(mode); });
  })();

  /* ---------- feedback loop ---------- */
  (function feedback() {
    const s = byId('loop-svg'), cap = byId('loop-cap'), chart = byId('fb-chart'), detail = byId('fb-detail');
    const next = byId('fb-next'), prev = byId('fb-prev'), dots = byId('fb-dots'), kpiC = byId('kpi-comments');
    const C = [200, 200], R = 140;
    const NODES = [['eng', 'Engineering', -90], ['app', 'Applications', -18], ['exe', 'Execution', 54], ['fb', 'Feedback', 126], ['imp', 'Improvement', 198]];
    svg('circle', { cx: C[0], cy: C[1], r: R, class: 'ring-base' }, s);
    const circ = 2 * Math.PI * R;
    const prog = svg('circle', { cx: C[0], cy: C[1], r: R, class: 'ring-prog', 'stroke-dasharray': circ, 'stroke-dashoffset': circ, transform: 'rotate(54 200 200)' }, s);
    const nodeEls = {};
    NODES.forEach((n) => {
      const a = n[2] * Math.PI / 180, x = C[0] + R * Math.cos(a), y = C[1] + R * Math.sin(a);
      const g = svg('g', { class: 'ln' }, s);
      svg('circle', { cx: x, cy: y, r: 8, class: 'ring-dot' }, g);
      const lx = C[0] + (R + 26) * Math.cos(a), ly = C[1] + (R + 26) * Math.sin(a) + 5;
      const t = svg('text', { x: lx, y: ly, 'text-anchor': Math.abs(Math.cos(a)) < 0.2 ? 'middle' : (Math.cos(a) > 0 ? 'start' : 'end') }, g);
      t.textContent = n[1]; nodeEls[n[0]] = g;
    });
    const c1 = svg('text', { x: 200, y: 196, 'text-anchor': 'middle', class: 'ring-center' }, s);
    const c2 = svg('text', { x: 200, y: 218, 'text-anchor': 'middle', class: 'ring-center2' }, s);
    const STD = [3, 2.5, 4, 3.5, 2, 3, 2.5, 3, 3, 2.5, 3.5, 2, 2.5, 2.5, 3, 2, 3.5, 2.5, 3, 2.5];
    const MED = [3.2, 2.6, 4.3, 3.4, 2.2, 3.1, 2.7, 3.2, 3.1, 2.6, 3.8, 2.1, 2.6, 6.4, 3.2, 2.1, 3.6, 2.7, 3.2, 2.6];
    const x0 = 34, y0 = 178, sc = 22, bw = 22, gap = 8;
    [0, 2, 4, 6].forEach((t) => { svg('line', { x1: x0 - 6, x2: 632, y1: y0 - t * sc, y2: y0 - t * sc, stroke: '#e3e9e7' }, chart); const l = svg('text', { x: x0 - 12, y: y0 - t * sc + 3, 'text-anchor': 'end', class: 'bar-l' }, chart); l.textContent = t; });
    let step = 0, v = null;
    const bars = MED.map((m, i) => {
      const x = x0 + i * (bw + gap);
      const r = svg('rect', Object.assign({ x, y: y0 - m * sc, width: bw, height: m * sc, rx: 3, class: 'bar' + (i === 13 ? ' hot' : '') }, i === 13 ? { tabindex: '0', role: 'button', 'aria-label': 'Step 14: median 6.4 minutes against a 2.5 minute standard. Investigate.' } : {}), chart);
      svg('line', { x1: x - 2, x2: x + bw + 2, y1: y0 - STD[i] * sc, y2: y0 - STD[i] * sc, class: 'std-l' }, chart);
      const t = svg('text', { x: x + bw / 2, y: y0 + 16, 'text-anchor': 'middle', class: 'bar-l' }, chart); t.textContent = i + 1;
      const act = () => { if (i === 13) { if (step === 0) go(1); } else if (step === 0) { $('.txt', detail).innerHTML = '<p class="ct">Step ' + (i + 1) + '</p><p>Median ' + m + ' min against a ' + STD[i] + ' min standard. ' + (m <= STD[i] * 1.15 ? 'On target.' : 'Slightly over.') + '</p><p style="margin-top:6px">Step 14 is the one that stands out.</p>'; } };
      r.addEventListener('click', act); r.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } });
      return r;
    });
    function setBar(i, m, cls) { const r = bars[i]; r.setAttribute('y', y0 - m * sc); r.setAttribute('height', m * sc); r.setAttribute('class', 'bar ' + cls); }
    const revB = (vv, tintB) => { vv.set('BF-406', { show: 0 }); vv.set('BF-405', { show: 1, tint: tintB || ADD, ta: 0.85, em: 0.25 }); };
    const STEPS = [
      { n: 'exe', p: 0.001, t: 'Spot the slow step', cap: 'Execution data shows step 14 running long before anyone files a report.', mv: (vv) => { vv.set('*', { tint: DIM, ta: 0.55 }); vv.set(['BF-400', 'BF-406'], { tint: MOD, ta: 0.85, em: 0.25 }); },
        html: '<p class="ct">Step 14 is slow</p><p>Median 6.4 min against a 2.5 min standard, and 31% of operators go back to it. Every other step is within 15% of standard.</p>' },
      { n: 'fb', p: 0.2, t: 'Read what operators flagged', cap: 'Comments are attached to the step and the parts, by station and configuration.', mv: null,
        html: '<p class="ct">3 comments on step 14</p><ul class="cm"><li>The spacer plates fall out while the bumper is offered up.<span>Station 3, Hard top</span></li><li>Lower bolts are hard to reach behind the bumper face.<span>Station 3, Trail</span></li><li>Torque value missing on screen.<span>Station 3, Hard top</span></li></ul><p style="margin-top:6px">It takes two people on most units.</p>' },
      { n: 'imp', p: 0.4, t: 'Find the cause', cap: 'Seen in 3D, the cause is clear. Engineering opens a change request.', mv: (vv) => { vv.set('*', { tint: DIM, ta: 0.55, ex: 0 }); vv.set(['BF-400', 'BF-406'], { tint: MOD, ta: 0.85, em: 0.25, ex: 1 }); vv.setExplode(0.5); },
        html: '<p class="ct">Loose spacers behind the bumper</p><p>The two BF-406 spacer plates have to be held in place while the bumper is offered up, and the lower bolts sit behind the bumper face.</p><p style="margin-top:8px"><span class="chip-s info">Change request ECR-1042 opened</span></p>' },
      { n: 'eng', p: 0.6, t: 'Release the fix', cap: 'Engineering releases rev B in CAD and PDM, as it does today.', mv: (vv) => { vv.set('*', { tint: DIM, ta: 0.55, ex: 0 }); revB(vv); vv.set('BF-400', { tint: MOD, ta: 0.85, em: 0.25 }); vv.set(['BF-400', 'BF-405'], { ex: 1 }); vv.setExplode(0.4); },
        html: '<p class="ct">Rev B removes the problem</p><p>A mounting bracket with captive nuts replaces the loose spacers, and the bumper\'s holes move to match.</p><p style="margin-top:8px"><a href="#flows" style="color:#0d7a66">See what Flows will add, coming soon</a></p>' },
      { n: 'app', p: 0.8, t: 'Publish the updated step', cap: 'After rev B is imported, Synode\'s AI drafts the new step. An engineer approves it for the line.', mv: (vv) => { vv.set('*', { tint: DIM, ta: 0.4 }); revB(vv, MINT); vv.set('BF-400', { tint: MINT, ta: 0.75, em: 0.2 }); },
        html: '<p class="ct">The new step 14 reaches Station 3</p><p>Rev B is imported, the step is redrafted with AI and manufacturing engineering approves it before it goes to the station tablets.</p><p style="margin-top:8px"><span class="chip-s info">Drafted</span> <span class="chip-s">Approved</span> <span class="chip-s">Published</span></p>' },
      { n: 'exe', p: 1, t: 'Measure the result', cap: 'Back on the line, the change shows up in the numbers.', mv: (vv) => { revB(vv, MINT); vv.set('BF-400', { tint: MINT, ta: 0.6, em: 0.15 }); },
        html: '<p class="big">−56%</p><p>Median time on step 14 after rev B, 6.4 to 2.8 min. Revisits fell from 31% to 6%.</p><p style="margin-top:6px;font-size:12px;color:#7b8c8e">Sample data for illustration.</p>' }
    ];
    STEPS.forEach(() => { const li = document.createElement('li'); dots.appendChild(li); });
    detail.innerHTML = '<div class="mini"><canvas class="s3d" id="fb-canvas" role="img" aria-label="3D view of the parts involved in step 14."></canvas></div><div class="txt"></div>';
    stages.push(byId('fb-canvas'));
    function render() {
      const st = STEPS[step - 1];
      Object.values(nodeEls).forEach((g) => g.classList.remove('is-on', 'is-done'));
      if (st) {
        ['exe', 'fb', 'imp', 'eng', 'app', 'exe'].slice(0, step - 1).forEach((k) => nodeEls[k].classList.add('is-done'));
        nodeEls[st.n].classList.add('is-on');
        prog.setAttribute('stroke-dashoffset', circ * (1 - st.p));
        c1.textContent = 'Step ' + step + ' of 6'; c2.textContent = st.t; cap.textContent = st.cap;
        $('.txt', detail).innerHTML = st.html;
      } else {
        prog.setAttribute('stroke-dashoffset', circ);
        c1.textContent = 'Engineering to field'; c2.textContent = 'and back again';
        cap.textContent = 'Select step 14 in the chart, or press Investigate.';
        $('.txt', detail).innerHTML = '<p class="ct">Median time per step, last 30 days</p><p>Bars show how long operators actually spend on each step, against the standard time. One step stands out.</p>';
      }
      $$('li', dots).forEach((d, i) => d.classList.toggle('on', i < step));
      setBar(13, step >= 6 ? 2.8 : 6.4, step >= 6 ? 'fixed' : 'hot');
      kpiC.textContent = step >= 6 ? '4' : '11';
      prev.disabled = step === 0;
      next.textContent = step === 0 ? 'Investigate step 14' : (step === 6 ? 'Start over' : 'Next');
      if (v) {
        clean(v); applyConfig(v, 'std', 'A');
        const mv = st && (st.mv || (STEPS[step - 2] && STEPS[step - 2].mv)); if (mv) mv(v);
      }
    }
    function go(n) { step = n; render(); }
    next.addEventListener('click', () => go(step === 6 ? 0 : step + 1));
    prev.addEventListener('click', () => go(Math.max(0, step - 1)));
    render();
    lazyViewer(byId('fb-canvas'), { theta: 0.5, phi: 0.2, dist: 4.4, target: [1.75, 0.68, 0.05], fit: 1.05, maxDpr: 2 }, (vv) => { v = vv; render(); });
  })();

  /* ---------- Flows (coming soon) ---------- */
  (function flows() {
    const TY = { trigger: ['T', 'Trigger'], data: ['D', 'Data'], ai: ['AI', 'AI agent'], rule: ['R', 'Rule'], cond: ['IF', 'Condition'], human: ['H', 'Approval'], publish: ['P', 'Publish'], feedback: ['F', 'Feedback'] };
    const FLOWS = [
      { id: 'instr', tab: 'Assembly instructions', title: 'New product: draft and publish assembly instructions',
        cols: [['t'], ['a', 'b'], ['c', 'd'], ['e'], ['f'], ['g', 'h'], ['i'], ['j']],
        n: { t: ['trigger', 'New product released', 'PDM, VEH-200 rev A'], a: ['data', 'Import CAD assembly', '27 components, hierarchy kept'], b: ['data', 'Read 150% BOM', '22 lines, 3 option groups'], c: ['ai', 'Identify pre-assemblies', 'Sequence agent'], d: ['rule', 'Apply station rules', '4 stations, torque table'], e: ['ai', 'Draft work instructions', '52 steps with 3D'], f: ['cond', 'Safety-critical steps?', 'Torque, lifting, electrical'], g: ['human', 'Engineering and safety approval', 'Two reviewers'], h: ['human', 'Engineering approval', 'Manufacturing engineering'], i: ['publish', 'Publish to stations', 'Station tablets 1 to 4'], j: ['feedback', 'Collect operator feedback', 'Comments and step times'] },
        e: [['t', 'a'], ['t', 'b'], ['a', 'c'], ['b', 'c'], ['b', 'd'], ['c', 'e'], ['d', 'e'], ['e', 'f'], ['f', 'g', 'Yes'], ['f', 'h', 'No'], ['g', 'i'], ['h', 'i'], ['i', 'j']],
        take: { f: 'g' },
        out: 'A first draft of 3D work instructions for every new product. Safety-critical steps get a second reviewer before anything reaches the line.', rep: 'Screenshots and slide decks rebuilt by hand for every product.' },
      { id: 'eco', tab: 'Engineering change', title: 'Revision released: update everything that depends on it',
        cols: [['t'], ['a'], ['b'], ['c', 'd', 'e', 'k'], ['f'], ['g'], ['h']],
        n: { t: ['trigger', 'Revision released', 'PDM, VEH-200 rev B'], a: ['data', 'Compare rev A and rev B', '3 parts changed'], b: ['ai', 'Find affected outputs', '5 outputs affected'], c: ['ai', 'Update work instructions', 'Steps 13, 14, 15'], d: ['data', 'Update parts catalog', '3 items'], e: ['ai', 'Update service procedure', 'Front bumper replacement'], k: ['ai', 'Update training lesson', 'Front end, lesson 2'], f: ['human', 'Engineering review', 'Approve all updates'], g: ['publish', 'Publish new versions', 'Rev B, all outputs'], h: ['feedback', 'Notify stations and dealers', 'What changed and where'] },
        e: [['t', 'a'], ['a', 'b'], ['b', 'c'], ['b', 'd'], ['b', 'e'], ['b', 'k'], ['c', 'f'], ['d', 'f'], ['e', 'f'], ['k', 'f'], ['f', 'g'], ['g', 'h']],
        take: {},
        out: 'Outputs that depend on the changed parts are found, updated as drafts and approved together, instead of being tracked down one by one.', rep: 'A manual search through PDFs, catalogs and training decks after each ECO.' },
      { id: 'cto', tab: 'Configure-to-order', title: 'Production order: give the station the steps for this exact build',
        cols: [['t'], ['a'], ['b'], ['c'], ['d', 'e'], ['f'], ['g']],
        n: { t: ['trigger', 'Production order received', 'ERP, order SO-48213'], a: ['rule', 'Resolve configuration', 'Trail, no top or doors'], b: ['data', 'Build 100% BOM', '19 lines'], c: ['cond', 'Approved steps exist?', 'For this exact build'], d: ['data', 'Load approved steps', 'Reuse existing version'], e: ['ai', 'Draft build-specific steps', '41 steps from the model'], f: ['human', 'Engineering approval', 'New configurations only'], g: ['publish', 'Send to station tablets', 'Unit 186, Stations 1 to 4'] },
        e: [['t', 'a'], ['a', 'b'], ['b', 'c'], ['c', 'd', 'Yes'], ['c', 'e', 'No'], ['e', 'f'], ['d', 'g'], ['f', 'g']],
        take: { c: 'e' },
        out: 'Each unit gets instructions for its exact configuration. New combinations are drafted and approved once, then reused.', rep: 'Assemblers reading a generic manual and a list of options on paper.' }
    ];
    const tabsEl = byId('flows-tabs'), canvas = byId('fcanvas'), wires = byId('fwires'), wrap = $('.fcanvas-wrap');
    const runBtn = byId('flows-run'), statusEl = byId('flows-status'), logEl = byId('flows-log'), outEl = byId('flows-outcome'), titleEl = byId('flows-title');
    let cur = null, runId = 0, nodes = {}, paths = [], mode = 'idle';
    FLOWS.forEach((f) => {
      const b = document.createElement('button');
      b.type = 'button'; b.setAttribute('role', 'tab'); b.id = 'ft-' + f.id; b.dataset.flow = f.id;
      b.setAttribute('aria-selected', 'false'); b.tabIndex = -1; b.textContent = f.tab; b.setAttribute('aria-controls', 'fcanvas');
      tabsEl.appendChild(b);
    });
    canvas.setAttribute('role', 'tabpanel');
    const T = tabs(tabsEl, (b) => load(FLOWS.find((f) => f.id === b.dataset.flow)));
    function load(f) {
      runId++; cur = f; nodes = {}; canvas.innerHTML = ''; mode = 'idle';
      canvas.setAttribute('aria-labelledby', 'ft-' + f.id);
      titleEl.textContent = f.title; statusEl.textContent = 'Ready'; statusEl.className = 'flows-status';
      runBtn.disabled = false; runBtn.textContent = 'Run preview';
      logEl.innerHTML = '<li class="log-empty">Run the preview to see each step execute.</li>';
      outEl.innerHTML = '<p class="ct">Outcome</p><p>' + f.out + '</p><p class="rep"><b>Replaces:</b> ' + f.rep + '</p><p class="rep"><span class="chip-s soon">Coming soon</span></p>';
      f.cols.forEach((col) => {
        const c = document.createElement('div'); c.className = 'fcol';
        col.forEach((k) => {
          const d = f.n[k], ty = TY[d[0]];
          const n = document.createElement('div'); n.className = 'fnode'; n.dataset.t = d[0]; n.dataset.k = k;
          n.innerHTML = '<span class="dot"></span><span class="ty"><i>' + ty[0] + '</i>' + ty[1] + '</span><b>' + d[1] + '</b><span class="sub">' + d[2] + '</span>';
          c.appendChild(n); nodes[k] = n;
        });
        canvas.appendChild(c);
      });
      requestAnimationFrame(layout);
    }
    function layout() {
      if (!cur) return;
      const W = wrap.getBoundingClientRect();
      wires.setAttribute('viewBox', '0 0 ' + W.width + ' ' + W.height);
      wires.innerHTML = ''; paths = [];
      cur.e.forEach((e) => {
        const a = nodes[e[0]].getBoundingClientRect(), b = nodes[e[1]].getBoundingClientRect();
        let d, lx, ly;
        if (b.top > a.bottom - 2 && b.left < a.right - 2) {
          const x1 = a.left + a.width / 2 - W.left, y1 = a.bottom - W.top, x2 = b.left + b.width / 2 - W.left, y2 = b.top - W.top, my = (y1 + y2) / 2;
          d = 'M' + x1 + ',' + y1 + ' C' + x1 + ',' + my + ' ' + x2 + ',' + my + ' ' + x2 + ',' + y2; lx = (x1 + x2) / 2 + 6; ly = my;
        } else {
          const x1 = a.right - W.left, y1 = a.top + a.height / 2 - W.top, x2 = b.left - W.left, y2 = b.top + b.height / 2 - W.top, mx = (x1 + x2) / 2;
          d = 'M' + x1 + ',' + y1 + ' C' + mx + ',' + y1 + ' ' + mx + ',' + y2 + ' ' + x2 + ',' + y2; lx = mx - 8; ly = (y1 + y2) / 2 - 6;
        }
        const p = svg('path', { d }, wires); p.dataset.a = e[0]; p.dataset.b = e[1];
        if (e[2]) { const t = svg('text', { x: lx, y: ly }, wires); t.textContent = e[2]; }
        paths.push(p);
      });
      refreshWires();
    }
    function refreshWires() {
      paths.forEach((p) => {
        const A = nodes[p.dataset.a], B = nodes[p.dataset.b];
        p.classList.toggle('skip', A.classList.contains('is-skip') || B.classList.contains('is-skip'));
        p.classList.toggle('on', A.classList.contains('is-done') && (B.classList.contains('is-done') || B.classList.contains('is-run') || B.classList.contains('is-wait')));
      });
    }
    function token(p) {
      if (RM.matches) return;
      const L = p.getTotalLength(), c = svg('circle', { r: 3.5 }, wires), t0 = performance.now();
      (function stepT(t) { const k = Math.min(1, (t - t0) / 520), pt = p.getPointAtLength(L * k); c.setAttribute('cx', pt.x); c.setAttribute('cy', pt.y); if (k < 1) requestAnimationFrame(stepT); else c.remove(); })(t0);
    }
    let clock = 0;
    function log(kind, text) {
      if ($('.log-empty', logEl)) logEl.innerHTML = '';
      clock += 3 + ((clock * 7) % 6);
      const t = 9 * 3600 + 14 * 60 + clock, hh = String(Math.floor(t / 3600)).padStart(2, '0'), mm = String(Math.floor(t / 60) % 60).padStart(2, '0'), ss = String(t % 60).padStart(2, '0');
      const li = document.createElement('li');
      const cls = kind === 'AI agent' ? ' ai' : (kind === 'Approval' ? ' hu' : '');
      li.innerHTML = '<span class="lt">' + hh + ':' + mm + ':' + ss + '</span><span class="lk' + cls + '">' + kind.toLowerCase() + '</span><span>' + text + '</span>';
      logEl.appendChild(li); logEl.scrollTop = logEl.scrollHeight;
    }
    let approveWait = null;
    async function run() {
      const id = ++runId, f = cur; clock = 0; mode = 'running';
      Object.values(nodes).forEach((n) => { n.classList.remove('is-done', 'is-skip', 'is-run', 'is-wait'); const ap = $('.approve', n); if (ap) ap.remove(); });
      logEl.innerHTML = ''; refreshWires();
      runBtn.disabled = true; runBtn.textContent = 'Running'; statusEl.textContent = 'Running'; statusEl.className = 'flows-status';
      const skipped = new Set();
      for (const col of f.cols) {
        const act = col.filter((k) => !skipped.has(k));
        col.filter((k) => skipped.has(k)).forEach((k) => nodes[k].classList.add('is-skip'));
        if (!act.length) { refreshWires(); continue; }
        statusEl.textContent = act.map((k) => f.n[k][1]).join(' and ');
        act.forEach((k) => { nodes[k].classList.add('is-run'); paths.filter((p) => p.dataset.b === k && nodes[p.dataset.a].classList.contains('is-done')).forEach(token); });
        refreshWires();
        await sleep(650);
        if (id !== runId) return;
        for (const k of act) {
          const d = f.n[k], n = nodes[k];
          n.classList.remove('is-run');
          if (d[0] === 'human') {
            n.classList.add('is-wait'); refreshWires();
            statusEl.textContent = 'Waiting for approval: ' + d[1]; statusEl.className = 'flows-status wait';
            log('Approval', d[1] + ': waiting for ' + d[2].toLowerCase());
            mode = 'approve'; runBtn.textContent = 'Approve'; runBtn.disabled = false;
            const b = document.createElement('button'); b.type = 'button'; b.className = 'approve'; b.textContent = 'Approve'; n.appendChild(b);
            layout();
            await new Promise((res) => { approveWait = res; b.addEventListener('click', () => res(), { once: true }); });
            approveWait = null;
            if (id !== runId) return;
            b.remove(); n.classList.remove('is-wait'); mode = 'running'; runBtn.disabled = true; runBtn.textContent = 'Running';
            statusEl.textContent = 'Approved'; statusEl.className = 'flows-status'; layout();
            log('Approval', d[1] + ': approved');
          } else {
            log(TY[d[0]][1], d[1] + ': ' + d[2]);
          }
          n.classList.add('is-done');
          if (d[0] === 'cond' && f.take[k]) {
            f.e.filter((e) => e[0] === k && e[1] !== f.take[k]).forEach((e) => skipped.add(e[1]));
            log('Condition', d[1] + ' ' + (f.e.find((e) => e[0] === k && e[1] === f.take[k])[2] || '').toLowerCase());
          }
          await sleep(120);
        }
        refreshWires();
      }
      if (id !== runId) return;
      mode = 'done'; statusEl.textContent = 'Completed'; statusEl.className = 'flows-status done';
      runBtn.disabled = false; runBtn.textContent = 'Run again';
    }
    runBtn.addEventListener('click', () => { if (mode === 'approve' && approveWait) approveWait(); else if (mode === 'idle' || mode === 'done') run(); });
    if ('ResizeObserver' in window) new ResizeObserver(() => requestAnimationFrame(layout)).observe(wrap);
    window.addEventListener('resize', () => requestAnimationFrame(layout));
    T.select(T.btns[0]);
  })();



  /* ---------- value calculator (creation of new procedures only) ---------- */
  (function calc() {
    const ids = ['new', 'proc', 'hcreate', 'rate', 'auto', 'cost'];
    const F = {}; ids.forEach((k) => { F[k] = byId('c-' + k); });
    const unit = { hcreate: ' h', auto: '%' };
    let last = null;
    byId('calc').addEventListener('submit', (e) => e.preventDefault());
    function update() {
      const x = {}; ids.forEach((k) => { x[k] = +F[k].value; const o = F[k].parentNode.querySelector('output'); o.textContent = k === 'cost' && !x[k] ? 'None' : ((k === 'rate' || k === 'cost') ? '$' : '') + fmt(x[k]) + (unit[k] || ''); });
      const today = x.new * x.proc * x.hcreate, hours = today * x.auto / 100, value = hours * x.rate, fte = hours / 1800;
      byId('r-today').textContent = fmt(today) + ' h';
      byId('r-hours').textContent = fmt(hours) + ' h';
      byId('r-fte').textContent = 'About ' + (fte < 10 ? fte.toFixed(1) : fmt(fte)) + ' full-time equivalent' + (fte >= 1.05 ? 's' : '');
      byId('r-value').textContent = '$' + fmt(value);
      byId('r-net').textContent = x.cost ? (value > x.cost ? 'Net $' + fmt(value - x.cost) + ' a year, payback in about ' + Math.max(1, Math.round(12 * x.cost / value)) + ' months' : 'Below the cost you entered, at these assumptions') : '';
      byId('r-math').innerHTML = '<b>' + fmt(x.new) + '</b> products × <b>' + x.proc + '</b> procedures × <b>' + x.hcreate + ' h</b> = <b>' + fmt(today) + ' h</b>. Hours back = <b>' + fmt(today) + ' h</b> × <b>' + x.auto + '%</b> = <b>' + fmt(hours) + ' h</b>, and × <b>$' + x.rate + '</b> = <b>$' + fmt(value) + '</b>.' + (x.cost ? ' Payback in months = 12 × <b>$' + fmt(x.cost) + '</b> ÷ <b>$' + fmt(value) + '</b>.' : '');
      last = { x, hours, value };
      clearTimeout(update.t); update.t = setTimeout(() => { byId('r-live').textContent = fmt(hours) + ' hours a year, $' + fmt(value) + ' gross labor value.'; }, 700);
    }
    ids.forEach((k) => F[k].addEventListener('input', update));
    update();
    byId('calc-send').addEventListener('click', () => {
      const t = fmt(last.hours) + ' hours a year, $' + fmt(last.value) + ' gross labor value, at ' + last.x.auto + '% automation (' + fmt(last.x.new) + ' products, ' + last.x.proc + ' procedures each)';
      byId('f-calc-t').textContent = t; byId('f-calc-v').value = t; byId('f-calc').hidden = false;
      scrollToId('demo', true);
      setTimeout(() => byId('f-name').focus({ preventScroll: true }), RM.matches ? 0 : 700);
    });
    byId('f-calc-x').addEventListener('click', () => { byId('f-calc').hidden = true; byId('f-calc-v').value = ''; });
  })();

  /* ---------- demo form → HubSpot ---------- */
  (function form() {
    const f = byId('demo-form'), ok = byId('f-ok'), btn = byId('f-submit'), sendErr = byId('f-send-err');
    const FREE = /@(gmail\.com|googlemail\.com|yahoo\.(com|ca|fr|co\.uk)|ymail\.com|hotmail\.(com|fr|ca|co\.uk)|outlook\.(com|fr)|live\.(com|ca|fr)|msn\.com|icloud\.com|me\.com|aol\.com|proton\.me|protonmail\.com|gmx\.(com|de|net)|mail\.com|yandex\.(com|ru)|zoho\.com)$/i;
    const fields = {
      name: [byId('f-name'), byId('e-name'), (x) => x.trim().length >= 2 ? '' : 'Enter your full name.'],
      email: [byId('f-email'), byId('e-email'), (x) => !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(x.trim()) ? 'Enter a valid email address, like name@company.com.' : (FREE.test(x.trim()) ? 'Use your work email so we can prepare for your company.' : '')],
      company: [byId('f-company'), byId('e-company'), (x) => x.trim() ? '' : 'Enter your company name.'],
      interest: [byId('f-interest'), byId('e-interest'), (x) => x ? '' : 'Choose the area you\'d like to focus on.']
    };
    Object.values(fields).forEach((fd) => {
      fd[0].setAttribute('aria-describedby', fd[1].id);
      const check = () => { if (fd[0].getAttribute('aria-invalid') === 'true') validate(fd); };
      fd[0].addEventListener('input', check); fd[0].addEventListener('change', check);
    });
    function validate(fd) {
      const msg = fd[2](fd[0].value);
      fd[1].textContent = msg; fd[0].setAttribute('aria-invalid', String(!!msg)); fd[0].closest('.f').classList.toggle('has-err', !!msg);
      return !msg;
    }
    const GUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    const HS = { portal: /^\d+$/.test(CFG.hsPortal || '') ? CFG.hsPortal : '', form: GUID.test(CFG.hsForm || '') ? CFG.hsForm : '', region: CFG.hsRegion || 'na1', interestField: CFG.hsInterestField || '' };
    if ((CFG.hsPortal || CFG.hsForm) && !(HS.portal && HS.form)) console.warn('Synode form: HubSpot portal or form ID is missing or invalid');
    const track = (ev, extra) => { try { (window.dataLayer = window.dataLayer || []).push(Object.assign({ event: ev }, extra || {})); } catch (er) { /* optional */ } };
    async function sendToHubSpot(d) {
      const parts = d.name.trim().split(/\s+/), first = parts.shift(), lastName = parts.join(' ');
      const message = ['Area of interest: ' + d.interest, d.workflow ? 'Workflow: ' + d.workflow : '', d.estimate ? 'Value estimate: ' + d.estimate : '', 'Source: Synode Enterprise page'].filter(Boolean).join('\n');
      let list = [['email', d.email.trim()], ['firstname', first], ['lastname', lastName], ['company', d.company.trim()], ['jobtitle', (d.role || '').trim()], ['message', message]];
      if (HS.interestField) list.push([HS.interestField, d.interest]);
      list = list.filter((x) => x[1]);
      const m = document.cookie.match(/(?:^|;\s*)hubspotutk=([^;]+)/);
      const host = HS.region === 'eu1' ? 'https://api-eu1.hsforms.com' : 'https://api.hsforms.com';
      const post = async (rows) => {
        const body = { fields: rows.map((x) => ({ objectTypeId: '0-1', name: x[0], value: x[1] })), context: { pageUri: location.href, pageName: document.title } };
        if (m) body.context.hutk = m[1];
        const ctl = 'AbortController' in window ? new AbortController() : null, tm = setTimeout(() => ctl && ctl.abort(), 15000);
        try { return await fetch(host + '/submissions/v3/integration/submit/' + encodeURIComponent(HS.portal) + '/' + encodeURIComponent(HS.form), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: ctl ? ctl.signal : undefined }); }
        finally { clearTimeout(tm); }
      };
      let res = await post(list), t = '';
      if (!res.ok) {
        try { t = await res.text(); } catch (e) { /* ignore */ }
        /* the HubSpot form may not have every field: drop the ones it rejects, keep their values in the message, retry once */
        const bad = []; t.replace(/fields\.([a-z0-9_]+)/gi, (x, k) => { if (k !== 'email' && bad.indexOf(k) < 0) bad.push(k); return x; });
        if (res.status === 400 && /FIELD_NOT_IN_FORM_DEFINITION/.test(t) && bad.length) {
          const extra = list.filter((x) => bad.indexOf(x[0]) >= 0 && x[0] !== 'message').map((x) => x[0] + ': ' + x[1]);
          list = list.filter((x) => bad.indexOf(x[0]) < 0);
          const msg = list.find((x) => x[0] === 'message');
          if (msg && extra.length) msg[1] = extra.join('\n') + '\n' + msg[1];
          res = await post(list); t = '';
          if (!res.ok) { try { t = await res.text(); } catch (e) { /* ignore */ } }
        }
      }
      if (!res.ok) throw new Error('hubspot ' + res.status + ' ' + t.slice(0, 300));
      return true;
    }
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      let first = null;
      Object.values(fields).forEach((fd) => { if (!validate(fd) && !first) first = fd[0]; });
      if (first) { first.focus(); return; }
      const d = Object.fromEntries(new FormData(f).entries());
      sendErr.hidden = true;
      if (d.website) { ok.hidden = false; return; }   /* honeypot filled: likely a bot */
      if (HS.portal && HS.form) {
        btn.disabled = true; btn.textContent = 'Sending';
        try { await sendToHubSpot(d); }
        catch (err) { console.warn('Synode form:', err); btn.disabled = false; btn.textContent = 'Book my enterprise demo'; sendErr.hidden = false; sendErr.focus(); track('enterprise_demo_error', { reason: String(err && err.message || err).slice(0, 120) }); return; }
      } else if (!CFG.preview) {
        sendErr.hidden = false; sendErr.focus(); track('enterprise_demo_error', { reason: 'not configured' }); return;
      }
      byId('f-ok-name').textContent = d.name.trim().split(/\s+/)[0];
      ok.hidden = false; ok.focus();
      track('enterprise_demo_request', { interest: d.interest });
    });
  })();
})();

  }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
})();
