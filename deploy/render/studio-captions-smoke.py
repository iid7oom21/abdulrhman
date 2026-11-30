"""Check the approved 24-second Studio film’s caption timing in a real video element."""
import argparse
import json
import os
from pathlib import Path
from shutil import which
from time import monotonic, sleep

from playwright.sync_api import expect, sync_playwright


ROOT = Path(__file__).resolve().parents[2]
CUES = json.loads((ROOT / "src/data/studio-film-captions.json").read_text())
parser = argparse.ArgumentParser()
parser.add_argument("--studio", required=True, help="Full URL of the Studio entry")
parser.add_argument("--output", type=Path, help="Directory for optional screenshots and report")
args = parser.parse_args()
if args.output:
    args.output.mkdir(parents=True, exist_ok=True)


def wait_for_video(page, predicate, arg=None):
    # Poll from the test driver. The deployed Studio CSP disallows evaluating
    # condition strings inside the document, including animation-frame polls.
    deadline = monotonic() + 10
    while monotonic() < deadline:
        if page.evaluate(predicate, arg):
            return
        sleep(0.05)
    raise AssertionError(f"Studio video condition did not become true: {predicate}")


def seek(page, second):
    page.locator("video").evaluate("""(video, time) => new Promise(resolve => {
        video.addEventListener('seeked', resolve, {once: true}); video.currentTime = time;
    })""", second)


def check_active(page, language, expected):
    wait_for_video(page, """([language, text]) => {
        const tracks = Array.from(document.querySelector('video').textTracks);
        const showing = tracks.filter(track => track.mode === 'showing');
        return tracks.length === 2 && showing.length === 1 &&
            showing[0].language === language && showing[0].activeCues?.[0]?.text === text;
    }""", arg=[language, expected])


def verify_track(page, language):
    select = page.locator(".studio-captions select")
    select.select_option(language)
    expect(select).to_have_value(language)
    wait_for_video(page, """lang => Array.from(document.querySelector('video').textTracks)
        .some(track => track.language === lang && track.mode === 'showing')""", arg=language)
    actual = page.locator("video").evaluate("""(video, lang) => Array.from(
        Array.from(video.textTracks).find(track => track.language === lang).cues,
        cue => [cue.startTime, cue.endTime, cue.text])""", language)
    assert actual == [[c["start"], c["end"], c[language]] for c in CUES]
    for cue in CUES:
        for second in (cue["start"] + 0.03, cue["end"] - 0.03):
            seek(page, second)
            check_active(page, language, cue[language])


def native_journey(browser, width):
    page = browser.new_page(viewport={"width": width, "height": 844},
                            has_touch=width < 500, reduced_motion="reduce")
    page.goto(args.studio)
    video = page.locator("video")
    select = page.get_by_label("وصف الصوت")
    expect(select).to_have_value("ar")
    wait_for_video(page, "document.querySelector('video').readyState >= 2")
    assert video.evaluate("v => v.duration === 24 && v.muted && v.paused")
    entries = page.locator('script[type="module"][src], link[rel="stylesheet"][href]').evaluate_all(
        "els => els.map(el => new URL(el.src || el.href).pathname)"
    )
    for language in ("ar", "en"):
        verify_track(page, language)
    select.select_option("ar")
    seek(page, 10)
    player = page.locator("#project-preview")
    player.focus()
    player.press("Space")
    wait_for_video(page, "document.querySelector('video').currentTime > 10.3")
    player.press("Space")
    assert video.evaluate("v => v.paused")
    before = video.evaluate("v => v.currentTime")
    page.get_by_role("group", name="نسخة الفيلم").get_by_role("button", name="عمودي").click()
    wait_for_video(page, """() => {
        const v = document.querySelector('video');
        return v.currentSrc.endsWith('raven-portrait.mp4') && v.readyState >= 2 && !v.seeking;
    }""")
    assert abs(video.evaluate("v => v.currentTime") - before) < 0.2
    check_active(page, "ar", CUES[1]["ar"])
    if width == 390 and args.output:
        video.evaluate("v => v.scrollIntoView({block:'start'})")
        page.screenshot(path=args.output / "studio-captions-ar-390.png")
    page.get_by_role("button", name="English", exact=True).click()
    select = page.get_by_label("Sound captions")
    expect(select).to_have_value("en")
    verify_track(page, "en")
    verify_track(page, "ar")
    # A choice made from the browser's native captions menu is also visible in the app.
    video.evaluate("""v => { for (const track of v.textTracks) {
        track.mode = track.language === 'en' ? 'showing' : 'disabled';
    }}""")
    expect(select).to_have_value("en")
    select.select_option("off")
    page.get_by_role("group", name="Film format").get_by_role("button", name="Landscape").click()
    page.get_by_role("button", name="عربي", exact=True).click()
    expect(page.get_by_label("وصف الصوت")).to_have_value("off")
    wait_for_video(page, """() => {
        const v = document.querySelector('video');
        return v.currentSrc.endsWith('raven-landscape.mp4') && v.readyState >= 2 &&
            v.textTracks.length === 2 && Array.from(v.textTracks).every(t => t.mode === 'disabled');
    }""")
    assert page.locator(".studio-captions").evaluate("e => e.scrollWidth <= e.clientWidth")
    page.close()
    return entries


def fallback_journey(browser):
    page = browser.new_page(viewport={"width": 320, "height": 720}, has_touch=True)
    page.add_init_script("Object.defineProperty(window, 'VTTCue', {value: undefined})")
    page.goto(args.studio)
    wait_for_video(page, "document.querySelector('video')?.readyState >= 2")
    select = page.get_by_label("وصف الصوت")
    caption = page.locator(".studio-captions p")
    seek(page, 12)
    expect(caption).to_have_text(CUES[1]["ar"])
    select.select_option("en")
    expect(caption).to_have_attribute("dir", "ltr")
    seek(page, 23)
    expect(caption).to_have_text(CUES[2]["en"])
    select.select_option("off")
    expect(caption).to_have_count(0)
    page.close()


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH") or which("chromium"))
    entries = [native_journey(browser, width) for width in (320, 390, 1280)]
    assert entries[0] == entries[1] == entries[2]
    fallback_journey(browser)
    result = {"browser": browser.version, "studio": args.studio, "widths": [320, 390, 1280],
              "native_tracks": ["ar", "en"], "formats": ["16:9", "9:16"],
              "duration_s": 24, "verified_cue_intervals": [[c["start"], c["end"]] for c in CUES],
              "native_menu_sync": True, "keyboard_playback": True, "off_preserved": True,
              "mode_without_VTTCue": "verified", "served_entry_paths": entries[0]}
    print(json.dumps(result, ensure_ascii=False, indent=2))
    if args.output:
        (args.output / "studio-captions-smoke.json").write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n")
    browser.close()
