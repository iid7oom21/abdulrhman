"""Exercise the public availability page at the project prefix without opening a case session."""
import json
import os
import shutil
from pathlib import Path
from urllib.parse import urlparse

from playwright.sync_api import expect, sync_playwright

site = Path(__file__).resolve().parents[1]
files = {
    '/abdulrhman/raven/status.html': ('text/html', 'raven/status.html'),
    '/abdulrhman/raven/assets/service-status.js': ('application/javascript', 'raven/assets/service-status.js'),
    '/abdulrhman/raven/assets/service-status.css': ('text/css', 'raven/assets/service-status.css'),
    '/abdulrhman/raven/release.json': ('application/json', 'raven/release.json')
}

def run(browser, host, lang, width):
    page = browser.new_page(viewport={'width': width, 'height': 780}, has_touch=True)
    calls = []
    state = {'pack': False, 'offline': False}
    def serve(route):
        req = route.request
        path = urlparse(req.url).path
        calls.append((req.method, path))
        if path in files:
            mime, file = files[path]
            route.fulfill(content_type=mime, body=(site/file).read_bytes())
        elif state['offline']:
            route.abort()
        elif path == '/healthz':
            route.fulfill(json={'status': 'ok'})
        elif path == '/api/case/config':
            route.fulfill(json={'scope': 'written-story', 'enabled': state['pack']})
        else:
            route.fulfill(status=404, body='')
    page.route('**/*', serve)
    page.goto(f'https://{host}/abdulrhman/raven/status.html?lang={lang}')
    expected_release = json.loads((site/'raven/release.json').read_text())['release']
    expect(page.locator('#release')).to_have_text(expected_release)
    if host.endswith('github.io'):
        expect(page.locator('#health')).to_have_text('استضافة صفحات ساكنة')
        assert not any(path.startswith(('/api/', '/healthz')) for method, path in calls)
    else:
        expect(page.locator('#health')).to_have_text('Responding')
        expect(page.locator('#availability')).to_have_text('Not enabled here')
        state['pack'] = True
        page.locator('#retry').press('Enter')
        expect(page.locator('#availability')).to_have_text('Available')
        state['offline'] = True
        page.locator('#retry').click()
        expect(page.locator('#health')).to_have_text('Could not verify')
        expect(page.locator('#availability')).to_have_text('Could not verify')
    assert page.locator('html').evaluate('e => e.scrollWidth <= e.clientWidth + 1')
    assert all(method == 'GET' for method, _ in calls)
    art = os.environ.get('RAVEN_STATUS_EVIDENCE')
    if art:
        Path(art).mkdir(parents=True, exist_ok=True)
        page.screenshot(path=str(Path(art)/f'status-{lang}-{width}.png'))
    page.close()

if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium'))
        run(browser, 'raven.test', 'en', 390)
        run(browser, 'iid7oom21.github.io', 'ar', 320)
        print('Passed on Chromium', browser.version, '— AR320 static host and EN390 service, retry, unconfigured, configured and unreachable.')
        browser.close()
