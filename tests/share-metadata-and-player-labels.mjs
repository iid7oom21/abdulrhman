// Static checks for the first audit batch: share previews on the hub pages
// and the English label of the music controls. Runs with Node alone.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = path => readFileSync(join(root, path), 'utf8');
const site = 'https://iid7oom21.github.io/abdulrhman/';

const hubs = {
  'raven/arcade/index.html': 'raven/arcade/',
  'raven/lab/index.html': 'raven/lab/',
  'raven/late-night/index.html': 'raven/late-night/',
  'raven/after-show/index.html': 'raven/after-show/',
  'raven/after-show-25/index.html': 'raven/after-show-25/'
};

const meta = (html, attr, name) => {
  const match = html.match(new RegExp(`<meta ${attr}="${name}" content="([^"]*)">`));
  return match ? match[1] : null;
};

for (const [file, path] of Object.entries(hubs)) {
  test(`${file} has a share preview`, () => {
    const html = read(file);
    for (const [attr, name] of [['name', 'description'], ['property', 'og:title'], ['property', 'og:description'],
      ['property', 'og:url'], ['property', 'og:image'], ['name', 'twitter:card'], ['name', 'twitter:image']]) {
      assert.ok(meta(html, attr, name), `${name} is missing`);
    }
    assert.equal(meta(html, 'property', 'og:url'), site + path);
    const image = meta(html, 'property', 'og:image');
    assert.ok(image.startsWith(site), 'og:image is on the site');
    assert.ok(existsSync(join(root, image.slice(site.length))), 'og:image file exists in the repository');
    assert.equal(meta(html, 'name', 'description'), meta(html, 'property', 'og:description'));
  });
}

test('music controls follow the page language', () => {
  const audio = read('site-audio.js');
  assert.match(audio, /querySelector\('\.music-controls'\)\?\.setAttribute\('aria-label', english \? 'Music controls' : 'التحكم بالأغنية'\)/);
});

test('README track count matches TRACKS', () => {
  const count = (read('site-audio.js').match(/\{ title: '.*?', file: 'assets\/audio\/raven\/\d+\.mp3' \}/g) || []).length;
  const readme = read('README.md');
  assert.ok(readme.includes(`\`TRACKS\` lists ${count} recordings`), `README states ${count} recordings`);
  assert.ok(!readme.includes('keeps exactly 13 tracks'), 'README no longer claims exactly 13 tracks');
});
