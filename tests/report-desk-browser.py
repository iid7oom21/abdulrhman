"""Play both After Show desk reports at their real player URLs. Set REPORT_SITE and REPORT_PROOF when needed."""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

base=os.environ.get('REPORT_SITE','http://127.0.0.1:18931/abdulrhman/raven/after-show/')
proof=Path(os.environ.get('REPORT_PROOF','/tmp/raven-desk-proof'))
proof.mkdir(parents=True,exist_ok=True)
passed=[]
with sync_playwright() as runner:
    browser=runner.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
    for width,height in [(320,760),(390,844),(1280,850)]:
        for lang in ['ar','en']:
            c=browser.new_context(viewport={'width':width,'height':height},has_touch=width<700,reduced_motion='reduce')
            p=c.new_page()
            p.set_default_timeout(12000)
            errors=[]
            p.on('pageerror',lambda e:errors.append(str(e)))
            def press(locator):
                (locator.tap if width<700 else locator.click)()
            def enter(route):
                p.goto(base+'?activity='+route+'&lang='+lang,wait_until='domcontentloaded')
                f=p.frame_locator('#site-content')
                f.locator('[data-report="'+route+'"]').wait_for()
                assert f.locator('html').get_attribute('lang')==lang
                return f
            def button(key): return f.locator('[data-desk="'+key+'"]')
            def fit():
                assert f.locator('html').evaluate('el=>el.scrollWidth<=el.clientWidth')
            f=enter('redacted-paper')
            fit()
            # The shell supplies a dark stage behind the heading and an ivory sheet below.
            assert f.locator('.desk-head h1').evaluate("e=>getComputedStyle(e).color") == 'rgb(243, 237, 228)'
            expect(f.locator('.desk-strips .desk-ink:enabled')).to_have_count(6)
            expect(f.locator('.desk-restored')).to_have_count(0)
            # Only the context is present in the accessible sentence before the reveal.
            line=button('reveal-cue').locator('..')
            assert ('عشر' if lang=='ar' else 'ten minutes') not in line.inner_text()
            button('reveal-map').focus();p.keyboard.press('Enter')
            expect(f.locator('mark')).to_have_count(1)
            f.locator('#as-language').click()
            expect(f.locator('mark')).to_have_text('B' if lang=='ar' else 'ب')
            f.locator('#as-language').click()
            press(button('reveal-cue'))
            p.reload(wait_until='domcontentloaded')
            expect(f.locator('mark')).to_have_count(2)
            press(button('reveal-seal'))
            expect(f.locator('.desk-ink:enabled')).to_have_count(0)
            expect(f.locator('.desk-restored')).to_have_count(3)
            if lang=='ar' and width==390:
                f.locator('.desk-strips').scroll_into_view_if_needed()
                p.screenshot(path=str(proof/'redacted-paper-reveals-ar-390.png'))
            button('place').select_option('counter');button('time').select_option('late')
            button('send').click()
            expect(f.locator('[data-ending=confirmed]')).to_be_focused()
            fit()
            if (lang,width) in [('ar',390),('en',1280)]:
                p.screenshot(path=str(proof/f'redacted-paper-{lang}-{width}.png'))
            button('retry').click()
            for field in ['map','cue','envelope']: button('reveal-'+field).click()
            button('hold').click();expect(f.locator('[data-ending=held-open]')).to_be_visible()
            f=enter('pressure-room')
            fit()
            if lang=='ar' and width==390:
                f.locator('.desk-counter-photo').evaluate('i=>i.decode()')
                p.screenshot(path=str(proof/'pressure-room-entry-ar-390.png'))
                f.locator('.desk-console').evaluate("e=>e.scrollIntoView({block:'start'})")
                p.screenshot(path=str(proof/'pressure-room-counter-ar-390.png'))
            expect(button('challenge')).to_have_count(0)
            button('ask').focus();p.keyboard.press('Enter')
            button('read-gate').click();button('challenge').click()
            expect(f.locator('meter')).to_have_attribute('value','1')
            f.locator('#as-language').click()
            expect(f.locator('.desk-transcript li')).to_have_count(2)
            f.locator('#as-language').click()
            button('challenge').click()
            expect(f.locator('meter')).to_have_attribute('value','1')
            press(button('read-receipt'));press(button('challenge'))
            expect(f.locator('meter')).to_have_attribute('value','2')
            expect(f.locator('.desk-transcript li')).to_have_count(4)
            if (lang,width) in [('ar',390),('en',1280)]:
                f.locator('.desk-pressure').scroll_into_view_if_needed()
                p.screenshot(path=str(proof/f'pressure-room-{lang}-{width}.png'))
            button('finish-received').click()
            expect(f.locator('[data-ending=confirmed]')).to_be_focused()
            button('retry').click();button('press').click()
            expect(f.locator('meter')).to_have_attribute('value','0')
            p.reload(wait_until='domcontentloaded')
            expect(f.locator('.desk-transcript li')).to_have_count(1)
            button('press').click()
            expect(f.locator('[data-ending=withdrawn]')).to_be_focused()
            expect(button('press')).to_have_count(0)
            f.locator('html').evaluate("el=>el.style.fontSize='200%'")
            fit()
            assert not errors, errors
            passed.append({'width':width,'language':lang,'passed':True})
            print('PASS',width,lang,flush=True)
            c.close()
    # A local rehearsal remains playable when a browser refuses all writes.
    c=browser.new_context(viewport={'width':320,'height':760},reduced_motion='reduce')
    c.add_init_script("""Storage.prototype.setItem=function(key,value){throw new DOMException('Write refused','QuotaExceededError')};""")
    p=c.new_page();p.goto(base+'?activity=redacted-paper&lang=en',wait_until='domcontentloaded')
    f=p.frame_locator('#site-content')
    for field in ['place','time','seal']:f.locator('[data-desk="reveal-'+field+'"]').click()
    f.locator('[data-desk=place]').select_option('counter')
    f.locator('[data-desk=time]').select_option('late')
    f.locator('[data-desk=send]').click()
    expect(f.locator('[data-ending=confirmed]')).to_be_visible()
    expect(f.locator('#as-status')).to_contain_text('Saving could not be confirmed')
    c.close()
    c=browser.new_context(viewport={'width':320,'height':760},reduced_motion='reduce')
    c.add_init_script("""localStorage.setItem('raven.after-show.v1.pressure-room',JSON.stringify({v:1,data:{v:1,turns:[{kind:'press',source:'bad'}],open:['bad'],selected:'bad',finding:'received'}}));""")
    c.route('**/photo/director-cinema.webp',lambda route:route.abort())
    p=c.new_page();p.goto(base+'?activity=pressure-room&lang=en',wait_until='domcontentloaded')
    f=p.frame_locator('#site-content')
    expect(f.locator('meter')).to_have_attribute('value','0')
    expect(f.locator('.desk-transcript li')).to_have_count(0)
    f.locator('[data-desk=read-gate]').click();f.locator('[data-desk=challenge]').click()
    f.locator('[data-desk=finish-after]').click()
    expect(f.locator('[data-ending=bounded]')).to_be_visible()
    expect(f.locator('.desk-counter-photo')).to_have_count(0)
    c.close()
    (proof/'desk-browser.json').write_text(json.dumps({'base':base,'browser':browser.version,'reducedMotion':True,'results':passed,
        'outcomes':['confirmed transfer','held for missing approval','two substantiated contradictions and deduplicated pressure','withdrawal after two unsupported accusations'],
        'faults':['refused storage with visible warning and playable outcome','corrupt stored turn discarded','failed ticket-counter image with dialogue and evidence preserved'],
        'controls':['keyboard','mobile touch emulation','AR/EN midround','reload restoration','focus at outcome','200% text']},indent=2))
    browser.close()
