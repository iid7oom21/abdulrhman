// Episode share pages, the sitemap and the episodes structured data.
// None of these change what a visitor sees: they only feed link previews and search engines.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const site = 'https://iid7oom21.github.io/abdulrhman/';
const read = rel => readFileSync(join(root, rel), 'utf8');
const meta = (html, attr, name) => {
  const m = html.match(new RegExp(`<meta\\s+${attr}="${name}"\\s+content="([^"]*)"\\s*\\/?>`));
  return m ? m[1] : null;
};
const jpegSize = rel => {
  const b = readFileSync(join(root, rel));
  assert.equal(b.readUInt16BE(0), 0xffd8, `${rel} is a JPEG`);
  for (let i = 2; i < b.length;) {
    const marker = b.readUInt16BE(i);
    const len = b.readUInt16BE(i + 2);
    if (marker >= 0xffc0 && marker <= 0xffcf && ![0xffc4, 0xffc8, 0xffcc].includes(marker)) {
      return { height: b.readUInt16BE(i + 5), width: b.readUInt16BE(i + 7) };
    }
    i += 2 + len;
  }
  throw new Error(`${rel}: no frame header`);
};
const walk = d => readdirSync(d).flatMap(n => {
  const p = join(d, n);
  return statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') ? [p] : [];
});

const episodes = [1, 2, 3];

for (const n of episodes) {
  test(`episode ${n} has its own share page with its approved image`, () => {
    const rel = `raven/episodes/share/episode-${n}.html`;
    const html = read(rel);
    const url = site + rel;
    assert.equal(meta(html, 'property', 'og:url'), url);
    assert.match(html, new RegExp(`<link rel="canonical" href="${url}">`));
    const image = meta(html, 'property', 'og:image');
    assert.equal(image, `${site}raven/terminal-preview/assets/episode-${n}.jpg`);
    assert.equal(meta(html, 'name', 'twitter:image'), image);
    const imageRel = image.slice(site.length);
    assert.ok(existsSync(join(root, imageRel)));
    const { width, height } = jpegSize(imageRel);
    assert.equal(Number(meta(html, 'property', 'og:image:width')), width);
    assert.equal(Number(meta(html, 'property', 'og:image:height')), height);
    for (const [attr, name] of [['name', 'description'], ['property', 'og:title'], ['property', 'og:description'],
      ['property', 'og:image:alt'], ['name', 'twitter:card'], ['name', 'twitter:title']]) {
      assert.ok(meta(html, attr, name), `${name} is missing`);
    }
    assert.equal(meta(html, 'name', 'description'), meta(html, 'property', 'og:description'));
    // The page sends people straight on to the episode in the gallery.
    assert.ok(html.includes(`<meta http-equiv="refresh" content="0; url=../?episode=${n}">`));
    assert.ok(html.includes(`location.replace('../?episode=${n}'`));
    assert.ok(html.includes(`href="../?episode=${n}"`));
    assert.doesNotMatch(html, /noindex/);
  });
}

const publicPages = walk(join(root, 'raven')).map(f => relative(root, f)).filter(rel => {
  const html = read(rel);
  return !/name="(robots|googlebot)"[^>]*noindex/.test(html) && !/http-equiv="refresh"/.test(html)
    && !rel.endsWith('/content.html') && !rel.endsWith('open-source-licenses.html')
    && rel !== 'raven/dispatch/cutroom/kit/overlay.html';
});
const sitemap = read('sitemap.xml');
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
const fileFor = loc => {
  const path = loc.slice(site.length).replace(/\?.*$/, '');
  return path.endsWith('/') ? `${path}index.html` : path;
};

test('the sitemap is well formed and has no duplicate entries', () => {
  assert.match(sitemap, /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
  assert.equal((sitemap.match(/<url>/g) || []).length, (sitemap.match(/<\/url>/g) || []).length);
  assert.equal(new Set(locs).size, locs.length);
});

test('every sitemap entry is a public page under its own address', () => {
  for (const loc of locs) {
    assert.ok(loc.startsWith(`${site}raven/`), loc);
    const rel = fileFor(loc);
    assert.ok(existsSync(join(root, rel)), `${loc}: ${rel} exists`);
    const html = read(rel);
    assert.doesNotMatch(html, /name="(robots|googlebot)"[^>]*noindex/, `${loc} is not noindex`);
    assert.doesNotMatch(html, /http-equiv="refresh"/, `${loc} is not a redirect`);
    assert.ok(!rel.endsWith('/content.html') && !rel.includes('/share/'), `${loc} is a page, not a frame or share card`);
    assert.equal(meta(html, 'property', 'og:url'), loc.replace(/\?.*$/, ''));
  }
});

test('every public page is listed in the sitemap', () => {
  const listed = new Set(locs.map(fileFor));
  const missing = publicPages.filter(rel => !listed.has(rel));
  assert.deepEqual(missing, [], 'add new public pages to sitemap.xml');
});

test('the sitemap lists no private story, solution or player data', () => {
  assert.doesNotMatch(sitemap, /solution|answer|save|author|private|studio\//i);
});

test('the episodes page describes the series and its three episodes', () => {
  const html = read('raven/episodes/index.html');
  const content = read('raven/episodes/content.html');
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => JSON.parse(m[1]));
  assert.equal(blocks.length, 1);
  const series = blocks[0];
  assert.equal(series['@type'], 'CreativeWorkSeries');
  assert.equal(series['@id'], `${site}raven/#raven-17`);
  assert.equal(series.name, 'RAVEN 17');
  assert.equal(series.url, `${site}raven/episodes/`);
  assert.ok(existsSync(join(root, series.image.slice(site.length))));
  assert.equal(series.hasPart.length, 3);
  const durations = [...content.matchAll(/<time datetime="(PT[^"]+)"/g)].map(m => m[1]);
  series.hasPart.forEach((ep, i) => {
    const n = i + 1;
    assert.equal(ep['@type'], 'Episode');
    assert.equal(ep.episodeNumber, n);
    assert.equal(ep.url, `${site}raven/episodes/?episode=${n}`);
    assert.equal(ep.partOfSeries['@id'], series['@id']);
    assert.equal(ep.duration, durations[i]);
    assert.ok(content.includes(`data-gallery-copy="ep${n}">${ep.name}<`), `${ep.name} matches the gallery`);
    assert.ok(existsSync(join(root, ep.image.slice(site.length))));
  });
});
