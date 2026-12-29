import os as _os;_DMCS=_os.environ.get("DMCS_ROOT","/home/claude/").rstrip("/")+"/"  # project folder (default: where it was first built)
import sys,glob
sys.path.insert(0,_DMCS+"y2/tests")
from widget import load
from playwright.sync_api import sync_playwright
O=sys.argv[1]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    f=glob.glob(O+"/**/*2-1-1-cells*.html",recursive=True)[0];pg,errs=load(b,f,400)
    def cell(k): pg.click(f".act td[aria-label='{k}']")
    for k,v in [("B2","5"),("B3","3"),("B4","2"),("B5","1"),("B6","=SUM(B2:B5)")]:
        cell(k);pg.fill(".act input.tin",v);pg.press(".act input.tin","Enter")
    print("B6:",pg.inner_text(".act td[aria-label='B6']"),"| fb:",pg.inner_text(".act .fb"),"| bars:",pg.evaluate("document.querySelectorAll('.act .shchart rect').length"),errs)
    cell("B3");pg.fill(".act input.tin","10");pg.press(".act input.tin","Enter");print("B6 after change:",pg.inner_text(".act td[aria-label='B6']"))
    cell("B2");pg.fill(".act input.tin","=alert(1)");pg.press(".act input.tin","Enter");print("inject:",pg.inner_text(".act td[aria-label='B2']"))
    print("overflow:",pg.evaluate("document.documentElement.scrollWidth>innerWidth+1"))
    pg.query_selector(".act").screenshot(path="act_sheet.png")
    pg.close()
    f=glob.glob(O+"/**/*3-2-4-magic*.html",recursive=True)[0];pg,errs=load(b,f)
    s=pg.query_selector_all(".act select");s[0].select_option("36");s[1].select_option("10");print("gear:",pg.inner_text(".act .fb"),errs)
    b.close()
