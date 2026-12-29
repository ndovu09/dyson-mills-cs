import os as _os;_DMCS=_os.environ.get("DMCS_ROOT","/home/claude/").rstrip("/")+"/"  # project folder (default: where it was first built)
import sys,glob
sys.path.insert(0,_DMCS+"y2/tests")
from widget import load
from playwright.sync_api import sync_playwright
fs=[f for f in sorted(glob.glob(sys.argv[1]+"/**/*.html",recursive=True)) if "/99-" not in f]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    bad=0
    for f in fs:
        pg,errs=load(b,f,380)
        ov=pg.evaluate("document.documentElement.scrollWidth>innerWidth+1")
        cr=pg.query_selector(".credit") is not None
        if errs or ov or not cr: bad+=1;print(f.split('/')[-1],errs,ov,cr)
        pg.close()
    print("380px pages",len(fs),"bad",bad);b.close()
