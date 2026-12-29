import os as _os;_DMCS=_os.environ.get("DMCS_ROOT","/home/claude/").rstrip("/")+"/"  # project folder (default: where it was first built)
import sys,glob,os,json,random
from playwright.sync_api import sync_playwright
files=sorted(glob.glob(os.environ.get("OUT",_DMCS+"y2/out")+"/**/*.html",recursive=True))
only=sys.argv[1] if len(sys.argv)>1 else ""
files=[f for f in files if only in f and "/99-" not in f]
shots=os.environ.get("SHOTS","")
res=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox","--autoplay-policy=no-user-gesture-required"])
    for f in files:
        raw=open(f,encoding="utf-8").read()
        mang=''.join(c if ord(c)<128 else '&#%d;'%ord(c) for c in raw).replace('&&','&#038;&#038;')
        for mode,html in [("wp",mang)]:
            for lang in ["en","lb"]:
                pg=b.new_page(viewport={"width":1024,"height":900})
                errs=[]
                pg.on("pageerror",lambda e: errs.append(str(e)))
                pg.on("console",lambda m: errs.append(m.text) if m.type=="error" else None)
                pg.add_init_script("try{localStorage.setItem('dm-cmap-lang','%s')}catch(e){}"%lang)
                pg.route("**/*",lambda r: r.fulfill(body='<!DOCTYPE html><html><head><meta charset="utf-8"></head><body>'+html+'</body></html>',content_type="text/html") if r.request.url.startswith("https://ndovu.org.uk/cs/test") else r.abort())
                pg.goto("https://ndovu.org.uk/cs/test/")
                pg.wait_for_timeout(300)
                info=pg.evaluate("""()=>{const a=document.querySelector('.y2-app');return {secs:a.querySelectorAll('section').length,acts:a.querySelectorAll('.act').length,h1:(a.querySelector('h1')||{}).textContent,lang:document.querySelector('.y2l').lang,ov:document.documentElement.scrollWidth>innerWidth+1}}""")
                # click through activity buttons
                clicks=0
                if lang=="en":
                    for rnd in range(3):
                        btns=pg.query_selector_all(".act button")
                        random.seed(rnd)
                        for bt in btns[:60]:
                            try:
                                if bt.is_visible() and bt.is_enabled():
                                    bt.click(timeout=500);clicks+=1
                            except Exception as e: pass
                    pg.wait_for_timeout(1500)
                if shots and lang=="en":
                    pg.screenshot(path=_DMCS+"y2/tests/"+os.path.basename(f).replace(".html",".png"),full_page=True)
                res.append((os.path.basename(f),mode,lang,info,clicks,errs[:3]))
                pg.close()
    b.close()
bad=0
for r in res:
    flag="" if (not r[5] and r[3]["secs"]>=1 and not r[3]["ov"]) else "  <<<"
    if flag: bad+=1
    print(r[0][:52],r[2],r[3]["secs"],r[3]["acts"],"ov" if r[3]["ov"] else "",r[4],r[5],flag)
print("problems:",bad)
