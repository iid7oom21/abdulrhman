"""Visit the real project-path lobby, its independently loaded games, and the broadcast cut."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread
from urllib.parse import urlsplit
import os
import re
import shutil
from playwright.sync_api import expect, sync_playwright


class QuietFiles(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def check(browser, home, lang, width):
    context = browser.new_context(viewport={"width": width, "height": 844}, has_touch=width < 600,
                                  reduced_motion="reduce", locale=lang)
    page = context.new_page()
    requests, errors = [], []
    page.on("request", lambda req: requests.append(urlsplit(req.url).path))
    page.on("pageerror", lambda err: errors.append(str(err)))
    origin = urlsplit(home).netloc
    page.route("**/*", lambda route: route.continue_() if urlsplit(route.request.url).netloc == origin else route.abort())
    page.goto(home + "?lang=" + lang + "#night-files")
    frame = page.frame_locator("#site-content")
    shelf = frame.locator("#night-files")
    expect(shelf.locator("h2")).to_be_in_viewport()
    expect(shelf.locator("a.as-tile")).to_have_count(5)
    assert not any("/after-show/reports/" in path for path in requests)
    for image in shelf.locator("figure img").all():
        image.scroll_into_view_if_needed()
        image.evaluate("(img) => img.decode()")
    frame.locator("#as-tile-camera-0214").click()
    expect(frame.locator("[data-report-game=camera-0214]")).to_be_visible()
    engines = [p.rsplit("/", 1)[1] for p in requests if "/after-show/reports/" in p and p.endswith(".js")]
    assert engines == ["camera-0214.js"], engines
    frame.locator("#as-all").click()
    expect(shelf.locator("h2")).to_be_in_viewport()
    desk = shelf.locator("details")
    desk.locator("summary").press("Enter")
    field = desk.get_by_role("textbox")
    field.fill("NOPE")
    field.press("Enter")
    expect(desk.locator("[role=status]")).to_contain_text("غير مطابق" if lang == "ar" else "did not match")
    field.fill("موجة" if lang == "ar" else " tide ")
    field.press("Enter")
    play = desk.locator(".broadcast-controls button").first
    expect(play).to_be_focused()
    play.press("Enter")
    still = desk.locator("img")
    expect(still).to_have_attribute("src", re.compile("tide-harbor.webp$"))
    expect(still).to_have_attribute("src", re.compile("lamp.webp$"), timeout=6000)
    play.press("Enter")
    clock = desk.locator("output").inner_text()
    page.wait_for_timeout(300)
    assert desk.locator("output").inner_text() == clock
    play.press("Enter")
    expect(still).to_have_attribute("src", re.compile("director-cinema.webp$"), timeout=5000)
    expect(play).to_have_text("اعرض ثانية" if lang == "ar" else "Play again", timeout=6000)
    page.reload()
    shelf.locator("summary").click()
    expect(play).to_be_visible()
    assert frame.locator("html").evaluate("e => e.scrollWidth <= e.clientWidth + 1")
    assert not errors, errors
    context.close()


def check_recovery(browser, home):
    context = browser.new_context(viewport={"width": 320, "height": 740})
    context.add_init_script("""Object.defineProperty(Storage.prototype,'setItem',{value(){throw new Error('blocked')}})""")
    page = context.new_page()
    page.route("**/reports/broadcast.js", lambda route: route.abort())
    page.goto(home + "?lang=en#night-files")
    frame = page.frame_locator("#site-content")
    desk = frame.locator(".as-broadcast-desk")
    desk.locator("summary").click()
    retry = desk.get_by_role("button", name="Retry the broadcast desk")
    expect(retry).to_be_visible()
    # A fresh URL on the next import is required in engines which memoize module failures.
    page.unroute("**/reports/broadcast.js")
    retry.click()
    field = desk.get_by_role("textbox")
    expect(field).to_be_visible()
    field.fill("TIDE")
    field.press("Enter")
    expect(desk.locator(".broadcast-controls")).to_be_visible()
    expect(frame.locator("#as-status")).to_contain_text("Saving could not be confirmed")
    context.close()


if __name__ == "__main__":
    root = Path(__file__).resolve().parents[1]
    with TemporaryDirectory() as work:
        (Path(work) / "abdulrhman").symlink_to(root, target_is_directory=True)
        server = ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietFiles, directory=work))
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()
        home = f"http://127.0.0.1:{server.server_port}/abdulrhman/raven/after-show/"
        try:
            with sync_playwright() as pw:
                browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH") or shutil.which("chromium"))
                for lang, width in [("ar",320), ("en",390), ("en",1280)]:
                    check(browser, home, lang, width)
                    print(f"{lang} {width}: shelf, one game module, full broadcast cut and restore passed", flush=True)
                check_recovery(browser, home)
                print("Missing module retry and rejected storage passed", flush=True)
                browser.close()
        finally:
            server.shutdown()
            server.server_close()
