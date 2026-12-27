import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {stage, verify} from '../scripts/prepare-raven-mp3.mjs';

const root = new URL('../', import.meta.url);
const live = [...readFileSync(new URL('site-audio.js', root), 'utf8').matchAll(/file: '([^']+)'/g)].map(m => m[1]);
const release = JSON.parse(readFileSync(new URL('raven/release.json', root), 'utf8'));
assert.equal(live.length, release.musicTracks);
assert.equal(new Set(live).size, live.length);
for (const file of live) assert.ok(existsSync(new URL(file, root)), 'Missing live file ' + file);
assert.equal(stage.tracks.length, 24);
assert.equal(new Set(stage.tracks.map(t => t.target_mp3)).size, 24);
assert.equal(new Set(stage.tracks.map(t => t.sha256_mp3)).size, 24);
const missing = [];
for (const [index, track] of stage.tracks.entries()) {
  assert.equal(track.order, index + 1);
  assert.match(track.source_mp4, /^\d+\.mp4$/);
  assert.match(track.target_mp3, /^assets\/audio\/raven-replacement\/\d+\.mp3$/);
  assert.match(track.sha256_mp3, /^[a-f0-9]{64}$/);
  assert.ok(Number.isSafeInteger(track.output_bytes) && track.output_bytes > 4096);
  const file = fileURLToPath(new URL(track.target_mp3, root));
  if (existsSync(file)) verify(file, track);
  else missing.push(track.target_mp3);
  if (stage.audio_file_upload_required) assert.ok(!live.includes(track.target_mp3));
}
if (!stage.audio_file_upload_required || process.argv.includes('--require-media')) {
  assert.deepEqual(missing, [], 'Required staged MP3 files are missing');
}
console.log(live.length + ' live tracks, ' + (24 - missing.length) + ' of 24 replacement MP3s present.');
