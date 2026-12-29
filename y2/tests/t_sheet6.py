import os as _os;_DMCS=_os.environ.get("DMCS_ROOT","/home/claude/").rstrip("/")+"/"  # project folder (default: where it was first built)
import sys,glob
sys.path.insert(0,_DMCS+"y2/tests")
from widget import load
from playwright.sync_api import sync_playwright
O=sys.argv[1]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    f=glob.glob(O+"/**/*2-1-3-formulas*.html",recursive=True)[0];pg,errs=load(b,f)
    for k,v in [("D6","=SUM(D2:D5)"),("B6","=SUM(B2:B5)"),("E2","=D2*0.1")]:
        pg.click(f".act td[aria-label='{k}']");pg.fill(".act input.tin",v);pg.press(".act input.tin","Enter")
    print("sheet6:",pg.inner_text(".act .fb"),pg.inner_text(".act td[aria-label='E2']"),errs)
    pg.close()
    f=glob.glob(O+"/**/*2-1-5-classifying*.html",recursive=True)[0];pg,errs=load(b,f)
    s=pg.query_selector_all(".act")[1]
    for k,v in [("B6","=AVERAGE(B2:B5)"),("C6","=AVERAGE(C2:C5)")]:
        s.query_selector(f"td[aria-label='{k}']").click();s.query_selector("input.tin").fill(v);s.query_selector("input.tin").press("Enter")
    print("avg:",s.query_selector(".fb").inner_text(),errs);b.close()
