"""Run against the mounted site with: python tests/cinema-programme.py SITE_DIRECTORY_URL."""
import re
import sys
from urllib.parse import urljoin
from playwright.sync_api import expect, sync_playwright

base = sys.argv[1].rstrip("/") + "/"
answers = {5: 2, 6: 1, 14: 1, 19: 1, 21: 2, 22: 0}
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path="/usr/bin/chromium")
    for lang in ("ar", "en"):
        page = browser.new_page(viewport={"width": 320, "height": 740}, has_touch=True,
                                is_mobile=True, reduced_motion="reduce")
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(base + "?lang=" + lang)
        expect(page.locator(".catalogue section")).to_have_count(4)
        links = page.locator(".game-card").evaluate_all("a => a.map(link => link.href)")
        assert len(set(links)) == len(links) == 25
        for link in links:
            page.goto(link)
            game = int(page.locator("body").get_attribute("data-game"))
            expect(page.locator("html")).to_have_attribute("dir", "rtl" if lang == "ar" else "ltr")
            assert page.locator("html").evaluate("el => el.scrollWidth <= el.clientWidth + 1")
            if game == 1:
                for i in range(3):
                    page.locator("button.shot").nth(i).tap()
                    page.locator("button.slot").nth(i).tap()
                page.locator('[data-action=play]').tap()
                expect(page.locator("#msg")).to_contain_text("12")
                expect(page.locator("#stage img")).to_have_attribute("src", re.compile("exterior.webp"))
            elif game == 7:
                page.locator("#o button").nth(0).tap()
                page.locator("#o button").nth(1).tap()
                expect(page.locator("#l")).to_have_text("3")
            elif game == 10:
                for button in page.locator("[data-action]").all():
                    button.tap()
            elif game in answers:
                page.locator(f'[data-action][data-value="{answers[game]}"]').tap()
            else:
                page.locator("[data-action]").first.tap()
            expect(page.locator("#msg")).not_to_be_empty()
            previous = page.locator("#msg").inner_text()
            page.locator('[data-lang="' + ("en" if lang == "ar" else "ar") + '"]').tap()
            if game != 18:
                expect(page.locator("#msg")).not_to_have_text(previous)
            page.locator('[data-lang="' + lang + '"]').tap()
            expect(page.locator("#msg")).to_have_text(previous)
            if lang == "en":
                assert not re.search(r"[ء-ي]", page.locator("main").inner_text()), link
            expect(page.locator(".game-actions a[data-route]")).to_have_attribute("href", re.compile("lang=" + lang))
        page.route("**/games.js", lambda route: route.abort())
        page.goto(urljoin(base, "01-last-send.html?lang=" + lang))
        expect(page.locator("#msg")).to_contain_text("تعذّر" if lang == "ar" else "could not load")
        assert not errors, errors
        page.close()
        print(f"{lang}: all 25 activities, live language changes, retry links and failed game module passed", flush=True)
    browser.close()
