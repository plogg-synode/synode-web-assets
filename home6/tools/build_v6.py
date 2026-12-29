#!/usr/bin/env python3
"""Homepage B v6 + C v3: native sections (h6-* classes), previews and Webflow WHTML payloads.
Usage: build_v6.py   (writes src6/b|c/*.html, _test/v6-*.html, deploy/v6/*.json)"""
import os, re, json, base64, html
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CSS = open(os.path.join(R, 'src6/h6.css')).read()
E = html.escape

LOGOS = [('Motrec', '6af75f32a697ef73cb57245a_motrec-logo-synode.png'), ('APC', '6af75f32a697ef73cb572412_apc-logo-technical-support.svg'),
         ('Tiffin', '6af75f32a697ef73cb572391_tiffin-crane.png'), ('Bush Industries', '6af75f32a697ef73cb57245b_bush-industries.png'),
         ('Aeron', '6af75f32a697ef73cb572393_aeron.png'), ('IntegraSpec', '6af75f32a697ef73cb57239f_integraspec-white.png'),
         ('Paradigm', '6af75f32a697ef73cb572399_paradigm%20logo.png')]
CDN = 'https://cdn.prod.website-files.com/6af75f32a697ef73cb571e51/'
QUOTES = [('Synode was quick to pick up, fits smoothly into our workflows, and saves us time compared to traditional 3D tools.', 'Falmata O., Architectural Technologist, Palliser'),
          ('With the 3D Synode instructions, we are moving to another level at B.O.F.F.', 'David B., General Manager, B.O.F.F')]
MEET_NOTE = 'Next, you pick a time in our calendar.'

def img(name, cls, label):
    return f'<div class="{cls}" data-h6-img="{name}" role="img" aria-label="{E(label)}"></div>'

def proof(v, title):
    logos = ''.join(f'<div class="h6-logo" data-h6-bg="{CDN}{f}" role="img" aria-label="{E(n)}"></div>' for n, f in LOGOS)
    quotes = ''.join(f'<blockquote class="h6-quote"><p class="h6-quote-t">“{E(t)}”</p><p class="h6-quote-c">{E(c)}</p></blockquote>' for t, c in QUOTES)
    return (f'<section class="h6-sec is-proof" data-h6-sec="proof" data-h6-v="{v}" aria-label="{E(title)}"><div class="h6-wrap">'
            f'<div class="h6-proof"><p class="h6-proof-k">{E(title)}</p><div class="h6-logos">{logos}</div></div>'
            f'<div class="h6-quotes">{quotes}</div>'
            f'<p class="h6-more"><a class="h6-link" href="/case-studies" data-h6-cta="stories">Read the customer stories</a></p>'
            '</div></section>')

def form(v, sid, h2, lead, button, fine_extra, options, price_html, sec_attr):
    p = 'sn' if v == 'b' else 'sc'
    fid = 'sn-session-form' if v == 'b' else 'sc-demo-form'
    attr = 'data-sn-form="hubspot"' if v == 'b' else 'data-sc-form="hubspot"'
    done = 'data-sn-form-done="1"' if v == 'b' else 'data-sc-form-done="1"'
    opts = ''.join(f'<option value="{E(o)}">{E(o)}</option>' for o in options)
    return (f'<section class="h6-sec is-paper" id="{sid}" data-h6-sec="start" data-h6-v="{v}" {sec_attr} aria-labelledby="h6{v}-start-h"><div class="h6-wrap"><div class="h6-start">'
            f'<div><h2 class="h6-h2" id="h6{v}-start-h">{E(h2)}</h2><p class="h6-lead">{E(lead)}</p>{price_html}</div>'
            f'<div class="h6-form-card"><form class="h6-form" id="{fid}" {attr} data-hs-portal="21065517" data-hs-form="2631b3ca-ab7f-44ed-b95d-c6ea6b70f8cf" action="#" method="post" novalidate>'
            f'<label class="h6-l" for="{p}-f-name">Full name</label><input class="h6-in" id="{p}-f-name" type="text" name="name" autocomplete="name" required>'
            f'<label class="h6-l" for="{p}-f-email">Work email</label><input class="h6-in" id="{p}-f-email" type="email" name="email" autocomplete="email" required>'
            f'<label class="h6-l" for="{p}-f-company">Company</label><input class="h6-in" id="{p}-f-company" type="text" name="company" autocomplete="organization" required>'
            f'<label class="h6-l" for="{p}-f-interest">{E(fine_extra)}</label><select class="h6-in" id="{p}-f-interest" name="interest">{opts}</select>'
            f'<input class="h6-sub" type="submit" value="{E(button)}">'
            f'<p class="h6-fine">{MEET_NOTE} <a class="h6-link" href="/privacy-policy">Privacy policy</a></p>'
            f'</form><div class="h6-done" {done} aria-live="polite"></div></div>'
            '</div></div></section>')

