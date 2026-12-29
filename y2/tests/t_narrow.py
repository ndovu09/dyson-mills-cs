import os as _os;_DMCS=_os.environ.get("DMCS_ROOT","/home/claude/").rstrip("/")+"/"  # project folder (default: where it was first built)
import glob,sys
sys.path.insert(0,_DMCS+"y2/tests")
from widget import load
from playwright.sync_api import sync_playwright
fs=[f for f in sorted(glob.glob(_DMCS+"y2/out/**/*.html",recursive=True)) if "/99-" not in f]
bad=0
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    for f in fs:
        pg,errs=load(b,f,380)
        ov=pg.evaluate("[...document.querySelectorAll('.y2-app *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).map(e=>e.className||e.tagName).slice(0,3)")
        cr=pg.query_selector(".credit") is not None
        if ov or errs or not cr: bad+=1;print(f.split("/")[-1],ov,errs,cr)
        pg.close()
    b.close()
print("pages",len(fs),"bad",bad)
