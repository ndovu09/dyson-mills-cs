import os as _os;_DMCS=_os.environ.get("DMCS_ROOT","/home/claude/").rstrip("/")+"/"  # project folder (default: where it was first built)
import sys,glob
sys.path.insert(0,_DMCS+"y2/tests")
from widget import load
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    # Y5 slide fixer
    f=glob.glob("/tmp/t5/**/*1-2-8-designing*.html",recursive=True)[0];pg,errs=load(b,f)
    a=pg.query_selector_all(".act")[0]
    print("slide start:",a.query_selector(".cans").inner_text().count("✓"),"of 7 ticked")
    sels=a.query_selector_all("select")
    sels[0].select_option("navy");sels[1].select_option("white");sels[2].select_option("28");sels[3].select_option("sans");sels[4].select_option("morph")
    cbs=a.query_selector_all(".slchk input")
    for i in [4,5,6]: cbs[i].uncheck()
    cbs[7].check();cbs[8].check()
    pg.wait_for_timeout(200)
    print("slide end:",a.query_selector(".cans").inner_text().count("✓"),"of 7 | fb:",a.query_selector(".fb").inner_text(),errs)
    a.screenshot(path=_DMCS+"y2/tests/act_slide.png");pg.close()
    # Y5 kiosk fix
    f=glob.glob("/tmp/t5/**/*1-2-11-making*.html",recursive=True)[0];pg,errs=load(b,f)
    a=pg.query_selector_all(".act")[0]
    a.query_selector(".btn:not(.kbtn) >> nth=1").click()
    sels=a.query_selector_all("table select")
    want=["q1","r1","w1","q2","q1","r2","w2","t","q2"]
    for s,v in zip(sels,want): s.select_option(v)
    a.query_selector("button.pri").click();print("kiosk:",a.query_selector(".fb").inner_text(),errs);pg.close()
    # Y6 sensors + if rule
    f=glob.glob("/tmp/t6/**/*1-2-8-decisions*.html",recursive=True)[0];pg,errs=load(b,f)
    a=pg.query_selector_all(".act")[1]
    a.query_selector("button:has-text('forever')").click()
    a.query_selector(".tpal .row:has-text('if') button").click()   # light < 50 -> yes
    sel=a.query_selector_all(".tpal .row:has-text('if') select");sel[0].select_option("temp");sel[1].select_option(">");sel[2].select_option("30")
    a.query_selector(".tpal .row:has-text('if') button").click()
    a.query_selector("button:has-text('Start (reset)')").click();pg.wait_for_timeout(1300)
    r=a.query_selector_all("input[type=range]")
    r[0].fill("35");r[1].fill("10");pg.wait_for_timeout(1300)
    on=pg.evaluate("document.querySelectorAll('.act .mbscreen .led.on').length")
    r[0].fill("20");r[1].fill("200");pg.wait_for_timeout(2300)
    print("if goals:",a.query_selector(".cans").inner_text().replace("\n"," | "),"| fb:",a.query_selector(".fb").inner_text(),"| leds on when triggered:",on,errs)
    a.screenshot(path=_DMCS+"y2/tests/act_mbif.png");pg.close()
    # Y6 logger
    f=glob.glob("/tmp/t6/**/*1-2-9-live*.html",recursive=True)[0];pg,errs=load(b,f)
    a=pg.query_selector_all(".act")[0]
    a.query_selector("button:has-text('forever')").click()
    a.query_selector(".tpal .row:has-text('log data') button").click()
    a.query_selector(".tpal .row:has-text('log data') select").select_option("light")
    a.query_selector(".tpal .row:has-text('log data') button").click()
    a.query_selector("button:has-text('Start (reset)')").click()
    for v in ["50","200","20","240","100","10"]:
        a.query_selector_all("input[type=range]")[1].fill(v);pg.wait_for_timeout(1050)
    print("log goals:",a.query_selector(".cans").inner_text().replace("\n"," | "),"| fb:",a.query_selector(".fb").inner_text(),errs)
    a.screenshot(path=_DMCS+"y2/tests/act_mblog.png");pg.close()
    # Y6 radio
    f=glob.glob("/tmp/t6/**/*1-2-10-radio*.html",recursive=True)[0];pg,errs=load(b,f)
    a=pg.query_selector_all(".act")[0]
    a.query_selector(".row button:has-text('on button A')").click()
    a.query_selector(".tpal .row:has-text('radio send') select").select_option("3");a.query_selector(".tpal .row:has-text('radio send') button").click()
    a.query_selector(".row button:has-text('on button B')").click()
    a.query_selector(".tpal .row:has-text('radio send') select").select_option("7");a.query_selector(".tpal .row:has-text('radio send') button").click()
    a.query_selector(".row button:has-text('radio received')").click()
    a.query_selector(".tpal button:has-text('show received')").click()
    a.query_selector("button:has-text('Start (reset)')").click()
    a.query_selector(".mbbtn:has-text('A')").click();pg.wait_for_timeout(900)
    on=pg.evaluate("document.querySelectorAll('.act .mbpart .led.on').length")
    a.query_selector(".mbbtn:has-text('B')").click();pg.wait_for_timeout(900)
    print("radio goals:",a.query_selector(".cans").inner_text().replace("\n"," | "),"| fb:",a.query_selector(".fb").inner_text(),"| partner leds:",on,errs)
    a.screenshot(path=_DMCS+"y2/tests/act_mbradio.png");pg.close()
    b.close()
