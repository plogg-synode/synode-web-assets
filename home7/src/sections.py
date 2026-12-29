# Synode homepage B v7 / C v4 — section markup (Webflow WHTML-safe: one class per element, no inline SVG; icons injected by home7.js)
HS_PORTAL = '21065517'
HS_FORM = '2631b3ca-ab7f-44ed-b95d-c6ea6b70f8cf'
APP = 'https://app.synode.ai'
PRICING = 'https://www.synode.ai/pricing'
STORY = 'https://www.synode.ai/case-studies/livingchy-simplifies-murphy-bed-installation-with-interactive-3d-instructions'

def ico(cls, name):
    return f'<span class="{cls}" data-h7-icon="{name}" aria-hidden="true"></span>'

def sec(v, key, cls, inner, sid=None, label=None):
    i = f' id="{sid}"' if sid else ''
    a = f' aria-labelledby="{label}"' if label else ''
    return f'<section class="{cls}" data-h7-sec="{key}" data-h7-v="{v}"{i}{a}>{inner}</section>'

# ---------- shared blocks ----------
def logos(v):
    items = [('motrec', 'Motrec'), ('aeron', 'Aeron'),
             ('tiffin', 'Tiffin Loader Crane'), ('bush', 'Bush Industries'), ('apc', 'APC')]
    L = ''.join(f'<div class="h7-logo-{k}" data-h7-img="logo-{k}" role="img" aria-label="{n}"></div>' for k, n in items)
    return sec(v, 'logos', 'h7-trust',
               f'<div class="h7-wrap"><p class="h7-trust-title">Trusted by manufacturers</p><div class="h7-logos">{L}</div></div>')

FAQ = [
    ('If AI keeps getting better, why would we need Synode?',
     'Better AI makes guides cheap to write, even straight from CAD. It can’t know what your experts learned on the floor and never wrote down, and it can’t sign off on a step. In Synode, your experts add that knowledge and approve it, and every team sees the approved guide in a browser or, in beta, through the AI assistants they use. Better AI just means faster drafts for your experts to approve.'),
    ('Why start now instead of waiting for better AI?',
     'What lasts is the library your experts approve, not the model that drafted it. Synode works without AI today, the free plan costs nothing and billing is monthly. When better AI arrives, it drafts from what your experts already approved.'),
    ('Why not build this ourselves with AI, or wait for our CAD tool?',
     'AI can write the steps. You would still need the 3D views, the link to each part, expert approval, single sign-on and publishing to any browser. Synode has that today. CAD tools are built for people with a CAD seat. Synode is built for everyone else, across SOLIDWORKS, Inventor, Fusion and STEP. The free plan lets you try it before you scope a build.'),
    ('Do we have to use AI?',
     'No. 3D guides, training and parts views work without AI. AI features stay off unless they are enabled for your workspace.'),
    ('Is our CAD used to train AI models?',
     'No. Your CAD and content are not used to train AI models. Workspaces are private, with single sign-on and access by domain or invitation.'),
    ('Which CAD tools do you work with?',
     'Connect SOLIDWORKS, Inventor or Fusion, or upload a STEP file, so you’re not tied to one CAD tool. CAD Sync keeps Synode on your latest model. Automatic guide updates when the design changes are coming soon; until then, your team reviews and updates guides when the design changes.'),
    ('What does it cost?',
     'You can start on the free plan. Paid plans start at $24 per month, and Enterprise plans are tailored to your company.'),
]

def faq(v, p):
    qs = ''.join(f'<details class="h7-q"><summary class="h7-q-s">{q}</summary><p class="h7-q-a">{a}</p></details>' for q, a in FAQ)
    inner = (f'<div class="h7-wrap"><div class="h7-faq-grid"><div class="h7-faq-head"><div class="h7-kicker">Questions</div>'
             f'<h2 class="h7-h2" id="{p}faq-title">The short answers.</h2>'
             f'<p class="h7-body">Anything else? <a class="h7-link" href="https://www.synode.ai/contact-us" data-h7-cta="faq_contact">Ask us</a>.</p></div>'
             f'<div class="h7-faq-list">{qs}</div></div></div>')
    return sec(v, 'faq', 'h7-sec', inner, sid=f'{p}faq', label=f'{p}faq-title')

