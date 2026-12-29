import os as _os;_DMCS=_os.environ.get("DMCS_ROOT","/home/claude/").rstrip("/")+"/"  # project folder (default: where it was first built)
import sys,glob;sys.path.insert(0,_DMCS+"y2/tests")
from widget import load
from playwright.sync_api import sync_playwright
def run(pg,box,prog):
    for k in prog:
        pg.click(f"{box} .row button[aria-label='{ {'F':'forwards','B':'backwards','L':'turn left','R':'turn right'}[k]}']")
    pg.click(f"{box} .btn.pri"); pg.wait_for_timeout(450*len(prog)+800)
    return pg.inner_text(f"{box} .fb")
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    pg,errs=load(b,glob.glob(_DMCS+"y2/out/2-*/02-*.html")[0])
    box=".act:nth-of-type(2)"
    print(run(pg,box,"FFRFF"))
    pg.click(f"{box} button:has-text('Clear')"); print(run(pg,box,"FFFFF"))
    pg.click(f"{box} button:has-text('Next challenge')"); print(pg.inner_text(f"{box} p")[:60]); print(run(pg,box,"RFFF"))
    # cards
    pg,errs2=load(b,glob.glob(_DMCS+"y2/out/2-*/03-*.html")[0]); box=".act:nth-of-type(2)"
    for k in ["forwards","forwards","forwards","turn right"]: pass
    btns=pg.query_selector_all(f"{box} .row .btn")
    print([x.inner_text() for x in btns][:8])
    # click F,F,R,F via card buttons (first card button is F)
    pg.query_selector_all(f"{box} .row .btn")[0].click(); pg.query_selector_all(f"{box} .row .btn")[0].click(); pg.query_selector_all(f"{box} .row .btn")[3].click(); pg.query_selector_all(f"{box} .row .btn")[0].click()
    pg.click(f"{box} .btn.pri"); pg.wait_for_timeout(2600); print("cards:",pg.inner_text(f"{box} .fb"))
    # debug lesson 7
    pg,errs3=load(b,glob.glob(_DMCS+"y2/out/2-*/07-*.html")[0]); box=".act"
    pg.query_selector_all(f"{box} .prog .pc")[1].click()   # L -> R
    pg.click(f"{box} .btn.pri"); pg.wait_for_timeout(2800); print("debug:",pg.inner_text(f"{box} .fb"))
    pg.screenshot(path=_DMCS+"y2/tests/bee.png",full_page=False)
    print(errs,errs2,errs3)
    b.close()
