"""python tests/recordings-browser.py /tmp/recordings-evidence [site base URL ending in /abdulrhman/]"""
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
import threading,tempfile,sys,os,json,zipfile,hashlib,re,time
from playwright.sync_api import sync_playwright,expect

site=Path(__file__).resolve().parents[1]
evidence=Path(sys.argv[1] if len(sys.argv)>1 else tempfile.mkdtemp()).resolve();evidence.mkdir(parents=True,exist_ok=True)
class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*a,**kw):super().__init__(*a,directory=str(site),**kw)
    def translate_path(self,path):return super().translate_path(path.removeprefix('/abdulrhman')) if path.startswith('/abdulrhman/') else str(site/'not-found')
    def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),Handler);threading.Thread(target=server.serve_forever,daemon=True).start()
base=sys.argv[2] if len(sys.argv)>2 else 'http://127.0.0.1:'+str(server.server_address[1])+'/abdulrhman/'
route=base+'raven/late-night/ink-recordings.html'
def poll(predicate,message,timeout=11):
    # The mounted site's player deliberately forbids string evaluation. Sample
    # the native media property or test hook directly from the browser driver.
    deadline=time.monotonic()+timeout
    while not predicate():
        if time.monotonic()>=deadline:raise AssertionError(message)
        time.sleep(.05)
def has_played(page,threshold):
    poll(lambda:page.locator('audio').evaluate('(audio,time)=>audio.currentTime>time',threshold),'Audio did not reach '+str(threshold)+'s')
def import_waiting(page):
    poll(lambda:page.evaluate("()=>typeof window.releaseReading==='function'"),'The pending file read did not start')
