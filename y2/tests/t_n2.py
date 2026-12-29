import os as _os;_DMCS=_os.environ.get("DMCS_ROOT","/home/claude/").rstrip("/")+"/"  # project folder (default: where it was first built)
import glob,sys
sys.path.insert(0,_DMCS+"y2/tests")
from widget import load
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    for pat in ["04-yr2-term-3-1-4","02-yr2-term-2-1-2"]:
        f=glob.glob(_DMCS+"y2/out/**/"+pat+"*.html",recursive=True)[0]
        pg,errs=load(b,f,380)
        print(pat,pg.evaluate("""[...document.querySelectorAll('.y2-app *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).slice(0,2).map(e=>{let a=e,o=[];while(a&&a!==document.body){const s=getComputedStyle(a);o.push(a.tagName+'.'+(a.getAttribute('class')||'')+':'+s.overflowX);a=a.parentElement;}return o.slice(0,5).join(' < ')})"""))
        pg.close()
    b.close()
