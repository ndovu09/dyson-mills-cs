"""Extract the teacher notes (<details> 'For teachers') of legacy pages into planning JSON like the mtp_*.json files.
Usage: python3 tools/legacy_notes.py legacy/pages-2027-01-02.json <out.json> <post ids in lesson order...>"""
import json,re,sys
from bs4 import BeautifulSoup
HEADS=[('goal',r'Learning goal:'),('kq',r'Key questions:'),('teach',r'Teaching sequence and timings:'),('ud',r'Support and challenge:'),('resT',r'Resources:'),('std',r'Curriculum standards:')]
def notes(html):
    s=BeautifulSoup(html,'html.parser');ds=s.find_all('details');d=next((x for x in ds if x.find('summary') and 'teacher' in x.find('summary').get_text().lower()),None)
    if not d: return None
    for x in d(['summary','style','script']): x.decompose()
    for br in d.find_all('br'): br.replace_with('\n')
    for blk in d.find_all(['p','li','div','h3','h4','tr']): blk.insert_after('\n')
    t=d.get_text('')
    t=re.sub(r'[ \t]+',' ',t);t=re.sub(r'\n\s*\n+','\n\n',t).strip()
    pre=t;out={}
    idx=[(k,m.start(),m.end()) for k,h in HEADS for m in [re.search(h,t)] if m]
    idx.sort(key=lambda x:x[1])
    out['intro']=t[:idx[0][1]].strip() if idx else t
    for i,(k,a,b) in enumerate(idx):
        e=idx[i+1][1] if i+1<len(idx) else len(t)
        out[k]=t[b:e].strip()
    out['std']=re.sub(r'Full teacher planning page for this unit.*$','',out.get('std',''),flags=re.S).strip()
    lab=re.search(r'(ICT Lesson \d+|Lesson \d+)',out['intro']);out['label']=lab.group(1) if lab else ''
    # notes written before the lesson header (e.g. 'NEW ... teachers must discuss', 'First lesson: install the typing app') belong in the teaching notes
    note=re.split(r'\n?Lesson \d[\d.]* ·',out['intro'])[0].strip()
    if note and out.get('teach'): out['teach']=note+'\n\n'+out['teach']
    return out
if __name__=='__main__':
    S=json.load(open(sys.argv[1],encoding='utf-8'));ids=sys.argv[3:]
    L=[]
    for i in ids:
        n=notes(S['pages'][i]['html']) or {}
        n['post']=int(i);L.append(n)
    json.dump({'overview':'Teacher notes from the live pages (2 Jan 2027).','lessons':L},open(sys.argv[2],'w',encoding='utf-8'),ensure_ascii=False,indent=1)
    print(sys.argv[2],[ (x['post'],len(x.get('teach',''))) for x in L])
