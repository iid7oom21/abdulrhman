"""Verify optional first-person navigation and the viewpoint fallback on the actual room route."""
import argparse
import json
from pathlib import Path
import shutil
from playwright.sync_api import sync_playwright, expect

parser=argparse.ArgumentParser()
parser.add_argument('--home',required=True,help='The local RAVEN home including its trailing slash')
parser.add_argument('--output',required=True,type=Path)
args=parser.parse_args()
args.output.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium') or shutil.which('google-chrome'),
                               args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    report={'browser':browser.version,'renderer':'Chromium software WebGL','journeys':[]}
    for width,lang in [(390,'ar'),(1280,'en')]:
        ctx=browser.new_context(viewport={'width':width,'height':844},has_touch=width==390,reduced_motion='reduce')
        page=ctx.new_page()
        requests=[]
        page.on('request',lambda r:requests.append(r.url))
        page.goto(args.home+'late-night/ink-room03.html?lang='+lang)
        page.locator('[data-r03=training]').click()
        toggle=page.locator('button.room03-walk-toggle')
        expect(toggle).to_be_visible()
        assert not any('booth.bin' in url for url in requests)
        toggle.click()
        canvas=page.locator('.r03-walk-canvas')
        expect(canvas).to_have_attribute('data-walk-ready','true')
        before=canvas.get_attribute('data-pose')
        canvas.focus()
        if width==390:
            page.locator('[data-room-walk=up]').tap()
        else:
            page.keyboard.down('w');page.wait_for_timeout(330);page.keyboard.up('w')
        assert canvas.get_attribute('data-pose')!=before
        canvas.scroll_into_view_if_needed()
        canvas.screenshot(path=args.output/f'walk-{lang}-{width}.png')
        # Rotate freely (no pointer lock), then return to the named points without changing the room state.
        pose=canvas.get_attribute('data-pose');rect=canvas.bounding_box()
        page.mouse.move(rect['x']+25,rect['y']+80);page.mouse.down();page.mouse.move(rect['x']+100,rect['y']+72);page.mouse.up()
        assert canvas.get_attribute('data-pose')!=pose
        ext=canvas.evaluate("""canvas => {
          const gl=canvas.getContext('webgl');
          const ext=gl.getExtension('WEBGL_lose_context');
          if(!ext)return false;
          window.restoreBoothContext=()=>ext.restoreContext();
          ext.loseContext();return true;
        }""")
        if ext:
            expect(canvas).to_have_attribute('data-walk-ready','false')
            page.evaluate('window.restoreBoothContext()')
            expect(canvas).to_have_attribute('data-walk-ready','true')
        page.locator('[data-room-walk=close]').click()
        expect(toggle).to_be_focused()
        page.locator('[data-r03=inspect-tickets]').click()
        expect(page.locator('.r03-ticket')).to_have_count(4)
        report['journeys'].append({'width':width,'language':lang,'keyboardOrTouch':True,'realMeshRequested':True,'contextLossRestored':ext,'afterExitTickets':4})
        ctx.close()
    ctx=browser.new_context()
    page=ctx.new_page()
    page.route('**/room03/art/booth.bin',lambda route:route.abort())
    page.goto(args.home+'late-night/ink-room03.html?lang=en')
    page.locator('[data-r03=training]').click()
    page.locator('button.room03-walk-toggle').click()
    expect(page.get_by_text('The walk could not be opened.',exact=False)).to_be_visible()
    page.locator('[data-r03=inspect-tickets]').click()
    expect(page.locator('.r03-ticket')).to_have_count(4)
    report['failureFallback']='Verified all four ticket stubs after aborting the mesh request.'
    browser.close()
(args.output/'first-person.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report))
