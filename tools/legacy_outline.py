"""Turn a legacy (hand-made, English) page's HTML into a readable outline for rebuilding it."""
import json,re,sys
from bs4 import BeautifulSoup,NavigableString
def outline(html):
    s=BeautifulSoup(html,'html.parser')
    for t in s(['style','script','noscript']): t.decompose()
    out=[]
    def txt(e): return re.sub(r'\s+',' ',e.get_text(' ',strip=True))
    for e in s.find_all(True):
        if e.name in('h1','h2','h3','h4'): out.append('\n## '+txt(e))
        elif e.name=='li' and not e.find(['li','p']): out.append('- '+txt(e))
        elif e.name=='p' and not e.find_parent('li'): t=txt(e); out.append(t) if t else None
        elif e.name=='summary': out.append('\n[DETAILS] '+txt(e))
        elif e.name=='label': out.append('  Q: '+txt(e))
        elif e.name in('button',) : t=txt(e); out.append('  [button] '+t) if t and len(t)<80 else None
        elif e.name=='option': out.append('    o '+txt(e))
        elif e.name=='input' and e.get('placeholder'): out.append('    (input: '+e['placeholder']+')')
        elif e.name=='td' or e.name=='th': pass
        elif e.name=='tr': out.append('  | '+' | '.join(txt(c) for c in e.find_all(['td','th'])))
        elif e.name=='img': out.append('[IMG '+(e.get('src') or '')+' alt="'+(e.get('alt') or '')+'"]')
        elif e.name=='iframe': out.append('[IFRAME '+(e.get('src') or '')+']')
        elif e.get('data-kind')=='video' or e.get('data-src','').find('youtube')>=0: out.append('[VIDEO '+e.get('data-title','')+' '+e.get('data-src','')+']')
        elif e.name=='a' and e.get('href') and not e.find_parent(['p','li']): out.append('[LINK '+e['href']+' "'+txt(e)+'"]')
        if e.name=='p' or e.name=='li':
            for a in e.find_all('a',href=True): out.append('    [link '+a['href']+' "'+txt(a)+'"]')
    # dedupe consecutive
    r=[];[r.append(x) for x in out if x and (not r or r[-1]!=x)]
    return '\n'.join(r)
if __name__=='__main__':
    S=json.load(open(sys.argv[1],encoding='utf-8'));od=sys.argv[2]
    import os;os.makedirs(od,exist_ok=True)
    for k,p in S['pages'].items():
        open(os.path.join(od,'%s.md'%k),'w',encoding='utf-8').write('# %s\n%s\n\n%s\n'%(p['title'],p['link'],outline(p['html'])))
