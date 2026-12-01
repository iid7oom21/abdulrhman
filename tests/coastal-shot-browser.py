"""Exercise the town sender on the Pages prefix. The extended journey into Studio has a separate cross-tree test."""
import argparse
from functools import partial
from hashlib import sha256
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
from threading import Thread
from urllib.parse import parse_qs, urlsplit
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('--base', help='Absolute URL ending in /raven/late-night/')
parser.add_argument('--output', type=Path, required=True)
args = parser.parse_args()
args.output.mkdir(exist_ok=True, parents=True)
server = None
if not args.base:
    class Source(SimpleHTTPRequestHandler):
        def translate_path(self, uri):
            clean = urlsplit(uri).path
            if not clean.startswith('/abdulrhman/'):
                return str(root / 'missing-route')
            return super().translate_path(clean[len('/abdulrhman'):])
        def log_message(self, *_):
            pass
        def end_headers(self):
            if urlsplit(self.path).path.endswith('.html'):
                self.send_header('Content-Security-Policy', "default-src 'self'; style-src 'self'; script-src 'self'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'none'")
            super().end_headers()
    server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Source,directory=root))
    Thread(target=server.serve_forever,daemon=True).start()
base = args.base or f'http://127.0.0.1:{server.server_port}/abdulrhman/raven/late-night/'
report = []
piece_prefix = 'raven.late-night.v1.piece.'
board_prefix = 'raven.studio.named-board.v1.'

def read_file(page, button):
    with page.expect_download() as started:
        button.click()
    raw=started.value.path().read_bytes()
    assert len(raw) <= 4 * 1024 * 1024
    return json.loads(raw)

def build(page, camera, name):
    page.locator('[data-alley-cell="6"]').click()
    page.locator('[data-alley=build]').click()
    page.locator('[data-alley-cell="9"]').click()
    page.locator('[data-alley-height="1"]').click()
    page.locator('[data-alley=build]').click()
    page.locator('[data-alley-camera="'+camera+'"]').click()
    page.locator('#alley-name').fill(name)

def studio_available(page, enabled):
    # Intercept the capability probe only. Successful handoffs below verify persisted
    # bytes and navigation; actual Studio import/playback is covered on the built Studio.
    def reply(route):
        capability = '<meta name="raven-coastal-shot" content="1">' if enabled else ''
        route.fulfill(status=200,content_type='text/html',body='<html><head>'+capability+'</head><body></body></html>')
    page.route('**/studio/index.html', reply)

