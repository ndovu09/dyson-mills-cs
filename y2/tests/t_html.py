import os as _os;_DMCS=_os.environ.get("DMCS_ROOT","/home/claude/").rstrip("/")+"/"  # project folder (default: where it was first built)
import sys,glob
sys.path.insert(0,_DMCS+"y2/tests")
from widget import load
from playwright.sync_api import sync_playwright
O=sys.argv[1]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    f=glob.glob(O+"/**/*2-2-6-testing*.html",recursive=True)[0];pg,errs=load(b,f,400)
    ta=pg.query_selector(".act textarea")
    v=ta.input_value()
    v=v.replace("<h1>Rainforests\n","<h1>Rainforests</h1>\n").replace('<img src="toucan.jpg">','<img src="toucan.jpg" alt="A toucan">').replace('wwf.org.uk>WWF','wwf.org.uk">WWF')
    ta.fill(v);pg.wait_for_timeout(800)
    print("goals:",pg.inner_text(".act .cans").replace("\n"," | "),"| fb:",pg.inner_text(".act .fb"),errs)
    fr=pg.frame_locator(".act iframe.hprev");print("preview h1:",fr.locator("h1").inner_text())
    print("overflow:",pg.evaluate("document.documentElement.scrollWidth>innerWidth+1"))
    pg.query_selector(".act").screenshot(path="act_html.png");pg.close()
    f=glob.glob(O+"/**/*2-2-3-style*.html",recursive=True)[0];pg,errs=load(b,f)
    ta=pg.query_selector(".act textarea");ta.fill(ta.input_value().replace("<!-- link your style sheet here -->",'<link rel="stylesheet" href="style.css">'))
    pg.click(".act button:has-text('style.css')");ta.fill("body{background:#ffe}\nh1{color:red}");pg.wait_for_timeout(700)
    print("css goals:",pg.inner_text(".act .fb"),"| h1 colour:",pg.frame_locator(".act iframe.hprev").locator("h1").evaluate("e=>getComputedStyle(e).color"),errs)
    b.close()