LIVINGCHY = 'A static drawing made it hard to see how a wall bed’s folding legs move. Livingchy put the motion and the sequence into an interactive 3D guide, so installers can check each step themselves.'

def story(v, p, title, text, cls='h7-sec'):
    inner = (f'<div class="h7-wrap"><div class="h7-split"><div class="h7-col-wide"><div class="h7-story-img" data-h7-img="livingchy" role="img" '
             f'aria-label="Livingchy guide in Synode showing a wall bed and its step-by-step installation"></div></div>'
             f'<div class="h7-col"><div class="h7-kicker">Customer story</div><h2 class="h7-h2" id="{p}story-title">{title}</h2>'
             f'<p class="h7-body">{text}</p><p class="h7-note"><a class="h7-link" href="{STORY}" data-h7-cta="story">Read the Livingchy story</a></p></div></div></div>')
    return sec(v, 'story', cls, inner, sid=f'{p}customers', label=f'{p}story-title')

def form(v, p, title, sub, submit):
    attr = 'data-sn-form="hubspot"' if v == 'b' else 'data-sc-form="hubspot"'
    done = 'data-sn-form-done="1"' if v == 'b' else 'data-sc-form-done="1"'
    opts = ['Assembly instructions', 'Training', 'Service and spare parts', 'Sales presentations', 'Answers for our teams']
    o = '<option value="">Choose one</option>' + ''.join(f'<option value="{x}">{x}</option>' for x in opts)
    f = (f'<form class="h7-form" {attr} data-hs-portal="{HS_PORTAL}" data-hs-form="{HS_FORM}" aria-label="{title}">'
         f'<label class="h7-label" for="{p}-f-name">Your name</label><input class="h7-in" type="text" id="{p}-f-name" name="name" autocomplete="name">'
         f'<label class="h7-label" for="{p}-f-email">Work email</label><input class="h7-in" type="email" id="{p}-f-email" name="email" autocomplete="email">'
         f'<label class="h7-label" for="{p}-f-company">Company</label><input class="h7-in" type="text" id="{p}-f-company" name="company" autocomplete="organization">'
         f'<label class="h7-label" for="{p}-f-interest">What should we show first?</label><select class="h7-in" id="{p}-f-interest" name="interest">{o}</select>'
         f'<input class="h7-submit" type="submit" value="{submit}"><p class="h7-form-fine">Your model stays in a private workspace and is not used to train AI models.</p></form>')
    return (f'<div class="h7-form-card"><p class="h7-form-title">{title}</p><p class="h7-form-sub">{sub}</p>{f}'
            f'<div class="h7-form-done" {done} aria-live="polite"></div></div>')