# ---------------- Version B ----------------
B = {}
B['hero'] = ('<section class="h6-sec is-hero" id="top" data-h6-sec="hero" data-h6-v="b" aria-labelledby="h6b-h1"><div class="h6-wrap"><div class="h6-hero">'
  '<div><h1 class="h6-h1" id="h6b-h1">Turn your CAD files into guides, training and answers.</h1>'
  '<p class="h6-lead">Synode uses the 3D models you already have to create step-by-step instructions, service guides, training and product presentations. Anyone can open them in a browser, and your experts approve each one before it is shared.</p>'
  '<div class="h6-actions"><a class="h6-btn" href="#start" data-h6-cta="book-hero">Book a working session</a><a class="h6-btn is-ghost" href="https://app.synode.ai" data-h6-cta="start-hero">Start free</a></div>'
  '<p class="h6-note">Works with SOLIDWORKS, Inventor, Fusion and STEP files.</p></div>'
  '<div class="h6-fig is-hero">' + img('exca', 'h6-img is-fill', 'An excavator. Labels show what one model becomes: assembly instructions, operator training, a service guide and spare parts.') +
  ''.join(f'<div class="h6-co is-{c}" aria-hidden="true"><div class="h6-co-dot"></div><div class="h6-co-stem is-{c}"></div><div class="h6-co-l is-{c}">{t}</div></div>'
          for c, t in [('c1', 'Assembly instructions'), ('c2', 'Operator training'), ('c3', 'Service guide'), ('c4', 'Spare parts')]) +
  '</div></div></div></section>')
B['proof'] = proof('b', 'Manufacturers that work with Synode')
TILES = [('wallbed-ex', 'Assembly instructions', 'Step-by-step 3D guides for your line and for your customers.', 'A wall bed shown in exploded view'),
         ('power-xray', 'Service and repair', 'Technicians see inside the product and follow the right procedure.', 'A portable power station with its case made see-through'),
         ('conveyor', 'Training', 'New hires learn on the real equipment instead of slides.', 'A conveyor module'),
         ('ebike', 'Sales and marketing', 'Show every model and option in 3D, in a meeting or on your website.', 'An electric bike'),
         ('cnc', 'Spare parts', 'Dealers and owners find the right part by clicking on it.', 'A CNC milling machine'),
         ('drone', 'Answers', 'Ask a question and get an answer from your approved guides.', 'A drone')]
B['teams'] = ('<section class="h6-sec" data-h6-sec="teams" data-h6-v="b" aria-labelledby="h6b-teams-h"><div class="h6-wrap">'
  '<div class="h6-head"><h2 class="h6-h2" id="h6b-teams-h">Made once from your CAD. Used by every team.</h2>'
  '<p class="h6-lead">Each guide is built on the real product, so the factory floor, field technicians, sales and your customers all see the same thing.</p></div>'
  '<div class="h6-grid3">' + ''.join(f'<div class="h6-tile">' + img(n, 'h6-tile-img', a) + f'<h3 class="h6-h3">{E(t)}</h3><p class="h6-p">{E(p)}</p></div>' for n, t, p, a in TILES) +
  '</div></div></section>')