def run(browser,lang,width,deep=False,stress=False):
    mobile=width<500
    ctx=browser.new_context(viewport={'width':width,'height':844},locale=lang,has_touch=mobile,is_mobile=mobile,reduced_motion='reduce')
    page=ctx.new_page();page.set_default_timeout(11000)
    errors=[];audio_requests=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('request',lambda r:audio_requests.append(r.url) if '/recordings/' in r.url and '.mp3' in r.url else None)
    if stress:
        ctx.add_init_script("Storage.prototype.setItem=function(){throw new DOMException('Full','QuotaExceededError')}")
        page.route('**/*recordings-cover.webp',lambda r:r.abort());page.route('**/*.mp3',lambda r:r.abort())
    def activate(loc):
        if mobile:loc.tap()
        else:loc.press('Enter')
    def q(id):return page.locator('[data-rec="'+id+'"]')
    def click(id):activate(q(id))
    def details(id):
        if not q(id).is_visible():
            parent=q(id).locator('xpath=ancestor::details[1]')
            activate(parent.locator('summary'))
    if deep:
        # The game opens inside the player. Also exercise the resulting address in a new tab.
        page.goto(base+'raven/?lang='+lang)
        hall=page.frame_locator('#site-content')
        activate(hall.locator('#late-night-title a'))
        activate(hall.locator('[data-ink-program]'))
        activate(hall.locator('a[href*="ink-recordings.html"]').first)
        expect(hall.locator('[data-rec=current]')).to_have_attribute('data-recording','r01')
        assert page.url.split('?')[0]==route
        link=page.url
        page.close()
        page=ctx.new_page()
        page.set_default_timeout(11000)
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('request',lambda r:audio_requests.append(r.url) if '/recordings/' in r.url and '.mp3' in r.url else None)
        page.goto(link)
    else:page.goto(route+'?lang='+lang)
    expect(q('current')).to_have_attribute('data-recording','r01')
    expect(page.locator('html')).to_have_attribute('dir','rtl' if lang=='ar' else 'ltr')
    assert not audio_requests, audio_requests
    def search(term):q('query').fill(term);click('search')
    if stress:
        click('seek-0');expect(page.locator('.rec-format')).to_contain_text('تعذّر' if lang=='ar' else 'unavailable')
        search('canvas');click('open-r02');expect(q('current')).to_have_attribute('data-recording','r02')
        details('note');q('note').fill('<note>');expect(page.locator('.rec-status')).to_contain_text('لم يتأكد' if lang=='ar' else 'could not')
        with page.expect_download() as dx:click('json')
        journal=json.loads(Path(dx.value.path()).read_text());assert journal['data']['notes']=='<note>'
        click('zip');expect(q('file-status')).to_contain_text('تعذّر' if lang=='ar' else 'could not')
        q('file').set_input_files({'name':'bad.json','mimeType':'application/json','buffer':b'{'})
        expect(q('file-status')).to_contain_text('تعذّرت قراءة' if lang=='ar' else 'could not be read')
        assert page.evaluate('document.documentElement.scrollWidth-document.documentElement.clientWidth')<=1
        ctx.close();return {'width':width,'lang':lang,'deniedStorageImageAndAudio':True}
    if lang=='en' and width==1280:
        click('seek-1');has_played(page,1)
        assert audio_requests[-1].endswith('/r01.mp3')
    def find(word,clip):search(word);click('open-'+clip);expect(q('current')).to_have_attribute('data-recording',clip)
    find('القماش' if lang=='ar' else 'canvas','r02')
    if deep:
        q('query').fill('القماش');click('pin');search('مصباح')
        assert q('open-r02').is_visible() and not q('open-r05').count()
        click('unpin-0');expect(q('open-r05')).to_be_visible()
        click('seek-0');has_played(page,.15)
        details('note');q('note').fill('مذكرتي <tag> على جهازي')
        page.reload();expect(q('current')).to_have_attribute('data-recording','r02');details('note');expect(q('note')).to_have_value('مذكرتي <tag> على جهازي')
        for _ in range(2):
            activate(page.locator('[data-night-language]'));expect(q('current')).to_have_attribute('data-recording','r02')
        details('note');expect(q('note')).to_have_value('مذكرتي <tag> على جهازي')
    find('مصباح' if lang=='ar' else 'lantern','r05')
    q('cite-place').select_option('r01/0');q('cite-reason').select_option('r02/0');click('check')
    assert not q('outcome').inner_text().strip()
    q('cite-place').select_option('r05/0');click('check');expect(q('outcome')).to_contain_text('اكتمل' if lang=='ar' else 'complete')
    assert page.evaluate('document.documentElement.scrollWidth-document.documentElement.clientWidth')<=1
    if deep:
        q('current').scroll_into_view_if_needed();page.screenshot(path=evidence/'recordings-390-play.png')
        q('outcome').scroll_into_view_if_needed();page.screenshot(path=evidence/'recordings-390-ending.png')
        details('zip')
        for kind in ['json','zip']:
            with page.expect_download() as d:click(kind)
            d.value.save_as(evidence/('player.'+kind))
        stored=json.loads((evidence/'player.json').read_text())['data'];assert stored['closed'] and stored['notes']=='مذكرتي <tag> على جهازي'
        ids=['r01']+[step['id'] for step in stored['trail']]
        with zipfile.ZipFile(evidence/'player.zip') as z:
            assert z.testzip() is None and json.loads(z.read('session.json'))['data']==stored
            for id in ids:
                for suffix in ['','-ar']:
                    name='audio/'+id+suffix+'.mp3'
                    assert z.read(name)==(site/'raven/late-night/recordings'/name).read_bytes()
            assert 'سينما' in z.read('transcripts.txt').decode() or 'screening' in z.read('transcripts.txt').decode()
            assert len(z.namelist())==len(ids)*2+2
        click('piece');piece=page.locator('.night-notice a').first;expect(piece).to_be_visible()
        localPiece=page.evaluate("Object.keys(localStorage).filter(k=>k.includes('.piece.')).map(k=>JSON.parse(localStorage.getItem(k)).value).find(x=>x.activity==='ink-recordings')")
        assert localPiece['data']==stored
        page.goto(route+'?piece='+localPiece['id']+'&lang=en')
        expect(q('outcome')).to_contain_text('complete')
        details('note');q('note').fill('temporary edit')
        for kind in ['json','zip']:
            q('file').set_input_files(str(evidence/('player.'+kind)))
            expect(q('import-preview')).to_contain_text('opened recordings')
            click('apply');expect(q('outcome')).to_contain_text('complete')
            expect(q('note')).to_have_value('مذكرتي <tag> على جهازي')
        click('restart');click('confirm-restart');expect(q('current')).to_have_attribute('data-recording','r01')
        assert not q('outcome').inner_text().strip()
    assert not errors,errors
    ctx.close();return {'lang':lang,'width':width,'solved':True,'fromHomeAndFiles':deep}
