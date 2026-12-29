"""Compare a build with the live snapshot in live/pages/ and write a drift report.
Usage: python3 tools/compare_live.py <build-folder> [report.md]
(build with: sh tools/build-all.sh <build-folder>; refresh live/ from the site first if it is old)"""
import json,glob,os,sys,difflib,re
sys.path.insert(0,os.path.dirname(__file__));import pagedata as d
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out=sys.argv[1];rep=sys.argv[2] if len(sys.argv)>2 else os.path.join(ROOT,'docs','DRIFT.md')
IDX=json.load(open(os.path.join(ROOT,'live','index.json'),encoding='utf-8'))
L={os.path.basename(f)[:-5]:json.load(open(f,encoding='utf-8')) for f in glob.glob(os.path.join(ROOT,'live','pages','*.json'))}
B={}
for y in sorted(glob.glob(os.path.join(out,'year*'))): B.update(d.built_pages(y))
def short(v,n=160):
    s=v if isinstance(v,str) else json.dumps(v,ensure_ascii=False)
    s=s.replace('\n',' ');return s if len(s)<=n else s[:n]+'…'
def diffs(a,b,p,acc):
    if d.h(a)==d.h(b): return
    if isinstance(a,dict) and isinstance(b,dict):
        for k in sorted(set(a)|set(b)): diffs(a.get(k),b.get(k),p+'.'+k,acc)
    elif isinstance(a,list) and isinstance(b,list) and len(a)==len(b) and not all(isinstance(x,str) for x in a):
        for i,(x,y) in enumerate(zip(a,b)): diffs(x,y,'%s[%d]'%(p,i),acc)
    elif isinstance(a,str) and isinstance(b,str):
        sm=difflib.SequenceMatcher(None,a,b,autojunk=False);bits=[]
        for op,i1,i2,j1,j2 in sm.get_opcodes():
            if op!='equal': bits.append('source “%s” → live “%s”'%(short(a[i1:i2],120),short(b[j1:j2],120)))
        acc.append((p,'; '.join(bits[:3])+(' …' if len(bits)>3 else '')))
    else: acc.append((p,'source %s → live %s'%(short(a),short(b))))
same=[s for s in L if s in B and d.h(B[s])==d.h(L[s])]
diff=sorted([s for s in L if s in B and s not in same],key=lambda s:IDX['pages'][s]['id'])
lonly=sorted([s for s in L if s not in B],key=lambda s:IDX['pages'][s]['id']);bonly=sorted(s for s in B if s not in L)
w=['# Drift between the sources and the live site','',
 'Live snapshot taken %s; build folder `%s`. Made by `tools/compare_live.py`.'%(IDX['taken'][:16].replace('T',' '),os.path.basename(out.rstrip('/'))),'',
 '**Do not redeploy whole pages from a build while a page is listed here**: the build would undo the live edits. Fix the source first, rebuild, and check the page drops off this list.','',
 '| | Pages |','|---|---|','| Same as live | %d |'%len(same),'| Different | %d |'%len(diff),'| Only on the live site (no matching source page) | %d |'%len(lonly),'| Only in the build (not live under this name) | %d |'%len(bonly),'']
w+=['## Different','']
for s in diff:
    acc=[];diffs(B[s],L[s],'PAGE',acc);i=IDX['pages'][s]
    w.append('### %s (post %s)'%(i.get('title') or s,i['id']));w.append(i.get('link') or '');w.append('')
    for p,t in acc[:12]: w.append('- `%s`: %s'%(p[5:],t))
    if len(acc)>12: w.append('- … %d more'%(len(acc)-12))
    w.append('')
ren={}
for s in lonly:
    best=None
    for t in bonly:
        m=sum(L[s].get(k) is not None and d.h(L[s].get(k))==d.h(B[t].get(k)) for k in ('act','task','can','learn','words','share','goal'))
        if m>=5 and (not best or m>best[1]): best=(t,m)
    if best: ren[s]=best[0]
w+=['## Renumbered on the live site','','The same lesson exists in the build under an older number (matched by its activities, tasks and goals). The live numbers came in when lessons were added in December 2026; the unit files still use the old ones.','','| Live page | Build page |','|---|---|']+['| %s (post %s) | `%s` |'%(IDX['pages'][s].get('title') or s,IDX['pages'][s]['id'],ren[s]) for s in lonly if s in ren]
w+=['','## Only on the live site','']+['- %s (post %s) %s'%(IDX['pages'][s].get('title') or s,IDX['pages'][s]['id'],IDX['pages'][s].get('link') or '') for s in lonly if s not in ren]
w+=['','## Only in the build (not live under this name)','','Mostly Autumn lessons that the live site still shows as the older hand-made pages.','']+['- `%s`'%s for s in bonly if s not in set(ren.values())]
open(rep,'w',encoding='utf-8').write('\n'.join(w)+'\n')
print('same %d, different %d, renumbered %d, live-only %d, build-only %d -> %s'%(len(same),len(diff),len(ren),len(lonly)-len(ren),len(bonly)-len(ren),rep))
