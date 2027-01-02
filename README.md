# RAVEN — continuous soundtrack

> **قرار المالك — 2026-11-19:** أُلغي «زرقاء اليمامة» من نطاق RAVEN. لا يُعاد ترويجه أو تطويره أو استيراده من فروع قديمة. الأولوية لقضية «الاسم المحذوف»، ولا بديل جديد معتمد. [قرار النطاق للمساهمين](docs/PROJECT-DECISIONS.md). هذا إعلان قرار في المصدر، وليس إثبات نشر حي.

> Handoff v2 (2026-11-01): the story «التوقيع الرابع» (The Fourth Signature) and its Case 017 expansion were removed from this copy. No story replaces them. Old `/fourth-signature/` and `/raven/terminal-preview/case-017/` links redirect to the homepage. Everything below describes the remaining interface.
>
> 2026-11-05: the old interface under `/raven/terminal-preview/` was retired. Its root now points to the current [archive terminal](raven/dispatch/#terminal). Its old subpages redirect to the homepage (`raven-17/` to the episode library at `/raven/episodes/`; the retired title route now returns to the homepage). Shared files in `raven/terminal-preview/assets/` stay because the homepage and `raven/dialogue/` still use the RAVEN posters, opening film and fonts. The retired title’s poster is removed from the current export.

Serve this directory as the web root. `/raven/` is the homepage. The root redirects to the homepage. `raven/index.html` keeps one audio element alive through `site-player.js` while `site-bridge.js` routes the content frame (`raven/content.html`).

Local preview:

```sh
python3 -m http.server 8786 --bind 127.0.0.1
```

Open `http://127.0.0.1:8786/raven/`.

## Reading and artwork

اختر **المظهر** من رمز الشمس في الشريط السفلي. المظهر المخملي يمزج الأزرق والعنّابي. افتح [عوالم رايفن](https://iid7oom21.github.io/abdulrhman/raven/#worlds) لمشاهدة الأغلفة بإضاءة القمر. تقدر تختار «عنبري» للذهبي والزمردي، أو «ليلي» لخلفية هادئة. غيّر المظهر وحجم الخط وأنت تقرأ وكمّل من نفس المشهد. في «آخر الليل» و«ليالي الحبر» و«مختبر رايفن» يظهر الزر في أعلى الصفحة عند فتحها مباشرة.

`site-reading.js` stores only the theme and large-text option under `raven.reading.v1`. The default `velvet` also replaces the old `day` and `gold` surfaces while preserving text size. The other choices are `amber` and `night`. The textures in `raven/assets/home/velvet/` have CSS gradient fallbacks. Night and system high contrast are texture-free. The player passes the active settings to same-origin editorial pages through `site-bridge.js`. Blocking storage keeps the controls usable for the current page. The motion setting, soundtrack and investigation saves have separate keys.

The velvet and night displays use the moonlit section covers in `raven/assets/home/moon/`. Amber uses the warm artwork in `raven/assets/home/gold/`. The shared `raven/assets/home/covers.js` swaps picture sources when the display changes. It leaves film footage and audio alone. Keep the row order in `raven-marks.css` and `raven-marks.svg` in sync. Run `node --test tests/reading-browser.cjs` with Playwright and Chromium to check both languages, contrast, save preservation, illustrated navigation and cover recovery. Set `CHROMIUM_PATH` if the browser lives outside `/usr/bin/chromium`.

## Midnight archive

The [midnight archive](raven/dispatch/) adds 23 short challenges, a notebook, investigator ranks, a bilingual terminal, 25 video drafts and 25 community activities. [Feature index, verification and publishing notes](docs/MIDNIGHT.md). References to retired cases in practice exercises are independent of the removed stories.

## Road nights · 101–200

[Road nights](https://iid7oom21.github.io/abdulrhman/raven/dispatch/#dunes) brings 100 individually addressable entries to the archive. Explore desert mysteries, a sound studio, interactive evidence, editing exercises and a press room. [Arabic guide to the files, data and tests](docs/ROAD-NIGHTS.md).

## Shadow files · 201–250

[Shadow files](https://iid7oom21.github.io/abdulrhman/raven/#shadow-files) is a section of the homepage that shows all 50 files at once, in five rooms: interrogation, a forensic lab, a director's board with ten short scenes drawn and played in the browser, field games, and tools for the maker. Every file is a training exercise with invented names, separate from the published stories. [Arabic guide to the files, rules and tests](docs/SHADOW-FILES.md)

## Written case continuation

[الاسم المحذوف · مكتبة طيف](https://iid7oom21.github.io/abdulrhman/raven/deleted-name/taif/) is the eight-chapter Arabic investigation. Open it from the first screen or the case poster, then choose **تحقيق جديد**. **متابعة** resumes in the same browser on that device. The independent short opening remains available.

Serve `raven/deleted-name/taif/` with the rest of the Pages tree over HTTPS or localhost. It reads published scene fragments on demand using the browser’s Web Crypto API. This avoids preloading spoilers, but public game assets are not a secret store. The authoring files, release tooling, and solution map stay outside this repository. Keep previous edition assets for existing saves.

`raven/deleted-name/play/` is a generic bilingual case client, with the same persistent soundtrack shell. It receives only the current scene and earned materials from `/api/case/*`. The private story pack, unrevealed scenes and author solution are not included in this branch. GitHub Pages cannot run that API: without a configured server, the client shows an unavailable state and the static opening remains usable. The opening offers continuation only when the server reports a written case available.

Local/private operation is documented on `main` in `docs/CASE-LOCAL.md`. A player may review a minimal opening-choice summary before starting a separate case session; it does not import private notebook entries or technical-dialogue state. There is no provider or payment dependency. New decorative case artwork is stored as preserved PNG originals and smaller WebP atlases; it is not forensic evidence or a reconstruction of the incident.

This basic preview server is suitable for pages and assets. To verify seeking in the local studio videos, use a server that honors HTTP `Range` requests with `206 Partial Content`; the basic Python server used in this review returned `200` and could not complete those seek checks. `tests/visual-scenes.mjs` also expects the site to be served under `/abdulrhman/`, matching its published path.

The static opening can retry a failed illustration without reloading the page or resetting its choices and temporary reading notebook. Recovery is optional: the opening still runs if `raven/deleted-name/opening-artwork.js` is unavailable. A visible stalled image offers retry after 20 seconds; retries are manual and never submit game actions or notebook text. The original images remain decorative. `tests/opening-artwork-browser.cjs` checks recovery, language changes, delayed helpers, and preservation of notes in Chromium.

The draft appears inline. Its comparison opens and closes with the same button, which keeps keyboard focus. You can scroll back to Victor’s messages and use “Go to the paper” to return to the paper heading. The selected notebook passage and the comparison’s open or closed state stay in memory during this visit. Reloading starts a new opening and notebook.

Public page identities and sharing:

- Home: `https://iid7oom21.github.io/abdulrhman/raven/`
- English home: `https://iid7oom21.github.io/abdulrhman/raven/?lang=en`
- Sitemap: `https://iid7oom21.github.io/abdulrhman/sitemap.xml`
- The sitemap lists every public page; add a new public page to it, or `tests/seo-share-sitemap.mjs` fails. Crawlers read `robots.txt` only at the host root, so its `Sitemap` line here is not seen: submit the sitemap in Google Search Console for the URL-prefix property `https://iid7oom21.github.io/abdulrhman/`.
- Share pages for single episodes: `raven/episodes/share/episode-N.html` (N = 1, 2, 3) carry that episode's card image from `raven/terminal-preview/assets/episode-N.jpg` and send visitors on to `/raven/episodes/?episode=N`. Share these links to get the episode's own image in a preview; a `?episode=N` link keeps the series poster, because previews read only the page's first HTML. The episodes page carries `CreativeWorkSeries` and `Episode` structured data.
- Share image for the homepage: `assets/raven-share.jpg` (1200×630), the owner's RAVEN poster on a wider ground. `assets/raven-home-share.jpg` stays for the episode library and the dialogue page.

## Site player

`site-audio.js` owns playback state. `TRACKS` lists 18 recordings: the owner's five newest songs first (`assets/audio/raven/14.mp3` to `18.mp3`, led by One More Chair and Bring Me the Roses Now), then the original 13 (`01.mp3` to `13.mp3`). Previous, next, a track picker, mute and volume are available; a track that ends starts the next one and wraps from the last to the first. Pages start paused. Press play in the dock to hear the selected track. Track (by file), volume and mute are remembered (`raven_music_track_v2`, `raven_music_volume_v1`, `raven_music_muted_v1`); an older `raven_music_track_v1` position is read in the original 13-track order. A failed file shows a message and stops.

Scrolling and ordinary navigation keep the same audio element. Opening a game from the homepage pauses the song until the game closes. Audible films and teasers temporarily pause the song so their dialogue stays clear; it resumes from the same position unless the visitor paused it. Reloading the browser document or leaving this host is outside uninterrupted playback.

The Studio and visual gallery, cinema games, Kin, Onair, standalone arcade, Late Night, Ink Nights and RAVEN Lab open in the persistent frame. They keep their public addresses and the current soundtrack.

- Each of these pages loads `site-bridge.js` first in its `<head>`. A new page there needs that one line; `tests/worlds-music.cjs` fails without it.
- A link shared to one of them opens the page alone, without the player. Refreshing a page that was open inside the player returns to the player around it, at the same place, with the song paused.
- A page that makes its own sound without an `<audio>` or `<video>` element (speech, synthesised notes) calls `RavenArchiveAudio.hold(name, true)` while it sounds and `hold(name, false)` after. The song waits and then resumes, as it does for a film.
- The grid button in the player returns to the library. Unknown destinations open in the whole window.

The reading position is written to the browser history once scrolling settles, not on every frame. Safari refuses more than 100 history changes in a few seconds, and a refused change also broke the next link.

On 2026-11-05 the owner had a former track and its files deleted from the site; do not bring it back. The older recording «Dark Pop Intimate - Revised» stays at its original path under `fourth-signature/assets/audio/`. That folder now holds only that recording, the Noto Sans Arabic font and the RAVEN favicon.

## Homepage introduction

The first visit to [the homepage](https://iid7oom21.github.io/abdulrhman/raven/) in a tab plays the original 45-second film while the project loads behind it. The player tries sound first. If the browser requires a gesture, the same video starts muted. Tap the picture or the gold sound button to hear it. Browsers that require a gesture even for silent playback show a play button. Skip, Escape and the end of the film return to the same homepage, where the muted 19.86-second cover can start. Background music keeps its own play button.

Ordinary visits skip the film on refresh, history navigation, direct section links, slow connections (2G or 3G), reduced motion, quiet mode, data saver and offline restarts. [The direct intro link](https://iid7oom21.github.io/abdulrhman/raven/?lang=ar&intro=1) requests a replay on a fresh navigation, including in a tab where it already played. Choose **شاهد المقدمة · 45 ثانية** from the menu to replay without leaving the page. The menu also links directly to `assets/intro/raven-worlds.mp4`, the owner's original 1280×720 recording with audio, if the player is unavailable.

Run `CHROMIUM_PATH=/usr/bin/chromium node --test tests/direct-entry.cjs tests/prologue.cjs` to check these routes, the byte identity of the movie, autoplay permissions, manual playback, errors and return to the menu.

## RAVEN library

Open `raven/#home-arcade` or choose the library in the homepage menu. The library combines 474 public entries. These include 105 games, 30 tales, 25 interactive case files, 100 Road nights, 50 Shadow files, 131 activities and tools, three episodes, three clips, five investigation entries, four studio and showcase destinations, and 18 live tracks. Search accepts Arabic and English titles and both Arabic and Western digits. The Arabic games use their original titles. Entries for the studio, gallery and cinema continue playing the same soundtrack across navigation. The library remembers the current filter, query, expansion and position in the page history.

The homepage menu links to Shadow files. Their ten field games also appear below the featured games.

Shadow files, Road nights, case files, The Last Shift and The Guest Key open in a window over the homepage, under addresses such as `raven/#entry-221` and `raven/#open-patrol`. One Back closes the window and returns to the same place. `raven/assets/home-files.js` owns the section and the window, and `raven/dispatch/inside.js` is the archive's side of it. The archive's own addresses under `raven/dispatch/` still open the full archive. Run `node --test tests/home-files.cjs` to check it.

`raven/assets/library.js` composes the home shelf from the featured covers, arcade, media and `world-catalog.js`. The public short cinema activities are separate editions of several workshop ideas. The library links only to playable activities, never the screening card generated at the end of a workshop or the server-only case tools. Run `node --test tests/library.cjs tests/featured-games.cjs tests/worlds-music.cjs` for catalogue, routing and audio checks.

“The Last Shift” is an original standalone mystery at `raven/dispatch/#patrol`. The entrance and the hall link to the same three puzzles. The hall teaser plays only on request. Each ending unlocks a downloadable postcard. Progress stays in this browser under `raven.patrol.v1`.

Choose **Add picks**, then tap covers in the order you want and select **Done**. **My tape** opens your saved selection. The link button copies an ordered list of public entry IDs, such as `raven/#mix=road-101,road-105,song-7,road-107,road-114`. Opening a link previews the selection without touching `raven.tape.v1`. Importing appends only new picks. The four curated mixes use the same link format. Run `node --test tests/my-list.cjs tests/patrol.cjs` to check sharing and the case endings.

“The Guest Key” at `raven/dispatch/#bell` is a separate one-frame investigation. Inspect the key tag and follow the three groups of chimes. The photograph rotates in place and the audio has a visual alternative. Both new cases are self-contained side stories. The original welcome video is unchanged. Play the two cases, a radio experience and a track in the [After the last shift mix](https://iid7oom21.github.io/abdulrhman/raven/#mix=patrol,bell,road-121,song-1). Run `node --test tests/bell.cjs` for the key and call interaction.

## The Ninth Line · الخط التاسع

[Open the game](https://iid7oom21.github.io/abdulrhman/raven/games/ninth-line/?lang=ar) or choose the first illustrated play button beneath the poster on [the RAVEN homepage](https://iid7oom21.github.io/abdulrhman/raven/#ninth-line). Evelyn Carter is locked inside Apartment 17 during a mountain storm. Look through the peephole, watch the windows opposite and signal to Vera. Follow three callers in any order across nine chapters, explore five first-person passages and operate eight devices. The game has four illustrated endings. Collecting all eight mementos in one playthrough unlocks a scene in the chapter gallery.

Start a new game to hear Evelyn introduce herself in Arabic or English. Local MP3 narration made with Supertonic 3 follows the selected language and has timed captions. Muting, pausing, skipping and switching away all work during the prologue. Use **Hear Evelyn’s introduction** from a saved game’s title screen to listen without replacing that run. **Continue** goes directly to the saved scene.

At the door, knock three times anywhere with touch, a mouse or the keyboard. The game saves three relative positions and two brief intervals with the run. The rhythm comes back later. It uses no microphone. Older saves keep their current scene. Confirm **New game** to experience the opening again. [The new game link](https://iid7oom21.github.io/abdulrhman/raven/games/ninth-line/?lang=ar&new=1) offers the same confirmation when a run is in progress. Visiting the link does not reset progress.

The title screen switches between Arabic and English. Start the game to hear the local score and effects. The optional **Auto** button moves through dialogue and waits at every decision. After the prologue the dialogue is written, with visual cues for sound puzzles. The journal and pause screen recap what Evelyn has learned. Settings include large text, gentler effects and Story mode. Story mode lets players explore without pursuit or bypass a passage. Progress, chapter starting points and unlocked scenes stay in this browser under `raven.ninth-line.v2`. The previous slot is read until the first successful save. Closing an older tab cannot restore its run over the new one. Use Continue to resume a save or New game from the title or pause menu to start again. Confirming replaces current progress and chapter saves. Settings, unlocked ending images and the bonus scene remain available. Private or restricted storage can make progress temporary.

Tap marked objects or the list below the room on small screens. When observing, swipe or select a location to focus. Tools in the journal become usable at the relevant scene. In a passage, drag to look, move with the stick, or open the map and select a destination. The keyboard supports WASD and arrows for movement and turning, E to interact, F to follow the wire, M for the map and Space for a pulse. J opens the journal, H brings up a hint and Escape pauses play. Enter or Space advances ordinary dialogue.

Run `CHROMIUM_PATH=/usr/bin/chromium node --test tests/ninth-line.mjs tests/ninth-line-browser.cjs` with Playwright available to check story routes, local artwork, passage paths, saved state, the optional scene and the launch from the hall.

## Games in the hall

Open `raven/#games` for all 105 games. The library offers four inline featured games, The Ninth Line and 100 quick games. Each square WebP cover in `raven/assets/game-icons/` has 270px and 627px variants. The shelf uses 105 dedicated 320 × 200 WebP covers in `raven/assets/game-covers/`, keyed by the five slugs or a three-digit game number. Select Quick games to browse just the 100 numbered games by swiping, using the arrows, or expanding the grid. Each short game retains its original SVG artwork as a fallback. Search by Arabic title or number and filter by world or completion.

`raven/assets/home-games.js` opens a single game on demand inside the homepage. `raven/#game-ravnrise` and `raven/#game-19` are examples of direct links. The game has its own rendering context. The hall keeps the search, selection and scroll position. Back or the close button returns to the catalogue. Run `node --test tests/featured-games.cjs` for the entry links, images, game history and completion checks.

## Illustrated companions and tools

Open **Tools** or tap the portrait for a hint specific to the current game. The lantern brightens the board. Use the pen to mark the scene, then return to play with the marks still visible. Sketches stay in memory for this round. Shared turns and selected memory challenges omit the pen. The hourglass halves movement or elapsed ticks in twelve compatible arcade games. Audio puzzles keep their original timing. The arcade sound switch controls the companion too.

The shared components live in `raven/late-night/scene-kit/`. The arcade, Late Night, Ink Nights, both After Show editions and the interactive archive cases select their own artwork, public hints and cues. Some games also change the illustration at a decision or its outcome. The two archive watches pause for a choice, and their sound switches cover the ending music. Pier Seven and Ash Harbor use their own story-specific artwork.

In the four standalone engine games the small portrait opens an optional illustrated side mission. Drag the portrait, move it with the arrow keys or hide it until reload. Play before the main round or while paused. The mission cannot pause the underlying engine or change its saves and scores. Choose an item, then use the timing strip or the untimed option. Mission sound starts off.

Run `CHROMIUM_PATH=/usr/bin/chromium node --test --test-concurrency=1 tests/scene-kit.mjs tests/scene-kit-browser.cjs tests/dispatch-cases.mjs` with Playwright available. These checks cover the local assets, hints, tools, isolated mission controls and archive decisions.

## RAVEN 100

The 100 Arabic games run as static browser modules with no account, backend or build step. Pass-and-play games use a single device. Older standalone bookmarks such as `raven/arcade/#1` still work.

- `gallery.js` shares the illustrated cards, filtering and saved progress between the homepage and standalone catalogue.
- `portraits.js` renders an illustrated thumbnail for each game ID using local SVG artwork.
- `catalog.js` defines the order and world of each game. Keep IDs stable for bookmarks and progress.
- `arcade.js` owns routing, stage controls, sound and cleanup when a game ends, resets or changes. Games register timers, audio and listeners through this shared interface.
- Completed game IDs and scores are stored as pairs in `localStorage` under `raven.arcade.v1`. If storage is blocked, they last for the current page session. Game 95 assembles a statue from completions. Game 100 uses pieces from three completed games and offers shortcuts to earn missing pieces.
- The five `tests/arcade-*.mjs` suites play every game to a win in mobile Chromium. Run `node --test --test-concurrency=2 tests/arcade-*.mjs` with Playwright installed. Set `CHROMIUM_PATH` for a different browser binary or `ARCADE_URL` for a running copy. By default test assets come from this checkout.
- Source Serif 4 is bundled under the SIL Open Font License in `raven/arcade/OFL-Source-Serif.txt`.

## Homepage

`raven/content.html` loads `raven-home-stage.css` and `raven-hall-layout-v2.css` over the shared tokens in `raven-obsidian-noir.css`. The masthead uses the tall or wide Raven Wings artwork. `raven-home-stage.js` samples the film on a small canvas to light the surrounding space. A paused film or reduced motion uses the still image.

- The Ninth Line leads the masthead above the case and episode buttons. Six other game covers flank the poster on desktop and sit below it on phones. The six worlds, library and remaining sections follow.
- `raven-visual-home.js` and `raven-deleted-name-home.js` own the words in both languages. The RAVEN 17 frames show how much of each episode this device has watched, read from the episode library's saved position; the homepage never writes it.
- `raven/assets/home/` holds smaller copies and crops of artwork already in the project; it contains no new artwork. The page serves its own IBM Plex files (`raven/assets/fonts/`, SIL Open Font License) and contacts no font or icon service.
- `raven-visual-home.css`, `raven-home-focus.css`, `raven-redesign-v1.css` and `raven-polish-v2.css` are no longer linked. They stay for one release so a homepage still held in a browser cache keeps its styles, and can then be deleted. `raven-homepage-v6.css` still serves the episode library.

`tests/home-stage.cjs` checks the first screen, the light and its fallbacks, 200% text, watched shares, the clips and the homepage menu on small screens. `tests/home-programme.cjs` follows every door from the homepage.

## Silent atmosphere clips

The homepage's `#raven-atmosphere` section contains three owner-selected artistic clips, separate from case evidence and the original RAVEN 17 films/poster. They are 10-second H.264 renditions with no audio track, under `raven/assets/atmosphere-v1/`, and have matching WebP posters. Playback starts only on request; starting another clip pauses the previous one. A clip shows one play button until it is chosen, then opens with its native controls. Native controls remain usable without the enhancement script. Failed playback offers manual reload, and page hiding or navigation pauses playback. The existing bilingual homepage helper owns labels and status messages without writing game state or storage. Keep the 16:9 composition on narrow screens.

## RAVEN 17 episodes

The bilingual episode library at `/raven/episodes/` shows all three original episodes. The homepage links to the library. Its numbered cards open the existing player at `/raven/episodes/?episode=N`. Display numbers and saved media IDs remain 1, 2 and 3; `?episode=1`, `?episode=2` and `?episode=3` open their corresponding films. Saved playback and personal notes remain isolated by the original media ID.

`tests/restore-episode-one.mjs` checks the three-episode manifest and source IDs. `tests/legacy-episodes.mjs` checks navigation, playback progress, notes and language in Chromium. Run it with `node tests/legacy-episodes.mjs` after serving this directory on port 8786, or set `RAVEN_LEGACY_URL` to the served `/raven/` URL. It requires `ffmpeg` to generate a temporary playback fixture; this does not test streaming the original films in full.

The theater uses a native HTML video inside the site frame. Opening an episode link leaves it paused. When playback starts, the player can seek to that episode’s saved time on the same browser. After completion it clears the episode’s position and waits for the viewer to choose replay, the next episode when available, or an exit. The series has one shared poster. The end panel contains text and navigation.

The browser test also serves an HTTP 503 for the selected film before its metadata loads, then supplies a local MP4 on manual retry. It checks recovery with and without saved progress and closing the theater while a film is unavailable. The fixture covers Chromium’s native controls inside the site frame. The production CDN, Safari and physical devices were outside this check.

## Metadata and recovery

Each public entry includes canonical, Open Graph, Twitter and structured metadata in its initial HTML; the persistent host updates its metadata on navigation and language changes without replacing the audio. The entry HTML exposes a direct-content link if the player module fails. If the content bridge is not ready after 8 seconds (8000ms), the existing recovery panel offers manual retry and a direct-content link retaining the destination query and fragment. A late successful load dismisses the panel; there is no automatic retry. The homepage's `raven/content.html` carries only Google's `noindex, indexifembedded`, so Google may index its text as part of `/raven/`, which embeds it, while the file itself stays out of Google's results; this directive is not copied to the public shell. It has no generic `robots` tag, so other search engines may list the file on its own.

Focused local checks: `node --test tests/home-frame-source.mjs` and `NODE_PATH=<existing Playwright installation> CHROMIUM_PATH=/usr/bin/chromium node --test tests/home-frame-browser.cjs`. The browser suite self-hosts on an ephemeral loopback port, mocks visitor status/chat, and blocks other external requests; it does not use port 8786 or warm a live assistant service. Native audio checks use the existing local MP3, not a mocked media element.

## Saved data from the removed story

Visitors who played the removed story may still have its progress in their browser storage. No remaining page reads, shows or deletes it; other saved data (language, music, film progress, notes) is untouched.
