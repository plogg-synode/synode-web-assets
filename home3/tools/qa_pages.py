"""QA pages for the file preview: scroll the hero to a given progress, or show chosen sections only (optionally clicking things)."""
import os,sys
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
html=open(os.path.join(R,'dist','preview.html'),encoding='utf-8').read()
def hero(p,name):
    js=("<script>history.scrollRestoration='manual';setTimeout(function(){var h=document.querySelector('[data-sn=\"hero\"]');var r=h.getBoundingClientRect();"
        "scrollTo(0,r.top+scrollY+%s*(r.height-innerHeight));},2200);</script>")%p
    open(os.path.join(R,'_test',name),'w',encoding='utf-8').write(html.replace('</body>',js+'</body>'))
def secs(show,name,clicks='',zoom=None):
    css='[data-sn]{display:none}'+''.join('[data-sn="%s"]{display:block}'%s for s in show)+'.mock-nav,.mock-foot{display:none}'+('.syn-ab{zoom:%s}'%zoom if zoom else '')
    js="<script>history.scrollRestoration='manual';scrollTo(0,0);setTimeout(function(){%s},2600);</script>"%clicks
    open(os.path.join(R,'_test',name),'w',encoding='utf-8').write(html.replace('</head>','<style>'+css+'</style></head>').replace('</body>',js+'</body>'))
hero(0.2,'qa-hero-1.html'); hero(0.47,'qa-hero-2.html'); hero(0.88,'qa-hero-3.html')
secs(['proof','better'],'qa-proof-why.html',zoom=0.55)
secs(['platform'],'qa-platform.html',zoom=0.5)
secs(['platform'],'qa-platform-api.html',"var t=document.querySelector('[data-sn-plat=\"api\"]');if(t)t.click();",zoom=0.5)
secs(['engineering'],'qa-eng.html',zoom=0.55)
secs(['studio'],'qa-studio.html',zoom=0.55,clicks="var n=document.querySelectorAll('.sx-btns a');if(n[1])n[1].click();setTimeout(function(){var m=document.querySelectorAll('.sx-btns a');if(m[1])m[1].click();},400);")
secs(['ai'],'qa-ai.html',zoom=0.55)
secs(['source'],'qa-source.html',zoom=0.55,clicks="var b=document.querySelector('[data-sn-act=\"change\"]');if(b)b.click();")
secs(['industries','adopt'],'qa-ind.html',zoom=0.45)
print('ok')
def herobig(p,name):
    css='.sn-hero-stage{position:fixed!important;left:0!important;top:0!important;width:100vw!important;height:100vh!important;z-index:50;background-color:#F4F5F2}.mock-nav{display:none}'
    js=("<script>history.scrollRestoration='manual';setTimeout(function(){var h=document.querySelector('[data-sn=\"hero\"]');var r=h.getBoundingClientRect();"
        "scrollTo(0,r.top+scrollY+%s*(r.height-innerHeight));},2200);</script>")%p
    open(os.path.join(R,'_test',name),'w',encoding='utf-8').write(html.replace('</head>','<style>'+css+'</style></head>').replace('</body>',js+'</body>'))
herobig(0.47,'qa-herobig-2.html'); herobig(0.2,'qa-herobig-1.html'); herobig(0.88,'qa-herobig-3.html')