def guard_cases(browser):
    ctx=browser.new_context(locale='en',viewport={'width':390,'height':844})
    ctx.add_init_script("""const raw=File.prototype.arrayBuffer;
      File.prototype.arrayBuffer=function(){
      if(this.name!=='slow.json')return raw.call(this);
      const that=this;return new Promise(resolve=>window.releaseReading=()=>{window.releaseReading=null;resolve(raw.call(that))});
      }""")
    page=ctx.new_page();page.goto(route+'?lang=en')
    rec=lambda key:page.locator('[data-rec="'+key+'"]')
    def journal():
        if not rec('note').is_visible():rec('file').locator('xpath=ancestor::details[1]/summary').click()
    journal();rec('note').fill('My existing draft')
    key='raven.late-night.v1.draft.ink-recordings'
    before=page.evaluate('(k)=>localStorage.getItem(k)',key)
    page.goto(route+'?lang=en&piece=missing-record')
    expect(rec('missing-piece')).to_be_visible();assert rec('query').count()==0
    assert page.evaluate('(k)=>localStorage.getItem(k)',key)==before
    rec('missing-piece').get_by_role('link').click();journal();expect(rec('note')).to_have_value('My existing draft')
    base_state=json.loads(before)['value']
    base_state['notes']='first selection'
    def selected(name,data):
        rec('file').set_input_files({'name':name,'mimeType':'application/json','buffer':json.dumps(
            {'format':'raven-harbour-recordings','version':1,'data':data}).encode()})
    selected('slow.json',base_state);import_waiting(page)
    selected('new.json',{**base_state,'notes':'newer file'})
    expect(rec('apply')).to_be_visible();page.evaluate('releaseReading()');rec('apply').click()
    expect(rec('note')).to_have_value('newer file')
    selected('slow.json',base_state);import_waiting(page)
    rec('note').fill('I edited while the file was opening');page.evaluate('releaseReading()')
    expect(rec('apply')).to_have_count(0);expect(rec('note')).to_have_value('I edited while the file was opening')
    selected('new.json',base_state);expect(rec('apply')).to_be_visible();rec('note').fill('New local draft')
    expect(rec('apply')).to_have_count(0)
    selected('slow.json',base_state);import_waiting(page)
    page.locator('[data-night-language]').click();page.evaluate('releaseReading()');expect(rec('apply')).to_have_count(0)
    # A cue change retains the semantic place between language-specific recordings and stays paused.
    clip=page.locator('.rec-player')
    rec('seek-1').click();has_played(page,1)
    for _ in range(10):
        page.locator('[data-night-language]').click();assert page.locator('audio').count()==1
        assert clip.evaluate('a=>a.paused')
    clip.evaluate('a=>a.play()');has_played(page,1)
    page.evaluate('(k)=>localStorage.setItem(k,"invalid-json")',key);page.reload()
    expect(page.locator('.night-notice')).to_be_visible();assert rec('query').is_editable()
    ctx.close()
    ctx=browser.new_context();page=ctx.new_page();page.route('**/recordings/clips.js',lambda r:r.abort())
    page.goto(route+'?lang=en');expect(page.get_by_role('button',name='Retry loading')).to_be_visible()
    expect(page.get_by_role('link',name='All experiences')).to_be_visible()
    ctx.close()
    return {'missingPiecePreservesOtherJournal':True,'staleImport':True,'editDuringImport':True,
        'tenLanguageSwitchesMaintainSinglePausedPlayer':True,'corruptDraft':True,'failedModuleRecovery':True}
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
        cases=[run(browser,'ar',390,deep=True),run(browser,'en',1280),run(browser,'ar',320,stress=True),
            run(browser,'en',320),run(browser,'ar',1280),run(browser,'en',390)]
        result={'browser':browser.version,'entry':route,'viewport':'Chromium mobile emulation / desktop; keyboard or touch','cases':cases,'edges':guard_cases(browser)}
        (evidence/'browser-report.json').write_text(json.dumps(result,indent=2,ensure_ascii=False)+'\n')
        print(json.dumps(result,ensure_ascii=False));browser.close()
finally:server.shutdown()
