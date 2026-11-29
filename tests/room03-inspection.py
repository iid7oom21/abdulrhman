"""Exercise Room 03 close-ups via the real entry, including asset failure.

python tests/room03-inspection.py [evidence-directory]
Requires Python Playwright, Chromium and Pillow. Evidence is optional.
"""
import hashlib
import io
import json
import os
import re
import sys
import tempfile
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from PIL import Image, ImageChops
from playwright.sync_api import expect, sync_playwright

site = Path(__file__).resolve().parents[1]
evidence = Path(sys.argv[1] if len(sys.argv)>1 else tempfile.mkdtemp()).resolve()
evidence.mkdir(parents=True, exist_ok=True)
assets = site / 'raven/late-night/room03'
class Static(SimpleHTTPRequestHandler):
    def translate_path(self,path):
        if not path.startswith('/abdulrhman/'):
            return str(site / 'not-found')
        return super().translate_path(path[len('/abdulrhman'):])
    def __init__(self,*args,**options):
        super().__init__(*args,directory=str(site),**options)
    def log_message(self,*a): pass

def pixels_different(left,right):
    a,b=(Image.open(io.BytesIO(v)).convert('RGB') for v in (left,right))
    assert a.size == b.size
    differences = ImageChops.difference(a,b).convert('L').histogram()
    return round(sum(differences[8:])/(a.width*a.height),3)

