"""Read the lesson data (var PAGE={...}) out of built or live page HTML, and fingerprint it.
Same canonical form as the browser-side check: sorted keys, JSON escaping, first 10 hex of SHA-256."""
import re,base64,json,hashlib,glob,os
def page_from_html(s):
    for m in re.finditer(r'atob\(([`"])([A-Za-z0-9+/=]{200,})\1\)',s):
        t=base64.b64decode(m.group(2)).decode('utf-8')
        i=t.find('var PAGE=')
        if i<0: continue
        j=t.index(';var S=',i)
        return json.loads(t[i+9:j])
    return None
def canon(o):
    if isinstance(o,list): return '['+','.join(canon(x) for x in o)+']'
    if isinstance(o,dict): return '{'+','.join(json.dumps(k,ensure_ascii=False)+':'+canon(o[k]) for k in sorted(o))+'}'
    if isinstance(o,float) and o.is_integer(): o=int(o)
    return json.dumps(o,ensure_ascii=False)
def h(o): return hashlib.sha256(canon(o).encode('utf-8')).hexdigest()[:10]
def built_pages(outdir):
    """slug -> PAGE for every page file in a build folder (tools/build-all.sh output)."""
    r={}
    for f in glob.glob(os.path.join(outdir,'**','*.html'),recursive=True):
        slug=re.sub(r'^\d+-','',os.path.basename(f))[:-5]
        P=page_from_html(open(f,encoding='utf-8').read())
        if P is not None: r[slug]=P
    return r
