"""From the first-visit home, pin an opening line while the ident has not supplied a single byte."""
import argparse
import asyncio
import json
from pathlib import Path
from urllib.parse import urlsplit

from playwright.async_api import Error, async_playwright


async def exercise(browser, home):
    context = await browser.new_context(viewport={"width": 360, "height": 844}, has_touch=True,
                                        is_mobile=True, locale="ar-SA", reduced_motion="no-preference")
    page = await context.new_page()
    page.set_default_timeout(15000)
    hold_film = asyncio.Event()
    load_reader = asyncio.Event()
    film_requested = asyncio.Event()
    audio_failed = asyncio.Event()
    blocked_art = set()
    held_films = set()

    async def route_request(route):
        request = route.request
        path = urlsplit(request.url).path
        if path.endswith(".mp4") and "/assets/intro/" in path:
            held_films.add(path)
            film_requested.set()
            await hold_film.wait()
            try:
                await route.abort()
            except Error:
                pass  # The real entrance already cancelled its request when the visitor left it.
        elif path.endswith("/deleted-name/opening-visual.js"):
            await load_reader.wait()
            await route.continue_()
        elif request.resource_type == "image":
            blocked_art.add(path)
            await route.abort()
        elif path.lower().endswith((".mp3", ".m4a", ".ogg", ".wav", ".aac")):
            audio_failed.set()
            await route.abort()
        elif urlsplit(request.url).netloc != urlsplit(home).netloc:
            await route.abort()
        else:
            await route.continue_()

    await context.route("**/*", route_request)
    try:
        await page.goto(home, wait_until="domcontentloaded")
        await asyncio.wait_for(film_requested.wait(), 10)
        await page.locator("#archive-case").tap()
        reader = page.frame_locator("#site-content")
        opener = reader.locator("#task-message-preview")
        assert not await opener.get_attribute("aria-haspopup")
        await opener.tap()
        assert await reader.locator("#assignment-stage .thread").is_visible()
        assert not await reader.locator("#opening-card-dialog").is_visible()
        load_reader.set()
        pin = reader.locator("[data-pin-message]").first
        await pin.wait_for(state="visible")
        await pin.tap()
        assert await pin.get_attribute("aria-pressed") == "true" and not hold_film.is_set()
        assert blocked_art
        assert await page.locator("#site-soundtrack").evaluate("a => a.paused && a.currentTime === 0")
        assert not audio_failed.is_set()
        await page.keyboard.press("Escape")
        await page.locator("#music-toggle").tap()
        await asyncio.wait_for(audio_failed.wait(), 8)
        await reader.locator("#task-message-preview").tap()
        assert await pin.get_attribute("aria-pressed") == "true"
        return {"intro_requests_withheld": sorted(held_films), "pin_confirmed_before_intro_response": True,
                "opened_on_first_tap_before_reader_loaded": True,
                "images_failed_before_pin": len(blocked_art), "audio_requested_only_after_user_opt_in": True,
                "pin_preserved_after_audio_failed": True}
    finally:
        hold_film.set()
        load_reader.set()
        await context.close()


async def main(home, output, chromium):
    async with async_playwright() as playwright:
        browser = await playwright.chromium.launch(executable_path=chromium)
        result = await exercise(browser, home)
        result.update(browser=browser.version, viewport=[360, 844], home=home)
        await browser.close()
    data = json.dumps(result, indent=2) + "\n"
    if output:
        output.write_text(data)
    print(data)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--home", required=True)
    parser.add_argument("--chromium", default="/usr/bin/chromium")
    parser.add_argument("--output", type=Path)
    args = parser.parse_args()
    asyncio.run(main(args.home, args.output, args.chromium))