# ---------- B : "Make every team a product expert." ----------
def b_hero():
    pins = [('a', 'Assembly step', 'Assembly step 4 · Fit the gripper jaws', 'For training: new operators see where each part goes.', 'true'),
            ('b', 'Service guide', 'Service guide · Wrist joint', 'For service: technicians open the procedure for this part.', 'false'),
            ('c', 'Sales view', 'Sales view · Shoulder drive', 'For sales: reps show how the arm lifts and turns.', 'false')]
    P = ''.join(f'<a href="#" role="button" class="h7-pin-{k}" data-h7-pin="1" data-name="{n}" data-desc="{d}" aria-pressed="{s}" '
                f'aria-label="Show the {lbl.lower()} example"><span class="h7-pin-dot">+</span><span class="{"h7-pin-label-l" if k == "c" else "h7-pin-label"}">{lbl}</span></a>' for k, lbl, n, d, s in pins)
    inner = ('<div class="h7-wrap"><div class="h7-hero-grid"><div class="h7-hero-copy">'
             f'<div class="h7-kicker">{ico("h7-kicker-ico", "cube")}3D product knowledge</div>'
             '<h1 class="h7-h1" id="b-title">Make every team a product expert<span class="h7-accent">.</span></h1>'
             '<p class="h7-lead">Synode turns your CAD models into interactive 3D guides, drafted by AI and approved by your experts. New hires learn faster, technicians find the right part and sales reps show how your product works.</p>'
             f'<div class="h7-actions"><a class="h7-btn-mint" href="{APP}" data-h7-cta="hero_start">Start free</a>'
             f'<a class="h7-btn-line" href="#" role="button" data-h7-video="1" data-h7-cta="hero_video">{ico("h7-btn-ico", "play")}Watch the 3D demo</a></div>'
             '<p class="h7-note">Works with SOLIDWORKS, Inventor, Fusion and STEP. Opens in any browser.</p></div>'
             '<div class="h7-hero-stage" role="group" aria-label="Example robotic arm with three examples: an assembly step, a service guide and a sales view.">'
             '<div class="h7-halo"></div><div class="h7-robot" data-h7-img="robot" role="img" aria-label="Industrial robot arm with a two-finger gripper"></div>'
             f'{P}<div class="h7-part" data-h7-part="1" aria-live="polite">{ico("h7-part-ico", "cube")}<div><div class="h7-part-name">Assembly step 4 · Fit the gripper jaws</div>'
             '<p class="h7-part-desc">For training: new operators see where each part goes.</p></div></div></div></div></div>')
    return sec('b', 'hero', 'h7-hero-b', inner, sid='b-top', label='b-title')

def b_teams():
    items = [('layers', 'Get new hires up to speed', 'Show each part in place, in the order it goes together. New operators can replay a tricky step at their station.'),
             ('wrench', 'Help technicians fix it on site', 'Technicians select a component on the 3D model and open the service guide that goes with it.'),
             ('screen', 'Show buyers what sets you apart', 'Reps reveal how a mechanism works, even when the equipment is back at the factory.')]
    I = ''.join(f'<div class="h7-item">{ico("h7-item-ico", k)}<div class="h7-item-body"><h3 class="h7-h3">{t}</h3><p class="h7-p">{d}</p></div></div>' for k, t, d in items)
    inner = ('<div class="h7-wrap"><div class="h7-split"><div class="h7-col"><div class="h7-photo" data-h7-img="worker" role="img" '
             'aria-label="Technician comparing a gearbox on the workbench with its exploded 3D view on a tablet"></div></div>'
             '<div class="h7-col"><div class="h7-kicker">One product, three teams</div>'
             '<h2 class="h7-h2" id="b-teams-title">Put your experts’ knowledge in everyone’s hands.</h2>'
             f'<p class="h7-body">Answers come from the 3D model, not from interrupting an engineer.</p><div class="h7-items">{I}</div></div></div></div>')
    return sec('b', 'teams', 'h7-sec', inner, sid='b-teams', label='b-teams-title')

def b_ai():
    pts = [('cube', 'Tied to your CAD', 'Every step points to the actual part in your 3D model, with the name your engineers gave it.'),
           ('approve', 'Approved by your experts', 'AI drafts. Your experts add what the CAD doesn’t show and sign off before anyone on the floor sees it.'),
           ('power', 'Works with or without AI', 'Your 3D guides work with AI switched off. Turn it on and AI drafts from the same CAD, for the same experts to approve.')]
    P = ''.join(f'<div class="h7-point">{ico("h7-point-ico", n)}<div><h3 class="h7-h3">{t}</h3><p class="h7-p">{d}</p></div></div>' for n, t, d in pts)
    card = ('<div class="h7-proof" role="img" aria-label="Illustration of a service guide step, showing the part, the model it comes from and who approved it">'
            '<div class="h7-proof-top"><span>Illustration · service guide, e-bike EB-7</span><span class="h7-tag-ok">Approved</span></div>'
            '<div class="h7-proof-img" data-h7-img="ebike"><div class="h7-mark-bike"><span class="h7-mark-tag">BC-210</span></div></div>'
            '<div class="h7-proof-step">Step 3 · Fit the rear brake caliper</div><div class="h7-proof-rows">'
            '<div class="h7-proof-row"><div class="h7-proof-key">Part</div><div class="h7-proof-val">Rear brake caliper · BC-210</div></div>'
            '<div class="h7-proof-row"><div class="h7-proof-key">From</div><div class="h7-proof-val">EB-7 assembly, latest model</div></div>'
            '<div class="h7-proof-row"><div class="h7-proof-key">Drafted</div><div class="h7-proof-val">Synode AI, from the CAD</div></div>'
            '<div class="h7-proof-row"><div class="h7-proof-key">Approved</div><div class="h7-proof-val">Service engineering</div></div></div></div>')
    inner = ('<div class="h7-wrap"><div class="h7-split"><div class="h7-col"><div class="h7-kicker">Why Synode, now that AI can write anything</div>'
             '<h2 class="h7-h2" id="b-ai-title">Anyone can generate a guide. Only your experts can approve it.</h2>'
             '<p class="h7-body">Soon any AI will read your CAD and write a guide in seconds. It still can’t know what your team learned on the floor and never wrote down, or sign off on a step. Synode keeps every guide tied to your CAD and approved by someone who knows the product.</p>'
             f'<div class="h7-points">{P}</div><p class="h7-fine">Your CAD and content are not used to train AI models.</p></div>'
             f'<div class="h7-col">{card}</div></div></div>')
    return sec('b', 'ai', 'h7-sec-snow', inner, sid='b-ai', label='b-ai-title')

