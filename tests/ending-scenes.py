import os, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'tests' / 'out'; OUT.mkdir(exist_ok=True); os.chdir(OUT)
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
import sys
F={'grand':'befriended,ghostdone,watered,catdone,moonlit,shopdone,scarf','purple':'','heart':'befriended,ghostdone,catdone,moonlit','hat':'watered','shop':'shopdone','list':'banished,ghostdone,watered','enough':''}
with sync_playwright() as p:
    b=p.chromium.launch(); errs=[]; o=Image.new('RGB',(3*640,7*360))
    for r,(id,f) in enumerate(F.items()):
        g=b.new_page(viewport={'width':1100,'height':860}); g.on('pageerror',lambda e:errs.append(str(e))); g.goto((ROOT / 'index.html').as_uri())
        g.evaluate("s=>localStorage.setItem('witch-apprentice-demo-1',s)",'{"room":"kitchen","x":160,"coins":0,"flags":{"awake":1,"letter":1,"home":1%s},"items":[],"spells":{}}'%''.join(',"%s":1'%k for k in f.split(',') if k)); g.reload(); g.wait_for_timeout(250); g.click('#continue'); g.evaluate("id=>DEMO.ending(id)",id)
        for s in range(3):
            g.wait_for_timeout(1500); g.locator('#view').screenshot(path='r.png'); o.paste(Image.open('r.png').convert('RGB').resize((640,360),0),(s*640,r*360))
            if id=='grand' and s==2: g.screenshot(path='panel.png')
            if s<2: g.locator('#ebuttons button').first.click()
        g.close()
    o.save('scenes.png'); print(errs)
