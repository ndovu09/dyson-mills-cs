import os as _os;_DMCS=_os.environ.get("DMCS_ROOT","/home/claude/").rstrip("/")+"/"  # project folder (default: where it was first built)
import sys,glob
sys.path.insert(0,_DMCS+"y2/tests")
from widget import load
from playwright.sync_api import sync_playwright
O=sys.argv[1]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    f=glob.glob(O+"/**/*2-1-2-rock*.html",recursive=True)[0];pg,errs=load(b,f)
    a=pg.query_selector_all(".act")[0]
    a.query_selector("button:has-text('show icon')").click()
    a.query_selector("button:has-text('on shake')").click()
    a.query_selector("button:has-text('rock, paper')").click()
    a.query_selector("button:has-text('Start')").click();pg.wait_for_timeout(300)
    a.query_selector("button:has-text('Shake')").click();pg.wait_for_timeout(700)
    print("rps goals:",a.query_selector(".cans").inner_text().replace("\n"," | "),"| fb:",a.query_selector(".fb").inner_text(),"| leds on:",pg.evaluate("document.querySelectorAll('.act .mbscreen .led.on').length"),errs)
    pg.close()
    f=glob.glob(O+"/**/*2-2-4-quiz*.html",recursive=True)[0];pg,errs=load(b,f)
    pg.click(".act button:has-text('Bug hunt')")
    sels=pg.query_selector_all(".act table select")
    # correct mapping: t0->q1,q1:r1,w1,r1->q2,w1->q1,q2:r2,w2,r2->t,w2->q2
    want=["q1","r1","w1","q2","q1","r2","w2","t","q2"]
    for s,v in zip(sels,want): s.select_option(v)
    pg.click(".act button:has-text('Check')");print("kiosk:",pg.inner_text(".act .fb"),errs)
    pg.click(".act button:has-text('Play the quiz')");pg.click(".act .kbtn");pg.click(".act .kbtn >> nth=1");print("slide:",pg.inner_text(".act .kslide h4"))
    pg.close();b.close()