def b_how():
    st = [('Bring in your design.', 'Connect your CAD and Synode stays on your latest model, or upload a STEP file. Engineering keeps working the way it does today.'),
          ('Describe the task.', 'Ask Synode AI to draft the steps and 3D views, or build them yourself.'),
          ('Review and share.', 'Your expert approves the guide. Everyone else opens it in a browser, even on a phone.')]
    S = ''.join(f'<div class="h7-step"><div class="h7-step-num">{i+1}</div><div><div class="h7-step-title">{t}</div><div class="h7-step-text">{d}</div></div></div>' for i, (t, d) in enumerate(st))
    inner = ('<div class="h7-wrap"><div class="h7-split"><div class="h7-col"><div class="h7-kicker-night-l">How Synode works</div>'
             f'<h2 class="h7-h2-night-l" id="b-how-title">Turn a CAD model into a guide anyone can follow.</h2><div class="h7-steps">{S}</div>'
             f'<div class="h7-steps-cta"><a class="h7-btn-mint" href="{APP}" data-h7-cta="how_start">Start free</a></div></div>'
             '<div class="h7-col-wide"><a class="h7-film" href="#" role="button" data-h7-video="1" data-h7-cta="how_video" aria-label="Watch the Synode 3D demo, 1 minute 45 seconds">'
             '<div class="h7-film-img" data-h7-img="coupling"></div>'
             f'<div class="h7-film-bar">{ico("h7-film-play", "play")}<span>Watch the 3D demo</span><span class="h7-film-time">1:45</span></div></a></div></div></div>')
    return sec('b', 'how', 'h7-sec-night', inner, sid='b-how', label='b-how-title')

def b_start():
    ticks = ['Your own model, not a canned demo', 'Advice on which product to start with']
    T = ''.join(f'<div class="h7-tick">{ico("h7-tick-ico", "check")}<span>{t}</span></div>' for t in ticks)
    inner = ('<div class="h7-wrap"><div class="h7-start-grid"><div class="h7-start-copy"><div class="h7-kicker">Working session</div>'
             '<h2 class="h7-h2" id="b-start-title">Bring one assembly. See your first guide built live.</h2>'
             '<p class="h7-body">30 minutes with our team, using a STEP file or your connected CAD.</p>'
             f'<div class="h7-ticks">{T}</div>'
             f'<p class="h7-start-alt">Prefer to explore on your own? <a class="h7-link" href="{APP}" data-h7-cta="start_free">Start free</a>. '
             f'Paid plans start at $24 per month. <a class="h7-link" href="{PRICING}" data-h7-cta="start_pricing">Compare plans</a></p></div>'
             + form('b', 'sn', 'Book a working session', 'Tell us where to start, then pick a time that suits you.', 'Book my working session') +
             '</div></div>')
    return sec('b', 'start', 'h7-sec-mint', inner, sid='b-start', label='b-start-title')

