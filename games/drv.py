import os as _os;_DMCS=_os.environ.get("DMCS_ROOT","/home/claude/").rstrip("/")+"/"  # project folder (default: where it was first built)
from playwright.sync_api import sync_playwright
import sys
B=None;P=None
def page(gid,lang='en',w=1000):
    global B,P
    if B is None:
        P=sync_playwright().start();B=P.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    blk=open(_DMCS+'games/out/'+gid+'.html').read()
    html='<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="margin:0;font-family:Arial"><div style="padding:8px">'+blk+'</div></body></html>'
    pg=B.new_page(viewport={"width":w,"height":900})
    pg.route("**/*",lambda r: r.fulfill(body=html,content_type="text/html") if '/cs/gtest/' in r.request.url else r.abort())
    errs=[];pg.on("pageerror",lambda e: errs.append(str(e)));pg.errs=errs
    pg.goto("https://ndovu.org.uk/cs/gtest/?lang="+lang);pg.wait_for_timeout(150)
    return pg
def start(pg,code,role,rnd=1):
    pg.fill('.dmg input[type=text]',code)
    if rnd>1:
        pg.locator('.dmg .card').nth(1).locator('button').nth(rnd-1).click()
    pg.locator('.dmg .card').filter(has_text=pg.locator('.dmg .card').nth(2 if rnd and pg.locator('.dmg .card').count()>2 else 1).inner_text()[:5]).first
    btns=pg.locator('.dmg .card').last.locator('button')
    btns.nth(role).click()
    pg.locator('.dmg button.go').first.click();pg.wait_for_timeout(100)
def close():
    if B: B.close();P.stop()