def visit(browser,base,language,width,fail=False):
    context=browser.new_context(locale=language,viewport={'width':width,'height':844},
        reduced_motion='reduce',is_mobile=width<500,has_touch=width<500)
    page=context.new_page()
    page.set_default_timeout(8000)
    requests=[]
    page.on('request',lambda req:requests.append(req.url))
    if fail:page.route('**/art/details.webp',lambda route:route.abort())
    page.goto(base+'?lang='+language)
    def click(id):
        button=page.locator('[data-r03="'+id+'"]')
        if width<500:button.tap()
        else:button.press('Enter')
    assert not any(url.endswith('/details.webp') for url in requests)
    click('training')
    click('inspect-tickets')
    frame=page.locator('.r03i-frame')
    if fail:
        expect(frame).to_have_attribute('data-failed','true')
        expect(frame.locator('p')).to_be_visible()
        assert page.locator('.r03-ticket').count()==4
        click('zoom');click('close')
        click('inspect-cabinet')
        expect(page.locator('#room03-code')).to_be_editable()
        context.close()
        return {'lang':language,'width':width,'failedAtlas':'written stubs and editable cabinet survived'}
    expect(frame.locator('img')).to_have_js_property('naturalWidth',1600)
    assert page.locator('.r03-ticket').count()==4
    frame.scroll_into_view_if_needed()
    frame.screenshot(path=evidence/('tickets-'+language+'.png'))
    page.screenshot(path=evidence/('phone-' + language + '.png' if width<500 else 'desktop-'+language+'.png'))
    original=frame.screenshot()
    click('zoom')
    altered=frame.screenshot()
    zoom_change=pixels_different(original,altered)
    assert zoom_change>.35
    click('rotate')
    rot_change=pixels_different(altered,frame.screenshot())
    assert rot_change>.35
    page_width=page.evaluate('document.documentElement.scrollWidth')
    assert page_width==width,(width,page_width)
    stubs=page.locator('.r03-ticket').evaluate_all(
        'els=>els.map(e=>[e.querySelector("time").textContent,e.lastElementChild.textContent.trim().slice(-1)])')
    answer=''.join(i[1] for i in sorted(stubs))
    click('close')
    cropped={}
    for subject in ['cabinet','drawer','wall','projector','panel','box','door']:
        click('inspect-'+subject)
        expect(frame).to_have_attribute('data-subject',subject)
        assert page.locator('[data-r03="rotate"]').count()==0
        expect(frame.locator('img')).to_have_js_property('naturalWidth',1600)
        cropped[subject]=hashlib.sha256(frame.screenshot()).hexdigest()
        click('close')
    assert len(set(cropped.values()))==7
    click('inspect-cabinet')
    page.locator('#room03-code').fill(answer)
    click('submit');click('take-drawer-key');click('close')
    click('inspect-drawer');click('use-drawer-key');click('take-manual');click('take-transparency');click('close')
    click('inventory')
    for item in ['drawer-key','transparency','manual']:
        thumb=page.locator('.r03i-thumb[data-item="'+item+'"]')
        expect(thumb).to_be_visible()
        assert thumb.evaluate('el=>el.parentElement.textContent.trim().length')>2
    click('inspect-item-transparency')
    sheet=page.locator('.r03i-mat')
    front=sheet.screenshot()
    flip=page.locator('[data-room-inspect="flip"]')
    flip.press('Enter')
    expect(sheet).to_have_attribute('data-reverse','true')
    reverse_change=pixels_different(front,sheet.screenshot())
    assert reverse_change>.018
    flip.press('Enter')
    click('rotate')
    expect(sheet.locator('.r03i-film')).to_have_attribute('data-quarter','1')
    assert sheet.locator('.r03i-hole').count()==4
    click('zoom')
    expect(sheet).to_have_attribute('data-close','true')
    click('close');click('close');click('inspect-wall');click('use-transparency')
    before=list(page.locator('[data-hole]').all_text_contents())
    click('rotate')
    expect(page.locator('.r03i-mat .r03i-film')).to_have_attribute('data-quarter','1')
    assert before!=page.locator('[data-hole]').all_text_contents()
    stored=page.evaluate('JSON.parse(localStorage.getItem("raven.late-night.v1.draft.ink-room03")).value.state.pose')
    flip.press('Enter')
    restored=page.evaluate('JSON.parse(localStorage.getItem("raven.late-night.v1.draft.ink-room03")).value.state.pose')
    assert stored==restored
    collected=['drawer-key','transparency','manual']
    if language=='en':
        inspector=page.locator('#room03-inspector')
        mark=inspector.locator('.r03-paper p').first.inner_text()
        column,row,angle=map(int,re.search(r'X\s*(\d+)\s*/\s*Y\s*(\d+)\s*·\s*(\d+)°',mark).groups())
        for _ in range(column-1):click('pose-x-plus')
        for _ in range(row-1):click('pose-y-plus')
        for _ in range((angle//90-stored['rotation'])%4):click('rotate')
        digits=page.locator('[data-hole]').evaluate_all(
            'els=>els.map(el=>[Number(el.dataset.hole),el.firstChild.textContent.trim()])')
        page.locator('#room03-code').fill(''.join(char for _,char in sorted(digits)))
        click('submit');click('take-projector-part');click('close')
        click('inspect-projector');click('use-projector-part');click('lower-screen');click('project')
        click('pause-film')
        transcript=inspector.locator('.r03-paper')
        target={int(x) for x in re.findall(r'\d+',transcript.locator('p').last.inner_text())}
        wiring=transcript.locator('li').all_text_contents()
        click('close');click('inspect-panel')
        active=set()
        for item in wiring:
            letter,reference=item.split('→')
            pair=[int(x) for x in re.findall(r'\d+',reference)]
            if (pair[0] in active)!=(pair[0] in target):
                click('switch-'+letter.strip());active.symmetric_difference_update(pair)
        click('test-panel');click('close');click('inspect-box')
        for _ in range(32):
            if page.locator('[data-r03="take-exit-key"]').is_visible():break
            tile=inspector.locator('[data-mosaic-tile]').evaluate_all(
                '''async els => (await import('./room03/rules.js')).nextTile(els.map(el=>Number(el.dataset.mosaicTile)))''')
            click('tile-'+str(tile))
        click('take-exit-key');click('close');click('inventory')
        collected.extend(['projector-part','exit-key'])
        for item in collected:
            thumb=page.locator('.r03i-thumb[data-item="'+item+'"]')
            expect(thumb).to_be_visible()
            assert thumb.evaluate('el=>el.parentElement.textContent.trim().length')>2
        page.locator('#room03-panel').scroll_into_view_if_needed()
        page.screenshot(path=evidence/'inventory-five-en.png')
    context.close()
    return {'lang':language,'width':width,'zoomPixelDelta':zoom_change,'quarterPixelDelta':rot_change,
        'reversePixelDelta':reverse_change,'separateCloseFrames':len(cropped)+1,'handheldAndMountedChecked':True,
        'inventoryWithNaturalText':collected}
server=ThreadingHTTPServer(('127.0.0.1',0),Static)
threading.Thread(target=server.serve_forever,daemon=True).start()
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
        base='http://127.0.0.1:'+str(server.server_address[1])+'/abdulrhman/raven/late-night/ink-room03.html'
        cases=[visit(browser,base,'ar',390),visit(browser,base,'en',1280),
            visit(browser,base,'ar',320,True)]
        report={'engine':'Chromium '+browser.version,'cases':cases,'scope':'local checkout, HTTP, mobile emulation or desktop',
            'atlasSHA256':hashlib.sha256((assets/'art/details.webp').read_bytes()).hexdigest()}
        browser.close()
    (evidence/'inspection-proof.json').write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n')
    print(json.dumps(report,ensure_ascii=False))
finally:
    server.shutdown()