def page_b():
    return [('hero', b_hero()), ('logos', logos('b')), ('teams', b_teams()), ('ai', b_ai()), ('how', b_how()),
            ('story', story('b', 'b-', 'How Livingchy made installation easier.', LIVINGCHY)),
            ('start', b_start()), ('faq', faq('b', 'b-'))]

# ---------- C : "Turn your CAD into product knowledge." ----------
def c_hero():
    chips = ['Assembly instructions', 'Training', 'Service guides', 'Product presentations', 'Spare parts', 'Answers']
    C = ''.join(f'<div class="h7-chip-{i+1}"><span class="h7-chip-dot"></span>{t}</div>' for i, t in enumerate(chips))
    inner = ('<div class="h7-wrap"><div class="h7-center">'
             '<div class="h7-kicker-c">Product knowledge platform</div>'
             '<h1 class="h7-h1-c" id="c-title">Turn your CAD into product knowledge<span class="h7-accent">.</span></h1>'
             '<p class="h7-lead-c">Create interactive 3D instructions, training, service guides and product presentations with AI. Always connected to engineering.</p>'
             f'<div class="h7-actions-c"><a class="h7-btn-mint" href="{APP}" data-h7-cta="hero_start">Start free</a>'
             '<a class="h7-btn-line" href="#c-start" data-h7-cta="hero_demo">Book a demo</a></div>'
             '<p class="h7-note-c">Works with SOLIDWORKS, Inventor, Fusion and STEP. Opens in any browser.</p></div>'
             '<div class="h7-stage-c"><div class="h7-utv" data-h7-img="utv-gold" role="img" aria-label="Utility vehicle 3D model, the source for every guide around it"></div>'
             f'<div class="h7-chips" aria-label="What Synode creates from one model">{C}</div></div></div>')
    return sec('c', 'hero', 'h7-hero-c', inner, sid='c-top', label='c-title')

def c_teams():
    cards = [('f-assembly', 'Production', 'See every step in 3D', 'Operators see each part in place, in the order it goes together.', 'Vehicle chassis in Synode, split into front and rear assemblies with hotspots'),
             ('f-service', 'Service', 'Find the part and the fix', 'Technicians select a part to see what it is and the procedure that goes with it.', 'The same chassis in Synode with the brake caliper card open'),
             ('f-detail', 'Sales', 'Show what’s inside', 'Reps open the product in a meeting and show how it works, even when the machine is back at the factory.', 'Close-up of the same chassis suspension and wheel in Synode')]
    K = ''.join(f'<div class="h7-card-dark"><div class="h7-card-img" data-h7-img="{img}" role="img" aria-label="{alt}"></div><div class="h7-card-body">'
                f'<div class="h7-card-kicker">{k}</div><h3 class="h7-h3-night">{t}</h3><p class="h7-p-night">{d}</p></div></div>' for img, k, t, d, alt in cards)
    inner = ('<div class="h7-wrap"><div class="h7-center"><div class="h7-kicker-c">From one CAD model</div>'
             '<h2 class="h7-h2" id="c-teams-title">One model. Every team.</h2>'
             '<p class="h7-body-c">Engineering builds the product once. Synode lets everyone else see it, learn it and explain it from the same 3D model.</p></div>'
             f'<div class="h7-cards">{K}</div><p class="h7-caption">One model, three uses. Real views made with Synode. <a class="h7-link" href="#" role="button" data-h7-video="1" data-h7-cta="teams_video">Watch the tour (1:45)</a></p></div>')
    return sec('c', 'teams', 'h7-sec', inner, sid='c-teams', label='c-teams-title')

