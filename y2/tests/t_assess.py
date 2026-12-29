import os as _os;_DMCS=_os.environ.get("DMCS_ROOT","/home/claude/").rstrip("/")+"/"  # project folder (default: where it was first built)
import sys,glob
sys.path.insert(0,_DMCS+"y2/tests")
from widget import load
from playwright.sync_api import sync_playwright
f=glob.glob(_DMCS+"y2/out/6-*/*assessment.html")[0]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    for w in (1024,380):
        pg,errs=load(b,f,w)
        print("h1:",pg.inner_text(".y2-app h1"))
        print("before:",pg.inner_text(".y2-app section:nth-of-type(4)")[:120].replace("\n"," | "))
        for i in range(6):
            pg.click(".act .qopts button >> nth=0");pg.wait_for_timeout(50)
            nx=pg.query_selector(".act button.pri")
            if nx: nx.click()
        for i in range(4):
            pg.click(f".conf li:nth-child({i+1}) button >> nth={i%3}")
        txt=pg.inner_text(".result") if pg.query_selector(".result") else "NO RESULT"
        print(txt.replace("\n"," | ")[:400])
        print("credit:",pg.inner_text(".credit")[:200].replace("\n"," | "))
        print("overflow:",pg.evaluate("document.documentElement.scrollWidth>innerWidth+1"),"errs:",errs)
        if w==380: pg.screenshot(path="assess380.png",full_page=True)
        pg.close()
    b.close()
