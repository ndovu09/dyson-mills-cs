import os as _os;_DMCS=_os.environ.get("DMCS_ROOT","/home/claude/").rstrip("/")+"/"  # project folder (default: where it was first built)
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    for lang in ["en","fr","de","lb"]:
        raw=open(f"{_DMCS}mapv5/out/curriculum-map-static-{lang}.html",encoding="utf-8").read()
        mang=''.join(c if ord(c)<128 else '&#%d;'%ord(c) for c in raw)
        for name,body in [("raw",raw),("wp",mang)]:
            pg=b.new_page(viewport={"width":390,"height":844})
            pg.set_content('<!DOCTYPE html><html><head><meta charset="utf-8"></head><body>'+body+'</body></html>')
            r=pg.evaluate("""()=>{const R=document.getElementById('dm-cmap');
              const links=[...R.querySelectorAll('a[href^="#"]')].map(a=>a.getAttribute('href').slice(1));
              const broken=[...new Set(links.filter(id=>!document.getElementById(id)))];
              const ids=[...R.querySelectorAll('[id]')].map(e=>e.id);const dup=ids.length-new Set(ids).size;
              return {lang:R.lang,rows:R.querySelectorAll('#dm-units tbody tr').length,broken,dup,ovf:document.documentElement.scrollWidth>innerWidth+1,
                ks3:[...R.querySelectorAll('.std[id^="std-N-KS3"]')].map(e=>e.id),
                date:R.querySelector('#dm-src').innerText.match(/30[^\\n]{0,20}2026/)?.[0], upd:R.querySelector('[data-i=updated]').innerText, h1:R.querySelector('h1').innerText}}""")
            print(lang,name,r); pg.close()
    b.close()
