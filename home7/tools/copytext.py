import sys,re,html
sys.path.insert(0,'src'); import sections as S
def txt(h):
    h=re.sub(r'<(h1|h2)[^>]*>','\n## ',h); h=re.sub(r'<h3[^>]*>','\n### ',h)
    h=re.sub(r'<summary[^>]*>','\nQ: ',h); h=re.sub(r'<p class="h7-q-a">','\nA: ',h)
    h=re.sub(r'<option[^>]*>[^<]*</option>','',h)
    h=re.sub(r'<a [^>]*href="([^"#][^"]*)"[^>]*>(.*?)</a>',r'[\2](\1)',h)
    h=re.sub(r'aria-label="([^"]+)"',r'>[img/label: \1]<',h)
    h=re.sub(r'<(div|p|section|li|label)[^>]*>','\n',h); h=re.sub(r'<[^>]+>',' ',h)
    h=html.unescape(h); h=re.sub(r'[ \t]+',' ',h); h=re.sub(r'\n\s*\n+','\n',h)
    return h.strip()
for name,page in (('B — variant B ("Make every team a product expert")',S.page_b()),('C — variant C ("Turn your CAD into product knowledge")',S.page_c())):
    print('='*8,name)
    for k,h in page: print(f'\n--- section: {k} ---\n'+txt(h))
