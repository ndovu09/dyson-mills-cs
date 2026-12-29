import os as _os;_DMCS=_os.environ.get("DMCS_ROOT","/home/claude/").rstrip("/")+"/"  # project folder (default: where it was first built)
import sys,glob
sys.path.insert(0,_DMCS+"y2/tests")
from widget import load
from playwright.sync_api import sync_playwright
O=sys.argv[1]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    f=glob.glob(O+"/**/*3-1-4-user-input*.html",recursive=True)[0];pg,errs=load(b,f,400)
    pg.click(".act button.pri:has-text('Run')");pg.fill(".act input.tin","Sam");pg.press(".act input.tin","Enter");pg.fill(".act input.tin","11");pg.press(".act input.tin","Enter")
    print("before fix:",pg.inner_text(".act pre.pycon").replace("\n"," / "))
    ta=pg.query_selector(".act textarea");ta.fill(ta.input_value().replace('age = input(','age = int(input(').replace('old are you? ")','old are you? "))'))
    pg.click(".act button.pri:has-text('Run')");pg.fill(".act input.tin","Sam");pg.press(".act input.tin","Enter");pg.fill(".act input.tin","11");pg.press(".act input.tin","Enter")
    print("after fix:",pg.inner_text(".act pre.pycon").replace("\n"," / "),"| fb:",pg.inner_text(".act .fb"),errs)
    print("overflow:",pg.evaluate("document.documentElement.scrollWidth>innerWidth+1"))
    pg.query_selector(".act").screenshot(path="act_py.png");pg.close()
    f=glob.glob(O+"/**/*3-1-8-password*.html",recursive=True)[0];pg,errs=load(b,f)
    ta=pg.query_selector(".act textarea");ta.fill(ta.input_value().replace("range(4)","range(14)"))
    pg.click(".act button.pri:has-text('Run')");print("pw:",pg.inner_text(".act pre.pycon").replace("\n"," / "),"|",pg.inner_text(".act .cans").replace("\n"," | "),errs)
    b.close()
