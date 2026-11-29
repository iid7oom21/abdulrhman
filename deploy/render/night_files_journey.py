"""Complete the five Night Files from their visitor-facing After the Show collection."""
from urllib.parse import parse_qs, urlsplit

from playwright.sync_api import expect


def play_cut(frame):
    for shot in ("wide", "open", "close"):
        frame.locator(f"#strip-shot-{shot}").tap()
    frame.locator("#strip-play").tap()
    expect(frame.locator(".strip-screen")).to_be_visible()
    result = frame.locator("#strip-result")
    expect(result).to_have_text("اللقطات تناقض التقرير", timeout=12000)
    return result


def play_call(frame):
    dial = frame.locator("[data-call=dial]")
    dial.press("Home")
    for _ in range(4):
        dial.press("ArrowUp")
    expect(dial).to_have_value("4")
    frame.locator("[data-call=filter]").set_checked(True)
    frame.locator("[data-call=read]").tap()
    frame.locator("[data-call=place]").select_option("window")
    frame.locator("[data-call=time]").select_option("bell")
    frame.locator("[data-call=word]").select_option("anchor")
    frame.locator("[data-call=send]").tap()
    result = frame.locator("[data-call-result][data-solved=true]")
    expect(result).to_be_visible()
    return result


def play_camera(frame):
    frame.locator("[data-camera-action=frames]").tap()
    for _ in range(6):
        frame.locator("[data-camera-action=step]").tap()
    frame.locator("[data-camera-id=platform]").tap()
    frame.locator("[data-camera-action=submit]").tap()
    result = frame.locator(".cam-outcome")
    expect(result).to_contain_text("رُصدت العربة")
    expect(result).to_contain_text("02:14:06")
    return result


def play_paper(frame):
    for item in ("map", "cue", "seal"):
        frame.locator(f"[data-desk=reveal-{item}]").tap()
    frame.locator("[data-desk=place]").select_option("counter")
    frame.locator("[data-desk=time]").select_option("late")
    frame.locator("[data-desk=send]").tap()
    result = frame.locator("[data-ending=confirmed]")
    expect(result).to_be_visible()
    return result


def play_room(frame):
    for action in ("read-receipt", "challenge", "finish-received"):
        frame.locator(f"[data-desk={action}]").tap()
    result = frame.locator("[data-ending=confirmed]")
    expect(result).to_be_visible()
    return result


def play_night_files(page, home, output):
    page.goto(home + "after-show/?lang=ar", wait_until="domcontentloaded")
    frame = page.frame_locator("#site-content")
    collection = frame.locator("#night-files")
    games = {"cut-strip": play_cut, "last-call": play_call, "camera-0214": play_camera,
             "redacted-paper": play_paper, "pressure-room": play_room}
    expect(collection.locator("[data-as-route]")).to_have_count(len(games))
    evidence = {}
    for name, play in games.items():
        collection.locator(f'[data-as-route="{name}"]').tap()
        result = play(frame)
        assert parse_qs(urlsplit(page.url).query).get("activity") == [name], page.url
        result.scroll_into_view_if_needed()
        page.screenshot(path=output / f"night-file-{name}-ar-390.png")
        evidence[name] = {"url": page.url, "result": result.inner_text()}
        frame.locator("#as-all").tap()
        expect(collection).to_be_visible()
    return evidence
