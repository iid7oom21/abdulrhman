// Offline staging only. Never change the player or overwrite an existing recording.
import {readFileSync, existsSync, mkdirSync, statSync} from 'node:fs';
import {resolve, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';

const root = fileURLToPath(new URL('../', import.meta.url));
export const stage = JSON.parse(readFileSync(resolve(root, 'raven/music-replacement/mp3-24.json'), 'utf8'));

export function verify(file, track) {
  assert.equal(statSync(file).size, track.output_bytes, 'Unexpected size for ' + track.target_mp3);
  const hash = createHash('sha256').update(readFileSync(file)).digest('hex');
  assert.equal(hash, track.sha256_mp3, 'Unexpected recording for ' + track.target_mp3);
}

export function convert(source, output, title) {
  execFileSync('ffmpeg', ['-nostdin', '-hide_banner', '-loglevel', 'error', '-n', '-i', source,
    '-map', '0:a:0', '-vn', '-map_metadata', '-1', '-c:a', 'libmp3lame', '-q:a', '2',
    '-ar', '48000', '-ac', '2', '-id3v2_version', '3', '-metadata', 'title=' + title, output]);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const folder = process.argv[2];
  if (!folder) throw Error('Provide the source MP4 folder.');
  const jobs = stage.tracks.map(track => {
    assert.match(track.source_mp4, /^\d+\.mp4$/);
    assert.match(track.target_mp3, /^assets\/audio\/raven-replacement\/\d+\.mp3$/);
    const source = resolve(folder, track.source_mp4);
    const output = resolve(root, track.target_mp3);
    if (existsSync(output)) verify(output, track);
    else if (!existsSync(source)) throw Error('Missing source ' + track.source_mp4);
    return {source, output, track};
  });
  for (const {source, output, track} of jobs) {
    if (existsSync(output)) continue;
    mkdirSync(dirname(output), {recursive:true});
    convert(source, output, track.display_title);
    verify(output, track);
  }
  console.log('Verified all ' + jobs.length + ' MP3 files. The live playlist is unchanged.');
}
