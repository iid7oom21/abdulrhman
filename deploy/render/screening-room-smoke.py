"""Open the published gallery, Studio film and independent cinema games from their visitor entry points."""
import argparse
import json
import os
import re
import shutil
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

from playwright.sync_api import expect, sync_playwright

PUBLIC_HOME = 'https://iid7oom21.github.io/abdulrhman/raven/'
VIDEOS = {
    1: 'https://res.cloudinary.com/du88n6b83/video/upload/v1789985712/raven17/episode-1.mp4',
    2: 'https://res.cloudinary.com/du88n6b83/video/upload/v1789985735/raven17/episode-2.mp4',
    3: 'https://res.cloudinary.com/du88n6b83/video/upload/v1789986504/raven17/episode-3.mp4',
}
parser = argparse.ArgumentParser()
parser.add_argument('--home', default=PUBLIC_HOME)
parser.add_argument('--output', type=Path, default=Path(os.getenv('RUNNER_TEMP', '/tmp')) / 'screening-room')
args = parser.parse_args()
args.output.mkdir(parents=True, exist_ok=True)
if os.environ.get('GITHUB_ACTIONS') == 'true' and args.home != PUBLIC_HOME:
    parser.error('CI must open the published Pages URL')


def gallery_route(page, episode=None):
    u = urlsplit(page.url)
    assert u.path == urlsplit(args.home).path + 'episodes/', page.url
    if episode is not None:
        assert parse_qs(u.query).get('episode') == [str(episode)], page.url
    frame = page.frame_locator('#site-content')
    expect(frame.locator('[data-screening-gallery] #films .rvnVisualEpisode')).to_have_count(3)
    return frame


def check_playback(page, video, frame, source):
    # Play the original network URL. A CDN error is recorded independently of opening the gallery.
    video.evaluate("v=>{v.muted=true; v.play().catch(()=>{});}")
    result = video.evaluate("""async v=>{
      const until=performance.now()+20000;
      while(performance.now()<until){
        if(v.currentTime>=0.5&&v.videoWidth>0)break;
        if(v.error)break;
        await new Promise(r=>setTimeout(r,125));
      }
      const result={source:v.currentSrc||v.src,seconds:v.currentTime,width:v.videoWidth,
        height:v.videoHeight,error:v.error?.code??null};
      v.pause();
      return result;
    }""")
    assert result['source'] == source, result
    if result['seconds'] >= .5 and result['width'] > 0:
        result['outcome'] = 'played'
    else:
        assert result['error'] is not None, f"The approved episode neither played nor exposed a media error: {result}"
        retry=frame.locator('#rvnRetryVideo')
        expect(retry).to_be_visible()
        with page.expect_request(lambda r: r.url == source):
            retry.tap()
        expect(video).to_have_attribute('src', source)
        result['outcome'] = 'source unavailable on first attempt; retried the same episode'
    return result


def visit_studio(page):
    page.goto(args.home+'?lang=en', wait_until='domcontentloaded')
    page.frame_locator('#site-content').locator('[data-home-studio]').tap()
    preview = page.locator('#project-preview')
    film_format = preview.get_by_role('group', name='Film format')
    landscape = film_format.get_by_role('button', name=re.compile('Landscape'))
    portrait = film_format.get_by_role('button', name=re.compile('Portrait'))
    expect(landscape).to_have_attribute('aria-pressed', 'true')
    film = preview.locator('video')
    expect(film).to_have_js_property('muted', True)
    page.wait_for_function("document.querySelector('#project-preview video')?.readyState >= 2")

    preview.get_by_role('button', name=re.compile('The Desk')).tap()
    page.wait_for_function("document.querySelector('#project-preview video')?.currentTime > 1")
    position = film.evaluate('video => video.currentTime')
    portrait.tap()
    expect(portrait).to_have_attribute('aria-pressed', 'true')
    page.wait_for_function("""time => {
      const video = document.querySelector('#project-preview video');
      return video?.readyState >= 2 && video.videoHeight > video.videoWidth &&
             Math.abs(video.currentTime - time) < 0.35;
    }""", arg=position)
    expect(film).to_have_js_property('muted', True)
    film.scroll_into_view_if_needed()
    page.screenshot(path=args.output/'studio-portrait-en-320.png')
    result = {'studio': page.url, 'scene_position_seconds': position,
              'portrait_position_seconds': film.evaluate('video => video.currentTime')}
    page.get_by_role('link', name='Open RAVEN Archive').tap()
    home = page.frame_locator('#site-content')
    expect(home.locator('html')).to_have_attribute('lang', 'en')
    expect(home.locator('[data-home-studio]')).to_be_visible()
    result['returned_home'] = page.url
    return result


