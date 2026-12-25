import os, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'tests' / 'out'; OUT.mkdir(exist_ok=True); os.chdir(OUT)
from playwright.sync_api import sync_playwright
import sys
start='door stairs letter cup shop stool kitchen tin<Step library emberbook lectern moss kitchen stove<Ember'.split()
tea=['+Tin+Teacup','stove<leaves']
moon=lambda g:['shrine','ilva','m1','m1','m2','m2','m3','m3|'+g,'town']
grand=start+tea+['up','bedroom','under','ladder','lantern<Ember','ghost','ghost<Hot tea','hatch','door','stairs','dresser']+['library','moss<Brass','kitchen','garden','can','house','up','bath','tub<Watering','landing','witchdoor','duskbook','jar','landing','stairs']+tea+['garden','beds<Full','gate','notices','market','dob<Hot tea','wenna|Buy','fen','oriel','thessa|Of','nettie','crates','town','shrine','ilva<Soft','town','forest','hollow','cat<Step','glade','petal<Dusk','petal','forest','town','hobbin','hobbin','hobbin<Grey cat','town']+moon('A scroll')+['garden','house','library','shelves','kitchen','garden','gate','forest','hollow<Know','town','market','bram|Buy','crates<Honey','fen<Brass','oriel<Owl','thessa','town','garden','house','shop','front|Turn','baker','baker','potions#Goodnight','baker<Goodnight','potions#Lion','baker<Lion','singer','potions#','counter','cauldron<Ember','cauldron#low:honey,mint,stir,honey','singer<Frog','pim','potions#Last','pim<Last','cauldron#low:salt,thyme,petal,stir','kitchen','table|Yes']
purple=start[:-1]+tea[:1]+['garden','gate']+moon('A small')+['forest','cat<Step','glade','petal<Moon lamp','petal','forest','town','hobbin','hobbin<Grey cat','town','market','dob|Buy','town','garden','house','up','witchdoor','jar','landing','stairs','garden','gate','market','wenna<Coins','town','garden','house','shop','cauldron<Ember','cauldron#low:petal,salt,thyme,hum','kitchen','table|Yes']
errs=[]
def play(b,w,h,steps,tag,shots=()):
    c=b.new_context(viewport={'width':w,'height':h}); g=c.new_page(); g.on('pageerror',lambda e:errs.append(str(e)))
    g.goto((ROOT / 'index.html').as_uri()); g.wait_for_timeout(300); g.click('#start'); g.wait_for_timeout(100)
    def settle(picks):
        for _ in range(900):
            if g.locator('#ending').is_visible():
                b=g.locator('#ebuttons button',has_text='Next')
                if b.count(): b.click(); g.wait_for_timeout(60); continue
                return 'end'
            if g.locator('#modal').is_visible():
                f=g.locator('#mfoot button'); n=[x.strip() for x in f.all_inner_texts()]
                if 'Keep exploring' in n: return 'end'
                if n[0]=='Close': f.first.click(); continue
                assert picks,(n,'unexpected choice'); want=picks.pop(0); g.locator('#mfoot button',has_text=want).first.click(); continue
            if g.locator('#bubble').is_visible():
                q=g.evaluate("(()=>{const b=document.getElementById('bubble').getBoundingClientRect(),v=document.getElementById('view').getBoundingClientRect();return b.left<v.left-1||b.right>v.right+1||b.top<v.top-1||b.bottom>v.bottom+1})()")
                if q: errs.append('bubble outside at '+tag+': '+g.locator('#words').inner_text())
                g.locator('#words').click(); continue
            if not g.evaluate('DEMO.busy'): return
            g.wait_for_timeout(40)
        raise Exception('stuck')
    settle([])
    g.evaluate("window.LOG=[];setInterval(()=>{const G=DEMO.game,n=(STORY.rooms.shop.npcs.find(n=>G.is(n.if))||{}).art||'nobody';if(G.s.room==='shop'&&G.is('shopopen')&&(!LOG.length||LOG.at(-1)[0]!==n))LOG.push([n,Math.round(performance.now())])},30)")
    for n,s in enumerate(steps):
        s,hash_,zoom=s.partition('#')
        head,*picks=s.split('|')
        if head[0]=='+':
            for x in head[1:].split('+'): g.locator('.slot',has_text=x).first.click()
            settle([]); continue
        id,_,item=head.partition('<')
        for _ in range(12):
            q=g.evaluate("id=>{const s=DEMO.game.spots().find(s=>s.id===id);return s&&[s.x+s.w/2-DEMO.cam,s.y+s.h/2]}",id); assert q,(s,'missing spot in',g.evaluate('DEMO.game.s.room'))
            bx=g.locator('#view').bounding_box(); pt=lambda x,y:(bx['x']+x*bx['width']/320,bx['y']+y*bx['height']/180)
            if 4<q[0]<316: break
            g.mouse.click(*pt(314 if q[0]>300 else 6,172)); g.wait_for_timeout(60); settle([])
        if item:
            g.locator('.slot',has_text=item).first.click()
            if g.locator('#modal').is_visible(): g.locator('#mfoot button',has_text='Give').click()
        g.mouse.click(*pt(*q)); g.wait_for_timeout(50); e=None if hash_ else settle(picks)
        if hash_:
            g.wait_for_selector('#zoom:not([hidden])',timeout=8000); g.wait_for_timeout(350)
            btn=lambda n:g.locator('#zbuttons button',has_text=n).first.click()
            def tap(id):
                q=g.evaluate("id=>{const s=Zoom.spots().find(s=>s.id===id);return [s.x+s.w/2,s.y+s.h/2]}",id); r=g.locator('#zview').bounding_box(); g.mouse.click(r['x']+q[0]*r['width']/200,r['y']+q[1]*r['height']/120)
            if ':' in zoom:
                for i in zoom.split(':')[1].split(','):
                    if i=='stir': btn('Stir')
                    elif i=='hum': btn('Hum')
                    else: tap(i); tap(i)
                btn('Bottle it'); g.wait_for_timeout(60); print('   brewed:',g.locator('#ztext').inner_text()[:60])
            elif zoom:
                id={'Goodnight':'goodnight','Lion':'lion','Last':'echo'}[zoom]; tap(id); btn('Take it')
            else: tap('frog'); print('   shelf:',g.locator('#ztext').inner_text()[:110])
            btn('Step back'); e=settle(picks)
        if picks: print('UNUSED',s,picks,g.evaluate('JSON.stringify(DEMO.game.s)'),g.evaluate('DEMO.x'),q)
        if id in shots: g.wait_for_timeout(450); g.screenshot(path=f'{tag}-{id}.png')
        if id=='pim' and item: print('   customers:',g.evaluate('LOG.map((l,i)=>l[0]+(LOG[i+1]?" "+((LOG[i+1][1]-l[1])/1000).toFixed(1)+"s":"")).join(", ")'))
        if e: print(tag,g.locator('#etitle').inner_text(),'|',g.locator('#ecount').inner_text(),'| width',g.evaluate('document.documentElement.scrollWidth')); g.wait_for_timeout(900); g.screenshot(path=f'{tag}-end.png'); g.locator('#ebuttons button',has_text='Keep').click(); g.wait_for_timeout(200); assert g.locator('#bags').is_visible() and not g.evaluate('DEMO.busy')
    if not e: errs.append(tag+' reached no ending')
    c.close()
with sync_playwright() as p:
    b=p.chromium.launch()

    play(b,1100,860,grand,'grand')
    play(b,390,800,purple,'purple',('market','wenna'))
    print('errors',errs)