with sync_playwright() as driver:
    browser=driver.chromium.launch(executable_path='/usr/bin/chromium')
    for width,lang,camera in [(320,'ar','square'),(390,'en','roof'),(1280,'en','quay')]:
        context=browser.new_context(viewport={'width':width,'height':850},has_touch=width<500,reduced_motion='reduce',accept_downloads=True)
        page=context.new_page();errors=[]
        page.on('pageerror',lambda err:errors.append(str(err)))
        page.goto(base+'ink-alley.html?lang='+lang)
        build(page,camera,'Pier houses')
        page.locator('[data-alley=save]').click()
        piece_id=page.evaluate('(prefix)=>Object.keys(localStorage).find(k=>k.startsWith(prefix)).slice(prefix.length)',piece_prefix)
        original=page.evaluate('(key)=>localStorage.getItem(key)',piece_prefix+piece_id)
        page.evaluate('(prefix)=>localStorage.setItem(prefix+"prior", "unmodified board")',board_prefix)
        studio_available(page,False)
        page.locator('[data-alley=studio]').click()
        expect(page.locator('[data-town-shot=preview]')).to_be_visible()
        expect(page.locator('#night-board-new [role=status]')).to_contain_text('يدعم' if lang=='ar' else 'unavailable')
        submit=page.locator('#night-board-new [type=submit]')
        expect(submit).to_be_disabled()
        assert parse_qs(urlsplit(page.url).query)['piece']==[piece_id]
        await_bytes=page.locator('[data-town-shot=preview]').evaluate('(img)=>img.decode().then(()=>[img.naturalWidth,img.naturalHeight])')
        assert await_bytes==[640,360]
        page.locator('#board-name').fill('My new coastal shot')
        if width==320: page.locator('#night-board-new').screenshot(path=args.output/'transfer-controls-ar320.png')
        file=read_file(page,page.locator('[data-town-shot=download]'))
        assert file['format']=='raven-coastal-board' and file['version']==1
        board=file['board'];shot=board['scenes'][0];town=shot['town']
        assert board['source']=={'kind':'alley','piece':piece_id}
        assert town['camera']==camera and [(b['cell'],b['height']) for b in town['buildings']]==[(6,2),(9,1)]
        assert board['name']=='My new coastal shot'
        assert page.evaluate('(prefix)=>Object.keys(localStorage).filter(k=>k.startsWith(prefix)).length',board_prefix)==1
        if width==390:
            (args.output/'player-scene.json').write_text(json.dumps(file,ensure_ascii=False))
            page.locator('[data-town-shot=preview]').screenshot(path=args.output/'framed-rooftop-en390.png')
        page.unroute('**/studio/index.html');studio_available(page,True)
        page.get_by_role('button',name='تحقّق من الاستوديو مجددًا' if lang=='ar' else 'Check Studio again').click()
        expect(submit).to_be_enabled()
        page.evaluate('''()=>{const set=Storage.prototype.setItem;Storage.prototype.setItem=function(key,value){
          if(key.startsWith('raven.studio.named-board.v1.'))throw new DOMException('full','QuotaExceededError');return set.call(this,key,value);};
          window.restoreWrite=()=>{Storage.prototype.setItem=set};}''')
        submit.click()
        expect(page.locator('#night-board-new [role=status]')).to_contain_text('لم يتأكد' if lang=='ar' else 'could not be confirmed')
        expect(page.locator('#board-name')).to_have_value('My new coastal shot')
        page.evaluate('window.restoreWrite()')
        # Updating the language must retain the chosen source, the proposed name and preview.
        page.locator('[data-night-language]').click()
        expect(page.locator('#board-name')).to_have_value('My new coastal shot')
        expect(submit).to_be_enabled()
        peer=context.new_page();studio_available(peer,True);peer.goto(page.url)
        peer_submit=peer.locator('#night-board-new [type=submit]');expect(peer_submit).to_be_enabled()
        submit.click();page.wait_for_url('**/studio/?**')
        peer_submit.click();peer.wait_for_url('**/studio/?**')
        id1=parse_qs(urlsplit(page.url).query)['nightBoard'][0]
        id2=parse_qs(urlsplit(peer.url).query)['nightBoard'][0];assert id1!=id2
        raw=page.evaluate('(key)=>localStorage.getItem(key)',board_prefix+id1)
        created=json.loads(raw)
        assert created['scenes'][0]['town']==town and created['scenes'][0]['thumbnail']==shot['thumbnail']
        assert page.evaluate('(key)=>localStorage.getItem(key)',piece_prefix+piece_id)==original
        assert page.evaluate('(key)=>localStorage.getItem(key)',board_prefix+'prior')=='unmodified board'
        assert not errors, errors
        report.append(dict(width=width,language=lang,camera=camera,capabilityGated=True,fileBytes=len(json.dumps(file)),imageSHA256=sha256(shot['thumbnail'].encode()).hexdigest(),isolatedIDs=True,oldPiecePreserved=True,missingStudio=True,quota=True))
        context.close()

    context=browser.new_context();page=context.new_page()
    page.add_init_script("""Storage.prototype.setItem=function(){throw new DOMException('full','QuotaExceededError')}""")
    page.goto(base+'ink-alley.html?lang=en');build(page,'square','Test on paper')
    page.locator('[data-alley=studio]').click()
    expect(page.locator('[data-alley=scene-file]')).to_be_focused()
    portable=read_file(page,page.locator('[data-alley=scene-file]'))['board']
    assert portable['source']=={'kind':'alley','piece':None}
    assert portable['name']=='Test on paper' and portable['scenes'][0]['town']['camera']=='square'
    report.append({'editorStorageDenied':True,'exportedWithoutPhantomSource':True})
    context.close()

    context=browser.new_context();page=context.new_page()
    page.goto(base+'ink-alley.html?lang=en');build(page,'quay','Workshop record')
    page.locator('[data-alley=save]').click()
    key=page.evaluate('(p)=>Object.keys(localStorage).find(k=>k.startsWith(p))',piece_prefix)
    raw=page.evaluate('(k)=>localStorage.getItem(k)',key)
    piece_id=key[len(piece_prefix):]
    source=base+'idea-to-studio.html?lang=en&piece='+piece_id
    def expect_unavailable():
        expect(page.get_by_text('This plan could not be framed.',exact=False)).to_be_visible()
        expect(page.get_by_role('link',name='Open my notebook')).to_be_visible()
        assert parse_qs(urlsplit(page.get_by_role('link',name='Open the alley',exact=True).get_attribute('href')).query)['piece']==[piece_id]
        assert not page.locator('#night-board-new').count()
        assert page.evaluate('(p)=>Object.keys(localStorage).filter(k=>k.startsWith(p)).length',board_prefix)==0
    page.route('**/ink/alley-shot.js',lambda route:route.abort())
    page.goto(source);expect_unavailable()
    assert page.evaluate('(k)=>localStorage.getItem(k)',key)==raw
    page.unroute('**/ink/alley-shot.js')
    record=json.loads(raw);record['value']['data']['cells']=[1]
    damaged=json.dumps(record)
    page.evaluate('([key,value])=>localStorage.setItem(key,value)',[key,damaged])
    page.reload();expect_unavailable()
    page.get_by_role('link',name='Open my notebook').click()
    copied=read_file(page,page.get_by_role('button',name='Download JSON',exact=True).first)
    assert copied['data']['cells']==[1]
    assert page.evaluate('(k)=>localStorage.getItem(k)',key)==damaged
    report.append({'blockedSenderModuleRecovered':True,'malformedPlanOfferedOriginalFile':True})
    context.close();browser.close()
if server:server.shutdown()
(args.output/'producer-browser.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
print(f'{len(report)} sender journeys passed')
