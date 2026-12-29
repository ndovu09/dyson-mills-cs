import os as _os;_DMCS=_os.environ.get("DMCS_ROOT","/home/claude/").rstrip("/")+"/"  # project folder (default: where it was first built)
# Render each language and save a script-free snapshot of the map
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    for lang in ["en","fr","de","lb"]:
        pg=b.new_page(); pg.goto("file://"+_DMCS+"mapv5/out28/curriculum-map.html?lang="+lang)
        html=pg.evaluate("""()=>{const r=document.getElementById('dm-cmap').cloneNode(true);
          r.querySelectorAll('script,.langs,.controls').forEach(e=>e.remove());
          r.querySelector('#dm-units').removeAttribute('aria-live');
          return r.outerHTML}""")
        html='\n'.join(l for l in html.split('\n') if l.strip())
        open(f"{_DMCS}mapv5/out28/curriculum-map-static-{lang}.html","w",encoding="utf-8").write(f"<!-- Dyson-Mills CS curriculum map, {lang.upper()}, script-free version, 8 December 2026: paste all of this into a WordPress Custom HTML block -->\n"+html+"\n")
        pg.close()
    b.close()
