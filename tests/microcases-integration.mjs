import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {activities} from '../raven/late-night/catalog.js';
import {eligiblePage, publicPages, siteRoot} from '../scripts/integrate-visitor-widget.mjs';
const ids = ['floor-13','instant-camera','lying-detective','torn-confession'];
const read = file => fs.readFileSync(path.join(siteRoot,file),'utf8');
test('all four independent games are registered once with actual entry, code and art', () => {
  for (const id of ids) {
    const rows = activities.filter(row => row[0] === id);
    assert.equal(rows.length,1,id); assert.equal(rows[0][4],0);
    const html = read('raven/late-night/' + id + '.html');
    assert.match(html,/lang="ar"/); assert.match(html,/dir="rtl"/);
    assert.ok(html.includes('microcases/' + id + '.js'));
    assert.ok(html.includes('microcases/games.css'));
    for (const file of [id+'.js',id+'-rules.mjs',id+'.css']) assert.ok(read('raven/late-night/microcases/' + file).length);
    for (const folder of ['assets/photo','thumbs']) {
      const bytes = fs.readFileSync(path.join(siteRoot,'raven/late-night',folder,id+'.webp'));
      assert.equal(bytes.subarray(8,12).toString(),'WEBP');
    }
  }
  assert.equal(activities[0][0],'station-shadow','Existing quick-start contract unchanged');
});
test('one assistant loader with a real local path covers every non-redirect public page', () => {
  const pages = publicPages(); assert.ok(pages.length > 50);
  for (const page of pages) {
    const html = read(page);
    const tags = [...html.matchAll(/<script\b[^>]*data-raven-visitor-loader[^>]*>/g)];
    assert.equal(tags.length,1,page);
    const direct = tags[0][0].match(/src="([^"]+)"/);
    // Embedded content delegates to its host so there is never a second guide.
    let src = direct?.[1];
    if (!src) {
      assert.ok(['raven/content.html','raven/short-cases/content.html'].includes(page),page);
      const guarded = html.match(/if \(window\.self === window\.top\) import\('([^']+)'\)/);
      assert.ok(guarded,page);
      src = guarded[1];
    }
    // Pages uses versions in the search string. Only the URL path names the file.
    const requested = new URL(src, 'https://raven.test/' + page);
    assert.equal(requested.origin,'https://raven.test',page);
    assert.equal(requested.pathname,'/raven/assistant/widget.js',page);
    assert.ok(fs.statSync(path.join(siteRoot,requested.pathname)).isFile(),page);
  }
  assert.equal(eligiblePage('raven/terminal-preview/index.html','<head><meta http-equiv="refresh" content="0; url=../"></head><body></body>'),false);
  assert.equal(eligiblePage('raven/late-night/microcases-preview.html','<head></head><body></body>'),false);
});
test('common game logic never touches another game or the private story', () => {
  const common = read('raven/late-night/microcases/common.js');
  assert.doesNotMatch(common,/localStorage\.clear|removeItem|\/api\/case|savePiece\(/);
  assert.match(common,/context\.replaceDraft/);
  assert.match(common,/validateEnvelope/);
  assert.match(common,/config\.hints\.slice/);
  assert.match(read('raven/late-night/microcases/games.css'),/prefers-reduced-motion/);
});
