"""python tests/report-last-call-browser.py http://127.0.0.1:8080/abdulrhman/raven/after-show/ [evidence_directory]"""
import json
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

base=sys.argv[1].rstrip('/')+'/'
evidence=Path(sys.argv[2]) if len(sys.argv)>2 else None
if evidence: evidence.mkdir(parents=True, exist_ok=True)
rows=[]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    for width,lang in [(390,'ar'),(320,'en'),(1280,'ar'),(390,'en')]:
        ctx=browser.new_context(viewport={'width':width,'height':844},has_touch=width<500,
                                is_mobile=width<500,reduced_motion='reduce',accept_downloads=True)
        ctx.add_init_script("""if(window.AudioContext){const Original=window.AudioContext;window.callContexts=[];window.AudioContext=class extends Original{constructor(...args){super(...args);window.callContexts.push(this)}}}""")
        page=ctx.new_page()
        audio_requests=[]
        page.on('request',lambda req: audio_requests.append(req.url) if '/last-call-' in req.url and '.mp3' in req.url else None)
        page.goto(base+'?lang='+lang+'#night-files',wait_until='domcontentloaded')
        frame=page.frame_locator('#site-content')
        frame.locator('[data-as-route=last-call]').first.click()
        game=frame.locator('[data-call-game]');expect(game).to_be_visible()
        control=lambda key:frame.locator('[data-call="'+key+'"]')
        assert control('send').is_disabled()
        control('read').click()
        last=frame.locator('[data-call-transcript] li span').last
        secret='مرساة' if lang=='ar' else 'anchor'
        expect(last).not_to_contain_text(secret)
        control('dial').focus()
        control('dial').press('Home')
        for n in range(4):control('dial').press('ArrowUp')
        expect(control('dial')).to_have_value('4')
        control('filter').check()
        expect(last).to_contain_text(secret)
        for key,val in [('place','window'),('time','bell'),('word','lamp')]:control(key).select_option(val)
        control('send').click();result=frame.locator('[data-call-result]')
        expect(result).to_have_attribute('data-solved','false');expect(result).to_be_focused()
        control('word').select_option('anchor');control('send').click()
        expect(result).to_have_attribute('data-solved','true')
        assert not audio_requests,'visual examination must not fetch the recording'
        assert frame.locator('html').evaluate('e=>e.scrollWidth<=e.clientWidth')
        if evidence and width==390:
            control('filter').scroll_into_view_if_needed()
            page.screenshot(path=str(evidence/f'last-call-{lang}-390-receiver.png'))
            result.scroll_into_view_if_needed()
            page.screenshot(path=str(evidence/f'last-call-{lang}-390-result.png'))
        page.reload(wait_until='domcontentloaded')
        expect(result).to_have_attribute('data-solved','true')
        page.evaluate('() => { const set=window.RavenSite.setMediaActive; window.callDuck=[]; window.RavenSite.setMediaActive=function(child,doc,value){ if(child===document.querySelector("#site-content").contentWindow && child.document===doc)window.callDuck.push(value); return set.call(this,child,doc,value); }; }')
        control('listen').click()
        expect(game).to_have_attribute('data-call-playback','sound',timeout=12000)
        assert True in page.evaluate('window.callDuck')
        assert any('last-call-'+lang+'.mp3' in url for url in audio_requests)
        frame.locator('#as-language').click()
        expect(game).to_have_attribute('data-call-playback','stopped')
        expect(result).to_have_attribute('data-solved','true')
        assert frame.locator('html').evaluate("async()=>{await new Promise(r=>setTimeout(r,200));return window.callContexts.length>0&&window.callContexts.every(c=>c.state==='closed')}")
        assert page.evaluate('window.callDuck.at(-1)') is False
        dsp=None
        if width==390:
            dsp=game.evaluate("""async(el,lang)=>{
              const {connectReceiver,reception}=await import('./reports/last-call.js');
              const bytes=await (await fetch('./reports/last-call-'+lang+'.mp3')).arrayBuffer();
              const decoder=new OfflineAudioContext(1,1,24000),clip=await decoder.decodeAudioData(bytes);
              const render=async(dial,filter)=>{
                const audio=new OfflineAudioContext(1,clip.length,clip.sampleRate), src=audio.createBufferSource();
                src.buffer=clip;connectReceiver(audio,src,reception(dial,filter));src.start();
                const rendered=await audio.startRendering(), data=rendered.getChannelData(0);
                const rms=(a,b)=>{const samples=data.subarray(Math.round(a*clip.sampleRate),Math.round(b*clip.sampleRate));
                  return Math.sqrt(samples.reduce((s,x)=>s+x*x,0)/samples.length)};
                return {noise:rms(.1,.23),whisper:rms(13.4,15.3)};
              };
              return {seconds:clip.duration,raw:await render(0,false),tuned:await render(4,true)};
            }""",lang)
            assert 16.9<dsp['seconds']<17.2
            assert dsp['tuned']['noise']<dsp['raw']['noise']/7,dsp
            assert dsp['tuned']['whisper']>dsp['tuned']['noise']*2,dsp
        page.route('**/reports/last-call-*.mp3',lambda route:route.abort())
        control('listen').click()
        expect(frame.locator('.call-status')).not_to_be_empty()
        control('again').click();control('silent').click()
        expect(game).to_have_attribute('data-call-playback','silent')
        page.wait_for_timeout(450)
        control('pause').click()
        clock=frame.locator('[data-call-clock]').inner_text();page.wait_for_timeout(350)
        assert frame.locator('[data-call-clock]').inner_text()==clock
        page.reload(wait_until='domcontentloaded');expect(frame.locator('[data-call-clock]')).to_have_text(clock)
        control('read').click();expect(game).to_have_attribute('data-call-playback','stopped')
        rows.append({'width':width,'lang':lang,'visualRound':True,'speechAfterConsent':True,'saveAndReload':True,'blockedAudioRecovered':True,'dsp':dsp})
        ctx.close()
    browser.close()
if evidence:(evidence/'last-call-report.json').write_text(json.dumps(rows,indent=2,ensure_ascii=False))
print(json.dumps(rows,indent=2,ensure_ascii=False))
