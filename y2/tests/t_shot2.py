import sys,glob
sys.path.insert(0,"/home/claude/y2/tests")
from widget import load
from playwright.sync_api import sync_playwright
f=glob.glob(sys.argv[1],recursive=True)[0]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    pg,errs=load(b,f,int(sys.argv[3]))
    pg.query_selector_all(".act")[int(sys.argv[4])].screenshot(path=sys.argv[2]);print(errs)
    b.close()