B['how'] = ('<section class="h6-sec is-paper" data-h6-sec="how" data-h6-v="b" aria-labelledby="h6b-how-h"><div class="h6-wrap"><div class="h6-split">'
  '<div><h2 class="h6-h2" id="h6b-how-h">From CAD file to finished guide.</h2>'
  '<ol class="h6-steps">'
  '<li class="h6-step"><div class="h6-step-n">1</div><div><h3 class="h6-h3">Bring your model</h3><p class="h6-p">Upload a STEP file, or connect SOLIDWORKS, Inventor or Fusion with CAD Sync. Parts and names come in as they are.</p></div></li>'
  '<li class="h6-step"><div class="h6-step-n">2</div><div><h3 class="h6-h3">Ask for what you need</h3><p class="h6-p">Type it in plain words, like “an assembly guide for the roll cage”. Synode drafts it on your model.</p></div></li>'
  '<li class="h6-step"><div class="h6-step-n">3</div><div><h3 class="h6-h3">Review and share</h3><p class="h6-p">Your expert edits and approves. Share a link, add it to your website or open it on a phone.</p></div></li>'
  '</ol></div>'
  '<div><div class="h6-fig is-plain">' + img('utv-ex', 'h6-img is-fill', 'A utility vehicle shown with its parts slightly pulled apart, like an assembly guide') + '</div>'
  '<div class="h6-card"><p class="h6-card-k">Step 3 of 8</p><p class="h6-card-t">Fit the roll cage</p><p class="h6-card-p">Four bolts on each side. Tighten to 45 N·m.</p></div>'
  '<p class="h6-cap">Example with a fictional vehicle.</p></div>'
  '</div></div></section>')
B['change'] = ('<section class="h6-sec" data-h6-sec="change" data-h6-v="b" aria-labelledby="h6b-change-h"><div class="h6-wrap"><div class="h6-split is-wide">'
  '<div class="h6-fig is-43">' + img('grill-draw', 'h6-img is-fill', 'A line drawing of a gas grill with its burners highlighted') + '<div class="h6-chip">Revision C</div></div>'
  '<div><h2 class="h6-h2" id="h6b-change-h">When the design changes, update your guides from the new model.</h2>'
  '<p class="h6-lead">Every guide is linked to the parts and revision it shows. When engineering releases a new version, it comes into Synode from your CAD and your team updates the guides with AI help.</p>'
  '<div class="h6-status">'
  '<div class="h6-status-i"><span>New versions come in from your CAD</span><span class="h6-badge">Available today</span></div>'
  '<div class="h6-status-i"><span>Update guides with AI help, then approve</span><span class="h6-badge">Available today</span></div>'
  '<div class="h6-status-i"><span>Synode finds affected guides and drafts the updates</span><span class="h6-badge is-soon">Coming soon</span></div>'
  '</div></div></div></div></section>')
FAQ = [('Do our people need CAD to use it?', 'No. Guides open in a web browser or on a phone, with nothing to install. Only the person who brings in the model needs the CAD files.'),
       ('Which CAD systems does it work with?', 'SOLIDWORKS, Autodesk Inventor and Autodesk Fusion connect directly. STEP files from any CAD system can be imported. Siemens NX and Solid Edge are in beta.'),
       ('Can we trust what the AI writes?', 'AI only drafts. Nothing is published until one of your experts approves it. You can also build guides without AI, and AI features stay off unless they are enabled for your workspace.'),
       ('Does it replace our PLM or document system?', 'No. Synode works alongside them. It uses the product structure from your engineering data and shares guides with the people who need them.'),
       ('Is our data safe?', 'Your workspace is private and supports single sign-on. Your CAD files and content are never used to train AI models.'),
       ('Can we try it on our own product?', 'Yes. You don\'t need to send anything to book a session. If you want to see your own product, we agree on a secure way to share a model. A STEP file is usually enough to start.')]
