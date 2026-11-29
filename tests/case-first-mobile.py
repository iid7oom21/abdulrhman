"""From the actual public entrance, exercise the paper reading interaction at 360 CSS px.

Provide a local Pages worktree served at its project prefix, e.g. --home
http://127.0.0.1:8000/abdulrhman/raven/. Output is optional and contains no notebook text.
"""
import argparse
import json
from pathlib import Path
import shutil
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright


def fit_document(reader):
    """Check actual rendered lines; overflow:hidden alone can mask a clipped page."""
    metrics = reader.evaluate("""node => {
      const view = document.documentElement;
      const area = node.querySelector('.card-dialog-body');
      const text = area.querySelectorAll('dl dt, dl dd');
      const data = [];
      for (const el of text) {
        const range = document.createRange();
        range.selectNodeContents(el);
        const region = area.getBoundingClientRect();
        for (const rect of range.getClientRects()) {
          if (rect.width && rect.height)
            data.push(rect.left >= Math.max(region.left, 0) - 1 &&
                      rect.right <= Math.min(region.right, innerWidth) + 1);
        }
      }
      return {documentWidth: view.scrollWidth, viewport: view.clientWidth,
              lineBoxes: data.length, allFit: data.every(Boolean),
              textPx: parseFloat(getComputedStyle(text[1]).fontSize)};
    }""")
    assert metrics["documentWidth"] == metrics["viewport"] == 360
    assert metrics["lineBoxes"] > 5 and metrics["allFit"], metrics
    return metrics


def open_case(context, home, language):
    page = context.new_page()
    page.set_default_timeout(15000)
    page.goto(home, wait_until="domcontentloaded")
    gate = page.locator("#archive-entry-gate")
    expect(gate).to_be_visible()
    if page.locator("html").get_attribute("lang") != language:
        page.locator("#archive-language").tap()
    page.locator("#archive-case").tap()
    page.frame_locator("#site-content").locator("#task-message-preview").wait_for()
    frame = page.frame(name="site-content")
    assert frame.locator("html").get_attribute("dir") == ("rtl" if language == "ar" else "ltr")
    return page, frame


def check(browser, home, language, output):
    with browser.new_context(viewport={"width": 360, "height": 800}, device_scale_factor=1,
                             is_mobile=True, has_touch=True, reduced_motion="reduce", locale=language) as context:
        # Isolate the exercise from third-party media and the external written-case service.
        origin = urlsplit(home).netloc
        context.route("**/*", lambda route: route.continue_() if urlsplit(route.request.url).netloc == origin else route.abort())
        page, frame = open_case(context, home, language)
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        track = page.locator("#site-soundtrack")
        opener = frame.locator("#task-message-preview")
        if output:
            page.screenshot(path=output / f"case-first-{language}-360.png")
        opener.tap()
        reader = frame.locator("#opening-card-dialog")
        expect(reader).to_be_visible()
        for key in ["Tab", "Tab", "Shift+Tab", "Tab"]:
            page.keyboard.press(key)
            assert reader.evaluate("n => n.contains(document.activeElement)")
        page.keyboard.press("Escape")
        expect(opener).to_be_focused()

        frame.locator('#assignment-stage a[href="#t-arrive"]').tap()
        frame.locator("[data-journey-paper]").tap()
        frame.locator('[data-hook-action="enter"]').tap()
        frame.locator('[data-hook-action="compare-toggle"]').tap()
        frame.locator("#hook-document dd button").first.tap()
        paper = frame.locator('[data-visual-open="paper"]')
        paper.tap()
        expect(reader).to_be_visible()
        normal = fit_document(reader)
        if output:
            page.screenshot(path=output / f"document-{language}-360.png")

        # A text-only enlargement stress test. Measure the computed size of *each*
        # displayed node first; inherited changes must not compound down the tree.
        # Do not label this as an Android system-font setting or physical pinch.
        reader.evaluate("""node => {
          const items = [node, ...node.querySelectorAll('*')].filter(el => el.getClientRects().length);
          const sizes = items.map(el => [el, parseFloat(getComputedStyle(el).fontSize)]);
          sizes.forEach(([el,size]) => el.style.setProperty('font-size', size * 2 + 'px', 'important'));
        }""")
        enlarged = fit_document(reader)
        assert abs(enlarged["textPx"] / normal["textPx"] - 2) < .001
        if output:
            page.screenshot(path=output / f"document-{language}-360-text-200.png")
        last_line = reader.locator("dl dd").last
        last_line.scroll_into_view_if_needed()
        assert last_line.evaluate("""node => {
          const rect = node.getBoundingClientRect();
          const panel = node.closest('[role=dialog],dialog').getBoundingClientRect();
          return rect.bottom <= panel.bottom + 1 && rect.bottom > panel.top;
        }"""), "the end of the document must remain reachable at doubled text size"
        page.keyboard.press("Escape")
        expect(paper).to_be_focused()

        note = frame.locator("#reading-note")
        note.fill("ملاحظة تجريبية" if language == "ar" else "Test note")
        frame.locator("#reading-add").tap()
        assert frame.locator("#reading-tools").evaluate("n => JSON.parse(n.dataset.notes).entries.length") == 1
        frame.locator('[data-hook-action="continue"]').tap()
        frame.locator('[data-hook-action="wait"]').tap()
        frame.locator('[data-hook-action="record"]').tap()
        expect(frame.locator("#hook")).to_have_attribute("data-phase", "done")
        assert track.evaluate("a => a.paused && a.currentTime === 0")
        expect(frame.locator("#case-server-link")).to_be_visible()
        frame.locator('#hook a[href="#title"]').tap()
        page.wait_for_url("**#title")
        page.go_back(wait_until="domcontentloaded")
        page.wait_for_url("**#t-hook")
        expect(frame.locator("#hook")).to_have_attribute("data-phase", "done")
        assert frame.locator("#reading-tools").evaluate("n => JSON.parse(n.dataset.notes).entries.length") == 1

        page.locator("#music-toggle").tap()
        page.wait_for_function("document.getElementById('site-soundtrack').currentTime > .2")
        playback = track.evaluate("a => ({seconds: a.currentTime, paused: a.paused, mediaError: !!a.error})")
        assert not playback["paused"] and not playback["mediaError"]
        page.locator("#music-toggle").tap()
        assert track.evaluate("a => a.paused")
        assert not errors, errors
        return dict(language=language, document=normal, doubledDocument=enlarged, modalFocusRestored=True,
                    optionalMedia=playback, openingCompletedSilent=True, backPreservedPhaseAndNote=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--home", required=True, help="Locally served /abdulrhman/raven/ home URL")
    parser.add_argument("--output", type=Path)
    args = parser.parse_args()
    if urlsplit(args.home).hostname not in {"127.0.0.1", "localhost", "::1"}:
        parser.error("--home must point to the local test server")
    if args.output:
        args.output.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=shutil.which("chromium") or shutil.which("google-chrome"))
        report = {"browser": browser.version, "mode": "headless desktop Chromium, 360 × 800 touch emulation",
                  "readerTextCheck": "2× measured font size on every visible reader element"}
        report["results"] = [check(browser, args.home, language, args.output) for language in ["ar", "en"]]
        browser.close()
    result = json.dumps(report, indent=2, ensure_ascii=False)
    if args.output:
        (args.output / "case-first-mobile.json").write_text(result + "\n")
    print(result)


if __name__ == "__main__":
    main()
