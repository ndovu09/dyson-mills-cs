import os as _os;_DMCS=_os.environ.get("DMCS_ROOT","/home/claude/").rstrip("/")+"/"  # project folder (default: where it was first built)
import sys;sys.path.insert(0,_DMCS+"y2/tests")
from widget import load
from playwright.sync_api import sync_playwright
import glob
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    f=glob.glob(_DMCS+"y2/out/1-*/05-*.html")[0]
    pg,errs=load(b,f)
    pg.fill(".act input[type=text]","Mia"); pg.click("text=Add text")
    for i in range(4): pg.click(".act button:has-text('Bigger')")
    for i in range(8): pg.click(".act button:has-text('Smaller')")
    pg.click(".act button:has-text('Font')")
    sw=pg.query_selector_all(".act .sw"); sw[1].click(); pg.query_selector_all(".act .sw")[3].click()
    print(pg.inner_text(".act .chk"), pg.inner_text(".act .fb"), errs)
    f=glob.glob(_DMCS+"y2/out/1-*/07-*.html")[0]
    pg,errs=load(b,f); pg.query_selector_all(".act .sw")[3].click(); print(pg.inner_text(".act .fb"),errs)
    pg.screenshot(path=_DMCS+"y2/tests/bg.png")
    b.close()
