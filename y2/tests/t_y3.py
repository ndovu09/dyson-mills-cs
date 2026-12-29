import os as _os;_DMCS=_os.environ.get("DMCS_ROOT","/home/claude/").rstrip("/")+"/"  # project folder (default: where it was first built)
import sys,glob
sys.path.insert(0,_DMCS+"y2/tests")
from widget import load
from playwright.sync_api import sync_playwright
OUT=sys.argv[1]
fs=[f for f in sorted(glob.glob(OUT+"/**/*.html",recursive=True)) if "/99-" not in f]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    # turtle test on 1.1.6
    f=[x for x in fs if "1-1-6" in x][0]
    pg,errs=load(b,f)
    def click(txt): pg.click(f".act button:has-text('{txt}')")
    click("repeat");pg.click(".act .tblk.rep button:has-text('add inside')") if False else None
    # repeat is open after adding; add move and turn inside
    click("move");click("turn right")
    pg.click(".act button.pri:has-text('Run')");pg.wait_for_timeout(2500)
    print("fb:",pg.inner_text(".act .fb"),"| code blocks:",pg.inner_text(".act .tprog")[:120].replace("\n"," / "),"errs",errs)
    pg.close()
    # password
    f=[x for x in fs if "1-1-1" in x][0];pg,errs=load(b,f)
    pg.fill(".act input.tin","Cloud!Pencil7Tiger");print("pw:",pg.inner_text(".act p.big"),errs);pg.close()
    for w in (1024,380):
        bad=0
        for f in fs:
            pg,errs=load(b,f,w)
            ov=pg.evaluate("document.documentElement.scrollWidth>innerWidth+1")
            secs=pg.evaluate("document.querySelectorAll('.y2-app section').length")
            if errs or ov or secs<1: bad+=1;print(w,f.split('/')[-1],errs,ov,secs)
            pg.close()
        print(w,"pages",len(fs),"bad",bad)
    b.close()