B['faq'] = ('<section class="h6-sec" data-h6-sec="faq" data-h6-v="b" aria-labelledby="h6b-faq-h"><div class="h6-wrap"><div class="h6-faq">'
  '<div><h2 class="h6-h2" id="h6b-faq-h">Questions we often hear.</h2><p class="h6-p">Something else? Bring it to the working session.</p></div>'
  '<div class="h6-faq-list">' + ''.join(f'<details class="h6-q"><summary class="h6-q-s">{E(q)}</summary><p class="h6-q-a">{E(a)}</p></details>' for q, a in FAQ) +
  '</div></div></div></section>')
B['start'] = form('b', 'start', 'See it on your own product.',
  'A 30-minute session with our team. Bring one model or use one of ours. You leave with a first guide and a plan for one product line.',
  'Book my session', 'What should Synode handle first?',
  ['Work instructions', 'Service and maintenance', 'Training', 'Parts catalogs', 'Sales and marketing', 'Something else'],
  '<p class="h6-price">Prefer to try it yourself? Start on the free plan. Paid plans start at $24 a month. <a class="h6-link" href="https://app.synode.ai" data-h6-cta="start-final">Start free</a> or <a class="h6-link" href="/pricing" data-h6-cta="pricing">see pricing</a>.</p>',
  'data-sn="closing"')

# ---------------- Version C ----------------
C = {}
OUTS = ['Assembly instructions', 'Service guides', 'Training', 'Sales presentations', 'Spare parts', 'Answers from AI']
C['hero'] = ('<section class="h6-sec is-paper is-hero" id="c-top" data-h6-sec="hero" data-h6-v="c" aria-labelledby="h6c-h1"><div class="h6-wrap">'
  '<div class="h6-chero"><h1 class="h6-h1" id="h6c-h1">Turn your CAD into product knowledge.</h1>'
  '<p class="h6-lead is-center">Create interactive 3D instructions, training, service guides and product presentations with AI. Always connected to engineering.</p>'
  '<div class="h6-actions is-center"><a class="h6-btn" href="https://app.synode.ai" data-h6-cta="start-hero">Start free</a><a class="h6-btn is-ghost" href="#c-demo" data-h6-cta="demo-hero">Book a demo</a></div></div>'
  '<div class="h6-fig is-wide">' + img('utv-gold', 'h6-img is-fill', 'A utility vehicle built from its CAD model') + '</div>'
  '<div class="h6-outs">' + ''.join(f'<span class="h6-out">{E(o)}</span>' for o in OUTS) + '</div>'
  '</div></section>')
C['proof'] = proof('c', 'Trusted by manufacturers worldwide')
ROWS = [('wallbed-ex', 'Manufacturing and assembly', 'Step-by-step instructions on the real product, at every station.', 'A wall bed in exploded view'),
        ('conveyor', 'Training and onboarding', 'New people learn on the actual machine instead of a slide deck.', 'A conveyor module'),
        ('power-xray', 'Maintenance and troubleshooting', 'Technicians open the right procedure from the part in front of them.', 'A power station with its case made see-through'),
        ('ebike', 'Sales and product visualization', 'Show options and inner workings in 3D, in the meeting or on your site.', 'An electric bike'),
        ('cnc', 'Aftermarket and spare parts', 'Dealers and owners find the right part by pointing at it.', 'A CNC milling machine')]
C['teams'] = ('<section class="h6-sec" data-h6-sec="teams" data-h6-v="c" aria-labelledby="h6c-teams-h"><div class="h6-wrap">'
  '<div class="h6-head"><h2 class="h6-h2" id="h6c-teams-h">One model. Every team.</h2>'
  '<p class="h6-lead">The same CAD model serves your assembly line, new hires, technicians, sales and your dealers.</p></div>'
  '<div class="h6-rows">' + ''.join('<div class="h6-row">' + img(n, 'h6-row-img', a) + f'<h3 class="h6-row-t">{E(t)}</h3><p class="h6-row-p">{E(p)}</p></div>' for n, t, p, a in ROWS) +
  '</div></div></section>')
