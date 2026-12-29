import os as _os;_DMCS=_os.environ.get("DMCS_ROOT","/home/claude/").rstrip("/")+"/"  # project folder (default: where it was first built)
import sys,glob
sys.path.insert(0,_DMCS+"y2/tests")
from widget import load
from playwright.sync_api import sync_playwright
O=sys.argv[1]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    f=glob.glob(O+"/**/*2-2-8-testing*.html",recursive=True)[0];pg,errs=load(b,f)
    ta=pg.query_selector(".act textarea");v=ta.input_value()
    v=v.replace('styles.css','style.css').replace('planets.html>','planets.html">').replace('</h2>','</h1>').replace('<img src="moon.jpg">','<img src="moon.jpg" alt="The Moon">')
    ta.fill(v);pg.click(".act button:has-text('style.css')");ta.fill("h1 {\n  color: navy;\n  font-size: 40px;\n}\n");pg.wait_for_timeout(700)
    print("debug6:",pg.inner_text(".act .fb"),errs)
    pg.close()
    f=glob.glob(O+"/**/*2-2-6-navigation*.html",recursive=True)[0];pg,errs=load(b,f)
    ta=pg.query_selector(".act textarea");v=ta.input_value().replace("<!-- add your navigation bar here -->",'<nav><ul><li><a href="index.html">Home</a></li><li><a href="food.html">Food</a></li><li><a href="ships.html">Ships</a></li></ul></nav>')
    ta.fill(v);pg.click(".act button:has-text('style.css')");ta.fill("nav li { display: inline; margin: 6px; }");pg.wait_for_timeout(700)
    print("nav:",pg.inner_text(".act .fb"),errs);b.close()
