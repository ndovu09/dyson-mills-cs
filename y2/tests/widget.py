import sys
from playwright.sync_api import sync_playwright
def load(b,f,w=1024):
    html=open(f,encoding="utf-8").read()
    html=''.join(c if ord(c)<128 else '&#%d;'%ord(c) for c in html).replace('&&','&#038;&#038;')
    pg=b.new_page(viewport={"width":w,"height":900});errs=[]
    pg.on("pageerror",lambda e: errs.append(str(e)))
    pg.route("**/*",lambda r: r.fulfill(body='<!DOCTYPE html><html><head><meta charset="utf-8"></head><body>'+html+'</body></html>',content_type="text/html") if "ndovu.org.uk/cs/test" in r.request.url else r.abort())
    pg.goto("https://ndovu.org.uk/cs/test/");pg.wait_for_timeout(200);return pg,errs
