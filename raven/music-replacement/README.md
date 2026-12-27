# RAVEN soundtrack — 32 prepared AAC/M4A tracks (10 November 2026)

## Verified status

The currently published player still uses **working MP3s** in `assets/audio/raven/`. Keep it that way until the replacement music is hosted and playback-tested.

Since 7 December 2026 that list holds 18 MP3s: five owner songs (`14.mp3` to `18.mp3`, the first of them opens the entry gate) ahead of the original 13. The activation change in step 4 must settle with the owner whether those five stay.

Four upload batches supplied 40 MP4 attachments. Repeated uploads across batches have been removed; 33 distinct filenames yielded **32 byte-distinct audio-source files** because `35535.mp4` and `35542.mp4` are identical. The newest 10 attachments included 4 exact reuploads (`35489`, `35490`, `35504`, `35519`) plus **6 new tracks** (`35512`, `35513`, `35514`, `35515`, `35517`, `35518`). The six new sources have valid AAC audio; chromaprint comparisons found no close musical duplicates among the 32 prepared candidates (not a formal proof of different songs).

**Prepared delivery:** `RAVEN_Soundtrack_32_FINAL_2026-11-10.zip` in the ChatGPT conversation contains all 32 AAC/M4A media files, `raven/music-replacement/manifest.json`, a tracklist, and verification data. The 32 audio files **are not uploaded to GitHub yet**.

## Deployment gate — do not skip

1. Unzip the package locally.
2. Upload all **32 individual .m4a files**, not the ZIP, to `assets/audio/raven-replacement/` in the GitHub repo `iid7oom21/abdulrhman`. Do not alter or delete `assets/audio/raven/`.
3. Verify the exact 32 paths and file integrity (all >4 KB), then run `node tests/music-replacement-manifest.mjs --require-media` on the branch holding all 32 media files.
4. In a **separate activation change**, update `site-audio.js` from the working MP3 list to the 32 M4As listed in the manifest, download labels from MP3 to M4A, and `raven/release.json` `musicTracks` to the new count. Update tests accordingly. Do **not** flip `audio_file_upload_required` to false before the media is confirmed.
5. Verify actual playback in a browser on phone and desktop, Arabic/English labels, next/previous/end-of-queue wrapping, focus changes during video playback, and download links. Merge/publish only after owner approval and testing.

Existing `gh-pages` playlist is safe to leave unchanged during these preparations. No claim of live publication is made.

## Format

All music is extracted as AAC in M4A containers via FFmpeg stream copy (`-map 0:a:0 -vn -c:a copy`), avoiding additional lossy re-encoding. Numeric labels are placeholders; the source videos have no verified song titles.

## Separate 24-track MP3 set

The MP3 inventory from #121 is in `mp3-24.json`. Its 24 recordings are pending. The published catalogue uses the 18 playable MP3s under `assets/audio/raven/`. The 32-file M4A plan above is a separate historical option.

Run `node tests/music-mp3-stage.mjs` to check the live playlist, the staged inventory and any staged files already present. To reproduce the MP3s from the original files with FFmpeg, use `node scripts/prepare-raven-mp3.mjs /path/to/source-videos`. It checks for missing inputs before conversion, preserves existing files, and checks each result against the recorded size and SHA-256. The encoder version can affect the output bytes. Run `node tests/music-mp3-stage.mjs --require-media` to require all 24 verified files. Neither command switches playback.