def c_answers():
    qs = [('“Which way does this part go?”', 'Operator'), ('“What’s the part number for this?”', 'Technician'), ('“How does that mechanism work?”', 'Sales rep')]
    Q = ''.join(f'<div class="h7-quote"><span class="h7-quote-q">{q}</span><span class="h7-quote-who">{w}</span></div>' for q, w in qs)
    card = ('<div class="h7-ask" role="img" aria-label="Example: a technician asks which part is needed and Synode highlights the side shelf with its part number and guide">'
            '<div class="h7-change-top"><span>Illustration · part lookup</span></div><div class="h7-ask-img" data-h7-img="grill-draw"></div><div class="h7-ask-q">What’s the part number for the side shelf?</div>'
            '<div class="h7-ask-a"><div class="h7-ask-k">Answer · from the CAD</div><div class="h7-ask-t">Side shelf · SS-30</div>'
            '<div class="h7-ask-s">Highlighted in 3D, with the approved replacement guide.</div></div></div>')
    inner = (f'<div class="h7-wrap"><div class="h7-split"><div class="h7-col-wide">{card}</div><div class="h7-col">'
             '<div class="h7-kicker">Give engineers time to engineer</div><h2 class="h7-h2" id="c-answers-title">Your product knows the answer.</h2>'
             '<p class="h7-body">Many questions engineering gets are already answered in the CAD. With Synode, people find the answer themselves, in 3D, with the approved guide behind it.</p>'
             f'<div class="h7-quotes">{Q}</div><p class="h7-note">Questions like these used to need an engineer.</p></div></div></div>')
    return sec('c', 'answers', 'h7-sec-snow', inner, sid='c-answers', label='c-answers-title')

def c_ai():
    def box(cls, k, t, body):
        return f'<div class="{cls}"><div class="h7-flow-k">{k}</div><div class="h7-flow-t">{t}</div>{body}</div>'
    li = lambda s: f'<div class="h7-flow-li">{ico("h7-flow-ico", "check")}<span>{s}</span></div>'
    arrow = f'<div class="h7-flow-arrow">{ico("h7-btn-ico", "arrow")}</div>'
    flow = ('<div class="h7-flow" role="img" aria-label="Your CAD feeds Synode, which serves approved product knowledge to people and AI assistants">'
            + box('h7-flow-box', 'Source', 'Your CAD', '<div class="h7-flow-l">SOLIDWORKS, Inventor, Fusion or STEP. Engineering keeps working the way it does today.</div>')
            + arrow
            + box('h7-flow-core', 'Synode', 'Approved product knowledge', '<div class="h7-flow-l2">Real parts, the steps your experts approved and the guide behind every answer.</div>')
            + arrow
            + box('h7-flow-box', 'Everyone who needs it', 'People and AI assistants', '<div class="h7-flow-l">Any browser or phone, for training, service and sales. Plus the AI assistants your teams use <span class="h7-tag-beta">Beta</span></div>')
            + '</div>')
    pil = [('Works without AI. Better with it.', '3D guides, training and parts views work with no AI at all. AI features stay off unless they are enabled for your workspace.'),
           ('Your CAD stays yours.', 'Your CAD and content are not used to train AI models. Private workspaces with single sign-on.'),
           ('People stay in charge.', 'AI drafts. Your experts approve what goes out, and people see the approved guide behind each answer.')]
    P = ''.join(f'<div class="h7-pillar"><h3 class="h7-h3-night">{t}</h3><p class="h7-p-night">{d}</p></div>' for t, d in pil)
    inner = ('<div class="h7-wrap"><div class="h7-center"><div class="h7-kicker-night">Built for what AI becomes</div>'
             '<h2 class="h7-h2-night" id="c-ai-title">As AI gets smarter, the truth about your product matters more.</h2>'
             '<p class="h7-body-night">Soon any tool will read your CAD and write instructions in seconds. What stays scarce is what your experts know that the CAD doesn’t show, and their sign-off. Synode keeps that approved knowledge tied to your CAD and serves it to every team and, in beta, to the AI assistants they use.</p></div>'
             f'{flow}<p class="h7-pillar-line">Works without AI. Your CAD and content are not used to train AI models. Your experts approve what goes out.</p></div>')
    return sec('c', 'ai', 'h7-sec-night', inner, sid='c-ai', label='c-ai-title')