C['how'] = ('<section class="h6-sec is-paper" data-h6-sec="how" data-h6-v="c" aria-labelledby="h6c-how-h"><div class="h6-wrap">'
  '<div class="h6-head"><h2 class="h6-h2" id="h6c-how-h">From CAD to ready in three steps.</h2></div>'
  '<div class="h6-grid3">'
  '<div class="h6-scol"><div class="h6-step-n">1</div><h3 class="h6-h3">Connect or upload</h3><p class="h6-p">Sync SOLIDWORKS, Inventor or Fusion, or drop in a STEP file. Part names come with it.</p></div>'
  '<div class="h6-scol"><div class="h6-step-n">2</div><h3 class="h6-h3">Describe what you need</h3><p class="h6-p">Ask for an assembly guide, a service procedure or a parts list in plain words. AI drafts it on your model.</p></div>'
  '<div class="h6-scol"><div class="h6-step-n">3</div><h3 class="h6-h3">Review, publish and share</h3><p class="h6-p">Your experts edit and approve. Share a link, embed it on your site or open it on a phone.</p></div>'
  '</div></div></section>')
C['knowledge'] = ('<section class="h6-sec" data-h6-sec="knowledge" data-h6-v="c" aria-labelledby="h6c-kn-h"><div class="h6-wrap"><div class="h6-split">'
  '<div><h2 class="h6-h2" id="h6c-kn-h">Your product knows the answer.</h2>'
  '<p class="h6-lead">Ask a question about any part. Answers come from your approved guides and show where they came from.</p><p class="h6-note">Synode Knowledge is available today.</p></div>'
  '<div class="h6-panel"><div class="h6-fig is-plain">' + img('grill', 'h6-img is-fill', 'A gas grill') + '</div>'
  '<div class="h6-chat"><div class="h6-chat-q">How do I replace a burner on the GR-3 grill?</div>'
  '<p class="h6-chat-a">Turn off the gas and let the grill cool, then:</p>'
  '<ol class="h6-chat-ol"><li>Lift out the grates and the heat shields.</li><li>Remove the two screws that hold the burner.</li><li>Slide the burner off the valve and fit the new one.</li></ol>'
  '<div class="h6-chat-src">From the GR-3 service guide, approved by service engineering</div></div><p class="h6-cap">Example content.</p></div>'
  '</div></div></section>')
FLOW = [('A part changes in CAD', 'An engineer releases a new revision. It comes into Synode from CAD.', 0),
        ('Affected content is found', 'Every guide, lesson and parts page that uses the part is listed.', 1),
        ('Updates are drafted', 'Synode prepares the changes in your format, on the new revision.', 1),
        ('Engineering approves', 'Nothing is published before review. The old version stays in the history.', 0)]
C['engineering'] = ('<section class="h6-sec is-paper" data-h6-sec="engineering" data-h6-v="c" aria-labelledby="h6c-eng-h"><div class="h6-wrap">'
  '<div class="h6-head"><h2 class="h6-h2" id="h6c-eng-h">Engineering changes. Everything follows.</h2>'
  '<p class="h6-lead">Automatic updates are coming soon. Today, each guide is linked to the parts and revision it describes, and your team updates it with AI help.</p></div>'
  '<div class="h6-flow">' + ''.join(f'<div class="h6-flow-i{" is-soon" if s else ""}"><span class="h6-badge{" is-soon" if s else ""}">{"Coming soon" if s else "Available today"}</span><h3 class="h6-h3">{E(t)}</h3><p class="h6-p">{E(p)}</p></div>' for t, p, s in FLOW) +
  '</div></div></section>')
