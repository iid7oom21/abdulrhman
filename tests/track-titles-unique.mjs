import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../site-audio.js', import.meta.url), 'utf8');
const tracks = [...source.matchAll(/\{ title: '([^']*)', file: '([^']*)' \}/g)].map(([, title, file]) => ({ title, file }));

test('the player lists all 18 songs', () => {
  assert.equal(tracks.length, 18);
  assert.equal(new Set(tracks.map(t => t.file)).size, 18);
});

test('every song in the picker has its own name', () => {
  const seen = new Map();
  for (const { title, file } of tracks) {
    assert.ok(!seen.has(title), `${file} repeats the title of ${seen.get(title)}: ${title}`);
    seen.set(title, file);
  }
});

test('a repeated name is numbered in play order', () => {
  const base = title => title.replace(/ \((II|III)\)$/, '');
  const groups = new Map();
  for (const { title } of tracks) groups.set(base(title), [...(groups.get(base(title)) || []), title]);
  for (const [name, titles] of groups) {
    if (titles.length === 1) continue;
    assert.deepEqual(titles, [name, `${name} (II)`, `${name} (III)`].slice(0, titles.length));
  }
});