def c_change():
    steps = [('1', 'Works from your latest model', 'h7-tag-ok', 'Available', 'Connect SOLIDWORKS, Inventor or Fusion so Synode works from your latest model.'),
             ('2', 'Synode finds what the change affects', 'h7-tag-soon', 'Coming soon', 'Every guide, lesson and parts view that uses the changed part.'),
             ('3', 'Updates are drafted for approval', 'h7-tag-soon', 'Coming soon', 'An expert reviews each update before anyone sees it.')]
    S = ''.join(f'<div class="h7-num-item"><div class="h7-point-num">{n}</div><div><h3 class="h7-h3">{t}<span class="{tc}">{tl}</span></h3><p class="h7-p">{d}</p></div></div>' for n, t, tc, tl, d in steps)
    rows = [('Assembly guide · step 6', 'Awaiting approval'), ('Operator training · lesson 2', 'Awaiting approval'), ('Spare parts view', 'Awaiting approval')]
    R = ''.join(f'<div class="h7-change-row"><span>{a}</span><span class="h7-change-st">{b}</span></div>' for a, b in rows)
    card = ('<div class="h7-change" role="img" aria-label="Preview of a coming feature: a part changes to revision C and Synode lists the guides that need an update">'
            '<div class="h7-change-top"><span>Illustration · engineering change, CNC mill VM-3</span><span class="h7-tag-soon">Coming soon</span></div>'
            f'<div class="h7-change-img" data-h7-img="cnc"><div class="h7-mark-cnc"><span class="h7-mark-tag">SG-4</span></div></div><div class="h7-change-chip">Spindle guard SG-4 · revision B → C</div>'
            f'<div class="h7-change-rows">{R}</div></div>')
    inner = ('<div class="h7-wrap"><div class="h7-split"><div class="h7-col"><div class="h7-kicker">Connected to engineering</div>'
             '<h2 class="h7-h2" id="c-change-title">Engineering changes. Everything follows.</h2>'
             '<p class="h7-body">Today, Synode works from your latest CAD model and your team updates guides when the design changes. Automatic updates are coming soon: Synode will find the guides that use the changed part, draft the updates and send them to an expert for approval.</p>'
             f'<div class="h7-num-list">{S}</div></div><div class="h7-col">{card}</div></div></div>')
    return sec('c', 'change', 'h7-sec', inner, sid='c-change', label='c-change-title')

def c_start():
    ticks = ['Bring a STEP file or connect your CAD', 'Advice on which product to start with', 'Clear next steps and pricing']
    T = ''.join(f'<div class="h7-tick">{ico("h7-tick-ico", "check")}<span>{t}</span></div>' for t in ticks)
    prices = [('Free', '$0'), ('Pro', '$24/month'), ('Enterprise', 'Custom')]
    PR = ''.join(f'<div class="h7-price"><div class="h7-price-n">{n}</div><div class="h7-price-v">{p}</div></div>' for n, p in prices)
    inner = ('<div class="h7-wrap"><div class="h7-start-grid"><div class="h7-start-copy"><div class="h7-kicker">Demo</div>'
             '<h2 class="h7-h2" id="c-start-title">See it on your own product.</h2>'
             '<p class="h7-body">A 30-minute demo with our engineers on one of your own models. We build the first guide live.</p>'
             f'<div class="h7-ticks">{T}</div><div class="h7-prices">{PR}</div>'
             f'<p class="h7-start-alt"><a class="h7-link" href="{APP}" data-h7-cta="start_free">Start free</a> and upgrade when you’re ready. <a class="h7-link" href="{PRICING}" data-h7-cta="start_pricing">Compare plans</a></p></div>'
             + form('c', 'sc', 'Book a demo', 'Tell us which product to start with, then pick a time.', 'Book my demo') +
             '</div></div>')
    return sec('c', 'start', 'h7-sec-mint', inner, sid='c-start', label='c-start-title')

def page_c():
    return [('hero', c_hero()), ('logos', logos('c')), ('teams', c_teams()), ('answers', c_answers()), ('ai', c_ai()), ('change', c_change()),
            ('story', story('c', 'c-', 'How Livingchy made installation easier.', LIVINGCHY, cls='h7-sec-snow')),
            ('start', c_start()), ('faq', faq('c', 'c-'))]
