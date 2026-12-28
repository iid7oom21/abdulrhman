// Every public RAVEN page that can be opened and shared on its own carries a share preview.
// Pages marked noindex, redirect pages and iframe content files are left out on purpose.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const site = 'https://iid7oom21.github.io/abdulrhman/';
const walk = d => readdirSync(d).flatMap(n => {
  const p = join(d, n);
  return statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') ? [p] : [];
});
const meta = (html, attr, name) => {
  const m = html.match(new RegExp(`<meta\\s+${attr}="${name}"\\s+content="([^"]*)"\\s*\\/?>`));
  return m ? m[1] : null;
};

const pages = walk(join(root, 'raven')).map(f => relative(root, f)).filter(rel => {
  const html = readFileSync(join(root, rel), 'utf8');
  return !/name="robots"[^>]*noindex/.test(html) && !/http-equiv="refresh"/.test(html) && !rel.endsWith('/content.html');
});

test('there are public pages to check', () => assert.ok(pages.length > 100));

for (const rel of pages) {
  test(`${rel} has a share preview`, () => {
    const html = readFileSync(join(root, rel), 'utf8');
    for (const [attr, name] of [['name', 'description'], ['property', 'og:title'], ['property', 'og:description'],
      ['property', 'og:url'], ['property', 'og:image'], ['name', 'twitter:card'], ['name', 'twitter:image']]) {
      assert.ok(meta(html, attr, name), `${name} is missing`);
    }
    assert.equal(meta(html, 'property', 'og:url'), site + rel.replace(/index\.html$/, ''));
    const image = meta(html, 'property', 'og:image');
    assert.ok(image.startsWith(site) && existsSync(join(root, image.slice(site.length))), 'og:image file exists');
    assert.equal(meta(html, 'name', 'description'), meta(html, 'property', 'og:description'));
  });
}
