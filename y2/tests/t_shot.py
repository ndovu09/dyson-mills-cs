import os as _os;_DMCS=_os.environ.get("DMCS_ROOT","/home/claude/").rstrip("/")+"/"  # project folder (default: where it was first built)
import sys,glob
sys.path.insert(0,_DMCS+"y2/tests")
from widget import load
from playwright.sync_api import sync_playwright
f=glob.glob(sys.argv[1],recursive=True)[0]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    pg,errs=load(b,f,int(sys.argv[3]))
    for c in sys.argv[4:]:
        pg.click(c);pg.wait_for_timeout(200)
    pg.wait_for_timeout(2500)
    el=pg.query_selector(".act") if "act" in sys.argv[2] else None
    (el or pg).screenshot(path=sys.argv[2]) if el else pg.screenshot(path=sys.argv[2],full_page=True)
    b.close()