def visit_cinema_games(page):
    page.goto(args.home+'after-show/?lang=en', wait_until='domcontentloaded')
    page.frame_locator('#site-content').get_by_role('link', name='Cinema games').tap()
    cards = page.locator('.game-card')
    expect(cards).to_have_count(25)
    game_links = cards.evaluate_all('links => links.map(a => new URL(a.href).pathname)')
    assert len(set(game_links)) == 25
    page.get_by_role('link', name=re.compile('Archive Checkpoint')).tap()
    page.get_by_role('button', name='Ask for missing information').tap()
    result = page.get_by_role('status')
    expect(result).to_have_text('The version number is missing.')
    page.get_by_role('button', name='العربية').tap()
    expect(result).to_have_text('رقم الإصدار ناقص.')
    page.screenshot(path=args.output/'cinema-games-result-ar-320.png')
    return {'unique_games': len(set(game_links)), 'archive_result': result.inner_text(), 'url': page.url}


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('google-chrome') or shutil.which('chromium'))
    # Fresh Arabic arrival uses the primary episodes action before the introduction has finished.
    ctx = browser.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,locale='ar')
    page = ctx.new_page()
    page.goto(args.home + '?lang=ar', wait_until='domcontentloaded')
    arrival = page.locator('#archive-episodes')
    expect(arrival).to_be_in_viewport()
    expect(arrival).to_have_text('حلقات RAVEN 17')
    page.screenshot(path=args.output/'arrival-ar-390.png')
    arrival.tap()
    expect(page.frame_locator('#site-content').locator('[data-screening-gallery]')).to_be_visible()
    frame = gallery_route(page)
    for n in (1,2,3):
        img = frame.locator(f'[data-visual-episode="{n}"] img')
        img.scroll_into_view_if_needed()
        img.evaluate("i=>i.decode()")
    frame.locator('[data-gallery-play="1"]').scroll_into_view_if_needed()
    page.screenshot(path=args.output/'gallery-ar-390.png')
    frame.locator('[data-gallery-play="1"]').tap()
    video = frame.locator('#ravenEpisodePlayer')
    expect(video).to_be_visible()
    expect(video).to_have_attribute('src', VIDEOS[1])
    gallery_route(page,1)
    playback = {1: check_playback(page,video,frame,VIDEOS[1])}
    page.screenshot(path=args.output/'episode-one-ar-390.png')
    page.reload(wait_until='domcontentloaded')
    frame=gallery_route(page,1)
    expect(frame.locator('#ravenEpisodePlayer')).to_be_visible()
    expect(frame.locator('#ravenEpisodePlayer')).to_have_attribute('src', VIDEOS[1])
    for number in (2,3):
        frame.locator('#rvnNextEpisode').tap()
        video=frame.locator('#ravenEpisodePlayer')
        expect(video).to_have_attribute('src',VIDEOS[number])
        gallery_route(page,number)
        playback[number]=check_playback(page,video,frame,VIDEOS[number])
    ctx.close()

    # A first-time visitor can also skip the arrival, read the new home, and reach the same gallery.
    ctx=browser.new_context(viewport={'width':320,'height':740},has_touch=True,is_mobile=True,
                            reduced_motion='reduce',locale='en')
    page=ctx.new_page()
    page.goto(args.home+'?lang=en',wait_until='domcontentloaded')
    welcome_art = page.locator('#archive-entry-gate .archive-entry-art')
    expect(welcome_art).to_be_in_viewport()
    welcome = welcome_art.evaluate('''async image => {
      await image.decode();
      return {source: new URL(image.currentSrc).pathname, width: image.naturalWidth, height: image.naturalHeight,
              fit: getComputedStyle(image).objectFit};
    }''')
    assert welcome == {'source': urlsplit(args.home).path + 'terminal-preview/assets/hero-poster.jpg',
                       'width': 910, 'height': 512, 'fit': 'contain'}, welcome
    page.locator('#archive-entry-gate').press('Escape')
    frame=page.frame_locator('#site-content')
    home_entry=frame.locator('a.rvnHeroWatch')
    expect(home_entry).to_be_visible()
    expect(frame.locator('.rvnVisualEpisode, [data-visual-episode], #episodeModal')).to_have_count(0)
    masthead = frame.locator('header#top #ravenHeroMotion')
    expect(masthead).to_be_in_viewport(ratio=1)
    expect(masthead).to_have_attribute('poster', './terminal-preview/assets/hero-poster.jpg')
    expect(masthead.locator('source')).to_have_attribute('src', './terminal-preview/assets/hero-loop.mp4')
    masthead_proof = masthead.evaluate('''async video => {
      const still = new Image();
      still.src = video.poster;
      await still.decode();
      return {width: still.naturalWidth, height: still.naturalHeight, fit: getComputedStyle(video).objectFit,
              paused: video.paused, muted: video.muted};
    }''')
    assert masthead_proof == {'width': 910, 'height': 512, 'fit': 'contain', 'paused': True, 'muted': True}, masthead_proof
    page.screenshot(path=args.output/'original-masthead-en-320.png')
    frame.locator('.filmPoster img').evaluate('image => image.decode()')
    for title in ('after-show-title','late-night-title','ink-title'):
        expect(frame.locator('#'+title+' a')).to_be_in_viewport(ratio=1)
    for destination in ('[data-home-studio]', '[data-home-backstage]'):
        expect(frame.locator(destination)).to_be_visible()
    home_entry.scroll_into_view_if_needed()
    page.screenshot(path=args.output/'home-en-320.png')
    home_entry.tap()
    expect(page.frame_locator('#site-content').locator('[data-screening-gallery]')).to_be_visible()
    frame=gallery_route(page)
    expect(frame.locator('html')).to_have_attribute('lang','en')
    proof={'home':args.home,'gallery':page.url,'episode_cards':3,'home_episode_cards':0,
           'arrival_and_home_entry_verified':True,'welcome_poster':welcome,'original_masthead':masthead_proof,'episode_playback':playback}
    page.goto(args.home+'?episode=1&lang=en',wait_until='domcontentloaded')
    expect(page.frame_locator('#site-content').locator('#ravenEpisodePlayer')).to_be_visible()
    gallery_route(page,1)
    proof['legacy_episode_link']=page.url
    proof['studio_format_journey']=visit_studio(page)
    proof['cinema_games_journey']=visit_cinema_games(page)
    (args.output/'journey.json').write_text(json.dumps(proof,indent=2))
    print(json.dumps(proof))
    if os.environ.get('GITHUB_ACTIONS') == 'true':
        details = (f"Episode {n}: {r['outcome']} ({r['seconds']:.2f}s decoded, "
                   f"{r['width']}×{r['height']}, MediaError {r['error']})" for n, r in playback.items())
        print('::notice title=RAVEN masthead on Pages::Original 910×512 poster visible in full on 320px mobile; '
              'its approved silent loop remained paused with reduced motion.', flush=True)
        print('::notice title=Episode sources on Pages::' + ' | '.join(details), flush=True)
    if 'GITHUB_STEP_SUMMARY' in os.environ:
        with open(os.environ['GITHUB_STEP_SUMMARY'],'a',encoding='utf-8') as summary:
            summary.write("\nOpened the three-episode gallery from arrival and the home feature.\n\n")
            for number, result in playback.items():
                summary.write(f"- Original episode {number}: {result['outcome']} ({result['seconds']:.2f} s decoded).\n")
            studio = proof['studio_format_journey']
            summary.write(f"\nSwitched the Studio film to portrait at {studio['portrait_position_seconds']:.2f} s and returned home.\n")
            summary.write("Opened the independent programme and completed Archive Checkpoint in English, then read the same result in Arabic.\n")
            summary.write("\nMobile screenshots and journey.json are attached.\n")
    ctx.close()
    browser.close()
