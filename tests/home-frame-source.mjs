import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const player = read('site-player.js');

test('M4 has an explicit 8000ms bridge-readiness deadline without the old parsed-page grace period', () => {
  assert.match(player, /loadTimer = setTimeout\(\(\) => \{[\s\S]*?loadFailed = true;[\s\S]*?\}, 8000\);/);
  assert.doesNotMatch(player, /60000|12000|setTimeout\(expire/);
  assert.match(player, /clearTimeout\(loadTimer\);\s*recovery.hidden = true;/);
});

test('homepage reuses exactly one recovery panel, retry and direct link with native persistent audio', () => {
  const shell = read('raven/index.html');
  for (const id of ['site-recovery', 'site-retry', 'site-direct', 'site-content', 'site-soundtrack']) {
    assert.equal((shell.match(new RegExp('id="' + id + '"', 'g')) || []).length, 1, id);
  }
  assert.match(shell, /<audio id="site-soundtrack" preload="none"><\/audio>/);
  assert.match(player, /retry.addEventListener\('click', \(\) => show\(destination.url, destination.childState, destination.view, true\)\)/);
  assert.match(player, /direct.href = content.href/);
  assert.match(player, /if \(force && sameContent\) frame.contentWindow.location.reload\(\)/);
});

test('only homepage content is noindex; robots is never propagated as page metadata to the shell', () => {
  assert.match(read('raven/content.html'), /<meta name="robots" content="noindex">/);
  assert.doesNotMatch(read('raven/index.html'), /name="robots"[^>]*noindex/);
  const metadata = player.slice(player.indexOf('const pageMetadata'), player.indexOf('let destination;'));
  assert.doesNotMatch(metadata, /robots/);
});

test('homepage content may be indexed only as part of the public shell, never on its own', () => {
  assert.match(read('raven/content.html'), /<meta name="googlebot" content="noindex, indexifembedded">/);
  assert.doesNotMatch(read('raven/index.html'), /name="googlebot"/);
  const metadata = player.slice(player.indexOf('const pageMetadata'), player.indexOf('let destination;'));
  assert.doesNotMatch(metadata, /googlebot/);
});

test('content URLs retain query/hash and all shell call sites use the same cache version', () => {
  assert.match(player, /const content = new URL\(url\);/);
  assert.match(player, /content.pathname \+= 'content.html'/);
  assert.match(player, /content.searchParams.set\('v', contentVersion\)/);
  const version = /site-player\.js\?v=([^"\s]+)/.exec(read('raven/index.html'))?.[1];
  assert.ok(version);
  for (const file of ['raven/index.html', 'raven/episodes/index.html', 'raven/deleted-name/index.html', 'raven/deleted-name/play/index.html', 'raven/investigation-lab/index.html', 'raven/after-show/index.html', 'raven/dispatch/index.html', 'raven/deleted-name/taif/index.html', 'raven/short-cases/index.html']) {
    assert.equal(/site-player\.js\?v=([^"\s]+)/.exec(read(file))?.[1], version, file);
    assert.equal(/site-player\.css\?v=([^"\s]+)/.exec(read(file))?.[1], version, file);
  }
});