PLANS = [('Free', '$0', 'One project to try Synode on your own model.'),
         ('Paid plans', 'From $24 a month', 'For teams that publish guides regularly. Billed monthly.'),
         ('Enterprise', 'Custom', 'Single sign-on, CAD Sync, integrations and help rolling out across product lines.')]
C['plans'] = ('<section class="h6-sec" data-h6-sec="plans" data-h6-v="c" aria-labelledby="h6c-plans-h"><div class="h6-wrap">'
  '<div class="h6-head is-center"><h2 class="h6-h2" id="h6c-plans-h">Start free. Upgrade any time.</h2></div>'
  '<div class="h6-plans">' + ''.join(f'<div class="h6-plan"><p class="h6-plan-n">{E(n)}</p><p class="h6-plan-p">{E(p)}</p><p class="h6-plan-d">{E(d)}</p></div>' for n, p, d in PLANS) +
  '</div><p class="h6-center"><a class="h6-link" href="/pricing" data-h6-cta="pricing">Compare all plans</a></p></div></section>')
C['start'] = form('c', 'c-demo', 'See it on your own product.',
  'A 30-minute demo with our engineers on one of your own models. Bring a STEP file or use one of ours, and watch a first guide being built live.',
  'Book my demo', 'What would you like to see?',
  ['Assembly instructions', 'Training', 'Maintenance and troubleshooting', 'Sales and product visualization', 'Aftermarket and spare parts', 'Product knowledge and AI assistant'],
  '<p class="h6-price">Rather try it on your own first? <a class="h6-link" href="https://app.synode.ai" data-h6-cta="start-final">Start free</a>.</p>',
  'data-sc="final"')

ORDER = {'b': ['hero', 'proof', 'teams', 'how', 'change', 'faq', 'start'],
         'c': ['hero', 'proof', 'teams', 'how', 'knowledge', 'engineering', 'plans', 'start']}
SECS = {'b': B, 'c': C}

def css_for(html_s):
    """Only the rules whose base class appears in this section (keeps each WHTML payload small)."""
    used = set(re.findall(r'class="([^"]+)"', html_s)); cls = set()
    for u in used: cls.update(u.split())
    out = []; media = None; buf = []
    for line in CSS.splitlines():
        if line.startswith('@media'): media = line; buf = []; continue
        if line == '}':
            if buf: out.append(media + '\n' + '\n'.join(buf) + '\n}')
            media = None; continue
        m = re.match(r'\.([a-z0-9-]+)', line)
        if not m or m.group(1) not in cls: continue
        combos = re.findall(r'\.(is-[a-z0-9-]+)', line.split('{')[0])
        if any(c not in cls for c in combos): continue
        (buf if media else out).append(line)
    return '\n'.join(out)

if __name__ == '__main__':
    os.makedirs(os.path.join(R, 'deploy/v6'), exist_ok=True)
    for v in 'bc':
        os.makedirs(os.path.join(R, f'src6/{v}'), exist_ok=True)
        for i, k in enumerate(ORDER[v], 1):
            h = SECS[v][k]
            open(os.path.join(R, f'src6/{v}/{i:02d}-{k}.html'), 'w').write(h)
            body = {"agentId": "52be170d-4f93-4123-a4f7-575e259521fe", "toolName": "data_whtml_builder",
                    "parameters": {"session_id": "SESSION", "siteId": "SITE", "pageId": "PAGE", "agent_id": "synode-claude",
                                   "context": f"Inserts homepage {v.upper()} v6 section {k} as native Webflow elements.",
                                   "actions": [{"build_label": f"h6{v}-{i:02d}-{k}", "parent_element_id": {"component": "PAGE", "element": "PARENT_ELEMENT"},
                                                "creation_position": "append", "html": h, "css": css_for(h)}]}}
            json.dump(body, open(os.path.join(R, f'deploy/v6/{v}-{i:02d}-{k}.json'), 'w'))
    print('ok')
